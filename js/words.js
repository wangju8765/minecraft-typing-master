/* === Word Spelling Mode ===
 * Practice typing English words with graded difficulty.
 * Three levels: beginner (home row), intermediate (full keyboard), advanced (long words).
 */

// ── Word Bank ──
const WORD_BANK = {
  "beginner": [
    "HAD",
    "GLAD",
    "FLAG",
    "HAS",
    "DASH",
    "FALL",
    "SAD",
    "LAG",
    "HALF",
    "SALAD",
    "GLASS",
    "FLASH",
    "JAG",
    "LASS",
    "ADD",
    "DAD",
    "GAS",
    "HALL",
    "FAD",
    "LASH",
    "SAG",
    "SHAG",
    "ASK",
    "SASS",
    "LADS",
    "GALA",
    "JAW",
    "LAW",
    "SAIL",
    "FAIL",
    "HAIL",
    "WALK",
    "TALK",
    "WALL",
    "DARK",
    "PARK",
    "MARK",
    "HARD",
    "CARD",
    "WARM",
    "FARM",
    "HARM",
    "CALM",
    "PALM",
    "HALT",
    "WAND",
    "HAND",
    "LAND",
    "SAND",
    "BAND",
    "FAST",
    "LAST",
    "PAST",
    "CAST",
    "MASK",
    "TASK",
    "BASK",
    "WASP",
    "RASP",
    "CLASP",
    "GRASP",
    "HAT",
    "CAT",
    "RAT",
    "MAT",
    "FAT",
    "PAT",
    "SAT",
    "BAT",
    "HIT",
    "FIT",
    "SIT",
    "LIT",
    "BIT",
    "PIT",
    "DIG",
    "BIG",
    "HOP",
    "TOP",
    "POP",
    "MOP",
    "COP",
    "HOT",
    "DOT",
    "LOT",
    "HUG",
    "RUG",
    "BUG",
    "JUG",
    "MUG",
    "DUG",
    "FUN",
    "SUN",
    // ── ⛏️ Minecraft 主题 ──
    "DIRT", "WOOD", "SAND", "COAL", "IRON", "GOLD", "FISH", "FOOD",
    "CAVE", "HILL", "LAVA", "FARM", "TREE", "GRASS", "CLAY", "SNOW",
    // ── 🐾 动物 ──
    "DOG", "CAT", "FOX", "BAT", "RAT", "COW", "PIG", "HEN", "OWL", "ANT",
    // ── 🍎 食物 ──
    "CAKE", "SOUP", "EGG", "JAM", "PIE", "MILK", "RICE", "SALT",
    // ── 🌍 自然 ──
    "RAIN", "WIND", "FOG", "MUD", "ROCK", "DUST", "LAKE", "SEED", "ROOT", "LEAF",
    // ── 🏠 日常 ──
    "DOOR", "WALL", "BED", "DESK", "LAMP", "BOOK", "CUP", "HAT", "BAG", "KEY",
    "PEN", "TOP", "BIG", "RED", "OLD", "NEW", "HOT", "DRY", "WET", "FIT",
    "WIN", "FLY", "CUT", "DIG", "HIT", "PUT", "SET", "FIX", "MIX", "MAP",
    "JOY", "TOY", "WAY", "DAY", "SKY", "SEA", "AGE", "AIM", "ART", "ARM"
  ],
  "intermediate": [
    "THERE",
    "WHERE",
    "WOULD",
    "LITTLE",
    "PEOPLE",
    "PLEASE",
    "FLOWER",
    "POWER",
    "HORSE",
    "THREE",
    "WRITE",
    "STORY",
    "WORLD",
    "HOUSE",
    "MUSIC",
    "WATER",
    "LIGHT",
    "NIGHT",
    "RIGHT",
    "SIGHT",
    "FIGHT",
    "MIGHT",
    "TIGHT",
    "BROWN",
    "CROWD",
    "CLOUD",
    "SOUND",
    "ROUND",
    "FOUND",
    "MOUNT",
    "COUNT",
    "QUEEN",
    "QUICK",
    "QUIET",
    "QUITE",
    "GREEN",
    "SLEEP",
    "SHEEP",
    "DREAM",
    "STEAM",
    "CREAM",
    "STREAM",
    "STONE",
    "PHONE",
    "ALONE",
    "CLONE",
    "THRONE",
    "BRAIN",
    "TRAIN",
    "PLAIN",
    "AGAIN",
    "CHAIN",
    "PAINT",
    "FAINT",
    "PLANT",
    "GRANT",
    "CHANT",
    "WATCH",
    "CATCH",
    "MATCH",
    "PATCH",
    "BATCH",
    "TEACH",
    "BEACH",
    "PEACH",
    "REACH",
    "SCHOOL",
    "FRIEND",
    "FAMILY",
    "NUMBER",
    "LETTER",
    "SUMMER",
    "WINTER",
    "SPRING",
    "AUTUMN",
    "GARDEN",
    "BOTTLE",
    "MIDDLE",
    "SIMPLE",
    "SAMPLE",
    "TEMPLE",
    "BRIDGE",
    "FRIDGE",
    "CHANGE",
    "STRANGE",
    "ORANGE",
    "MONKEY",
    "DONKEY",
    "TURKEY",
    "MONTH",
    "MOUTH",
    "PLANET",
    "MARKET",
    "BASKET",
    "JACKET",
    "POCKET",
    "BEFORE",
    "BEHIND",
    "BESIDE",
    "BETWEEN",
    "BECAUSE",
    "NOTHING",
    "ANYONE",
    "TOGETHER",
    "FOREVER",
    "TONIGHT",
    "AIRPORT",
    "WEATHER",
    "PICTURE",
    "CREATURE",
    "FEATHER",
    "FURTHER",
    "CAPTAIN",
    "SHADOW",
    "WINDOW",
    "YELLOW",
    "FOLLOW",
    "PILLOW",
    "NARROW",
    "BORROW",
    "MIRROR",
    "COFFEE",
    "CHEESE",
    "BRIDGE",
    "CLOUDY",
    "PLANET",
    "SCHOOL",
    "STREET",
    "CENTER",
    "DINNER",
    "SUPPER",
    "BOTTLE",
    "MIDDLE",
    "BATTLE",
    "CATTLE",
    "LITTLE",
    "SIMPLE",
    "SAMPLE",
    "CIRCLE",
    "PURPLE",
    "ORANGE",
    "BANANA",
    "POTATO",
    "TOMATO",
    "PEPPER",
    "CARROT",
    "HUNTER",
    "FISHER",
    "FARMER",
    "BUILDER",
    "PLAYER",
    "WINNER",
    "LOSER",
    "DANCER",
    "SINGER",
    "TEACHER",
    "DESIGN",
    "REPORT",
    "CHANGE",
    "CHOOSE",
    "CREATE",
    "GATHER",
    "INVITE",
    "LAUNCH",
    "SEARCH",
    "SELECT",
    "SOLVE",
    "TEST",
    "THINK",
    "TOUCH",
    "WATCH",
    "CATCH",
    "TEACH",
    "BREAK",
    "SPEAK",
    "STEAL",
    "DREAM",
    "SLEEP",
    "CLIMB",
    "COUNT",
    "DANCE",
    "DRINK",
    "DRIVE",
    "FIGHT",
    "GUESS",
    "HEART",
    "JUDGE",
    "KNOCK",
    "LAUGH",
    "LEARN",
    "SERVE",
    "SHARE",
    "SHOOT",
    "STUDY",
    "THANK",
    "THROW",
    "TRUST",
    "VISIT",
    "VOICE"
  ],
  "advanced": [
    "BEAUTIFUL",
    "MOUNTAIN",
    "CHAMPION",
    "KEYBOARD",
    "ADVENTURE",
    "WONDERFUL",
    "MINECRAFT",
    "DIAMOND",
    "VILLAGE",
    "CREEPER",
    "BUTTERFLY",
    "ELEPHANT",
    "SUNSHINE",
    "RAINBOW",
    "COMPUTER",
    "PRACTICE",
    "LANGUAGE",
    "SENTENCE",
    "QUESTION",
    "CHALLENGE",
    "EXCITING",
    "DISCOVER",
    "EXPLORER",
    "KINGDOM",
    "MUSHROOM",
    "CAMPFIRE",
    "EMERALD",
    "TREASURE",
    "MYSTICAL",
    "DRAGONFLY",
    "WATERFALL",
    "STARLIGHT",
    "MOONLIGHT",
    "THUNDER",
    "LIGHTNING",
    "UMBRELLA",
    "WHISPER",
    "TOMORROW",
    "YESTERDAY",
    "TOGETHER",
    "REMEMBER",
    "IMAGINE",
    "PICTURE",
    "FURNITURE",
    "CREATURE",
    "FEATHER",
    "WEATHER",
    "EVERYONE",
    "ANYTHING",
    "SOMETHING",
    "NOTHING",
    "ANYONE",
    "CHILDREN",
    "COUNTRY",
    "MESSAGE",
    "PASSAGE",
    "CAREFUL",
    "GRATEFUL",
    "PEACEFUL",
    "POWERFUL",
    "COURAGE",
    "JOURNEY",
    "DESTINY",
    "LIBRARY",
    "HISTORY",
    "SCIENCE",
    "ENGLISH",
    "SUBJECT",
    "PROJECT",
    "PROTECT",
    "SURPRISE",
    "PROMISE",
    "SERVICE",
    "NOTICE",
    "SPECIAL",
    "GENERAL",
    "SEVERAL",
    "NATURAL",
    "NATIONAL",
    "BALLOON",
    "AFTERNOON",
    "CARTOON",
    "BEDROOM",
    "BATHROOM",
    "KITCHEN",
    "CHICKEN",
    "PUMPKIN",
    "DOLPHIN",
    "PENGUIN",
    // ── ⛏️ Minecraft / 游戏 ──
    "MOUNTAIN", "DIAMOND", "VILLAGE", "CREEPER", "ZOMBIE", "SKELETON",
    "SPIDER", "NETHER", "PORTAL", "BASTION", "STRONGHOLD", "END_PORTAL",
    "ENDERMAN", "PILLAGE", "RAVAGER", "PHANTOM", "SHULKER", "BLAZE",
    "POTION", "ENCHANT", "PICKAXE", "FURNACE", "EMERALD", "OBSIDIAN",
    "REDSTONE", "NETHERITE", "ENCHANTING", "MINECRAFTER", "SCRULK",
    "ANCIENT", "WARDEN", "ALLAY", "SNIFFER", "CAMEL", "BREEZE",
    // ── 🚀 太空 / 科学 ──
    "GALAXY", "COMET", "METEOR", "AURORA", "PLANET", "COSMOS",
    "ROCKET", "SATELLITE", "ASTRONAUT", "TELESCOPE", "UNIVERSE",
    "ATOM", "QUANTUM", "ENERGY", "GRAVITY", "MAGNET", "CIRCUIT",
    "VOLCANO", "HURRICANE", "TORNADO", "ECLIPSE", "CLIMATE", "GLACIER",
    // ── 🎨 艺术 / 文化 ──
    "PAINTING", "SCULPTURE", "MASTERPIECE", "GALLERY", "MUSEUM",
    "CONCERT", "ORCHESTRA", "SYMPHONY", "MELODY", "HARMONY",
    "THEATER", "CINEMA", "NOVEL", "POETRY", "AUTHOR", "ARTIST",
    "MUSICIAN", "DANCER", "SINGER", "WRITER", "PAINTER", "HERO",
    "LEGEND", "MYSTERY", "MAGICAL", "FANTASY", "MIRACLE",
    // ── 🌍 世界 / 自然 ──
    "OCEAN", "DESERT", "FOREST", "JUNGLE", "RIVER", "PRAIRIE",
    "CANYON", "PEAK", "STORM", "BLIZZARD", "RAINBOW", "SUNRISE",
    "SUNSET", "MEADOW", "HORIZON", "ISLAND", "BEACH", "CLIFF",
    "ELEPHANT", "GIRAFFE", "PENGUIN", "DOLPHIN", "KANGAROO",
    "LEOPARD", "CHEETAH", "GORILLA", "OCTOPUS", "PANTHER",
    "SPARROW", "PARROT", "PEACOCK", "FALCON", "OSTRICH",
    // ── 💼 职业 / 生活 ──
    "DOCTOR", "NURSE", "PILOT", "CHEF", "JUDGE", "GUARD",
    "SOLDIER", "POLICE", "FIREMAN", "CAPTAIN", "KING", "QUEEN",
    "PRINCE", "PRINCESS", "KNIGHT", "WIZARD", "NINJA", "PIRATE",
    "FRIEND", "FAMILY", "MOTHER", "FATHER", "BROTHER", "SISTER",
    "PARENT", "COUSIN", "NEPHEW", "PERSON",
    // ── 🏆 品质 / 情感 ──
    "COURAGE", "WISDOM", "HONOR", "VICTORY", "TRIUMPH",
    "PATIENCE", "FREEDOM", "JUSTICE", "SPIRIT", "DREAM",
    "HAPPINESS", "SADNESS", "BRAVERY", "KINDNESS", "LOYALTY",
    "HONESTY", "RESPECT", "GRATITUDE", "GENIUS", "TALENT",
    // ── 📐 学术 / 概念 ──
    "THEORY", "METHOD", "SYSTEM", "FORMULA", "PATTERN",
    "BALANCE", "HARMONY", "CONTRAST", "RHYTHM", "SYMMETRY",
    "FRACTION", "DECIMAL", "ALGEBRA", "GEOMETRY", "CALCULUS",
    "BIOLOGY", "CHEMISTRY", "PHYSICS", "BOTANY", "ZOOLOGY",
    "GEOGRAPHY", "ECONOMY", "POLITICS", "SOCIETY", "CULTURE"
  ]
};

