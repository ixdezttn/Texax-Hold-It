import crypto from 'crypto';
import { COWBOY_CARDS, PLAYER_AVATARS, BLUFF_OPTIONS } from '../shared/cards.js';

const BOT_NAMES = ['神槍傑克', '快手漢克', '獨眼喬伊', '沙漠老麥', '酒館蘿絲', '荒野比爾'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateRoomCode(existingCodes) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (existingCodes.has(code));
  return code;
}

export function getCardById(cardId) {
  return COWBOY_CARDS.find((c) => c.id === cardId);
}

export class GameRoom {
  constructor(code, hostName, hostSocketId) {
    this.code = code;
    this.phase = 'lobby'; // lobby | playing | reveal | gameover
    this.round = 0;
    this.players = [];
    this.starterIndex = 0;
    this.currentTurnIndex = 0;
    this.holdTriggered = false;
    this.holdCallerName = null;
    this.pendingPeek = null; // { playerId, cardIndex }
    this.cards = [];
    this.urinals = [];
    this.isTiebreaker = false;
    this.winners = [];
    this.roundResults = [];
    this.logs = [];
    this.chatMessages = [];
    this.lastEvent = null;
    this.aiMemory = new Map(); // botId -> Map<slotIndex, cardObj>
    this.createdAt = Date.now();
    this.updatedAt = Date.now();

    const host = this.addPlayer(hostName, hostSocketId, false);
    this.hostId = host.id;
  }

  touch() {
    this.updatedAt = Date.now();
  }

  getAvailableAvatarId() {
    const used = new Set(this.players.map((p) => p.avatarId));
    const free = PLAYER_AVATARS.find((a) => !used.has(a.id));
    return free ? free.id : PLAYER_AVATARS[0].id;
  }

  addPlayer(name, socketId, isBot = false) {
    if (this.players.length >= 6) {
      throw new Error('房間已滿（最多 6 人）');
    }
    if (this.phase !== 'lobby') {
      throw new Error('遊戲已經開始，無法加入');
    }

    const cleanName = (name || '').trim().slice(0, 12) || (isBot ? this.pickBotName() : `牛仔${this.players.length + 1}`);
    const player = {
      id: crypto.randomUUID(),
      token: crypto.randomUUID(),
      socketId: isBot ? null : socketId,
      name: cleanName,
      avatarId: this.getAvailableAvatarId(),
      isBot,
      connected: true,
      safePoints: 0,
      peePoints: 0,
      eliminated: false,
      inDuel: false,
      roundAction: null, // null | 'urinal' | 'hold'
      urinalIndex: null,
      lastSpeech: null
    };
    this.players.push(player);
    this.addLog(`${player.name}${isBot ? '（AI）' : ''} 走進了西部酒館廁所`);
    this.touch();
    return player;
  }

  pickBotName() {
    const used = new Set(this.players.map((p) => p.name));
    const free = BOT_NAMES.find((n) => !used.has(n));
    return free || `AI牛仔${this.players.length + 1}`;
  }

  removePlayer(playerId) {
    const idx = this.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return;
    const removed = this.players[idx];
    this.players.splice(idx, 1);
    this.aiMemory.delete(playerId);
    this.addLog(`${removed.name} 離開了房間`);
    if (this.hostId === playerId) {
      const nextHuman = this.players.find((p) => !p.isBot);
      this.hostId = nextHuman ? nextHuman.id : (this.players[0]?.id || null);
    }
    this.touch();
  }

  selectAvatar(playerId, avatarId) {
    if (this.phase !== 'lobby') return;
    const valid = PLAYER_AVATARS.some((a) => a.id === avatarId);
    if (!valid) return;
    const taken = this.players.some((p) => p.avatarId === avatarId && p.id !== playerId);
    if (taken) throw new Error('這個牛仔已經被別人選走了');
    const player = this.players.find((p) => p.id === playerId);
    if (player) {
      player.avatarId = avatarId;
      this.touch();
    }
  }

  addLog(text) {
    this.logs.unshift({ id: crypto.randomUUID(), text, time: Date.now() });
    if (this.logs.length > 35) this.logs.pop();
  }

