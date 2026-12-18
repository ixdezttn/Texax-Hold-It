import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { GameRoom, generateRoomCode } from './gameEngine.js';
import { runBotDecision } from './aiBot.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling']
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, rooms: rooms.size, uptime: process.uptime() });
});

// Room storage: roomCode -> GameRoom
const rooms = new Map();
// Socket lookup: socketId -> { roomCode, playerId }
const socketSessions = new Map();
// Bot timers: roomCode -> timeoutId
const botTimers = new Map();

function broadcastRoomState(room) {
  for (const player of room.players) {
    if (!player.isBot && player.socketId) {
      io.to(player.socketId).emit('room_state', room.getStateForPlayer(player.id));
    }
  }
  scheduleBotIfNeeded(room);
}

function clearBotTimer(roomCode) {
  const existing = botTimers.get(roomCode);
  if (existing) {
    clearTimeout(existing);
    botTimers.delete(roomCode);
  }
}

function scheduleBotIfNeeded(room) {
  clearBotTimer(room.code);
  if (room.phase !== 'playing') return;

  const current = room.getCurrentPlayer();
  if (!current || !current.isBot) return;

  const delay = room.pendingPeek ? 1100 : 1200 + Math.floor(Math.random() * 700);
  const timer = setTimeout(() => {
    botTimers.delete(room.code);
    if (!rooms.has(room.code)) return;
    try {
      const result = runBotDecision(room);
      if (result) {
        broadcastRoomState(room);
      }
    } catch (err) {
      console.error(`[Bot Error] Room ${room.code}:`, err.message);
    }
  }, delay);

  botTimers.set(room.code, timer);
}

// Periodic cleanup of stale empty rooms (> 2 hours idle)
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const anyHumanConnected = room.players.some((p) => !p.isBot && p.connected);
    if (!anyHumanConnected && now - room.updatedAt > 1000 * 60 * 30) {
      clearBotTimer(code);
      rooms.delete(code);
    }
  }
}, 1000 * 60 * 5);

