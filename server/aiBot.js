import { BLUFF_OPTIONS } from '../shared/cards.js';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function chooseBluffForCard(cardObj, isEliminated) {
  const roll = Math.random();
  // Eliminated ghosts love to lie!
  const truthChance = isEliminated ? 0.35 : 0.55;
  const silentChance = isEliminated ? 0.1 : 0.2;

  if (roll < truthChance) {
    return cardObj.direction; // 'cactus' | 'snake' | 'both' | 'safe'
  }
  if (roll < truthChance + silentChance) {
    return 'silent';
  }
  // Pick a lie!
  const lies = ['cactus', 'snake', 'both', 'safe'].filter((d) => d !== cardObj.direction);
  return pickRandom(lies);
}

/**
 * Evaluates empty urinals using the bot's private memory.
 * Returns array sorted best-to-worst: { urinalIndex, score, knownHits, unknownCount }
 */
function evaluateEmptyUrinals(room, botId) {
  const mem = room.aiMemory.get(botId) || new Map();
  const candidates = [];

  for (let u = 0; u < room.urinals.length; u++) {
    if (room.urinals[u].playerId !== null) continue;
    const left = mem.get(u);
    const right = mem.get(u + 1);

    let knownHits = 0;
    let unknownCount = 0;
    if (left) {
      if (left.hitsRight) knownHits += 1;
    } else {
      unknownCount += 1;
    }
    if (right) {
      if (right.hitsLeft) knownHits += 1;
    } else {
      unknownCount += 1;
    }

    // Score: 100 = confirmed safe, 50 = 1 safe + 1 unknown, 25 = 2 unknown, -50 = 1 hit, -100 = 2 hits
    let score = 0;
    if (knownHits === 0 && unknownCount === 0) score = 100;
    else if (knownHits === 0 && unknownCount === 1) score = 55;
    else if (knownHits === 0 && unknownCount === 2) score = 25;
    else if (knownHits === 1) score = -50;
    else score = -100;

    candidates.push({ urinalIndex: u, score, knownHits, unknownCount });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates;
}

/**
 * Computes and executes one AI bot turn step.
 * Returns { action, delayMs } or null if not a bot's turn.
 */
export function runBotDecision(room) {
  if (room.phase !== 'playing') return null;
  const bot = room.getCurrentPlayer();
  if (!bot || !bot.isBot) return null;

  // If bot already peeked and is waiting to announce/bluff
  if (room.pendingPeek && room.pendingPeek.playerId === bot.id) {
    const mem = room.aiMemory.get(bot.id);
    const cardObj = mem?.get(room.pendingPeek.cardIndex);
    const claimId = cardObj ? chooseBluffForCard(cardObj, bot.eliminated) : 'silent';
    room.finishPeek(bot.id, claimId);
    return { action: 'finishPeek', claimId };
  }

  // Eliminated ghost bot
  if (bot.eliminated) {
    if (room.holdTriggered || Math.random() < 0.3) {
      room.performGhostPass(bot.id);
      return { action: 'ghostPass' };
    }
    const idx = Math.floor(Math.random() * room.cards.length);
    room.performPeek(bot.id, idx);
    return { action: 'peek', cardIndex: idx };
  }

  const mem = room.aiMemory.get(bot.id) || new Map();
  const emptyUrinals = evaluateEmptyUrinals(room, bot.id);

  // No empty urinals left -> must Hold It
  if (emptyUrinals.length === 0) {
    room.performHoldIt(bot.id);
    return { action: 'hold' };
  }

  const bestUrinal = emptyUrinals[0];

  // If Hold It has already been triggered, bot can ONLY claim urinal or Hold It
  if (room.holdTriggered) {
    if (bestUrinal.score >= 50) {
      room.performClaimUrinal(bot.id, bestUrinal.urinalIndex);
      return { action: 'urinal', urinalIndex: bestUrinal.urinalIndex };
    }
    if (bestUrinal.score > 0 && Math.random() < 0.65) {
      room.performClaimUrinal(bot.id, bestUrinal.urinalIndex);
      return { action: 'urinal', urinalIndex: bestUrinal.urinalIndex };
    }
    // All known bad or nervous -> Hold It!
    room.performHoldIt(bot.id);
    return { action: 'hold' };
  }

  // Normal turn (Hold It not yet triggered):
  // 1. If bot found a 100% confirmed safe urinal -> grab it!
  if (bestUrinal.score === 100 && Math.random() < 0.85) {
    room.performClaimUrinal(bot.id, bestUrinal.urinalIndex);
    return { action: 'urinal', urinalIndex: bestUrinal.urinalIndex };
  }

  // 2. If all empty urinals are known to be dangerous -> Hold It to trap others!
  if (emptyUrinals.every((u) => u.knownHits >= 1)) {
    room.performHoldIt(bot.id);
    return { action: 'hold' };
  }

  // 3. Gather unknown cards (prefer cards adjacent to empty urinals)
  const unknownPriority = [];
  const unknownAny = [];
  for (let i = 0; i < room.cards.length; i++) {
    if (!mem.has(i)) {
      unknownAny.push(i);
      const touchesEmpty =
        (i > 0 && room.urinals[i - 1]?.playerId === null) ||
        (i < room.urinals.length && room.urinals[i]?.playerId === null);
      if (touchesEmpty) unknownPriority.push(i);
    }
  }

  // 4. Unlocked cards for swapping
  const unlockedIndices = room.cards.filter((c) => !c.locked).map((c) => c.index);

  const roll = Math.random();

  // Prefer peeking if bot knows fewer than 2 cards
  if (unknownPriority.length > 0 && (mem.size < 2 || roll < 0.48)) {
    const idx = pickRandom(unknownPriority);
    room.performPeek(bot.id, idx);
    return { action: 'peek', cardIndex: idx };
  }

  // Sometimes swap to cause chaos or move a hazard
  if (unlockedIndices.length >= 2 && roll < 0.68) {
    const a = pickRandom(unlockedIndices);
    const others = unlockedIndices.filter((x) => x !== a);
    const b = pickRandom(others);
    room.performSwap(bot.id, a, b);
    return { action: 'swap', a, b };
  }

  // Claim a decent urinal
  if (bestUrinal.score >= 25 && roll < 0.9) {
    room.performClaimUrinal(bot.id, bestUrinal.urinalIndex);
    return { action: 'urinal', urinalIndex: bestUrinal.urinalIndex };
  }

  // Fallback: peek if any unknown, else hold
  if (unknownAny.length > 0 && Math.random() < 0.5) {
    const idx = pickRandom(unknownAny);
    room.performPeek(bot.id, idx);
    return { action: 'peek', cardIndex: idx };
  }

  room.performHoldIt(bot.id);
  return { action: 'hold' };
}
