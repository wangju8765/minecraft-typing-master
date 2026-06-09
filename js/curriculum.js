/* === Curriculum System ===
 * 12 progressive lessons for touch-typing mastery.
 * Each lesson introduces 2-4 new keys and includes review of previously learned keys.
 * Boss trials unlock after review lessons (4, 8, 12).
 */

const CURRICULUM = [
  // ── Phase 1: Home Row ──
  {
    id: 1,
    title: '左手 Home Row',
    subtitle: 'A S D F',
    description: '左手四指放在键盘中间的 A、S、D、F 键上。这是打字的"家"！',
    newKeys: ['A', 'S', 'D', 'F'],
    fingerZones: ['PL', 'RL', 'ML', 'IL'],
    icon: '🤚',
    // Practice: only use keys learned so far
    practiceKeys: ['A', 'S', 'D', 'F'],
    // Simple letter combinations for variety
    practicePatterns: ["A", "S", "D", "F", "AS", "SD", "DF", "FA", "AD", "SF", "DA", "FS", "ADS", "SAD", "DAD", "FAD", "ADD", "SAS", "ASS", "FAS", "SA", "DS", "AF", "FD", "FADS", "SASS", "AFAR", "FALL"],
    roundsRequired: 20,
    accuracyTarget: 85
  },
  {
    id: 2,
    title: '右手 Home Row',
    subtitle: 'J K L ;',
    description: '右手四指放在 J、K、L、; 键上。J 键上有小凸点，不用看也能找到！',
    newKeys: ['J', 'K', 'L', ';'],
    fingerZones: ['IR', 'MR', 'RR', 'PR'],
    icon: '🫱',
    practiceKeys: ['J', 'K', 'L', ';'],
    practicePatterns: ["J", "K", "L", ";", "JK", "KL", "L;", ";J", "JL", "K;", "LJ", ";K", "JKL", "KL;", "L;J", ";JK", "KJL", "LJK", "J;L", "K;J", "LJ", "JL", "KJ", "LK"],
    roundsRequired: 20,
    accuracyTarget: 85
  },
  {
    id: 3,
    title: '双手延伸',
    subtitle: 'G H',
    description: '左右食指分别向中间延伸，负责 G 和 H 键。这是第一次双手配合！',
    newKeys: ['G', 'H'],
    fingerZones: ['IL', 'IR'],
    icon: '🤝',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
    practicePatterns: ["G", "H", "AG", "SH", "DG", "FH", "GJ", "HK", "GL", "HA", "GH", "HG", "GA", "GS", "HS", "GD", "HD", "HAG", "HAD", "HAS", "LAG", "SAG", "JAG", "HAL", "GAL", "GLAD", "HALF", "FLAG", "GLASS", "FLASH", "DASH", "LASH", "SAD", "FAD", "JAG", "LASS", "GALA", "HALL", "GASH", "SHAG"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 4,
    title: 'Home Row 综合复习',
    subtitle: 'A S D F G H J K L ;',
    description: '复习所有 Home Row 键位。准备好了吗？通过后可以挑战第一个 Boss！',
    newKeys: [],
    fingerZones: ['PL', 'RL', 'ML', 'IL', 'IR', 'MR', 'RR', 'PR'],
    icon: '⭐',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
    practicePatterns: ["AS", "DF", "GH", "JK", "L;", "SAD", "FAG", "HAD", "GLAD", "FLAG", "JAG", "HALF", "FLASH", "GLASS", "DASH", "HAS", "HAD", "LAG", "SALAD", "GALA", "HALL", "FALL", "LASH", "SAG", "SHAG", "LASS", "JAGS", "LADS", "FADS", "SASH"],
    roundsRequired: 30,
    accuracyTarget: 90,
    unlocksBoss: 1
  },

  // ── Phase 2: Top Row ──
  {
    id: 5,
    title: '上排左手',
    subtitle: 'Q W E R',
    description: '左手手指向上排延伸！从 Home Row 出发向上找 Q、W、E、R。打完立刻回位！',
    newKeys: ['Q', 'W', 'E', 'R'],
    fingerZones: ['PL', 'RL', 'ML', 'IL'],
    icon: '⬆️',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'Q', 'W', 'E', 'R'],
    practicePatterns: ["Q", "W", "E", "R", "QA", "WS", "ED", "RF", "QW", "WE", "ER", "REW", "WER", "WAS", "SAW", "RAW", "WAR", "RED", "DEW", "WARE", "WEAR", "READ", "DEAR", "DARE", "RARE", "WERE", "HERE", "WHERE", "THERE", "SHARE", "GLARE", "JAW", "LAW", "FEW", "SEW"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 6,
    title: '上排右手',
    subtitle: 'U I O P',
    description: '右手手指向上排延伸！从 Home Row 出发向上找 U、I、O、P。',
    newKeys: ['U', 'I', 'O', 'P'],
    fingerZones: ['IR', 'MR', 'RR', 'PR'],
    icon: '⬆️',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'Q', 'W', 'E', 'R', 'U', 'I', 'O', 'P'],
    practicePatterns: ["U", "I", "O", "P", "JU", "KI", "LO", ";P", "UI", "IO", "OP", "OUI", "PIO", "UP", "US", "PUP", "POP", "LOP", "HOP", "TOP", "POUR", "PURE", "PILE", "HOPE", "POLE", "SOUP", "LOOP", "POOL", "PULL", "FULL", "PILL", "SOUL", "FOUL", "OIL", "SOIL", "FOIL", "JOIN", "COIN", "LION", "PION"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 7,
    title: '上排延伸',
    subtitle: 'T Y',
    description: '左右食指负责最远的 T 和 Y 键。这是上排最难的两个键！',
    newKeys: ['T', 'Y'],
    fingerZones: ['IL', 'IR'],
    icon: '🎯',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
                   'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    practicePatterns: ["T", "Y", "FT", "JY", "RT", "UY", "YT", "TY", "AT", "IT", "TO", "SO", "GO", "NO", "DO", "WE", "THE", "AND", "FOR", "YOU", "ARE", "HAS", "WAS", "TYPE", "TREE", "THERE", "YOUR", "YELL", "YET", "TALL", "STORY", "PARTY", "HAPPY", "PRETTY", "QUIET", "LETTER", "POWER", "TOWER", "FLOWER", "TRY", "FLY", "DRY", "STAY", "PLAY", "THEY", "ONLY"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 8,
    title: '上排综合复习',
    subtitle: '全上排 + Home Row',
    description: '复习所有上排键位和 Home Row。准备好了面对第二个 Boss 吗？',
    newKeys: [],
    fingerZones: ['PL', 'RL', 'ML', 'IL', 'IR', 'MR', 'RR', 'PR'],
    icon: '🌟',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
                   'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    practicePatterns: ["THE", "THAT", "THIS", "WITH", "YOUR", "THEY", "WILL", "HAVE", "FROM", "LIKE", "QUIET", "WORLD", "THERE", "WHERE", "WOULD", "LITTLE", "PEOPLE", "LETTER", "PLEASE", "FLOWER", "POWER", "HORSE", "THREE", "WRITE", "STORY", "TYPE", "TREE", "PARTY", "HAPPY", "PRETTY", "TOWER", "HOUSE", "MOUSE", "SOUTH", "NORTH", "LIGHT", "RIGHT"],
    roundsRequired: 30,
    accuracyTarget: 90,
    unlocksBoss: 2
  },

  // ── Phase 3: Bottom Row ──
  {
    id: 9,
    title: '下排左手',
    subtitle: 'Z X C V',
    description: '左手手指向下排延伸！从 Home Row 出发向下找 Z、X、C、V。',
    newKeys: ['Z', 'X', 'C', 'V'],
    fingerZones: ['PL', 'RL', 'ML', 'IL'],
    icon: '⬇️',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
                   'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
                   'Z', 'X', 'C', 'V'],
    practicePatterns: ["Z", "X", "C", "V", "ZA", "XS", "CD", "VF", "ZX", "XC", "CV", "CZ", "VCX", "VC", "COW", "VOW", "ZOO", "FOX", "BOX", "COLD", "VOID", "CRAZY", "VOICE", "EXACT", "CIVIL", "CIVIC", "ZERO", "ZONE", "CAVE", "VICE", "LAZY", "CALL", "COOL", "COAL", "LOVE", "MOVE", "LIVE", "GIVE"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 10,
    title: '下排右手',
    subtitle: 'M , . /',
    description: '右手手指向下排延伸！学习 M、逗号、句号、斜杠。标点符号也很重要！',
    newKeys: ['M', ',', '.', '/'],
    fingerZones: ['IR', 'MR', 'RR', 'PR'],
    icon: '⬇️',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
                   'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
                   'Z', 'X', 'C', 'V', 'M', ',', '.', '/'],
    practicePatterns: ["M", ",", ".", "/", "JM", "K,", "L.", ";/", "MOM", "COME", "MORE", "MUST", "MILK", "MOON", "MAKE", "TIME", "ROOM", "SOME", "FROM", "NAME", "MOVE", "SUMMER", "AUTUMN", "FAMILY", "MOTHER", "MONKEY", "MONTH", "MOUTH", "MONEY", "MUSIC", "MOUNTAIN", "MORNING", "COM", "MUM", "MAD", "MUD", "MODE", "MILD"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 11,
    title: '下排延伸',
    subtitle: 'B N',
    description: '最后两个字母键！左右食指负责 B 和 N。快学完全部字母了！',
    newKeys: ['B', 'N'],
    fingerZones: ['IL', 'IR'],
    icon: '🎯',
    practiceKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
                   'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
                   'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'],
    practicePatterns: ["B", "N", "FB", "JN", "VB", "MN", "BN", "NB", "BAN", "BIN", "BUN", "BONE", "BAND", "BANK", "BANANA", "BROWN", "NUMBER", "BRAIN", "BECAUSE", "BETWEEN", "NOTHING", "ANYONE", "BEAUTIFUL", "MOUNTAIN", "BALLOON", "KINGDOM", "BIG", "BOY", "BUS", "BED", "BAD", "BUD", "BUNNY", "NOT", "NOW", "NEW", "OWN", "WIN", "SUN", "FUN", "RUN"],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 12,
    title: '全键盘大师',
    subtitle: '26 个字母全部掌握！',
    description: '你已经学完了所有字母键！这是终极挑战——证明你是真正的键盘大师！',
    newKeys: [],
    fingerZones: ['PL', 'RL', 'ML', 'IL', 'IR', 'MR', 'RR', 'PR'],
    icon: '👑',
    practiceKeys: LETTERS.slice(), // All letters
    practicePatterns: ["THE", "QUICK", "BROWN", "FOX", "JUMPS", "OVER", "THE", "LAZY", "DOG", "BEAUTIFUL", "MOUNTAIN", "SUNSHINE", "RAINBOW", "COMPUTER", "KEYBOARD", "PRACTICE", "TYPING", "WONDERFUL", "EXCITING", "ADVENTURE", "CHAMPION", "MINECRAFT", "DIAMOND", "VILLAGE", "CREEPER", "BECAUSE", "BETWEEN", "NOTHING", "ANYONE", "EVERYONE", "TOMORROW", "YESTERDAY", "TOGETHER", "REMEMBER", "IMAGINE", "PICTURE", "CREATURE", "FEATHER", "WEATHER", "WHISPER", "LIGHTNING", "THUNDER", "DRAGON", "CASTLE", "FOREST"],
    roundsRequired: 40,
    accuracyTarget: 90,
    unlocksBoss: 3
  }
];