io.on('connection', (socket) => {
  // Create a new room
  socket.on('create_room', ({ playerName }, ack) => {
    try {
      const code = generateRoomCode(new Set(rooms.keys()));
      const room = new GameRoom(code, playerName, socket.id);
      const host = room.players[0];

      rooms.set(code, room);
      socketSessions.set(socket.id, { roomCode: code, playerId: host.id });
      socket.join(code);

      if (ack) {
        ack({
          ok: true,
          roomCode: code,
          playerId: host.id,
          token: host.token
        });
      }
      broadcastRoomState(room);
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Join an existing room
  socket.on('join_room', ({ roomCode, playerName }, ack) => {
    try {
      const code = (roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) throw new Error(`找不到房間「${code}」`);

      const player = room.addPlayer(playerName, socket.id, false);
      socketSessions.set(socket.id, { roomCode: code, playerId: player.id });
      socket.join(code);

      if (ack) {
        ack({
          ok: true,
          roomCode: code,
          playerId: player.id,
          token: player.token
        });
      }
      broadcastRoomState(room);
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Reconnect using saved token
  socket.on('rejoin_room', ({ roomCode, playerId, token }, ack) => {
    try {
      const code = (roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) throw new Error('房間已關閉');
      const player = room.players.find((p) => p.id === playerId && p.token === token);
      if (!player) throw new Error('無效的重連憑證');

      player.socketId = socket.id;
      player.connected = true;
      socketSessions.set(socket.id, { roomCode: code, playerId: player.id });
      socket.join(code);
      room.touch();

      if (ack) {
        ack({ ok: true, roomCode: code, playerId: player.id, token: player.token });
      }
      broadcastRoomState(room);
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Helper to get current room + player
  function getContext() {
    const session = socketSessions.get(socket.id);
    if (!session) throw new Error('尚未加入房間');
    const room = rooms.get(session.roomCode);
    if (!room) throw new Error('房間不存在');
    return { room, playerId: session.playerId };
  }

  // Select avatar in lobby
  socket.on('select_avatar', ({ avatarId }, ack) => {
    try {
      const { room, playerId } = getContext();
      room.selectAvatar(playerId, avatarId);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Host adds AI bot
  socket.on('add_bot', (_, ack) => {
    try {
      const { room, playerId } = getContext();
      if (room.hostId !== playerId) throw new Error('只有房主可以新增 AI 機器人');
      room.addPlayer(null, null, true);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Host removes AI bot or kicks player in lobby
  socket.on('remove_player', ({ targetId }, ack) => {
    try {
      const { room, playerId } = getContext();
      if (room.hostId !== playerId) throw new Error('只有房主可以移除玩家');
      if (room.phase !== 'lobby') throw new Error('遊戲進行中無法移除玩家');
      if (targetId === playerId) throw new Error('無法移除自己');
      const target = room.players.find((p) => p.id === targetId);
      if (target && !target.isBot && target.socketId) {
        io.to(target.socketId).emit('kicked', { reason: '你已被房主移出房間' });
        socketSessions.delete(target.socketId);
      }
      room.removePlayer(targetId);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Host starts game
  socket.on('start_game', (_, ack) => {
    try {
      const { room, playerId } = getContext();
      if (room.hostId !== playerId) throw new Error('只有房主可以開始遊戲');
      room.startGame();
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Game actions
  socket.on('action_peek', ({ cardIndex }, ack) => {
    try {
      const { room, playerId } = getContext();
      const result = room.performPeek(playerId, cardIndex);
      broadcastRoomState(room);
      if (ack) ack({ ok: true, ...result });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  socket.on('action_finish_peek', ({ claimId }, ack) => {
    try {
      const { room, playerId } = getContext();
      room.finishPeek(playerId, claimId);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  socket.on('action_ghost_pass', (_, ack) => {
    try {
      const { room, playerId } = getContext();
      room.performGhostPass(playerId);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  socket.on('action_swap', ({ indexA, indexB }, ack) => {
    try {
      const { room, playerId } = getContext();
      room.performSwap(playerId, indexA, indexB);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  socket.on('action_claim_urinal', ({ urinalIndex }, ack) => {
    try {
      const { room, playerId } = getContext();
      room.performClaimUrinal(playerId, urinalIndex);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  socket.on('action_hold_it', (_, ack) => {
    try {
      const { room, playerId } = getContext();
      room.performHoldIt(playerId);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Next round / finish game after reveal
  socket.on('next_round', (_, ack) => {
    try {
      const { room, playerId } = getContext();
      if (room.hostId !== playerId) throw new Error('等待房主點擊進入下一回合');
      room.proceedAfterReveal();
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Return to lobby after gameover
  socket.on('return_lobby', (_, ack) => {
    try {
      const { room, playerId } = getContext();
      if (room.hostId !== playerId) throw new Error('只有房主可以回到大廳');
      room.returnToLobby();
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Chat / quick taunt
  socket.on('send_chat', ({ text }, ack) => {
    try {
      const { room, playerId } = getContext();
      room.addChat(playerId, text);
      broadcastRoomState(room);
      if (ack) ack({ ok: true });
    } catch (err) {
      if (ack) ack({ ok: false, error: err.message });
    }
  });

  // Leave room explicitly
  socket.on('leave_room', () => {
    const session = socketSessions.get(socket.id);
    if (!session) return;
    const room = rooms.get(session.roomCode);
    socketSessions.delete(socket.id);
    socket.leave(session.roomCode);
    if (!room) return;

    if (room.phase === 'lobby') {
      room.removePlayer(session.playerId);
    } else {
      const player = room.players.find((p) => p.id === session.playerId);
      if (player) {
        player.connected = false;
        player.socketId = null;
        room.addLog(`${player.name} 離開了連線`);
      }
    }

    const remainingHumans = room.players.filter((p) => !p.isBot && p.connected);
    if (remainingHumans.length === 0 && room.phase === 'lobby') {
      clearBotTimer(room.code);
      rooms.delete(room.code);
    } else {
      broadcastRoomState(room);
    }
  });

  socket.on('disconnect', () => {
    const session = socketSessions.get(socket.id);
    if (!session) return;
    socketSessions.delete(socket.id);
    const room = rooms.get(session.roomCode);
    if (!room) return;

    const player = room.players.find((p) => p.id === session.playerId);
    if (player && player.socketId === socket.id) {
      player.connected = false;
      player.socketId = null;
      room.touch();
      broadcastRoomState(room);
    }
  });
});

// SPA fallback for client routes
app.get('*', (req, res) => {
  if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  } else {
    res.status(200).send('決戰小便斗 Texas Hold It 伺服器運行中！請執行 npm run build 或透過 Vite dev server (port 5173) 開啟。');
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🤠 決戰小便斗 (Texas Hold It) 伺服器已啟動：http://localhost:${PORT}`);
});