  addChat(playerId, text) {
    const player = this.players.find((p) => p.id === playerId);
    if (!player) return;
    const clean = (text || '').trim().slice(0, 80);
    if (!clean) return;
    const msg = {
      id: crypto.randomUUID(),
      playerId: player.id,
      playerName: player.name,
      avatarId: player.avatarId,
      text: clean,
      time: Date.now()
    };
    this.chatMessages.push(msg);
    if (this.chatMessages.length > 50) this.chatMessages.shift();
    player.lastSpeech = { text: clean, time: Date.now() };
    this.touch();
    return msg;
  }

  startGame() {
    if (this.players.length < 2) {
      throw new Error('至少需要 2 位玩家（可新增 AI 機器人）才能開始');
    }
    this.round = 0;
    this.isTiebreaker = false;
    this.winners = [];
    this.roundResults = [];
    this.logs = [];
    this.starterIndex = Math.floor(Math.random() * this.players.length);

    for (const p of this.players) {
      p.safePoints = 0;
      p.peePoints = 0;
      p.eliminated = false;
      p.inDuel = false;
      p.roundAction = null;
      p.urinalIndex = null;
      p.lastSpeech = null;
    }

    this.addLog('🤠 決戰小便斗正式開打！目標：獲得 3 點安全點數，避開 3 點小便點數！');
    this.startNewRound(true);
  }

  getActiveCompetitors() {
    if (this.isTiebreaker) {
      return this.players.filter((p) => !p.eliminated && p.inDuel);
    }
    return this.players.filter((p) => !p.eliminated);
  }

  startNewRound(isFirstRound = false) {
    this.round += 1;
    this.phase = 'playing';
    this.holdTriggered = false;
    this.holdCallerName = null;
    this.pendingPeek = null;
    this.roundResults = [];
    this.aiMemory.clear();

    for (const p of this.players) {
      p.roundAction = null;
      p.urinalIndex = null;
      p.lastSpeech = null;
    }

    const competitors = this.getActiveCompetitors();
    const count = competitors.length;
    const urinalCount = Math.max(1, count - 1);
    const cardCount = urinalCount + 1;

    const shuffledDeck = shuffle(COWBOY_CARDS).slice(0, cardCount);
    this.cards = shuffledDeck.map((c, idx) => ({
      index: idx,
      cardId: c.id,
      locked: false,
      lastClaim: null
    }));

    this.urinals = Array.from({ length: urinalCount }, (_, idx) => ({
      index: idx,
      playerId: null,
      hits: 0,
      leftHit: false,
      rightHit: false
    }));

    // Rotate starter clockwise to next eligible competitor
    if (!isFirstRound) {
      this.starterIndex = (this.starterIndex + 1) % this.players.length;
    }
    let tries = 0;
    while (tries < this.players.length) {
      const candidate = this.players[this.starterIndex];
      const eligible = !candidate.eliminated && (!this.isTiebreaker || candidate.inDuel);
      if (eligible) break;
      this.starterIndex = (this.starterIndex + 1) % this.players.length;
      tries++;
    }

    this.currentTurnIndex = this.starterIndex;
    const starter = this.players[this.currentTurnIndex];

    if (this.isTiebreaker) {
      this.addLog(`⚔️ 平手決鬥第 ${this.round} 回合！由 ${starter.name} 先手！`);
    } else {
      this.addLog(`🚽 第 ${this.round} 回合開始（${urinalCount} 個小便斗），由 ${starter.name} 先手！`);
    }

    this.lastEvent = { type: 'new_round', round: this.round, time: Date.now() };
    this.touch();
  }

  getCurrentPlayer() {
    return this.players[this.currentTurnIndex] || null;
  }

  canPlayerActThisTurn(player) {
    if (!player) return false;
    if (this.isTiebreaker) {
      // In tiebreaker duel, only duelists who haven't committed act
      return !player.eliminated && player.inDuel && player.roundAction === null;
    }
    if (!player.eliminated) {
      return player.roundAction === null;
    }
    // Eliminated players can STILL peek & bluff on their turn as long as Hold It hasn't been triggered!
    return !this.holdTriggered;
  }

  allCompetitorsDone() {
    const competitors = this.getActiveCompetitors();
    return competitors.every((p) => p.roundAction !== null);
  }

  advanceTurn() {
    if (this.allCompetitorsDone()) {
      this.resolveRound();
      return;
    }

    const total = this.players.length;
    for (let step = 1; step <= total; step++) {
      const nextIdx = (this.currentTurnIndex + step) % total;
      if (this.canPlayerActThisTurn(this.players[nextIdx])) {
        this.currentTurnIndex = nextIdx;
        this.touch();
        return;
      }
    }

    // Fallback if nobody can act
    this.resolveRound();
  }