// ── Word Mode State ──
let wordState = {
  difficulty: 'beginner',
  words: [],
  currentIndex: 0,
  typedSoFar: '',
  hits: 0,
  misses: 0,
  startTime: 0,          // Mode start timestamp for WPM calculation
  lastKeyTime: 0,
  completed: false,
  focusedWeakKeys: false
};

// Start word spelling mode
function startWordSpelling(difficulty, focusedWeakKeys) {
  initAudio();

  App.mode = 'word';
  App.paused = false;
  updateBGMForScene();
  if (!isBGMPlaying()) playBGM();
  if (typeof challengeTrackModeUsed === 'function') challengeTrackModeUsed('word');

  // Get word pool
  let pool = WORD_BANK[difficulty] || WORD_BANK.beginner;

  // If focused mode, prioritize words containing weak keys
  if (focusedWeakKeys) {
    const weakKeys = new Set(getDailyWeakKeys(App.state).map(k => k));
    const priority = pool.filter(w => [...w].some(ch => weakKeys.has(ch)));
    const rest = pool.filter(w => ![...w].some(ch => weakKeys.has(ch)));
    // Mix: 70% priority, 30% rest
    const mixed = [...shuffleArr(priority), ...shuffleArr(rest)];
    pool = mixed;
  } else {
    pool = shuffleArr(pool);
  }

  wordState = {
    difficulty: difficulty,
    words: pool.slice(0, 20),  // 20 words per session
    currentIndex: 0,
    typedSoFar: '',
    hits: 0,
    misses: 0,
    startTime: Date.now(),
    lastKeyTime: Date.now(),
    completed: false,
    focusedWeakKeys: !!focusedWeakKeys
  };

  // Start session (reset per mode for accurate WPM)
  startSession(App.state);

  showScreen('word');
  document.getElementById('wordTitle').textContent = '📝 单词拼写';

  const diffLabels = { beginner: '初级', intermediate: '中级', advanced: '高级' };
  document.getElementById('wordSubtitle').textContent =
    (focusedWeakKeys ? '🎯 薄弱键位模式 · ' : '') + (diffLabels[difficulty] || '');

  // Stats
  document.getElementById('wordCount').textContent = '0/20';
  document.getElementById('wordAccuracy').textContent = '100%';
  document.getElementById('wordCombo').textContent = '0';

  // Render keyboard (word spelling uses letters only, no number row needed)
  renderKeyboard('wordKeyboard', false);
  renderHands('wordHandsDisplay', null);

  // Pick first word
  pickWordTarget();
  updateWordUI();

  updateBGMIcons(isBGMPlaying());
  createBgBlocks();

  // Show hint if focused mode
  if (focusedWeakKeys) {
    const weakKeys = getDailyWeakKeys(App.state);
    showMessage(`🎯 薄弱键位：${weakKeys.slice(0, 5).join(' ')}`, '#FFD700');
  }
}

