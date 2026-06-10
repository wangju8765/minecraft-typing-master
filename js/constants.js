/* === Constants & Configuration === */

// All letters used in typing
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Digits and symbols that appear in curriculum lessons
const DIGITS = '0123456789'.split('');
// Shift-modified symbols (handled via e.key which correctly reports the produced character).
// Note: '-' and '=' are NOT in this list — they have dedicated e.code-fallback handlers in app.js.
const SYMBOLS = '!@#$%^&*()'.split('');

// All typeable characters across the full curriculum
const ALL_TYPEABLE = [...LETTERS, ...DIGITS, ...SYMBOLS, ';', ',', '.', '/', '-', '='];

// Keyboard layout (standard US QWERTY + number row)
const KEYBOARD_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/']
];

// Finger assignments: key → finger zone ID
// Finger IDs:
//   PL=pinky-left, RL=ring-left, ML=middle-left, IL=index-left
//   IR=index-right, MR=middle-right, RR=ring-right, PR=pinky-right
//   TH=thumb
const FINGER_MAP = {
  // Number row
  '1': 'PL', '2': 'RL', '3': 'ML', '4': 'IL', '5': 'IL',
  '6': 'IR', '7': 'IR', '8': 'MR', '9': 'RR', '0': 'PR',
  '-': 'PR', '=': 'PR',
  // Top row (letters)
  'Q': 'PL', 'W': 'RL', 'E': 'ML', 'R': 'IL', 'T': 'IL',
  'Y': 'IR', 'U': 'IR', 'I': 'MR', 'O': 'RR', 'P': 'PR',
  // Home row
  'A': 'PL', 'S': 'RL', 'D': 'ML', 'F': 'IL', 'G': 'IL',
  'H': 'IR', 'J': 'IR', 'K': 'MR', 'L': 'RR', ';': 'PR',
  // Bottom row
  'Z': 'PL', 'X': 'RL', 'C': 'ML', 'V': 'IL', 'B': 'IL',
  'N': 'IR', 'M': 'IR', ',': 'MR', '.': 'RR', '/': 'PR',
  // Shift symbols (same fingers as their base keys)
  '!': 'PL', '@': 'RL', '#': 'ML', '$': 'IL', '%': 'IL',
  '^': 'IR', '&': 'IR', '*': 'MR', '(': 'RR', ')': 'PR',
  '_': 'PR', '+': 'PR',
  // Thumb
  ' ': 'TH'
};

// Finger names (Chinese) for display
const FINGER_NAMES = {
  'PL': '左手小指', 'RL': '左手无名指', 'ML': '左手中指', 'IL': '左手食指',
  'IR': '右手食指', 'MR': '右手中指', 'RR': '右手无名指', 'PR': '右手小指',
  'TH': '拇指'
};

// Finger zone → CSS class suffix
const FINGER_ZONE_CLASS = {
  'PL': 'zone-pinky-l',   'RL': 'zone-ring-l',
  'ML': 'zone-middle-l',  'IL': 'zone-index-l',
  'IR': 'zone-index-r',   'MR': 'zone-middle-r',
  'RR': 'zone-ring-r',    'PR': 'zone-pinky-r',
  'TH': 'zone-thumb'
};

// Finger zone → color (matches keyboard key highlight tones)
const FINGER_COLORS = {
  'PL': '#C46060', 'RL': '#C47850', 'ML': '#B8A040', 'IL': '#78A840',
  'IR': '#50A098', 'MR': '#6078B8', 'RR': '#8868B8', 'PR': '#B86898',
  'TH': '#6A6A6A'
};

// Home row keys
const HOME_ROW_KEYS = new Set(['A', 'S', 'D', 'F', 'J', 'K', 'L', ';']);

// Block types for practice mode (rarity tiers)
const BLOCK_TYPES = [
  { id: 'dirt',    icon: '🟫', name: '泥土',   xp: 10 },
  { id: 'stone',   icon: '⬜', name: '石头',   xp: 20 },
  { id: 'coal',    icon: '⚫', name: '煤矿',   xp: 30 },
  { id: 'iron',    icon: '⚪', name: '铁矿',   xp: 50 },
  { id: 'gold',    icon: '🟡', name: '金矿',   xp: 100 },
  { id: 'diamond', icon: '💎', name: '钻石',   xp: 200 }
];

// Rarity weights for block spawning (higher level = better chances)
const BLOCK_RARITY_WEIGHTS = {
  dirt: 40, stone: 30, coal: 15, iron: 8, gold: 5, diamond: 2
};

// XP required per level (formula: level * 200)
function xpForLevel(level) { return level * 200; }