  // Action 1: Peek at a card (step 1: reveal to player privately)
  performPeek(playerId, cardIndex) {
    if (this.phase !== 'playing') throw new Error('目前不是行動階段');
    const current = this.getCurrentPlayer();
    if (!current || current.id !== playerId) throw new Error('還沒輪到你');
    if (this.pendingPeek) throw new Error('請先完成目前的偷看聲明');
    if (this.holdTriggered) throw new Error('有人大喊「憋住」了！現在只能選上廁所或憋住');
    if (cardIndex < 0 || cardIndex >= this.cards.length) throw new Error('無效的牛仔牌位置');

    const slot = this.cards[cardIndex];
    const cardObj = getCardById(slot.cardId);

    this.pendingPeek = { playerId, cardIndex };
    this.lastEvent = {
      type: 'peek',
      playerId,
      playerName: current.name,
      cardIndex,
      time: Date.now()
    };

    // Record in AI memory if bot
    if (current.isBot) {
      if (!this.aiMemory.has(current.id)) this.aiMemory.set(current.id, new Map());
      this.aiMemory.get(current.id).set(cardIndex, cardObj);
    }

    this.addLog(`👀 ${current.name}${current.eliminated ? '（已淘汰幽靈）' : ''} 偷看了第 ${cardIndex + 1} 張牛仔牌`);
    this.touch();
    return { cardIndex, card: cardObj };
  }

  // Action 1 (step 2): Announce/Bluff after peeking & end turn
  finishPeek(playerId, claimId) {
    if (this.phase !== 'playing') throw new Error('目前不是行動階段');
    if (!this.pendingPeek || this.pendingPeek.playerId !== playerId) {
      throw new Error('沒有待確認的偷看動作');
    }
    const player = this.players.find((p) => p.id === playerId);
    const { cardIndex } = this.pendingPeek;
    const option = BLUFF_OPTIONS.find((o) => o.id === claimId) || BLUFF_OPTIONS[BLUFF_OPTIONS.length - 1];

    if (option.id !== 'silent') {
      this.cards[cardIndex].lastClaim = {
        playerName: player.name,
        claimId: option.id,
        short: option.short
      };
      player.lastSpeech = { text: `第${cardIndex + 1}張：${option.label}`, time: Date.now() };
      this.addLog(`💬 ${player.name} 宣稱第 ${cardIndex + 1} 張：「${option.short}」`);
    } else {
      player.lastSpeech = { text: option.label, time: Date.now() };
    }

    this.pendingPeek = null;
    this.advanceTurn();
  }

  // Eliminated player can choose to skip their ghost turn
  performGhostPass(playerId) {
    if (this.phase !== 'playing') throw new Error('目前不是行動階段');
    const current = this.getCurrentPlayer();
    if (!current || current.id !== playerId) throw new Error('還沒輪到你');
    if (!current.eliminated) throw new Error('存活玩家不能跳過回合');
    if (this.pendingPeek) throw new Error('請先完成偷看');

    this.addLog(`👻 ${current.name}（已淘汰）在旁竊笑觀戰`);
    this.advanceTurn();
  }

  // Action 2: Swap two unlocked cowboy cards
  performSwap(playerId, indexA, indexB) {
    if (this.phase !== 'playing') throw new Error('目前不是行動階段');
    const current = this.getCurrentPlayer();
    if (!current || current.id !== playerId) throw new Error('還沒輪到你');
    if (current.eliminated) throw new Error('已淘汰玩家只能偷看並撒謊');
    if (this.pendingPeek) throw new Error('請先完成目前的偷看聲明');
    if (this.holdTriggered) throw new Error('有人大喊「憋住」了！現在只能選上廁所或憋住');
    if (indexA === indexB) throw new Error('請選擇兩張不同的牛仔牌');
    if (
      indexA < 0 || indexA >= this.cards.length ||
      indexB < 0 || indexB >= this.cards.length
    ) {
      throw new Error('無效的牛仔牌位置');
    }
    if (this.cards[indexA].locked || this.cards[indexB].locked) {
      throw new Error('已被小便斗鎖定的牛仔牌不能換位');
    }

    // Swap cardId & lastClaim
    const tempCardId = this.cards[indexA].cardId;
    const tempClaim = this.cards[indexA].lastClaim;
    this.cards[indexA].cardId = this.cards[indexB].cardId;
    this.cards[indexA].lastClaim = this.cards[indexB].lastClaim;
    this.cards[indexB].cardId = tempCardId;
    this.cards[indexB].lastClaim = tempClaim;

    // Update all bots' memory of swapped positions
    for (const mem of this.aiMemory.values()) {
      const knownA = mem.get(indexA);
      const knownB = mem.get(indexB);
      if (knownB !== undefined) mem.set(indexA, knownB);
      else mem.delete(indexA);
      if (knownA !== undefined) mem.set(indexB, knownA);
      else mem.delete(indexB);
    }

    current.lastSpeech = { text: `交換了第 ${indexA + 1} 張與第 ${indexB + 1} 張！`, time: Date.now() };
    this.lastEvent = {
      type: 'swap',
      playerId,
      playerName: current.name,
      indexA,
      indexB,
      time: Date.now()
    };
    this.addLog(`🔄 ${current.name} 交換了第 ${indexA + 1} 張與第 ${indexB + 1} 張牛仔牌！`);
    this.advanceTurn();
  }