function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Pick the current word target
function pickWordTarget() {
  if (wordState.currentIndex >= wordState.words.length) {
    completeWordSpelling();
    return;
  }

  wordState.typedSoFar = '';
  renderWordTarget();
}

// Render the current word with typed progress
function renderWordTarget() {
  const wordEl = document.getElementById('wordTarget');
  if (!wordEl) return;

  const word = wordState.words[wordState.currentIndex];
  const typed = wordState.typedSoFar.length;

  let html = '';
  for (let i = 0; i < word.length; i++) {
    if (i < typed) {
      html += `<span class="typed-char">${word[i]}</span>`;
    } else if (i === typed) {
      html += `<span class="next-char">${word[i]}</span>`;
    } else {
      html += word[i];
    }
  }
  wordEl.innerHTML = html;

  // Highlight next key
  if (typed < word.length) {
    const nextKey = word[typed];
    highlightTargetKey(nextKey);
    renderHands('wordHandsDisplay', nextKey);
  }
}

// Update word mode UI
function updateWordUI() {
  const countEl = document.getElementById('wordCount');
  const accEl = document.getElementById('wordAccuracy');
  const comboEl = document.getElementById('wordCombo');

  if (countEl) countEl.textContent = `${wordState.currentIndex}/${wordState.words.length}`;

  const total = wordState.hits + wordState.misses;
  const acc = total === 0 ? 100 : Math.round((wordState.hits / total) * 100);
  if (accEl) {
    accEl.textContent = acc + '%';
    accEl.style.color = acc >= 90 ? 'var(--green)' : acc >= 80 ? 'var(--gold)' : 'var(--red)';
  }
  if (comboEl) comboEl.textContent = App.state.combo;
}