// BGM songs (chiptune melodies)
const SONGS = [
  // Song 0 — Minecraft theme (inspired by C418 "Calm1")
  {
    tempo: 0.6,
    notes: [
      // ── Phrase A: iconic C5-G4 fifth ──
      {f:523,l:1.5},{f:0,l:0.5},{f:392,l:1.5},{f:0,l:0.5},{f:523,l:1},{f:0,l:0.4},
      {f:392,l:0.6},{f:523,l:0.6},{f:392,l:0.6},{f:330,l:0.6},{f:294,l:0.8},{f:262,l:2.5},{f:0,l:0.8},
      // ── Phrase A': rising variation ──
      {f:523,l:1.5},{f:0,l:0.5},{f:392,l:1},{f:0,l:0.5},{f:523,l:0.6},{f:0,l:0.3},
      {f:659,l:0.8},{f:587,l:0.6},{f:523,l:0.6},{f:392,l:0.8},{f:440,l:0.8},{f:392,l:2.5},{f:0,l:0.8},
      // ── Phrase B: bridge, climbing ──
      {f:330,l:0.8},{f:392,l:0.8},{f:523,l:1.4},{f:494,l:0.6},{f:440,l:0.6},{f:392,l:0.8},
      {f:440,l:0.6},{f:392,l:0.6},{f:330,l:0.8},{f:294,l:0.8},{f:262,l:2.5},{f:0,l:0.8},
      // ── Phrase A'': climactic return ──
      {f:523,l:0.8},{f:587,l:0.8},{f:659,l:1.4},{f:587,l:0.6},{f:523,l:0.6},{f:392,l:1.2},
      {f:0,l:0.4},{f:392,l:0.8},{f:440,l:0.8},{f:392,l:0.8},{f:330,l:0.8},{f:262,l:3},{f:0,l:0.8},
      // ── Coda: gentle return home ──
      {f:523,l:1.5},{f:0,l:0.5},{f:392,l:1.5},{f:0,l:0.5},{f:523,l:0.6},{f:392,l:0.6},
      {f:330,l:0.8},{f:294,l:0.8},{f:262,l:4}
    ]
  },
  // Song 1 — Calm exploration (minor, mid-register)
  {
    tempo: 0.5,
    notes: [
      {f:294,l:1},{f:0,l:0.5},{f:330,l:1},{f:294,l:0.5},{f:262,l:1.5},{f:247,l:0.5},
      {f:220,l:2},{f:0,l:1},{f:262,l:1},{f:294,l:0.5},{f:330,l:1},{f:294,l:0.5},
      {f:262,l:1.5},{f:247,l:0.5},{f:220,l:2},{f:196,l:1},{f:220,l:2}
    ]
  },
  // Song 2 — Bright sparkle (higher register)
  {
    tempo: 0.45,
    notes: [
      {f:330,l:0.75},{f:0,l:0.25},{f:349,l:0.75},{f:0,l:0.25},{f:330,l:0.75},
      {f:294,l:0.75},{f:262,l:1.5},{f:0,l:0.5},{f:294,l:0.75},{f:0,l:0.25},
      {f:330,l:0.75},{f:294,l:0.75},{f:262,l:1.5},{f:247,l:0.75},{f:262,l:1.5},
      {f:0,l:0.5},{f:294,l:0.75},{f:330,l:0.75},{f:349,l:0.75},{f:330,l:0.75},
      {f:294,l:1.5},{f:262,l:1.5}
    ]
  },
  // Song 3 — Deep rumble (bass-heavy)
  {
    tempo: 0.55,
    notes: [
      {f:165,l:1},{f:196,l:1},{f:220,l:1},{f:247,l:1},{f:262,l:2},{f:0,l:0.5},
      {f:247,l:1},{f:220,l:1},{f:196,l:1},{f:165,l:2},{f:0,l:1},{f:165,l:1},
      {f:196,l:1},{f:220,l:1},{f:247,l:1},{f:262,l:2},{f:247,l:1},{f:220,l:1},
      {f:196,l:1},{f:165,l:3}
    ]
  },
  // Song 4 — Energetic major key (uptempo, high register)
  {
    tempo: 0.32,
    notes: [
      {f:523,l:0.5},{f:587,l:0.5},{f:659,l:0.75},{f:523,l:0.5},{f:659,l:0.75},{f:784,l:1},
      {f:0,l:0.5},{f:659,l:0.5},{f:587,l:0.5},{f:523,l:0.5},{f:494,l:0.75},{f:523,l:0.75},
      {f:440,l:1},{f:0,l:0.5},{f:392,l:0.5},{f:440,l:0.5},{f:523,l:0.75},{f:494,l:0.5},
      {f:440,l:0.75},{f:392,l:1},{f:0,l:0.5},{f:349,l:0.5},{f:392,l:0.5},{f:440,l:1.5}
    ]
  },
  // Song 5 — Mysterious ambient (sparse, long notes)
  {
    tempo: 0.7,
    notes: [
      {f:196,l:1.5},{f:0,l:0.5},{f:247,l:1},{f:0,l:0.5},{f:262,l:1.5},{f:0,l:0.5},
      {f:294,l:1},{f:0,l:1},{f:262,l:1.5},{f:0,l:0.5},{f:247,l:1},{f:0,l:0.5},
      {f:220,l:2},{f:0,l:1},{f:196,l:1},{f:220,l:1},{f:247,l:1},{f:196,l:2}
    ]
  },
  // Song 6 — Playful bounce (staccato, major feel)
  {
    tempo: 0.35,
    notes: [
      {f:440,l:0.5},{f:494,l:0.5},{f:523,l:0.75},{f:0,l:0.25},{f:440,l:0.5},
      {f:494,l:0.5},{f:523,l:0.75},{f:0,l:0.25},{f:587,l:0.5},{f:523,l:0.5},
      {f:494,l:0.5},{f:440,l:0.75},{f:392,l:0.5},{f:440,l:1},{f:0,l:0.5},
      {f:349,l:0.5},{f:392,l:0.5},{f:440,l:0.5},{f:494,l:0.5},{f:440,l:0.75},
      {f:392,l:0.5},{f:349,l:1},{f:0,l:0.5},{f:330,l:0.5},{f:349,l:0.5},{f:392,l:1}
    ]
  },
  // Song 7 — Epic adventure (rising melody, heroic)
  {
    tempo: 0.38,
    notes: [
      {f:262,l:0.75},{f:330,l:0.75},{f:392,l:1},{f:330,l:0.75},{f:392,l:0.75},
      {f:523,l:1.5},{f:0,l:0.5},{f:494,l:0.75},{f:440,l:0.75},{f:392,l:1},
      {f:330,l:0.75},{f:392,l:0.75},{f:440,l:1.5},{f:0,l:0.5},{f:392,l:0.75},
      {f:440,l:0.75},{f:494,l:1},{f:523,l:0.75},{f:494,l:0.75},{f:440,l:1},
      {f:392,l:0.75},{f:330,l:0.75},{f:262,l:2}
    ]
  },
  // Song 8 — Night lullaby (slow, gentle, descending)
  {
    tempo: 0.65,
    notes: [
      {f:349,l:1},{f:392,l:0.5},{f:440,l:1.5},{f:0,l:0.5},{f:349,l:1},
      {f:330,l:0.5},{f:294,l:1.5},{f:0,l:0.5},{f:262,l:1},{f:294,l:0.5},
      {f:330,l:1},{f:349,l:0.5},{f:392,l:1.5},{f:0,l:0.5},{f:349,l:1},
      {f:330,l:0.5},{f:294,l:1.5},{f:262,l:0.5},{f:294,l:2}
    ]
  }
];

