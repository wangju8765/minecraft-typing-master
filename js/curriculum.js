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
  },

  // ── Phase 4: Number Row ──
  {
    id: 13,
    title: '数字行左手',
    subtitle: '1 2 3 4 5',
    description: '左手小指到食指，从字母行向上找到数字行！小指控制 1，无名指 2，中指 3，食指管 4 和 5。',
    newKeys: ['1', '2', '3', '4', '5'],
    fingerZones: ['PL', 'RL', 'ML', 'IL'],
    icon: '🔢',
    practiceKeys: ['1', '2', '3', '4', '5'],
    practicePatterns: [
      "1","2","3","4","5","12","23","34","45","11","22","33","44","55",
      "123","234","345","543","321","1234","2345","5432","4321","12345",
      "135","241","352","413","524","111","222","333","444","555"
    ],
    roundsRequired: 20,
    accuracyTarget: 85
  },
  {
    id: 14,
    title: '数字行右手',
    subtitle: '6 7 8 9 0',
    description: '右手食指到小指负责数字行！食指管 6 和 7，中指 8，无名指 9，小指 0。',
    newKeys: ['6', '7', '8', '9', '0'],
    fingerZones: ['IR', 'MR', 'RR', 'PR'],
    icon: '🔢',
    practiceKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    practicePatterns: [
      "6","7","8","9","0","67","78","89","90","66","77","88","99","00",
      "678","789","890","098","987","6789","7890","0987","9876","67890",
      "680","791","15","26","37","48","59","60","70","80","90",
      "123456","678901","102938","564738","192837","556677","889900"
    ],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 15,
    title: '数字字母混打',
    subtitle: '数字 + 字母',
    description: '在数字和字母之间自由切换！练习数字和字母混合输入，培养行间游走的能力。',
    newKeys: [],
    fingerZones: ['PL', 'RL', 'ML', 'IL', 'IR', 'MR', 'RR', 'PR'],
    icon: '🔀',
    practiceKeys: ['A','S','D','F','G','H','J','K','L',';','1','2','3','4','5','6','7','8','9','0'],
    practicePatterns: [
      "A1","S2","D3","F4","G5","H6","J7","K8","L9","0;",
      "1A","2S","3D","4F","5G","6H","7J","8K","9L","0;",
      "H3LL0","P4SSW0RD","C0D3","L33T","M1N3","W0RLD",
      "G4M3","T3ST","5T4RT","3ND","L1N3","M4STER",
      "B10CK","D14M0ND","ST0N3","1R0N","G0LD","C04L",
      "ST1CK5","L4V4","W4T3R","F1R3","5H4D0W","L1GHT"
    ],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 16,
    title: '符号延伸',
    subtitle: '- =',
    description: '右手小指再向右延伸！控制减号 - 和等号 =。这两个键在编程和数学中非常重要！',
    newKeys: ['-', '='],
    fingerZones: ['PR'],
    icon: '📐',
    practiceKeys: ['1','2','3','4','5','6','7','8','9','0','-','='],
    practicePatterns: [
      "-","=","1-","2-","3-","4-","5-","6-","7-","8-","9-","0-",
      "-=","=1","=2","1+1","2+2","3+3","10-5","100-1","5+5+5",
      "1-2-3","9-8-7","111-11","500-50","10-1=","100-50=","25+75=",
      "CODE-1","LVL-99","HP-100","XP-500","BOSS-1","MINER-99"
    ],
    roundsRequired: 20,
    accuracyTarget: 85,
    unlocksBoss: 4
  },

  // ── Phase 5: Shift & Symbols ──
  {
    id: 17,
    title: '大写字母',
    subtitle: 'Shift + 字母',
    description: '左手小指按左 Shift，右手键入大写字母。反之，右手小指按右 Shift，左手键入大写字母。大小写混合是专业打字的标志！',
    newKeys: [],
    fingerZones: ['PL', 'RL', 'ML', 'IL', 'IR', 'MR', 'RR', 'PR'],
    icon: '🔠',
    practiceKeys: LETTERS.slice(),
    practicePatterns: [
      "Hello","World","Minecraft","Steve","Alex","Creeper","Diamond",
      "Java","Python","Code","Type","Master","Level","Start","Begin",
      "Enderman","Zombie","Skeleton","Spider","Dragon","Wither",
      "Nether","Overworld","Village","Forest","Desert","Ocean",
      "Apple","Bread","Cake","Steak","Gold","Iron","Stone","Wood",
      "Monday","Tuesday","Friday","Summer","Winter","Spring"
    ],
    roundsRequired: 25,
    accuracyTarget: 85
  },
  {
    id: 18,
    title: '符号世界',
    subtitle: '! @ # $ % ^ & * ( )',
    description: '按住 Shift + 数字键，就得到符号！左手负责 !@#$%，右手负责 ^&*()。这些是编程和网络世界的通行证！',
    newKeys: ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
    fingerZones: ['PL', 'RL', 'ML', 'IL', 'IR', 'MR', 'RR', 'PR'],
    icon: '🪄',
    practiceKeys: ['!','@','#','$','%','^','&','*','(',')','1','2','3','4','5','6','7','8','9','0'],
    practicePatterns: [
      "!","@","#","$","%","^","&","*","(",")",
      "!!","@@","##","$$","%%","^^","&&","**","((","))",
      "!@#","$%^","&*(","@#$","%^&","*()",
      "Hi!","Wow!","C0d3!","L33T!","G@mer","P@ss","W0rd!",
      "#1","Top5!","100%","W@t3r","F1r3!","$G0LD$",
      "#MINECRAFT","@STEVE","!Creeper!","$100","50%","Lvl99!"
    ],
    roundsRequired: 25,
    accuracyTarget: 85,
    unlocksBoss: 5
  }
];