// Process word mode keystroke
function processWordKeystroke(key) {
  if (wordState.completed) return;
  if (wordState.currentIndex >= wordState.words.length) return;

  const word = wordState.words[wordState.currentIndex];
  const nextIdx = wordState.typedSoFar.length;
  if (nextIdx >= word.length) return;

  const expectedKey = word[nextIdx];
  const reactionTime = Date.now() - wordState.lastKeyTime;
  wordState.lastKeyTime = Date.now();
  const isCorrect = key === expectedKey;

  trackKeystroke(App.state, key, isCorrect, reactionTime);

  if (isCorrect) {
    wordState.hits++;
    wordState.typedSoFar += key;
    flashKeyCorrect(key);
    pressKey(key);
    playHitSound();

    if (wordState.typedSoFar === word) {
      // Word complete!
      wordState.currentIndex++;
      const bt = pickBlockType(App.state.level);
      const comboBonus = 1 + App.state.combo * 0.1;
      const xpGain = Math.floor(bt.xp * comboBonus * 0.5);
      const leveledUp = addXP(App.state, xpGain);
      addToInventory(App.state, bt);

      if (leveledUp) {
        playLevelUpSound();
        showAchievement('⬆️ 升级了！', `现在是 ${App.state.level} 级矿工！`, '⬆️');
      }
      showMessage(`✅ ${word} +${xpGain}XP`, '#7CFC00');
      // Daily challenge: word done
      if (typeof challengeTrackWordDone === 'function') challengeTrackWordDone();

      pickWordTarget();
      updateWordUI();
      updateInventoryUI(App.state);
    } else {
      renderWordTarget();
    }
  } else {
    wordState.misses++;
    flashKeyWrong(key);
    pressKey(key);
    playWrongSound();
    screenFlash();

    const fi = getFingerForKey(expectedKey);
    showMessage(`❌ 用 ${fi.fingerName} 按【${expectedKey}】`, '#FF6B6B');
    updateWordUI();
  }
}