  // Action 3: Claim a urinal (locks adjacent cowboy cards)
  performClaimUrinal(playerId, urinalIndex) {
    if (this.phase !== 'playing') throw new Error('目前不是行動階段');
    const current = this.getCurrentPlayer();
    if (!current || current.id !== playerId) throw new Error('還沒輪到你');
    if (current.eliminated) throw new Error('已淘汰玩家無法上廁所');
    if (this.pendingPeek) throw new Error('請先完成目前的偷看聲明');
    if (urinalIndex < 0 || urinalIndex >= this.urinals.length) throw new Error('無效的小便斗位置');
    if (this.urinals[urinalIndex].playerId !== null) throw new Error('這個小便斗已經有人霸佔了');

    this.urinals[urinalIndex].playerId = current.id;
    current.roundAction = 'urinal';
    current.urinalIndex = urinalIndex;

    // Lock left and right neighbor cowboy cards
    this.cards[urinalIndex].locked = true;
    this.cards[urinalIndex + 1].locked = true;

    current.lastSpeech = { text: `霸佔了第 ${urinalIndex + 1} 號小便斗！`, time: Date.now() };
    this.lastEvent = {
      type: 'urinal',
      playerId,
      playerName: current.name,
      urinalIndex,
      time: Date.now()
    };
    this.addLog(`🚽 ${current.name} 衝進第 ${urinalIndex + 1} 號小便斗（鎖定第 ${urinalIndex + 1}、${urinalIndex + 2} 張牛仔牌）`);
    this.advanceTurn();
  }

  // Action 4: Hold It!
  performHoldIt(playerId) {
    if (this.phase !== 'playing') throw new Error('目前不是行動階段');
    const current = this.getCurrentPlayer();
    if (!current || current.id !== playerId) throw new Error('還沒輪到你');
    if (current.eliminated) throw new Error('已淘汰玩家無法選擇憋住');
    if (this.pendingPeek) throw new Error('請先完成目前的偷看聲明');

    const firstHold = !this.holdTriggered;
    current.roundAction = 'hold';
    current.urinalIndex = null;
    this.holdTriggered = true;
    if (firstHold) {
      this.holdCallerName = current.name;
    }

    current.lastSpeech = { text: '憋住！！Hold It！', time: Date.now() };
    this.lastEvent = {
      type: 'hold',
      playerId,
      playerName: current.name,
      firstHold,
      time: Date.now()
    };
    if (firstHold) {
      this.addLog(`😖 ${current.name} 大喊「憋住！」觸發回合倒數！其餘玩家只能上廁所或憋住！`);
    } else {
      this.addLog(`😖 ${current.name} 也選擇「憋住！」`);
    }
    this.advanceTurn();
  }