// ── Boss definitions ──
const BOSSES = {
  1: {
    id: 1,
    name: '🧟 僵尸王',
    title: 'Home Row 试炼',
    description: '僵尸王率领亡灵大军进攻村庄！用你学到的 Home Row 键位击败它们！',
    icon: '🧟',
    hp: 30,
    wordPool: ['HAD', 'GLAD', 'FLAG', 'GLASS', 'FLASH', 'DASH', 'LAG', 'HALF', 'SALAD', 'FASH'],
    timeLimit: 90,  // seconds
    damageOnMiss: 1
  },
  2: {
    id: 2,
    name: '🕷️ 蜘蛛女王',
    title: '上排试炼',
    description: '蜘蛛女王在森林深处织网！用你学到的上排 + Home Row 键位击败它！',
    icon: '🕷️',
    hp: 40,
    wordPool: ['THERE', 'WHERE', 'WOULD', 'LITTLE', 'PEOPLE', 'PLEASE', 'FLOWER', 'POWER', 'QUIET', 'WORLD'],
    timeLimit: 120,
    damageOnMiss: 1
  },
  3: {
    id: 3,
    name: '🐉 末影龙',
    title: '终极试炼',
    description: '末影龙降临！用你学到的全部键位进行最终的决战！',
    icon: '🐉',
    hp: 50,
    wordPool: ['BEAUTIFUL', 'MOUNTAIN', 'CHAMPION', 'KEYBOARD', 'ADVENTURE', 'WONDERFUL', 'MINECRAFT', 'DIAMOND', 'VILLAGE', 'CREEPER'],
    timeLimit: 150,
    damageOnMiss: 1
  }
};