// Complete word spelling session
function completeWordSpelling() {
  wordState.completed = true;

  const total = wordState.hits + wordState.misses;
  const accuracy = total === 0 ? 100 : Math.round((wordState.hits / total) * 100);

  recordDailySession(App.state);
  const newAchs = checkAchievements(App.state);
  saveState(App.state);

  if (typeof challengeTrackSessionEnd === 'function') {
    const elapsedMin = wordState.startTime ? (Date.now() - wordState.startTime) / 60000 : 0;
    const modeWPM = elapsedMin >= 0.1 ? Math.round((wordState.hits / 5) / elapsedMin) : 0;
    challengeTrackSessionEnd(wordState.hits, wordState.misses, modeWPM);
  }
  showWordCompleteScreen(accuracy, newAchs);
  playLessonCompleteSound();
}

// Show word complete overlay
function showWordCompleteScreen(accuracy, newAchs) {
  const overlay = document.getElementById('wordComplete');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  document.getElementById('wcTitle').textContent =
    accuracy >= 95 ? '🎉 完美拼写！' :
    accuracy >= 85 ? '✅ 拼写完成！' :
    accuracy >= 70 ? '👍 继续加油！' : '📚 多练练！';

  document.getElementById('wcAccuracy').textContent = `准确率：${accuracy}%`;
  document.getElementById('wcCombo').textContent = `最高连击：${App.state.maxCombo}`;
  document.getElementById('wcWords').textContent = `完成：${wordState.currentIndex} 个单词`;

  if (newAchs.length > 0) {
    newAchs.forEach(ach => showAchievement(ach));
  }

  // Button handlers
  const againBtn = document.getElementById('btnWordAgain');
  const menuBtn = document.getElementById('btnWordMenu');

  if (againBtn) {
    againBtn.onclick = () => {
      overlay.classList.add('hidden');
      startWordSpelling(wordState.difficulty, wordState.focusedWeakKeys);
    };
  }
  if (menuBtn) {
    menuBtn.onclick = () => {
      overlay.classList.add('hidden');
      showMenu();
    };
  }

  // Keyboard shortcuts
  function handleWordCompleteKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      overlay.classList.add('hidden');
      startWordSpelling(wordState.difficulty, wordState.focusedWeakKeys);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      overlay.classList.add('hidden');
      showMenu();
    }
  }
  document.addEventListener('keydown', handleWordCompleteKey, { once: true });
}


// Show difficulty selection overlay
function showWordDifficultySelect() {
  const overlay = document.getElementById('wordDiffSelect');
  if (!overlay) return;
  overlay.classList.remove('hidden');
}

// Hide difficulty selection
function hideWordDifficultySelect() {
  const overlay = document.getElementById('wordDiffSelect');
  if (overlay) overlay.classList.add('hidden');
}