  // Reveal all cards and score the round
  resolveRound() {
    this.phase = 'reveal';
    this.pendingPeek = null;

    // Evaluate each urinal's hazards
    let hasSafeEmptyUrinal = false;
    for (let u = 0; u < this.urinals.length; u++) {
      const leftCard = getCardById(this.cards[u].cardId);
      const rightCard = getCardById(this.cards[u + 1].cardId);
      const leftHit = Boolean(leftCard.hitsRight);
      const rightHit = Boolean(rightCard.hitsLeft);
      const hits = (leftHit ? 1 : 0) + (rightHit ? 1 : 0);

      this.urinals[u].leftHit = leftHit;
      this.urinals[u].rightHit = rightHit;
      this.urinals[u].hits = hits;

      if (this.urinals[u].playerId === null && hits === 0) {
        hasSafeEmptyUrinal = true;
      }
    }

    const competitors = this.getActiveCompetitors();
    const results = [];

    for (const p of competitors) {
      let deltaSafe = 0;
      let deltaPee = 0;
      let outcome = '';
      let detail = '';

      if (p.roundAction === 'urinal') {
        const urinal = this.urinals[p.urinalIndex];
        if (urinal.hits === 0) {
          deltaSafe = 1;
          outcome = 'safe';
          detail = `第 ${p.urinalIndex + 1} 號小便斗完全安全！+1 安全點數`;
        } else if (urinal.hits === 1) {
          deltaPee = 1;
          outcome = 'hit1';
          detail = `慘遭隔壁波及一次！+1 小便點數`;
        } else {
          deltaPee = 2;
          outcome = 'hit2';
          detail = `慘遭左右夾擊雙重噴射！+2 小便點數`;
        }
      } else {
        // Hold It
        if (hasSafeEmptyUrinal) {
          deltaPee = 1;
          outcome = 'hold_wet';
          detail = `場上還有安全小便斗卻硬憋，憋不住尿濕自己！+1 小便點數`;
        } else {
          outcome = 'hold_safe';
          detail = `所有空小便斗都很危險，明智憋住全身而退！`;
        }
      }

      p.safePoints += deltaSafe;
      p.peePoints += deltaPee;

      let newlyEliminated = false;
      if (p.peePoints >= 3 && !p.eliminated) {
        p.eliminated = true;
        newlyEliminated = true;
        this.addLog(`💀 ${p.name} 累積 ${p.peePoints} 點小便點數，淋成落湯雞淘汰出局！（仍可偷看撒謊搗亂）`);
      }

      results.push({
        playerId: p.id,
        playerName: p.name,
        avatarId: p.avatarId,
        action: p.roundAction,
        urinalIndex: p.urinalIndex,
        deltaSafe,
        deltaPee,
        safePoints: p.safePoints,
        peePoints: p.peePoints,
        outcome,
        detail,
        newlyEliminated
      });
    }

    this.roundResults = results;
    this.lastEvent = { type: 'reveal', hasSafeEmptyUrinal, time: Date.now() };
    this.addLog(`🔔 第 ${this.round} 回合翻牌結算完成！`);

    // Check victory / tiebreaker conditions
    this.checkEndConditions();
    this.touch();
  }

  checkEndConditions() {
    const alive = this.players.filter((p) => !p.eliminated);

    // Case 1: Only 1 survivor left
    if (alive.length === 1) {
      this.winners = [alive[0]];
      this.addLog(`🏆 ${alive[0].name} 成為最後生還的牛仔，獲得勝利！`);
      return;
    }

    // Case 2: Everyone eliminated on the same turn (rare edge case)
    if (alive.length === 0) {
      const sorted = [...this.players].sort(
        (a, b) => b.safePoints - a.safePoints || a.peePoints - b.peePoints
      );
      const top = sorted[0];
      this.winners = sorted.filter(
        (p) => p.safePoints === top.safePoints && p.peePoints === top.peePoints
      );
      this.addLog(`🏆 所有牛仔同時陣亡！由分數最高的 ${this.winners.map((w) => w.name).join('、')} 獲勝！`);
      return;
    }

    // Case 3: In Tiebreaker Duel
    if (this.isTiebreaker) {
      const aliveDuelists = alive.filter((p) => p.inDuel);
      if (aliveDuelists.length === 1) {
        this.winners = [aliveDuelists[0]];
        this.addLog(`🏆 決鬥分出勝負！${aliveDuelists[0].name} 贏得最終勝利！`);
        return;
      }
      if (aliveDuelists.length === 0) {
        const duelists = this.players.filter((p) => p.inDuel);
        const maxSafe = Math.max(...duelists.map((p) => p.safePoints));
        this.winners = duelists.filter((p) => p.safePoints === maxSafe);
        this.addLog(`🏆 決鬥雙方同歸於盡，由 ${this.winners.map((w) => w.name).join('、')} 獲勝！`);
        return;
      }
      // Check if one duelist has strictly more safePoints
      const maxSafe = Math.max(...aliveDuelists.map((p) => p.safePoints));
      const leaders = aliveDuelists.filter((p) => p.safePoints === maxSafe);
      if (leaders.length === 1) {
        this.winners = [leaders[0]];
        this.addLog(`🏆 決鬥獲勝！${leaders[0].name} 以 ${leaders[0].safePoints} 點安全點數封王！`);
        return;
      }
      // Otherwise continue tiebreaker next round
      return;
    }

    // Case 4: Normal game — check 3+ safe points
    const reachedThree = alive.filter((p) => p.safePoints >= 3);
    if (reachedThree.length === 1) {
      this.winners = [reachedThree[0]];
      this.addLog(`🏆 ${reachedThree[0].name} 率先獲得 3 點安全點數，榮登西部膀胱王！`);
    } else if (reachedThree.length >= 2) {
      this.isTiebreaker = true;
      for (const p of this.players) {
        p.inDuel = reachedThree.some((r) => r.id === p.id);
      }
      this.addLog(
        `⚔️ 平手！${reachedThree.map((p) => p.name).join(' 與 ')} 同獲 3 點安全點數，下一回合進入一對一決鬥！`
      );
    }
  }