// Achievement definitions
const ACHIEVEMENTS = {
  first_lesson:    { title: '🏆 初次挖矿',   text: '完成第一节课！',           icon: '⛏️' },
  five_lessons:    { title: '🏆 熟练矿工',   text: '完成 5 节课！',            icon: '⚒️' },
  all_lessons:     { title: '🏆 键盘大师',   text: '完成全部课程！',           icon: '👑' },
  perfect_lesson:  { title: '🏆 完美无缺',   text: '一节课 100% 准确率！',     icon: '💯' },
  combo_20:        { title: '🏆 连击达人',   text: '达成 20 连击！',           icon: '🔥' },
  combo_50:        { title: '🏆 连击之王',   text: '达成 50 连击！',           icon: '💥' },
  level_5:         { title: '🏆 初露锋芒',   text: '升到 5 级！',              icon: '⭐' },
  level_10:        { title: '🏆 经验丰富',   text: '升到 10 级！',             icon: '🌟' },
  wpm_20:          { title: '🏆 快手矿工',   text: '速度达到 20 WPM！',        icon: '⚡' },
  wpm_40:          { title: '🏆 闪电手指',   text: '速度达到 40 WPM！',        icon: '🌈' },
  boss_first:      { title: '🏆 Boss 猎手',  text: '击败第一个 Boss！',        icon: '⚔️' },
  boss_all:        { title: '🏆 屠龙勇士',   text: '击败所有 Boss！',          icon: '🐉' },
  streak_3_days:   { title: '🏆 坚持不懈',   text: '连续 3 天练习！',          icon: '📅' },
  streak_7_days:   { title: '🏆 习惯养成',   text: '连续 7 天练习！',          icon: '🏅' },
  total_1000:      { title: '🏆 千锤百炼',   text: '累计 1000 次正确击键！',   icon: '🔨' },
  total_10000:     { title: '🏆 万里挑一',   text: '累计 10000 次正确击键！',  icon: '💎' }
};