// ── Boss definitions ──
// HP & damage redesigned for 10-20 word battles (see plan)
// Each boss has 2 phases: Phase 1 (short words), Phase 2 (rage — longer words, triggered at 50% HP)
const BOSSES = {
  1: {
    id: 1,
    name: '🧟 僵尸王',
    title: 'Home Row 试炼',
    description: '僵尸王率领亡灵大军进攻村庄！用你学到的 Home Row 键位击败它们！',
    icon: '🧟',
    // ── Battle params ──
    hp: 120,
    playerHp: 50,
    damageOnMiss: 5,
    baseDamage: 5,               // per-word base damage
    comboDamageCap: 7,           // max bonus from combo: floor(combo * 0.2) capped here
    timeLimit: 120,
    timeBonusPerWord: 6,         // bonus seconds per word completed
    phase2Threshold: 0.5,        // trigger phase 2 at 50% HP
    // ── Allowed keys for dynamic word generation ──
    allowedKeys: ['A','S','D','F','G','H','J','K','L'],
    // ── Phase 1 word pool (Home Row, 3-5 chars) ──
    wordPool: [
      'HAD','GLAD','FLAG','HAS','DASH','FALL','SAD','LAG','HALF',
      'ASK','ADD','DAD','GAS','HALL','FAD','LASH','SAG','SHAG',
      'SASS','LADS','GALA','GLADS','SASH','JAGS','LAGS','FADS',
      'GALL','HAGS','ALAS','FLAGS','SALSA','SHALL','SLASH','GLASS',
      'SALAD','FLASH','GALLS','HALLS','GLAD','DASH','LASS','JASS',
      'SAGA','ALGA','HASK','DAGS'
    ],
    // ── Phase 2 rage pool (Home Row, 5-7 chars) ──
    phase2WordPool: [
      'GLASSES','FLASHES','SALADS','SHALL','GLASS','FLASH','SLASH',
      'HALLS','GALLS','SALSA','HALAL','GALAS','SHAGGL','GLADSH',
      'FLASKL','SASSAF','GLASSL','SHALAL','LAGASH','HASLAG','FASLAD',
      'GLASAL','SALGAD','HALSHA','JAGLAS','SALGAS'
    ]
  },
  2: {
    id: 2,
    name: '🕷️ 蜘蛛女王',
    title: '上排试炼',
    description: '蜘蛛女王在森林深处织网！用你学到的上排 + Home Row 键位击败它！',
    icon: '🕷️',
    // ── Battle params ──
    hp: 180,
    playerHp: 60,
    damageOnMiss: 6,
    baseDamage: 5,
    comboDamageCap: 9,
    timeLimit: 150,
    timeBonusPerWord: 5,
    phase2Threshold: 0.5,
    // ── Allowed keys: Home Row + Top Row ──
    allowedKeys: ['A','S','D','F','G','H','J','K','L','Q','W','E','R','T','Y','U','I','O','P'],
    // ── Phase 1 word pool (Home+Top Row, 4-6 chars) ──
    wordPool: [
      'THERE','WHERE','WOULD','LITTLE','PEOPLE','PLEASE','FLOWER','POWER',
      'QUIET','WORLD','THAT','THIS','WITH','YOUR','THEY','WILL','HAVE',
      'FROM','LIKE','THREE','WRITE','STORY','TYPE','TREE','PARTY','HAPPY',
      'PRETTY','TOWER','HOUSE','MOUSE','SOUTH','NORTH','LIGHT','RIGHT',
      'WATER','HORSE','PURSE','LOOSE','PROUD','TROOP','SWEET','SLEEP',
      'GREEN','PLATE','SHAPE','SHIRT','SHOOT','SHOES','SHOPS','SPORT',
      'GREAT','GUARD','DAILY','EARLY','READY','ROYAL','LARGE','APPLE',
      'ROUTE','TRUST','PRIZE','PRICE','PRIDE','PROVE','PROOF','GROUP',
      'QUITE','QUIET','QUILT','QUELL','QUEUE','QUOTA','QUOTE','QUASH',
      'STEEP','STORE','STARE','STALE','STALK','STALL','STAR','STIR',
      'TRAIL','TRAIN','TRAIT','TREAD','TREAT','TRULY','TRIED','TRIAL'
    ],
    // ── Phase 2 rage pool (Home+Top Row, 6-9 chars) ──
    phase2WordPool: [
      'THROUGH','THOUGHT','FLOWERS','POWERFUL','PLEASE','LITTLE',
      'PEOPLE','THERE','WHERE','WOULD','QUIETLY','QUICKLY','HAPPILY',
      'PRETTY','STORIES','SPORTED','SPARKLE','STARTER','STEADY',
      'STREET','STROLL','STROKE','STROLL','PORTRAY','PLASTER',
      'TRAILER','TRAINED','TREASURE','TREATISE','TRIUMPH','TRUSTEE',
      'STEELER','STARTER','STEADIER','RETAILS','QUALITY','QUARTER',
      'QUAKES','QUEUED','QUILTER','QUOTED','QUOTAS','SLEEPER',
      'SWEETER','SWALLOW','SWEATER','SHELTER','SHADOWS'
    ]
  },
  3: {
    id: 3,
    name: '🐉 末影龙',
    title: '终极试炼',
    description: '末影龙降临！用你学到的全部键位进行最终的决战！',
    icon: '🐉',
    // ── Battle params ──
    hp: 250,
    playerHp: 70,
    damageOnMiss: 7,
    baseDamage: 5,
    comboDamageCap: 12,
    timeLimit: 180,
    timeBonusPerWord: 5,
    phase2Threshold: 0.5,
    // ── Allowed keys: all letters + basic punctuation ──
    allowedKeys: ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'],
    // ── Phase 1 word pool (full keyboard, 5-7 chars) ──
    wordPool: [
      'BEAUTIFUL','MOUNTAIN','CHAMPION','KEYBOARD','ADVENTURE','WONDERFUL',
      'MINECRAFT','DIAMOND','VILLAGE','CREEPER','SUNSHINE','RAINBOW',
      'COMPUTER','PRACTICE','TYPING','EXCITING','COURAGE','KINGDOM',
      'BASTION','NETHER','JUNGLE','DESERT','OCEAN','FOREST','CASTLE',
      'DRAGON','ZOMBIE','SKELETON','PILLAGE','LIGHTNING','THUNDER',
      'WHISPER','FEATHER','WEATHER','CREATURE','PICTURE','IMAGINE',
      'REMEMBER','TOGETHER','YESTERDAY','TOMORROW','EVERYONE','ANYONE',
      'NOTHING','BECAUSE','BETWEEN','BROTHER','SISTER','FAMILY',
      'STUDENT','TEACHER','FRIEND','MOTHER','FATHER','MONKEY',
      'SUMMER','AUTUMN','WINTER','SPRING','GARDEN','MARKET',
      'BRIDGE','THUNDER','CHICKEN','BLOSSOM','ELEPHANT','GIRAFFE',
      'PENGUIN','DOLPHIN','MORNING','EVENING','HISTORY','SCIENCE',
      'MUSIC','ARTIST','DANCER','SINGER','WRITER','PAINTER',
      'ROCKET','PLANET','GALAXY','COMET','METEOR','AURORA'
    ],
    // ── Phase 2 rage pool (full keyboard, 7-10 chars) ──
    phase2WordPool: [
      'CHAMPIONS','MOUNTAINS','WONDERFUL','BEAUTIFUL','KEYBOARDS',
      'ADVENTURES','SCULPTURE','LIGHTNING','THUNDER','STRAWBERRY',
      'BUTTERFLY','CHOCOLATE','UNIVERSE','TELESCOPE','MICROSCOPE',
      'HURRICANE','VOLCANO','PYRAMID','MYSTERY','LEGENDARY',
      'DRAGONFIRE','MINECRAFTER','ENDERMAN','SHULKER','BLAZE',
      'PHANTOM','WANDERING','TRADER','ILLAGER','RAVAGER',
      'EVERYONE','TOMORROW','YESTERDAY','TOGETHER','REMEMBER',
      'IMAGINE','CREATURE','WHISPER','FEATHER','WEATHER',
      'BROTHER','SISTER','FAMILY','STUDENT','TEACHER',
      'ELEPHANT','GIRAFFE','PENGUIN','DOLPHIN','KANGAROO',
      'BRILLIANT','SPECTACLE','MAGNIFICENT','INCREDIBLE'
    ]
  },

  // ── Boss 4: Number Row Boss ──
  4: {
    id: 4,
    name: '👻 数字幽灵',
    title: '数字试炼',
    description: '幽灵偷走了所有数字！用你新学的数字行技能把它们抢回来！',
    icon: '👻',
    hp: 200,
    playerHp: 60,
    damageOnMiss: 6,
    baseDamage: 5,
    comboDamageCap: 10,
    timeLimit: 150,
    timeBonusPerWord: 5,
    phase2Threshold: 0.5,
    allowedKeys: ['1','2','3','4','5','6','7','8','9','0','-'],
    // Phase 1: pure digit sequences
    wordPool: [
      '123','456','789','012','345','678','901','234','567','890',
      '111','222','333','444','555','666','777','888','999','000',
      '1234','5678','9012','3456','7890','1357','2468','3690','1470','2580',
      '101','202','303','404','505','606','707','808','909','100',
      '12345','67890','11223','44556','77889','99001','12121','34343','56565','78787',
      '19283','10293','38475','56473','83746','99887','66554','33221',
      '31415','27182','16180','14142','22360','61803','29979','45923'
    ],
    // Phase 2: alphanumeric codes (leetspeak style)
    phase2WordPool: [
      'H3LL0','P4SSW0RD','C0D3','L33T','M1N3','W0RLD','G4M3R',
      'B10CK','D14M0ND','ST0N3','1R0N','G0LD','C04L','5T1CK',
      'L4V4','W4T3R','F1R3','5H4D0W','L1GHT','D4RK','N1GHT',
      'P14Y3R','M4ST3R','L3V3L','ST4RT','N3XT','B0SS','3ND',
      'G4M30V3R','C0N71NU3','L04D1NG','S4V1NG','3RR0R','D3L3T3',
      '53CR3T','W1NN3R','HUNT3R','M1N3R','B41T','H3R0','Z3R0',
      '4LPHA','B3TA','G4MMA','D3LTA','3P51L0N','0M3GA','51GMA'
    ]
  },

  // ── Boss 5: Symbol Boss ──
  5: {
    id: 5,
    name: '👾 符号魔王',
    title: '符号试炼',
    description: '符号魔王释放了乱码诅咒！用 Shift 键召唤符号力量，破除诅咒！',
    icon: '👾',
    hp: 250,
    playerHp: 60,
    damageOnMiss: 7,
    baseDamage: 5,
    comboDamageCap: 12,
    timeLimit: 180,
    timeBonusPerWord: 5,
    phase2Threshold: 0.5,
    allowedKeys: ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','0','1','2','3','4','5','6','7','8','9','!','@','#','$','%','^','&','*','(',')'],
    // Phase 1: symbols + letters
    wordPool: [
      'Hi!','Wow!','Yes!','No!','Go!','Win!','#1','Top!','Best!',
      '@me','#tag','$100','50%','C00L!','N1C3!','Gr8!','Aw3s0m3!',
      'M1n3!','Cr4ft!','H3r0!','Z3r0!','W1n!','L0s3!','G@me!',
      'St@rt!','3nd!','P@ss!','F@il!','W00t!','Y@y!','Hmm...',
      '0h!','Ah@','#win','P@int','(^^)','(*.*)','(0_0)','<3',
      'R3@dy?','G0!G0!','F1ght!','D3f3nd!','Att@ck!','H3@l!',
      'D@rk','L1ght','F1r3','W@t3r','E@rth','W1nd','H3@rt',
      'St@r','M00n','Sun','SkY','S3@','L@nd','C@stl3','T0w3r',
      'C0d3r','G@m3r','H@ck3r','M@k3r','Bu1ld3r','M1n3r',
      'D3bug','F1x','R3st@rt','R3l0@d','Upgr@d3','Unl0ck'
    ],
    // Phase 2: complex symbol patterns
    phase2WordPool: [
      'H3LL0!','P@SSW0RD!','#MINECRAFT','@PLAYER','$100!',
      'W3LC0M3!','G@ME-0V3R!','L3V3L-UP!','P0W3R-UP!',
      'C0D3-R3D!','M@X-L3V3L','H1-SC0R3!','@W3S0M3!',
      'G00D-LUCK!','N1C3-W0RK!','K33P-G01NG!',
      'W0W!!','Y3S!!','N000!!','H@H@!','(^^)/','\\(0_0)/',
      '#1-V1CT0RY','T0P-S3CR3T','M@ST3R-K3Y','B0SS-K3Y',
      'D14M0ND!!','N3TH3R1T3','3ND-P0RT@L','W1TH3R!!',
      '3ND3RM@N!!','CR33P3R!!','Z0MB13!!','SK3L3T0N!',
      'H@PPY-D@Y!','G00D-J0B!','W3LL-D0N3!','N1C3-TRY!'
    ]
  }
};

// ── Dynamic boss word generator ──
// When pools run low, generate synthetic "words" from the boss's allowed keys.
function generateBossWordPool(allowedKeys, minLen, maxLen, count) {
  const pool = [];
  const seen = new Set();
  const vowels = allowedKeys.filter(k => 'AEIOU'.includes(k));
  const consonants = allowedKeys.filter(k => !'AEIOU'.includes(k));

  // Helper: alternate consonant-vowel for plausible "word" shape
  function randomLetter(isVowel) {
    const src = isVowel && vowels.length > 0 ? vowels : consonants.length > 0 ? consonants : allowedKeys;
    return src[Math.floor(Math.random() * src.length)];
  }

  let attempts = 0;
  while (pool.length < count && attempts < count * 10) {
    attempts++;
    const len = minLen + Math.floor(Math.random() * (maxLen - minLen + 1));
    let word = '';
    let wantVowel = Math.random() > 0.4; // Start with vowel ~60% of time
    for (let i = 0; i < len; i++) {
      word += randomLetter(wantVowel);
      wantVowel = !wantVowel;
    }
    // Ensure some variety: don't generate the same word twice
    if (!seen.has(word)) {
      seen.add(word);
      pool.push(word);
    }
  }
  return pool;
}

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
