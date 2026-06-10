/* === Boss Trial Mode === */

let bossState = {
  boss: null,
  hp: 0,
  maxHp: 0,
  playerHp: 100,
  playerMaxHp: 100,
  currentWord: '',
  typedSoFar: '',
  wordsCompleted: 0,
  totalKeystrokes: 0,   // Track total keystrokes for WPM
  timeLeft: 0,
  timeLimit: 0,
  timerInterval: null,
  active: false,
  bossDefeated: false,
  // ── Phase system ──
  phase: 1,                  // 1 or 2
  baseDamage: 5,             // per-word base damage from boss def
  comboDamageCap: 7,         // max combo bonus from boss def
  usedWords: new Set()       // words already shown this phase
};

// Start a boss trial
function startBossTrial(bossId) {
  const boss = BOSSES[bossId];
  if (!boss) return;

  initAudio();

  App.mode = 'bossBattle';
  App.paused = false;
  updateBGMForScene();
  if (!isBGMPlaying()) playBGM();
  if (typeof challengeTrackModeUsed === 'function') challengeTrackModeUsed('boss');

  bossState = {
    boss: boss,
    hp: boss.hp,
    maxHp: boss.hp,
    playerHp: boss.playerHp,
    playerMaxHp: boss.playerHp,
    currentWord: '',
    typedSoFar: '',
    wordsCompleted: 0,
    totalKeystrokes: 0,
    timeLeft: boss.timeLimit,
    timeLimit: boss.timeLimit,
    timerInterval: null,
    active: true,
    bossDefeated: false,
    // ── Phase system ──
    phase: 1,
    baseDamage: boss.baseDamage,
    comboDamageCap: boss.comboDamageCap,
    usedWords: new Set()
  };

  // Start session (reset per mode for accurate WPM)
  startSession(App.state);

  showScreen('bossBattle');

  // Clean up rage classes from previous battle
  const screen = document.getElementById('bossBattle');
  if (screen) screen.classList.remove('boss-phase-2', 'boss-rage-active', 'boss-rage');

  document.getElementById('bossName').textContent = boss.name;
  document.getElementById('bossTitle').textContent = boss.title;
  document.getElementById('bossIcon').textContent = boss.icon;
  document.getElementById('bossDesc').textContent = boss.description;

  // Phase indicator
  const phaseEl = document.getElementById('bossPhase');
  if (phaseEl) { phaseEl.textContent = '阶段 1/2'; phaseEl.style.color = 'var(--green)'; }

  // Render keyboard (show number row only for bosses that use digits/symbols)
  renderKeyboard('bossKeyboard', needsNumberRow(boss.allowedKeys));
  renderHands('bossHandsDisplay', null);

  // Pick first word
  pickBossWord();

  // Update displays
  updateBossUI();

  // Start timer
  bossState.timerInterval = setInterval(updateBossTimer, 1000);

  // Intro animation sound
  playBossIntro();
  // Daily challenge: boss attempt
  if (typeof challengeTrackBossAttempt === 'function') challengeTrackBossAttempt();
  showMessage(`⚔️ ${boss.name} 出现了！输入单词击败它！`, '#FF6B6B');

  createBgBlocks();
}

// Pick a random word for the boss (phase-aware, avoids repeats)
function pickBossWord() {
  if (!bossState.active) return;

  const boss = bossState.boss;
  // Choose pool by phase
  let pool = bossState.phase === 1 ? boss.wordPool : (boss.phase2WordPool || boss.wordPool);

  // Filter out used words
  const fresh = pool.filter(w => !bossState.usedWords.has(w));
  let chosen;
  if (fresh.length > 0) {
    chosen = fresh[Math.floor(Math.random() * fresh.length)];
  } else if (boss.allowedKeys) {
    // Pool exhausted — generate synthetic words
    const minLen = bossState.phase === 1 ? 3 : 5;
    const maxLen = bossState.phase === 1 ? 5 : 8;
    const synthetic = generateBossWordPool(boss.allowedKeys, minLen, maxLen, 10);
    bossState.usedWords.clear();
    chosen = synthetic[Math.floor(Math.random() * synthetic.length)];
  } else {
    // Fallback: clear history and reuse pool
    bossState.usedWords.clear();
    chosen = pool[Math.floor(Math.random() * pool.length)];
  }

  bossState.currentWord = chosen;
  bossState.typedSoFar = '';
  bossState.usedWords.add(chosen);

  renderBossWord();
}

// Render the current word with typed highlighting
function renderBossWord() {
  const wordEl = document.getElementById('bossWord');
  if (!wordEl) return;

  const word = bossState.currentWord;
  const typed = bossState.typedSoFar.length;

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

  // Highlight the next key to press on keyboard
  if (typed < word.length) {
    const nextKey = word[typed];
    highlightTargetKey(nextKey);
    const fi = getFingerForKey(nextKey);
    renderHands('bossHandsDisplay', nextKey);
  }
}

