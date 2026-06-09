/* === Boss Trial Mode === */

let bossState = {
  boss: null,
  hp: 0,
  maxHp: 0,
  playerHp: 100,
  currentWord: '',
  typedSoFar: '',
  wordsCompleted: 0,
  totalKeystrokes: 0,   // Track total keystrokes for WPM
  timeLeft: 0,
  timeLimit: 0,
  timerInterval: null,
  active: false,
  bossDefeated: false
};

// Start a boss trial
function startBossTrial(bossId) {
  const boss = BOSSES[bossId];
  if (!boss) return;

  initAudio();

  App.mode = 'bossBattle';
  App.paused = false;

  bossState = {
    boss: boss,
    hp: boss.hp,
    maxHp: boss.hp,
    playerHp: 100,
    currentWord: '',
    typedSoFar: '',
    wordsCompleted: 0,
    totalKeystrokes: 0,
    timeLeft: boss.timeLimit,
    timeLimit: boss.timeLimit,
    timerInterval: null,
    active: true,
    bossDefeated: false
  };

  // Start session (reset per mode for accurate WPM)
  startSession(App.state);

  showScreen('bossBattle');
  document.getElementById('bossName').textContent = boss.name;
  document.getElementById('bossTitle').textContent = boss.title;
  document.getElementById('bossIcon').textContent = boss.icon;
  document.getElementById('bossDesc').textContent = boss.description;

  // Render keyboard
  renderKeyboard('bossKeyboard');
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

// Pick a random word for the boss
function pickBossWord() {
  if (!bossState.active) return;

  const pool = bossState.boss.wordPool;
  // Remove the last word to avoid repeats
  const available = pool.filter(w => w !== bossState.currentWord);
  const pool2 = available.length > 0 ? available : pool;

  bossState.currentWord = pool2[Math.floor(Math.random() * pool2.length)];
  bossState.typedSoFar = '';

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

  // Player HP
  updateHPBar(bossState.playerHp);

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

  // Deal damage to boss
  const baseDmg = 10;
  const comboBonus = Math.floor(App.state.combo * 0.5);
  const dmg = Math.min(baseDmg + comboBonus, bossState.maxHp);
  bossState.hp -= dmg;

  if (bossState.hp <= 0) {
    bossState.hp = 0;
    updateBossUI();
    bossVictory();
    return;
  }

  // Bonus time for completing a word
  bossState.timeLeft = Math.min(bossState.timeLeft + 3, bossState.timeLimit);

  showMessage(`✅ +${dmg} 伤害！连击 x${App.state.combo}`, '#7CFC00');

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
  stats.innerHTML = `
    <div><span class="stat-label">Boss</span><span class="stat-value">${bossState.boss.name}</span></div>
    <div><span class="stat-label">完成单词</span><span class="stat-value">${bossState.wordsCompleted} 个</span></div>
    <div><span class="stat-label">用时</span><span class="stat-value">${formatTime(timeUsed)}</span></div>
    <div><span class="stat-label">最高连击</span><span class="stat-value">${App.state.maxCombo}</span></div>
    <div><span class="stat-label">奖励经验</span><span class="stat-value">${xpReward} XP</span></div>
    <div style="color:var(--text-muted);font-size:8px;text-align:center;margin-top:8px;border:none;padding:0">Enter 重试 · Esc 返回菜单</div>
  `;

  // Show new achievements
  if (newAchs.length > 0) {
    newAchs.forEach(ach => showAchievement(ach));
  }

  // Button handlers
  const retryBtn = document.getElementById('btnBossRetry');
  const menuBtn = document.getElementById('btnBossMenu');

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