  proceedAfterReveal() {
    if (this.phase !== 'reveal') return;
    if (this.winners.length > 0) {
      this.phase = 'gameover';
      this.lastEvent = { type: 'gameover', time: Date.now() };
      this.touch();
    } else {
      this.startNewRound(false);
    }
  }

  returnToLobby() {
    this.phase = 'lobby';
    this.round = 0;
    this.isTiebreaker = false;
    this.winners = [];
    this.roundResults = [];
    this.cards = [];
    this.urinals = [];
    this.pendingPeek = null;
    this.holdTriggered = false;
    for (const p of this.players) {
      p.safePoints = 0;
      p.peePoints = 0;
      p.eliminated = false;
      p.inDuel = false;
      p.roundAction = null;
      p.urinalIndex = null;
      p.lastSpeech = null;
    }
    this.addLog('🏠 回到等待大廳，準備下一局！');
    this.touch();
  }

  // Produce sanitized state for a specific player (hiding unrevealed cards!)
  getStateForPlayer(viewerId) {
    const revealAll = this.phase === 'reveal' || this.phase === 'gameover';
    const peekingThisPlayer =
      this.pendingPeek && this.pendingPeek.playerId === viewerId
        ? this.pendingPeek.cardIndex
        : null;

    const publicCards = this.cards.map((slot) => {
      const showFace = revealAll || peekingThisPlayer === slot.index;
      return {
        index: slot.index,
        locked: slot.locked,
        lastClaim: slot.lastClaim,
        revealed: showFace,
        card: showFace ? getCardById(slot.cardId) : null
      };
    });

    const currentPlayer = this.getCurrentPlayer();

    return {
      code: this.code,
      hostId: this.hostId,
      phase: this.phase,
      round: this.round,
      isTiebreaker: this.isTiebreaker,
      holdTriggered: this.holdTriggered,
      holdCallerName: this.holdCallerName,
      currentTurnPlayerId: this.phase === 'playing' && currentPlayer ? currentPlayer.id : null,
      pendingPeek: this.pendingPeek
        ? {
            playerId: this.pendingPeek.playerId,
            cardIndex: this.pendingPeek.cardIndex,
            card: this.pendingPeek.playerId === viewerId
              ? getCardById(this.cards[this.pendingPeek.cardIndex].cardId)
              : null
          }
        : null,
      players: this.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatarId: p.avatarId,
        isBot: p.isBot,
        connected: p.connected,
        safePoints: p.safePoints,
        peePoints: p.peePoints,
        eliminated: p.eliminated,
        inDuel: p.inDuel,
        roundAction: p.roundAction,
        urinalIndex: p.urinalIndex,
        lastSpeech: p.lastSpeech
      })),
      cards: publicCards,
      urinals: this.urinals.map((u) => ({
        index: u.index,
        playerId: u.playerId,
        hits: revealAll ? u.hits : 0,
        leftHit: revealAll ? u.leftHit : false,
        rightHit: revealAll ? u.rightHit : false
      })),
      roundResults: this.roundResults,
      winners: this.winners.map((w) => ({
        id: w.id,
        name: w.name,
        avatarId: w.avatarId,
        safePoints: w.safePoints,
        peePoints: w.peePoints
      })),
      logs: this.logs,
      chatMessages: this.chatMessages,
      lastEvent: this.lastEvent
    };
  }
}
