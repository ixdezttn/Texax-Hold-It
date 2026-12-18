// Shared card definitions for 決戰小便斗 (Texas Hold It)
// Exact 13 Cowboy Cards from the physical game:
// - 4 Pee toward Snake (Right)
// - 4 Pee toward Cactus (Left)
// - 1 Fart Both Directions (Cactus & Snake)
// - 4 Safe

export const COWBOY_CARDS = [
  // === 4x Pee toward SNAKE (Right) ===
  {
    id: 'poncho_snake',
    name: '斗篷槍手',
    direction: 'snake', // hits right neighbor
    hazard: 'pee',
    hitsLeft: false,
    hitsRight: true,
    description: '朝毒蛇方向小便'
  },
  {
    id: 'bandit_snake',
    name: '蒙面悍匪',
    direction: 'snake',
    hazard: 'pee',
    hitsLeft: false,
    hitsRight: true,
    description: '朝毒蛇方向小便'
  },
  {
    id: 'sombrero_snake',
    name: '寬帽大盜',
    direction: 'snake',
    hazard: 'pee',
    hitsLeft: false,
    hitsRight: true,
    description: '朝毒蛇方向小便'
  },
  {
    id: 'ten_gallon_snake',
    name: '高帽老警長',
    direction: 'snake',
    hazard: 'pee',
    hitsLeft: false,
    hitsRight: true,
    description: '朝毒蛇方向小便'
  },

  // === 4x Pee toward CACTUS (Left) ===
  {
    id: 'drunk_cactus',
    name: '醉酒牛仔',
    direction: 'cactus', // hits left neighbor
    hazard: 'pee',
    hitsLeft: true,
    hitsRight: false,
    description: '朝仙人掌方向小便'
  },
  {
    id: 'banker_cactus',
    name: '咬錢富豪',
    direction: 'cactus',
    hazard: 'pee',
    hitsLeft: true,
    hitsRight: false,
    description: '朝仙人掌方向小便'
  },
  {
    id: 'red_scarf_cactus',
    name: '紅巾游俠',
    direction: 'cactus',
    hazard: 'pee',
    hitsLeft: true,
    hitsRight: false,
    description: '朝仙人掌方向小便'
  },
  {
    id: 'cigar_cactus',
    name: '雪茄狂徒',
    direction: 'cactus',
    hazard: 'pee',
    hitsLeft: true,
    hitsRight: false,
    description: '朝仙人掌方向小便'
  },

  // === 1x Fart BOTH Directions ===
  {
    id: 'fart_both',
    name: '雙響屁王',
    direction: 'both',
    hazard: 'fart',
    hitsLeft: true,
    hitsRight: true,
    description: '朝仙人掌與毒蛇雙向放屁'
  },

  // === 4x SAFE ===
  {
    id: 'whistler_safe',
    name: '口哨牛仔',
    direction: 'safe',
    hazard: 'none',
    hitsLeft: false,
    hitsRight: false,
    description: '乖乖上廁所（安全）'
  },
  {
    id: 'undertaker_safe',
    name: '黑衣紳士',
    direction: 'safe',
    hazard: 'none',
    hitsLeft: false,
    hitsRight: false,
    description: '端莊上廁所（安全）'
  },
  {
    id: 'lady_safe',
    name: '淑女名媛',
    direction: 'safe',
    hazard: 'none',
    hitsLeft: false,
    hitsRight: false,
    description: '優雅如廁（安全）'
  },
  {
    id: 'monocle_tea_safe',
    name: '噴茶貴族',
    direction: 'safe',
    hazard: 'none',
    hitsLeft: false,
    hitsRight: false,
    description: '震驚噴茶但沒尿歪（安全）'
  }
];

export const PLAYER_AVATARS = [
  { id: 'billy', name: '紅帽比利', color: '#C84B31', accent: '#F2C14E', hat: '#8B2E1E' },
  { id: 'wyatt', name: '藍衫懷特', color: '#2B5B84', accent: '#E8D5B7', hat: '#1B3B59' },
  { id: 'jesse', name: '黃金傑西', color: '#D49A2A', accent: '#5A3A1A', hat: '#9C6B14' },
  { id: 'sam', name: '荒野山姆', color: '#3B7A57', accent: '#E3C565', hat: '#234D36' },
  { id: 'annie', name: '紫影安妮', color: '#7B4B94', accent: '#F5D6E6', hat: '#4E2C61' },
  { id: 'clint', name: '落日克林', color: '#B85D19', accent: '#F4DFC8', hat: '#6E350B' }
];

export const BLUFF_OPTIONS = [
  { id: 'cactus', label: '這張朝 🌵 仙人掌噴尿！', short: '朝 🌵 仙人掌' },
  { id: 'snake', label: '這張朝 🐍 毒蛇噴尿！', short: '朝 🐍 毒蛇' },
  { id: 'both', label: '危險！這張是 💨 雙向放屁王！', short: '💨 雙向放屁' },
  { id: 'safe', label: '放心！這張完全 🛡️ 安全！', short: '🛡️ 完全安全' },
  { id: 'silent', label: '（神秘一笑，什麼都不說）', short: '保持沉默' }
];