// Update boss UI
function updateBossUI() {
  // Boss HP
  const hpPct = (bossState.hp / bossState.maxHp) * 100;
  const hpFill = document.getElementById('bossHpFill');
  if (hpFill) hpFill.style.width = hpPct + '%';

  const hpText = document.getElementById('bossHpText');
  if (hpText) hpText.textContent = `${bossState.hp}/${bossState.maxHp}`;

  // Player HP (uses boss's playerHp as max)
  updateHPBar(bossState.playerHp, bossState.playerMaxHp);

  // Score / words completed
  updateScore(bossState.wordsCompleted);

  // Timer
  const timerEl = document.getElementById('bossTimer');
  if (timerEl) {
    timerEl.textContent = formatTime(bossState.timeLeft);
    timerEl.style.color = bossState.timeLeft < 20 ? 'var(--red)' : 'var(--gold)';
  }

  // Combo
  const comboEl = document.getElementById('bossCombo');
  if (comboEl) comboEl.textContent = App.state.combo;

}

// Timer tick
function updateBossTimer() {
  if (!bossState.active) return;
  bossState.timeLeft--;
  updateBossUI();

  if (bossState.timeLeft <= 0) {
    bossDefeat();
  }
}

// Format seconds to mm:ss
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Process keystroke in boss mode
function processBossKeystroke(key) {
  if (!bossState.active) return;

  const word = bossState.currentWord;
  const nextIdx = bossState.typedSoFar.length;

  if (nextIdx >= word.length) return;

  const expectedKey = word[nextIdx];
  const reactionTime = Date.now() - (bossState._lastKeyTime || Date.now());
  bossState._lastKeyTime = Date.now();

  const isCorrect = key === expectedKey;

  // Track stats
  trackKeystroke(App.state, key, isCorrect, reactionTime);

  if (isCorrect) {
    // CORRECT
    bossState.typedSoFar += key;
    bossState.totalKeystrokes++;
    flashKeyCorrect(key);
    pressKey(key);
    playHitSound();
    renderBossWord();

    // Check if word complete
    if (bossState.typedSoFar === word) {
      bossWordComplete();
    }
  } else {
    // WRONG
    bossState.totalKeystrokes++;
    flashKeyWrong(key);
    pressKey(key);
    playWrongSound();
    screenFlash();

    // Deal damage to player
    bossState.playerHp -= bossState.boss.damageOnMiss;
    playHurtSound();
    showMessage(`❌ 错误！-${bossState.boss.damageOnMiss} HP`, '#FF6B6B');

    if (bossState.playerHp <= 0) {
      bossState.playerHp = 0;
      updateBossUI();
      bossDefeat();
      return;
    }
  }

  updateBossUI();
}

// Word completed successfully
function bossWordComplete() {
  bossState.wordsCompleted++;

  // ── New damage formula: base + combo bonus (capped) ──
  const comboBonus = Math.min(Math.floor(App.state.combo * 0.2), bossState.comboDamageCap);
  const dmg = bossState.baseDamage + comboBonus;
  bossState.hp -= dmg;

  if (bossState.hp <= 0) {
    bossState.hp = 0;
    updateBossUI();
    bossVictory();
    return;
  }

  // ── Phase transition check ──
  const hpRatio = bossState.hp / bossState.maxHp;
  if (bossState.phase === 1 && hpRatio <= bossState.boss.phase2Threshold) {
    triggerPhaseTwo();
  }

  // Bonus time for completing a word
  const timeBonus = bossState.boss.timeBonusPerWord || 3;
  bossState.timeLeft = Math.min(bossState.timeLeft + timeBonus, bossState.timeLimit);

  showMessage(`✅ -${dmg} HP！连击 x${App.state.combo}`, '#7CFC00');

  // Boss hit animation
  const bossIcon = document.getElementById('bossIcon');
  if (bossIcon) {
    bossIcon.style.animation = 'none';
    bossIcon.offsetHeight;
    bossIcon.style.animation = 'monster-hit 0.3s';
  }

  updateBossUI();
  pickBossWord();
}

// ── Phase transition: Boss enters RAGE mode ──
function triggerPhaseTwo() {
  bossState.phase = 2;
  bossState.usedWords.clear(); // Fresh word pool for phase 2

  // Transition BGM to rage mode
  transitionBossToRage();

  // Update phase indicator
  const phaseEl = document.getElementById('bossPhase');
  if (phaseEl) { phaseEl.textContent = '💢 阶段 2/2'; phaseEl.style.color = 'var(--red)'; }

  // Screen flash + permanent rage visual
  const screen = document.getElementById('bossBattle');
  if (screen) {
    screen.classList.add('boss-rage', 'boss-phase-2', 'boss-rage-active');
    setTimeout(() => screen.classList.remove('boss-rage'), 800);
    // Keep boss-phase-2 and boss-rage-active for the rest of the battle
  }

  // Big announcement
  showMessage('💢 Boss 进入狂暴状态！词变长了！', '#FF4500');

  // Play a dramatic sound
  playHurtSound();

  // Pick the first phase-2 word immediately
  pickBossWord();
}

