/* === State Management & localStorage === */

const SAVE_KEY = 'minecraft_typing_save';
const SAVE_VERSION = 1;

// Default state factory
function createDefaultState() {
  return {
    version: SAVE_VERSION,

    // Player progress
    xp: 0,
    level: 1,
    combo: 0,
    maxCombo: 0,

    // Curriculum
    currentLesson: 1,
    completedLessons: [],
    lessonStars: {},       // { lessonNum: 1|2|3 }
    lessonInProgress: false,
    lessonPhase: 'intro',  // 'intro' | 'practice' | 'complete'

    // Current typing session
    sessionHits: 0,
    sessionMisses: 0,
    sessionStartTime: 0,

    // Per-key lifetime stats
    perKeyStats: {},       // { 'A': { hits, misses, totalTime }, ... }

    // History (last 30 days)
    dailyHistory: {},      // { '2026-06-04': { hits, misses, timeSec, wpm } }

    // Inventory
    inventory: [],         // [{ type: 'dirt', count: 1 }, ...]

    // Achievements
    achievements: [],

    // Boss trials
    bossesDefeated: [],

    // Settings
    settings: {
      bgmEnabled: false,
      sfxEnabled: true,
      difficulty: 'normal'
    },

    // Session tracking
    lastPlayDate: null,
    streakDays: 0,
    totalPlayTimeMin: 0
  };
}

// Load state from localStorage
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const saved = JSON.parse(raw);
    if (saved.version !== SAVE_VERSION) {
      // Migration path for future versions
      return migrateState(saved);
    }
    // Merge with defaults to handle new fields
    return { ...createDefaultState(), ...saved };
  } catch (e) {
    console.warn('Failed to load save data:', e);
    return createDefaultState();
  }
}

// Save state to localStorage
function saveState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

// State migration (placeholder for future versions)
function migrateState(old) {
  // For now, just reset — we'll add proper migrations when needed
  console.warn('Save version mismatch, creating new save.');
  return createDefaultState();
}

// Reset all progress (with confirmation)
function resetAllProgress() {
  const fresh = createDefaultState();
  saveState(fresh);
  return fresh;
}

/* === State Helpers === */

// Calculate level from XP
function calcLevel(xp) {
  return Math.floor(xp / xpForLevel(1)) + 1;
}

// Add XP and check for level up
function addXP(state, amount) {
  const oldLevel = state.level;
  state.xp += amount;
  state.level = calcLevel(state.xp);
  return state.level > oldLevel;  // true if leveled up
}

// Track a keystroke
function trackKeystroke(state, key, isCorrect, reactionTimeMs) {
  // Initialize per-key stats if needed
  if (!state.perKeyStats[key]) {
    state.perKeyStats[key] = { hits: 0, misses: 0, totalTime: 0 };
  }
  const ks = state.perKeyStats[key];

  if (isCorrect) {
    ks.hits++;
    ks.totalTime += reactionTimeMs;
    state.sessionHits++;
  } else {
    ks.misses++;
    state.sessionMisses++;
  }

  // Update combo
  if (isCorrect) {
    state.combo++;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;
  } else {
    // Kinder combo decay: lose half instead of all
    state.combo = Math.floor(state.combo / 2);
  }
}

// Calculate accuracy for current session
function sessionAccuracy(state) {
  const total = state.sessionHits + state.sessionMisses;
  return total === 0 ? 100 : Math.round((state.sessionHits / total) * 100);
}

// Calculate WPM for current session
function sessionWPM(state) {
  if (!state.sessionStartTime) return 0;
  const minutes = (Date.now() - state.sessionStartTime) / 60000;
  if (minutes < 0.1) return 0;
  return Math.round((state.sessionHits / 5) / minutes);
}

// Calculate per-key accuracy
function keyAccuracy(state, key) {
  const ks = state.perKeyStats[key];
  if (!ks || (ks.hits + ks.misses) === 0) return null;
  return Math.round((ks.hits / (ks.hits + ks.misses)) * 100);
}

// Calculate average reaction time for a key
function keyAvgTime(state, key) {
  const ks = state.perKeyStats[key];
  if (!ks || ks.hits === 0) return null;
  return Math.round(ks.totalTime / ks.hits);
}

