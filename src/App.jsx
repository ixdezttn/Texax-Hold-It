import React, { useEffect, useState, useRef } from 'react';
import {
  BookOpen,
  Bot,
  Copy,
  Crown,
  LogOut,
  Play,
  Send,
  Trash2,
  Trophy,
  Users,
  Volume2,
  VolumeX
} from 'lucide-react';
import { socket } from './socket.js';
import { COWBOY_CARDS, PLAYER_AVATARS, BLUFF_OPTIONS } from '../shared/cards.js';
import { CowboyCardSVG } from './components/CowboyCardSVG.jsx';
import {
  CactusAnchorSVG,
  SnakeAnchorSVG,
  UrinalSlotSVG,
  PlayerAvatarSVG
} from './components/BoardPiecesSVG.jsx';
import { RulesModal } from './components/RulesModal.jsx';
import {
  isMuted,
  setMuted,
  playPeekSound,
  playSwapSound,
  playUrinalSound,
  playHoldItSound,
  playRevealSound
} from './utils/sounds.js';

const SESSION_KEY = 'texas_hold_it_session';

export default function App() {
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('thi_name') || '');
  const [joinCode, setJoinCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').toUpperCase();
  });

  const [myPlayerId, setMyPlayerId] = useState(null);
  const [roomState, setRoomState] = useState(null);
  const [connected, setConnected] = useState(socket.connected);
  const [toast, setToast] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const [soundMuted, setSoundMuted] = useState(isMuted());

  // Turn interaction state
  const [actionMode, setActionMode] = useState(null); // null | 'peek' | 'swap' | 'urinal'
  const [swapFirstIdx, setSwapFirstIdx] = useState(null);
  const [chatText, setChatText] = useState('');

  const lastEventTimeRef = useRef(0);

  function showToast(text, type = 'error') {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.text === text ? null : prev));
    }, 3000);
  }

  function saveSession(roomCode, playerId, token) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ roomCode, playerId, token }));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  // Socket listeners & auto-rejoin
  useEffect(() => {
    function onRoomState(state) {
      setRoomState(state);
      // Reset local mode if turn changed or phase changed
      setActionMode((prev) => (state.phase !== 'playing' ? null : prev));

      // Sound effects for new events
      if (state.lastEvent && state.lastEvent.time > lastEventTimeRef.current) {
        lastEventTimeRef.current = state.lastEvent.time;
        switch (state.lastEvent.type) {
          case 'peek':
            playPeekSound();
            break;
          case 'swap':
            playSwapSound();
            break;
          case 'urinal':
            playUrinalSound();
            break;
          case 'hold':
            playHoldItSound();
            break;
          case 'reveal':
          case 'gameover':
            playRevealSound();
            break;
          default:
            break;
        }
      }
    }

    function onKicked({ reason }) {
      clearSession();
      setRoomState(null);
      setMyPlayerId(null);
      showToast(reason || '你已被移出房間');
    }

    function onConnect() {
      setConnected(true);
      const savedRaw = sessionStorage.getItem(SESSION_KEY);
      if (savedRaw) {
        try {
          const saved = JSON.parse(savedRaw);
          socket.emit('rejoin_room', saved, (res) => {
            if (res?.ok) {
              setMyPlayerId(res.playerId);
            } else {
              clearSession();
            }
          });
        } catch {
          clearSession();
        }
      }
    }

    function onDisconnect() {
      setConnected(false);
    }

    socket.on('room_state', onRoomState);
    socket.on('kicked', onKicked);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    if (socket.connected) onConnect();

    return () => {
      socket.off('room_state', onRoomState);
      socket.off('kicked', onKicked);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  // Reset actionMode whenever turn changes away from me
  useEffect(() => {
    if (!roomState || roomState.currentTurnPlayerId !== myPlayerId) {
      setActionMode(null);
      setSwapFirstIdx(null);
    }
  }, [roomState?.currentTurnPlayerId, myPlayerId, roomState?.phase]);

  function toggleMute() {
    const next = !soundMuted;
    setMuted(next);
    setSoundMuted(next);
  }

  function handleCreateRoom(soloWithBots = false) {
    const name = playerName.trim() || '西部牛仔';
    localStorage.setItem('thi_name', name);

    socket.emit('create_room', { playerName: name }, (res) => {
      if (!res?.ok) {
        showToast(res?.error || '建立房間失敗');
        return;
      }
      setMyPlayerId(res.playerId);
      saveSession(res.roomCode, res.playerId, res.token);

      if (soloWithBots) {
        // Add 3 AI bots and start immediately!
        socket.emit('add_bot', {}, () => {
          socket.emit('add_bot', {}, () => {
            socket.emit('add_bot', {}, () => {
              socket.emit('start_game', {}, (startRes) => {
                if (!startRes?.ok) showToast(startRes?.error || '開局失敗');
              });
            });
          });
        });
      }
    });
  }

  function handleJoinRoom(e) {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      showToast('請輸入 4 碼房間代碼');
      return;
    }
    const name = playerName.trim() || '西部客';
    localStorage.setItem('thi_name', name);

    socket.emit('join_room', { roomCode: code, playerName: name }, (res) => {
      if (!res?.ok) {
        showToast(res?.error || '加入房間失敗');
        return;
      }
      setMyPlayerId(res.playerId);
      saveSession(res.roomCode, res.playerId, res.token);
    });
  }

  function handleLeaveRoom() {
    socket.emit('leave_room');
    clearSession();
    setRoomState(null);
    setMyPlayerId(null);
    setActionMode(null);
    setSwapFirstIdx(null);
  }

  function copyInviteLink() {
    if (!roomState) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomState.code}`;
    navigator.clipboard?.writeText(url).then(
      () => showToast(`已複製邀請連結！房號：${roomState.code}`, 'info'),
      () => showToast(`房號：${roomState.code}`, 'info')
    );
  }

  function handleCardClick(cardSlot) {
    if (!roomState || roomState.phase !== 'playing') return;
    if (roomState.currentTurnPlayerId !== myPlayerId) return;

    if (actionMode === 'peek') {
      socket.emit('action_peek', { cardIndex: cardSlot.index }, (res) => {
        if (!res?.ok) showToast(res?.error || '無法偷看');
        else setActionMode(null);
      });
      return;
    }

    if (actionMode === 'swap') {
      if (cardSlot.locked) {
        showToast('這張牌已被旁邊的小便斗鎖定，無法換位！');
        return;
      }
      if (swapFirstIdx === null) {
        setSwapFirstIdx(cardSlot.index);
      } else if (swapFirstIdx === cardSlot.index) {
        setSwapFirstIdx(null);
      } else {
        socket.emit('action_swap', { indexA: swapFirstIdx, indexB: cardSlot.index }, (res) => {
          if (!res?.ok) showToast(res?.error || '換位失敗');
          setSwapFirstIdx(null);
          setActionMode(null);
        });
      }
    }
  }

  function handleUrinalClick(urinal) {
    if (!roomState || roomState.phase !== 'playing') return;
    if (roomState.currentTurnPlayerId !== myPlayerId) return;
    if (actionMode !== 'urinal') return;
    if (urinal.playerId !== null) {
      showToast('這個小便斗已經有人霸佔了！');
      return;
    }

    socket.emit('action_claim_urinal', { urinalIndex: urinal.index }, (res) => {
      if (!res?.ok) showToast(res?.error || '無法霸佔小便斗');
      else setActionMode(null);
    });
  }

  function handleHoldIt() {
    socket.emit('action_hold_it', {}, (res) => {
      if (!res?.ok) showToast(res?.error || '操作失敗');
      else setActionMode(null);
    });
  }

  function handleGhostPass() {
    socket.emit('action_ghost_pass', {}, (res) => {
      if (!res?.ok) showToast(res?.error || '操作失敗');
    });
  }

  function handleFinishPeek(claimId) {
    socket.emit('action_finish_peek', { claimId }, (res) => {
      if (!res?.ok) showToast(res?.error || '送出聲明失敗');
    });
  }

  function handleSendChat(e) {
    e.preventDefault();
    if (!chatText.trim()) return;
    socket.emit('send_chat', { text: chatText }, () => {});
    setChatText('');
  }

  // ===== RENDER: HOME SCREEN =====
  if (!roomState) {
    return (
      <div className="app-shell">
        {toast && <div className={`toast-banner ${toast.type}`}>{toast.text}</div>}
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}

        <div className="home-wrap">
          <div className="saloon-card">
            <div className="logo-box">
              <div className="logo-badge">2–6 人即時連線派對桌遊</div>
              <h1 className="logo-title western-title">TEXAS HOLD IT</h1>
              <div className="logo-sub">決戰小便斗</div>
            </div>

            {/* Fan preview of 3 iconic real SVG cards */}
            <div className="preview-fan">
              <CowboyCardSVG card={COWBOY_CARDS[0]} faceUp={true} className="preview-fan-card" />
              <CowboyCardSVG card={COWBOY_CARDS[8]} faceUp={true} className="preview-fan-card" />
              <CowboyCardSVG card={COWBOY_CARDS[3]} faceUp={true} className="preview-fan-card" />
            </div>

            <div className="stack-sm">
              <div>
                <label className="field-label" htmlFor="nickname">你的牛仔暱稱</label>
                <input
                  id="nickname"
                  className="text-input"
                  placeholder="輸入暱稱（例如：快槍俠阿明）"
                  maxLength={12}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                />
              </div>

              <button className="btn btn-primary btn-block" disabled={!connected} onClick={() => handleCreateRoom(false)}>
                <Users size={18} /> {connected ? '建立多人房間（邀請好友）' : '正在連線伺服器，請稍候...'}
              </button>

              <button className="btn btn-gold btn-block" disabled={!connected} onClick={() => handleCreateRoom(true)}>
                <Bot size={18} /> 單人快速開局（1人 + 3位 AI 機器人）
              </button>
            </div>

            {!connected && (
              <div style={{
                marginTop: 10,
                padding: '8px 12px',
                borderRadius: 10,
                background: '#fff3cd',
                border: '1.5px solid #e0a800',
                color: '#664d03',
                fontSize: '0.82rem',
                fontWeight: 700,
                textAlign: 'center'
              }}>
                ⏳ 正在連線至雲端伺服器（若為免費方案休眠喚醒約需 20–40 秒）...
              </div>
            )}

            <div className="divider">或輸入房號加入好友</div>

            <form className="join-row" onSubmit={handleJoinRoom}>
              <input
                className="text-input"
                placeholder="房號"
                maxLength={4}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn btn-green" disabled={!connected} style={{ flex: 1 }}>
                加入決戰
              </button>
            </form>

            <div style={{ marginTop: 16 }}>
              <button className="btn btn-outline btn-block" onClick={() => setShowRules(true)}>
                <BookOpen size={17} /> 查看玩法規則 & 13 張牛仔牌圖鑑
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const me = roomState.players.find((p) => p.id === myPlayerId);
  const isHost = roomState.hostId === myPlayerId;
  const isMyTurn = roomState.phase === 'playing' && roomState.currentTurnPlayerId === myPlayerId;
  const currentTurnPlayer = roomState.players.find((p) => p.id === roomState.currentTurnPlayerId);

  // ===== RENDER: LOBBY SCREEN =====
  if (roomState.phase === 'lobby') {
    const takenAvatars = new Set(
      roomState.players.filter((p) => p.id !== myPlayerId).map((p) => p.avatarId)
    );

    return (
      <div className="app-shell">
        {toast && <div className={`toast-banner ${toast.type}`}>{toast.text}</div>}
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}

        <div className="lobby-wrap">
          <div className="lobby-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="western-title" style={{ fontSize: '1.25rem', color: '#ffd166' }}>
                決戰小便斗
              </span>
              <span className="room-code-pill">{roomState.code}</span>
              <button className="icon-btn" onClick={copyInviteLink}>
                <Copy size={15} /> 複製邀請連結
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="icon-btn" onClick={() => setShowRules(true)}>
                <BookOpen size={15} /> 規則圖鑑
              </button>
              <button className="icon-btn" onClick={handleLeaveRoom}>
                <LogOut size={15} /> 離開
              </button>
            </div>
          </div>

          <div className="lobby-grid">
            {/* Players List */}
            <div className="panel-box">
              <div className="panel-title">
                <span>🤠 房內牛仔 ({roomState.players.length} / 6)</span>
                {isHost && roomState.players.length < 6 && (
                  <button
                    className="btn btn-dark"
                    style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                    onClick={() =>
                      socket.emit('add_bot', {}, (r) => {
                        if (!r?.ok) showToast(r?.error);
                      })
                    }
                  >
                    <Bot size={15} /> + 新增 AI
                  </button>
                )}
              </div>

              <div className="player-list">
                {roomState.players.map((p) => (
                  <div key={p.id} className="player-row">
                    <div className="player-row-left">
                      <PlayerAvatarSVG avatarId={p.avatarId} size={40} />
                      <div>
                        <div style={{ fontWeight: 900, fontSize: '0.95rem' }}>{p.name}</div>
                        <div style={{ display: 'flex', gap: 5, marginTop: 2 }}>
                          {p.id === roomState.hostId && (
                            <span className="badge badge-host">
                              <Crown size={11} /> 房主
                            </span>
                          )}
                          {p.isBot && (
                            <span className="badge badge-bot">
                              <Bot size={11} /> AI 機器人
                            </span>
                          )}
                          {p.id === myPlayerId && <span className="badge badge-me">你</span>}
                        </div>
                      </div>
                    </div>

                    {isHost && p.id !== myPlayerId && (
                      <button
                        className="icon-btn"
                        style={{ background: '#b83b2d', borderColor: '#8c2828' }}
                        onClick={() =>
                          socket.emit('remove_player', { targetId: p.id }, (r) => {
                            if (!r?.ok) showToast(r?.error);
                          })
                        }
                        title="移除"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 16 }}>
                {isHost ? (
                  <button
                    className="btn btn-primary btn-block"
                    disabled={roomState.players.length < 2}
                    onClick={() =>
                      socket.emit('start_game', {}, (r) => {
                        if (!r?.ok) showToast(r?.error);
                      })
                    }
                  >
                    <Play size={18} />
                    {roomState.players.length < 2
                      ? '至少需要 2 人（可點上方 + 新增 AI）'
                      : `開始決戰！（${roomState.players.length} 人局）`}
                  </button>
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 12,
                      background: '#ede0c8',
                      borderRadius: 12,
                      fontWeight: 800,
                      color: '#6b472a'
                    }}
                  >
                    等待房主按下開始遊戲...
                  </div>
                )}
              </div>
            </div>

            {/* Avatar Picker */}
            <div className="panel-box">
              <div className="panel-title">🎭 選擇你的牛仔角色</div>
              <div className="avatar-grid">
                {PLAYER_AVATARS.map((av) => {
                  const isMine = me?.avatarId === av.id;
                  const isTaken = takenAvatars.has(av.id);
                  return (
                    <button
                      key={av.id}
                      className={`avatar-pick ${isMine ? 'selected' : ''} ${isTaken ? 'taken' : ''}`}
                      disabled={isTaken}
                      onClick={() =>
                        socket.emit('select_avatar', { avatarId: av.id }, (r) => {
                          if (!r?.ok) showToast(r?.error);
                        })
                      }
                    >
                      <PlayerAvatarSVG avatarId={av.id} size={46} />
                      <span>{av.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== RENDER: GAME OVER PODIUM =====
  if (roomState.phase === 'gameover') {
    const sorted = [...roomState.players].sort(
      (a, b) =>
        (a.eliminated ? 1 : 0) - (b.eliminated ? 1 : 0) ||
        b.safePoints - a.safePoints ||
        a.peePoints - b.peePoints
    );

    return (
      <div className="app-shell">
        {toast && <div className={`toast-banner ${toast.type}`}>{toast.text}</div>}
        <div className="gameover-wrap">
          <div className="saloon-card" style={{ textAlign: 'center' }}>
            <Trophy size={54} color="#D49A2A" style={{ marginBottom: 6 }} />
            <h1 className="western-title" style={{ margin: 0, color: '#2b180b' }}>
              西部膀胱王誕生！
            </h1>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, margin: '18px 0' }}>
              {roomState.winners.map((w) => (
                <div key={w.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <PlayerAvatarSVG avatarId={w.avatarId} size={74} />
                  <div style={{ fontSize: '1.25rem', fontWeight: 900, marginTop: 6, color: '#b83b2d' }}>
                    👑 {w.name}
                  </div>
                </div>
              ))}
            </div>

            <div className="player-list" style={{ textAlign: 'left', marginBottom: 18 }}>
              {sorted.map((p, i) => (
                <div key={p.id} className="player-row">
                  <div className="player-row-left">
                    <strong style={{ width: 20 }}>#{i + 1}</strong>
                    <PlayerAvatarSVG avatarId={p.avatarId} size={34} />
                    <strong>{p.name}</strong>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800 }}>
                    🛡️ {p.safePoints}　💦 {p.peePoints} {p.eliminated ? '💀' : ''}
                  </div>
                </div>
              ))}
            </div>

            <div className="stack-sm">
              {isHost ? (
                <button
                  className="btn btn-primary btn-block"
                  onClick={() => socket.emit('return_lobby', {})}
                >
                  🏠 回到大廳再來一局
                </button>
              ) : (
                <div style={{ fontWeight: 800, color: '#6b472a' }}>等待房主回到大廳...</div>
              )}
              <button className="btn btn-outline btn-block" onClick={handleLeaveRoom}>
                離開房間
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== RENDER: ACTIVE GAME TABLE (playing & reveal) =====
  const isReveal = roomState.phase === 'reveal';
  const myPendingPeek =
    roomState.pendingPeek && roomState.pendingPeek.playerId === myPlayerId
      ? roomState.pendingPeek
      : null;

  const unlockedCount = roomState.cards.filter((c) => !c.locked).length;
  const hasEmptyUrinal = roomState.urinals.some((u) => u.playerId === null);

  return (
    <div className="app-shell">
      {toast && <div className={`toast-banner ${toast.type}`}>{toast.text}</div>}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {/* Private Peek & Bluff Modal */}
      {myPendingPeek && myPendingPeek.card && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>👀 秘密偷看：第 {myPendingPeek.cardIndex + 1} 張牛仔牌</h2>
            </div>

            <div className="peek-preview-wrap">
              <CowboyCardSVG card={myPendingPeek.card} faceUp={true} className="peek-svg-big" />
              <div style={{ fontSize: '1.08rem', fontWeight: 900, marginTop: 8 }}>
                {myPendingPeek.card.name}
              </div>
              <div className={`gallery-tag tag-${myPendingPeek.card.direction}`} style={{ fontSize: '0.86rem' }}>
                真實效果：{myPendingPeek.card.description}
              </div>
            </div>

            <div style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: 8, color: '#5c3621' }}>
              🗣️ 你要怎麼向大家形容這張牌？（可說實話，也可以撒謊！）
            </div>
            <div className="bluff-list">
              {BLUFF_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  className={`btn ${opt.id === myPendingPeek.card.direction ? 'btn-green' : opt.id === 'silent' ? 'btn-outline' : 'btn-dark'}`}
                  onClick={() => handleFinishPeek(opt.id)}
                >
                  {opt.label}
                  {opt.id === myPendingPeek.card.direction && '（實話）'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top HUD */}
      <header className="game-header">
        <div className="game-header-left">
          <span className="pill-info">房號 {roomState.code}</span>
          <span className="pill-info">
            {roomState.isTiebreaker ? `⚔️ 平手決鬥 R${roomState.round}` : `第 ${roomState.round} 回合`}
          </span>
          {roomState.holdTriggered && !isReveal && (
            <span className="pill-alert">
              😖 {roomState.holdCallerName} 喊了憋住！只能上廁所或憋住
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="icon-btn" onClick={toggleMute} title="音效開關">
            {soundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button className="icon-btn" onClick={() => setShowRules(true)}>
            <BookOpen size={15} /> 規則
          </button>
          <button className="icon-btn" onClick={handleLeaveRoom}>
            <LogOut size={15} />
          </button>
        </div>
      </header>

      {/* Players Score Strip */}
      <div className="players-strip">
        {roomState.players.map((p) => {
          const active = roomState.phase === 'playing' && roomState.currentTurnPlayerId === p.id;
          return (
            <div
              key={p.id}
              className={`p-chip ${active ? 'active-turn' : ''} ${p.eliminated ? 'eliminated' : ''}`}
            >
              <div className="p-chip-top">
                <PlayerAvatarSVG avatarId={p.avatarId} size={34} />
                <div>
                  <div className="p-chip-name">
                    {p.name} {p.id === myPlayerId ? '(你)' : ''}
                  </div>
                  <div className="p-chip-status">
                    {p.eliminated
                      ? '👻 已淘汰（可偷看撒謊）'
                      : p.roundAction === 'urinal'
                        ? `🚽 已佔 #${p.urinalIndex + 1} 小便斗`
                        : p.roundAction === 'hold'
                          ? '😖 選擇憋住'
                          : active
                            ? '⏳ 思考中...'
                            : '等待行動'}
                  </div>
                </div>
              </div>
              <div className="p-chip-scores">
                <span className="score-safe">🛡️ {p.safePoints}/3</span>
                <span className="score-pee">💦 {p.peePoints}/3</span>
              </div>
              {p.lastSpeech && <div className="speech-bubble">💬 {p.lastSpeech.text}</div>}
            </div>
          );
        })}
      </div>

      {/* Turn Banner */}
      <div className={`turn-banner ${isMyTurn ? 'my-turn' : ''}`}>
        {isReveal ? (
          <span>🔔 本回合所有牛仔牌已翻開！查看誰安全上廁所、誰被噴得滿身濕！</span>
        ) : isMyTurn ? (
          me?.eliminated ? (
            <span>👻 輪到你的幽靈回合！你可以偷看一張牌並對場上玩家撒謊搗亂！</span>
          ) : (
            <span>🤠 輪到你了！請從下方選擇一個行動</span>
          )
        ) : (
          <span>⏳ 目前輪到 <strong>{currentTurnPlayer?.name}</strong> 行動...</span>
        )}
      </div>

      {/* Main Restroom Stage */}
      <div className="stage-scroll">
        <div className="stage-row">
          {/* Left Anchor: Cactus */}
          <div className="anchor-col">
            <CactusAnchorSVG />
          </div>

          {/* Alternating Cowboy Cards & Player Urinals */}
          {roomState.cards.map((slot, idx) => {
            const urinal = roomState.urinals[idx]; // exists for idx < cards.length - 1
            const occupiedPlayer = urinal?.playerId
              ? roomState.players.find((p) => p.id === urinal.playerId)
              : null;

            const isSwapFlash =
              roomState.lastEvent?.type === 'swap' &&
              (roomState.lastEvent.indexA === slot.index || roomState.lastEvent.indexB === slot.index);

            const canSelectCard =
              isMyTurn &&
              ((actionMode === 'peek') || (actionMode === 'swap' && !slot.locked));

            const canSelectUrinal =
              isMyTurn && actionMode === 'urinal' && urinal && !occupiedPlayer;

            return (
              <React.Fragment key={slot.index}>
                {/* Cowboy Card */}
                <div className="card-col">
                  <div className="slot-index">牛仔牌 #{slot.index + 1}</div>
                  <button
                    className={[
                      'card-btn',
                      canSelectCard ? 'selectable' : '',
                      actionMode === 'peek' && isMyTurn ? 'mode-peek' : '',
                      actionMode === 'swap' && isMyTurn && !slot.locked ? 'mode-swap' : '',
                      swapFirstIdx === slot.index ? 'swap-selected' : '',
                      isSwapFlash ? 'event-flash' : ''
                    ].join(' ')}
                    onClick={() => handleCardClick(slot)}
                    disabled={!canSelectCard}
                  >
                    <CowboyCardSVG card={slot.card} faceUp={slot.revealed} />
                    {slot.locked && <span className="lock-badge">🔒 鎖定</span>}
                  </button>
                  {slot.lastClaim && !isReveal && (
                    <div className="claim-tag">
                      {slot.lastClaim.playerName}：{slot.lastClaim.short}
                    </div>
                  )}
                  {isReveal && slot.card && (
                    <div className="claim-tag">{slot.card.name}</div>
                  )}
                </div>

                {/* Urinal between cards */}
                {urinal && (
                  <div className="urinal-col">
                    <div className="slot-index">小便斗 #{urinal.index + 1}</div>
                    <button
                      className={[
                        'urinal-btn',
                        canSelectUrinal ? 'selectable mode-urinal' : ''
                      ].join(' ')}
                      onClick={() => handleUrinalClick(urinal)}
                      disabled={!canSelectUrinal}
                    >
                      <UrinalSlotSVG
                        occupiedPlayer={occupiedPlayer}
                        hits={urinal.hits}
                        revealed={isReveal}
                        leftHit={urinal.leftHit}
                        rightHit={urinal.rightHit}
                      />
                      {occupiedPlayer && (
                        <div className="urinal-avatar-overlay">
                          <PlayerAvatarSVG avatarId={occupiedPlayer.avatarId} size={46} />
                        </div>
                      )}
                    </button>
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* Right Anchor: Snake */}
          <div className="anchor-col">
            <SnakeAnchorSVG />
          </div>
        </div>
      </div>

      {/* Reveal Results Panel OR Action Dock */}
      {isReveal ? (
        <div className="reveal-panel">
          <div className="panel-title">
            <span>📊 第 {roomState.round} 回合計分結算</span>
            {roomState.winners.length > 0 && (
              <span style={{ color: '#b83b2d' }}>🏆 勝負已分！</span>
            )}
          </div>
          <div className="reveal-grid">
            {roomState.roundResults.map((res) => (
              <div
                key={res.playerId}
                className={`reveal-item ${res.deltaSafe > 0 ? 'good' : res.deltaPee > 0 ? 'bad' : ''}`}
              >
                <PlayerAvatarSVG avatarId={res.avatarId} size={38} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: '0.92rem' }}>
                    {res.playerName}
                    {res.deltaSafe > 0 && <span style={{ color: '#2e7d32' }}> (+{res.deltaSafe} 🛡️)</span>}
                    {res.deltaPee > 0 && <span style={{ color: '#c62828' }}> (+{res.deltaPee} 💦)</span>}
                    {res.newlyEliminated && <span> 💀 淘汰！</span>}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#5c4333' }}>{res.detail}</div>
                </div>
              </div>
            ))}
          </div>

          {isHost ? (
            <button
              className="btn btn-primary btn-block"
              onClick={() => socket.emit('next_round', {})}
            >
              {roomState.winners.length > 0
                ? '🏆 查看最終頒獎台'
                : roomState.isTiebreaker
                  ? '⚔️ 進入平手決鬥回合！'
                  : '➡️ 進入下一回合'}
            </button>
          ) : (
            <div style={{ textAlign: 'center', fontWeight: 800, color: '#6b472a' }}>
              等待房主點擊進入下一回合...
            </div>
          )}
        </div>
      ) : (
        <div className="action-dock">
          {me?.eliminated ? (
            <div className="action-buttons" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <button
                className={`btn btn-gold ${actionMode === 'peek' ? 'action-btn-active' : ''}`}
                disabled={!isMyTurn || roomState.holdTriggered}
                onClick={() => setActionMode(actionMode === 'peek' ? null : 'peek')}
              >
                👀 幽靈偷看並撒謊
              </button>
              <button
                className="btn btn-dark"
                disabled={!isMyTurn}
                onClick={handleGhostPass}
              >
                👻 跳過觀戰
              </button>
            </div>
          ) : (
            <div className="action-buttons">
              <button
                className={`btn btn-gold ${actionMode === 'peek' ? 'action-btn-active' : ''}`}
                disabled={!isMyTurn || roomState.holdTriggered}
                onClick={() => {
                  setSwapFirstIdx(null);
                  setActionMode(actionMode === 'peek' ? null : 'peek');
                }}
              >
                👀 偷看
              </button>

              <button
                className={`btn btn-dark ${actionMode === 'swap' ? 'action-btn-active' : ''}`}
                disabled={!isMyTurn || roomState.holdTriggered || unlockedCount < 2}
                onClick={() => {
                  setSwapFirstIdx(null);
                  setActionMode(actionMode === 'swap' ? null : 'swap');
                }}
              >
                🔄 換位
              </button>

              <button
                className={`btn btn-green ${actionMode === 'urinal' ? 'action-btn-active' : ''}`}
                disabled={!isMyTurn || !hasEmptyUrinal}
                onClick={() => {
                  setSwapFirstIdx(null);
                  setActionMode(actionMode === 'urinal' ? null : 'urinal');
                }}
              >
                🚽 上廁所
              </button>

              <button
                className="btn btn-primary"
                disabled={!isMyTurn}
                onClick={handleHoldIt}
              >
                😖 憋住！
              </button>
            </div>
          )}

          {isMyTurn && actionMode && (
            <div className="mode-hint">
              <span>
                {actionMode === 'peek' && '👆 請點選上方任意一張「牛仔牌」進行私密偷看'}
                {actionMode === 'swap' &&
                  (swapFirstIdx === null
                    ? '👆 請點選第 1 張未被鎖定的「牛仔牌」'
                    : `👆 已選第 ${swapFirstIdx + 1} 張，請再點選第 2 張要交換的牌`)}
                {actionMode === 'urinal' && '👆 請點選上方任一個空的「小便斗」霸佔位置（將鎖定左右兩張牌）'}
              </span>
              <button
                className="icon-btn"
                onClick={() => {
                  setActionMode(null);
                  setSwapFirstIdx(null);
                }}
              >
                取消
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lower Panel: Event Log & Chat */}
      <div className="lower-grid">
        <div className="feed-box">
          <div className="feed-title">📜 廁所戰況紀錄</div>
          <div className="feed-scroll">
            {roomState.logs.map((log) => (
              <div key={log.id} className="log-line">
                • {log.text}
              </div>
            ))}
          </div>
        </div>

        <div className="feed-box">
          <div className="feed-title">💬 西部酒館嘴砲區</div>
          <div className="feed-scroll">
            {roomState.chatMessages.length === 0 ? (
              <div style={{ color: '#8f7765' }}>還沒人發言，快來唬爛對手吧！</div>
            ) : (
              roomState.chatMessages.map((m) => (
                <div key={m.id} className="log-line">
                  <strong style={{ color: '#ffd166' }}>{m.playerName}：</strong>
                  {m.text}
                </div>
              ))
            )}
          </div>
          <form className="chat-form" onSubmit={handleSendChat}>
            <input
              className="chat-input"
              placeholder="輸入訊息或嘴砲..."
              maxLength={80}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
            />
            <button type="submit" className="icon-btn" aria-label="發送">
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