// Boss defeated (player wins)
function bossVictory() {
  bossState.active = false;
  bossState.bossDefeated = true;
  clearInterval(bossState.timerInterval);

  // Record daily session
  recordDailySession(App.state);

  // Mark boss as defeated
  if (!App.state.bossesDefeated.includes(bossState.boss.id)) {
    App.state.bossesDefeated.push(bossState.boss.id);
  }

  // Big XP reward
  const xpReward = bossState.boss.id * 500;
  addXP(App.state, xpReward);

  // Add rare items to inventory
  const rareBlocks = ['diamond', 'gold', 'iron'];
  rareBlocks.forEach(type => {
    const bt = BLOCK_TYPES.find(b => b.id === type);
    if (bt) addToInventory(App.state, bt);
  });

  // Check achievements
  const newAchs = checkAchievements(App.state);

  saveState(App.state);

  // Sound
  playBossDefeated();
  playLevelUpSound();

  // Show victory screen
  if (typeof challengeTrackSessionEnd === 'function') {
    const timeUsedSec = bossState.timeLimit - bossState.timeLeft;
    const bossWPM = timeUsedSec > 0 ? Math.round((bossState.totalKeystrokes / 5) / (timeUsedSec / 60)) : 0;
    challengeTrackSessionEnd(bossState.totalKeystrokes, 0, bossWPM);
  }
  showBossResultScreen(true, xpReward, newAchs);
}

// Player loses
function bossDefeat() {
  bossState.active = false;
  clearInterval(bossState.timerInterval);

  recordDailySession(App.state);

  // Still track some progress
  const xpReward = bossState.wordsCompleted * 10;
  if (xpReward > 0) addXP(App.state, xpReward);

  saveState(App.state);

  // Sound
  playHurtSound();

  if (typeof challengeTrackSessionEnd === 'function') {
    const timeUsedSec = bossState.timeLimit - bossState.timeLeft;
    const bossWPM = timeUsedSec > 0 ? Math.round((bossState.totalKeystrokes / 5) / (timeUsedSec / 60)) : 0;
    challengeTrackSessionEnd(bossState.totalKeystrokes, bossState.boss.damageOnMiss > 0 ? 1 : 0, bossWPM);
  }
  showBossResultScreen(false, xpReward, []);
}

// Show boss result screen
function showBossResultScreen(won, xpReward, newAchs) {
  const overlay = document.getElementById('bossResult');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  const title = document.getElementById('brTitle');
  const icon = document.getElementById('brIcon');
  const stats = document.getElementById('brStats');

  if (won) {
    title.textContent = '🎉 胜利！';
    title.style.color = 'var(--gold)';
    icon.textContent = '🏆';
    icon.style.fontSize = '64px';
  } else {
    title.textContent = '💀 失败了...';
    title.style.color = 'var(--red)';
    icon.textContent = bossState.boss.icon.split(' ')[0] || '💀';
    icon.style.fontSize = '64px';
  }

  const timeUsed = bossState.timeLimit - bossState.timeLeft;
  const phasesReached = bossState.phase;
  stats.innerHTML = `
    <div><span class="stat-label">Boss</span><span class="stat-value">${bossState.boss.name}</span></div>
    <div><span class="stat-label">完成单词</span><span class="stat-value">${bossState.wordsCompleted} 个</span></div>
    <div><span class="stat-label">到达阶段</span><span class="stat-value">${phasesReached}/2</span></div>
    <div><span class="stat-label">用时</span><span class="stat-value">${formatTime(timeUsed)}</span></div>
    <div><span class="stat-label">最高连击</span><span class="stat-value">${App.state.maxCombo}</span></div>
    <div><span class="stat-label">奖励经验</span><span class="stat-value">${xpReward} XP</span></div>
    <div style="color:var(--text-muted);font-size:8px;text-align:center;margin-top:8px;border:none;padding:0">Enter 再战 · Esc 返回菜单</div>
  `;

  // Show new achievements
  if (newAchs.length > 0) {
    newAchs.forEach(ach => showAchievement(ach));
  }

  // Button handlers
  const retryBtn = document.getElementById('btnBossRetry');
  const menuBtn = document.getElementById('btnBossMenu');

  // Update retry button text
  if (retryBtn) retryBtn.textContent = '⚔️ 再战一次';

  const retryAction = () => {
    cleanupBossResultKeys();
    overlay.classList.add('hidden');
    startBossTrial(bossState.boss.id);
  };
  const menuAction = () => {
    cleanupBossResultKeys();
    overlay.classList.add('hidden');
    showMenu();
  };

  if (retryBtn) retryBtn.onclick = retryAction;
  if (menuBtn) menuBtn.onclick = menuAction;

  // Keyboard shortcuts: Enter=retry, Esc=menu
  function handleBossResultKey(e) {
    if (e.key === 'Enter') { e.preventDefault(); retryAction(); }
    else if (e.key === 'Escape') { e.preventDefault(); menuAction(); }
  }
  document.addEventListener('keydown', handleBossResultKey);
  bossState._resultKeyHandler = handleBossResultKey;
}

// Clean up keyboard listener when result screen is dismissed
function cleanupBossResultKeys() {
  if (bossState._resultKeyHandler) {
    document.removeEventListener('keydown', bossState._resultKeyHandler);
    bossState._resultKeyHandler = null;
  }
}