// Get "problem keys" — accuracy below threshold
function getProblemKeys(state, threshold = 85) {
  const problems = [];
  for (const key of LETTERS) {
    const acc = keyAccuracy(state, key);
    if (acc !== null && acc < threshold) {
      problems.push({ key, accuracy: acc, avgTime: keyAvgTime(state, key) });
    }
  }
  // Sort by accuracy (worst first)
  problems.sort((a, b) => a.accuracy - b.accuracy);
  return problems;
}

// Get keys not yet practiced
function getUntouchedKeys(state) {
  return LETTERS.filter(k => !state.perKeyStats[k] || (state.perKeyStats[k].hits + state.perKeyStats[k].misses) === 0);
}

// Add to inventory
function addToInventory(state, blockType) {
  const existing = state.inventory.find(i => i.type === blockType.id);
  if (existing) {
    existing.count++;
  } else {
    state.inventory.push({ type: blockType.id, count: 1 });
  }
}

// Get inventory sorted by rarity
function getSortedInventory(state) {
  const rarityOrder = ['diamond', 'gold', 'iron', 'coal', 'stone', 'dirt'];
  const result = [];
  for (const type of rarityOrder) {
    const item = state.inventory.find(i => i.type === type);
    if (item) {
      const bt = BLOCK_TYPES.find(b => b.id === type);
      result.push({ ...bt, count: item.count });
    }
  }
  return result;
}

// Check and award achievements
function checkAchievements(state) {
  const newAchs = [];
  const has = (id) => state.achievements.includes(id);

  const checks = [
    { id: 'first_lesson',  cond: () => state.completedLessons.length >= 1 },
    { id: 'five_lessons',  cond: () => state.completedLessons.length >= 5 },
    { id: 'all_lessons',   cond: () => state.completedLessons.length >= 12 },
    { id: 'perfect_lesson',cond: () => state._justPerfectLesson },
    { id: 'combo_20',      cond: () => state.maxCombo >= 20 },
    { id: 'combo_50',      cond: () => state.maxCombo >= 50 },
    { id: 'level_5',       cond: () => state.level >= 5 },
    { id: 'level_10',      cond: () => state.level >= 10 },
    { id: 'wpm_20',        cond: () => sessionWPM(state) >= 20 },
    { id: 'wpm_40',        cond: () => sessionWPM(state) >= 40 },
    { id: 'boss_first',    cond: () => state.bossesDefeated.length >= 1 },
    { id: 'boss_all',      cond: () => state.bossesDefeated.length >= 3 },
    { id: 'streak_3_days', cond: () => state.streakDays >= 3 },
    { id: 'streak_7_days', cond: () => state.streakDays >= 7 },
    { id: 'total_1000',    cond: () => {
      let total = 0;
      for (const k of Object.values(state.perKeyStats)) total += k.hits;
      return total >= 1000;
    }},
    { id: 'total_10000',   cond: () => {
      let total = 0;
      for (const k of Object.values(state.perKeyStats)) total += k.hits;
      return total >= 10000;
    }}
  ];

  for (const { id, cond } of checks) {
    if (!has(id) && cond()) {
      state.achievements.push(id);
      newAchs.push(ACHIEVEMENTS[id]);
    }
  }

  return newAchs;
}

// Update daily streak
function updateStreak(state) {
  const today = new Date().toISOString().split('T')[0];
  if (state.lastPlayDate === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (state.lastPlayDate === yesterday) {
    state.streakDays++;
  } else if (state.lastPlayDate !== today) {
    state.streakDays = 1;
  }
  state.lastPlayDate = today;
}

// Record daily session data
function recordDailySession(state) {
  const today = new Date().toISOString().split('T')[0];
  const minutes = state.sessionStartTime ? (Date.now() - state.sessionStartTime) / 60000 : 0;
  state.totalPlayTimeMin += minutes;

  if (!state.dailyHistory[today]) {
    state.dailyHistory[today] = { hits: 0, misses: 0, timeSec: 0 };
  }
  state.dailyHistory[today].hits += state.sessionHits;
  state.dailyHistory[today].misses += state.sessionMisses;
  state.dailyHistory[today].timeSec += Math.round(minutes * 60);
}

// Start a new session
function startSession(state) {
  state.sessionHits = 0;
  state.sessionMisses = 0;
  state.sessionStartTime = Date.now();
  updateStreak(state);
}