/* === Lesson Helpers === */

// Get a lesson by ID
function getLesson(id) {
  return CURRICULUM.find(l => l.id === id);
}

// Get the practice content for a lesson round
function generateLessonContent(lesson, count = 15) {
  const patterns = lesson.practicePatterns;
  const content = [];

  // Weight: 60% multi-letter patterns, 40% single-letter new keys
  const multiPatterns = patterns.filter(p => p.length > 1);
  const singlePatterns = patterns.filter(p => p.length === 1);

  for (let i = 0; i < count; i++) {
    if (Math.random() < 0.6 && multiPatterns.length > 0) {
      content.push(multiPatterns[Math.floor(Math.random() * multiPatterns.length)]);
    } else {
      // Prefer new keys for single-letter practice
      const pool = lesson.newKeys.length > 0 && Math.random() < 0.7
        ? lesson.newKeys
        : lesson.practiceKeys;
      content.push(pool[Math.floor(Math.random() * pool.length)]);
    }
  }

  return content;
}

// Get the next lesson after the given one
function getNextLesson(currentLessonId) {
  return CURRICULUM.find(l => l.id === currentLessonId + 1) || null;
}

// Check if a lesson is unlocked
function isLessonUnlocked(lessonId, state) {
  if (lessonId === 1) return true; // First lesson always unlocked
  // Need to complete previous lesson
  const prevLesson = CURRICULUM.find(l => l.id === lessonId - 1);
  if (!prevLesson) return true;
  return state.completedLessons.includes(lessonId - 1);
}

// Get the boss that corresponds to a lesson (if any)
function getBossForLesson(lessonId) {
  const lesson = getLesson(lessonId);
  if (!lesson || !lesson.unlocksBoss) return null;
  return BOSSES[lesson.unlocksBoss];
}

// Calculate stars for a lesson based on accuracy
function calculateStars(accuracy, target) {
  if (accuracy >= target + 5) return 3;   // ★★★ Great!
  if (accuracy >= target) return 2;        // ★★  Good
  if (accuracy >= target - 10) return 1;   // ★   Pass
  return 0;                                 // Failed
}

// Get the recommended review keys (problem keys from already-learned pool)
function getReviewKeys(state, learnedKeys) {
  const problems = getProblemKeys(state, 80);
  return problems
    .filter(p => learnedKeys.includes(p.key))
    .slice(0, 4)
    .map(p => p.key);
}
