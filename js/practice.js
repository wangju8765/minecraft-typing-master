/* === Practice Mode with Curriculum === */

let practiceState = {
  lesson: null,
  roundIndex: 0,
  totalRounds: 0,
  content: [],
  currentTarget: '',
  blockElements: [],      // Track block DOM elements for the current grid
  roundHits: 0,
  roundMisses: 0,
  startTime: 0,           // Mode start timestamp for WPM calculation
  lastKeyTime: 0,
  completed: false
};

// Start a lesson
function startLesson(lessonId) {
  const lesson = getLesson(lessonId);
  if (!lesson) return;

  initAudio();

  App.mode = 'practice';
  App.paused = false;
  if (typeof challengeTrackModeUsed === 'function') challengeTrackModeUsed('practice');

  practiceState = {
    lesson: lesson,
    roundIndex: 0,
    totalRounds: lesson.roundsRequired,
    content: generateLessonContent(lesson, lesson.roundsRequired),
    currentTarget: '',
    blockElements: [],
    roundHits: 0,
    roundMisses: 0,
    startTime: Date.now(),
    lastKeyTime: Date.now(),
    completed: false
  };

  // Scene-based BGM
  updateBGMForScene();
  if (!isBGMPlaying()) playBGM();

  // Start session tracking (reset per mode for accurate WPM)
  startSession(App.state);

  showScreen('practice');
  document.getElementById('lessonTitle').textContent = `第 ${lesson.id} 课`;
  document.getElementById('lessonSubtitle').textContent = lesson.title;
  document.getElementById('lessonDesc').textContent = lesson.description;

  // Show new keys if intro phase
  showLessonIntro(lesson);

  // Render keyboard with finger zones (show number row only when lesson uses number keys)
  renderKeyboard('keyboard', needsNumberRow(lesson.practiceKeys));
  renderHands('handsDisplay', null);

  // Create grid
  createPracticeGrid();
  pickPracticeTarget();
  updatePracticeStats(App.state);
  updateInventoryUI(App.state);
  updateBGMIcons(isBGMPlaying());

  // Show progress
  updateLessonProgress();
}

// Show lesson intro (new keys display)
function showLessonIntro(lesson) {
  const introDiv = document.getElementById('lessonIntro');
  if (!introDiv) return;

  if (lesson.newKeys.length === 0) {
    // Review lesson - no new keys
    introDiv.innerHTML = `
      <div class="new-keys-display">
        <span style="color:var(--gold);font-size:var(--font-sm)">📋 复习课 — 没有新键位</span>
      </div>
    `;
  } else {
    const badges = lesson.newKeys.map(key => {
      const fi = getFingerForKey(key);
      return `
        <div class="new-key-badge">
          <div class="key-letter">${key}</div>
          <div class="key-finger" style="color:${fi.color}">${fi.fingerName}</div>
        </div>
      `;
    }).join('');
    introDiv.innerHTML = `<div class="new-keys-display">${badges}</div>`;
  }

  // Show finger hint for the new keys
  if (lesson.newKeys.length > 0) {
    const firstKey = lesson.newKeys[0];
    const fi = getFingerForKey(firstKey);
    showMessage(`🖐️ 新键位：${lesson.newKeys.join(' ')} — 注意手指位置！`, '#FFD700');
  }
}

// Create the block grid for practice
function createPracticeGrid() {
  const grid = document.getElementById('grid');
  if (!grid) return;
  grid.innerHTML = '';
  practiceState.blockElements = [];

  const lesson = practiceState.lesson;
  const allKeys = lesson.practiceKeys;

  for (let i = 0; i < 15; i++) {
    // Weight: 50% new keys, 50% all learned keys
    let key;
    if (lesson.newKeys.length > 0 && Math.random() < 0.5) {
      key = lesson.newKeys[Math.floor(Math.random() * lesson.newKeys.length)];
    } else {
      key = allKeys[Math.floor(Math.random() * allKeys.length)];
    }

    // Assign block type based on rarity
    const bt = pickBlockType(App.state.level);

    const block = document.createElement('div');
    block.className = `block block-${bt.id}`;
    block.innerHTML = `<span class="block-letter">${key}</span>`;
    block.dataset.letter = key;
    block.dataset.type = bt.id;

    block.addEventListener('click', () => handleBlockClick(key));
    grid.appendChild(block);
    practiceState.blockElements.push(block);
  }
}

// Pick a block type based on level (higher level = better chances)
function pickBlockType(level) {
  const weights = { ...BLOCK_RARITY_WEIGHTS };
  // Adjust weights based on level
  if (level >= 10) { weights.diamond += 5; weights.gold += 5; }
  else if (level >= 5) { weights.gold += 3; weights.iron += 3; }
  else if (level >= 3) { weights.iron += 2; weights.coal += 2; }

  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (const [type, weight] of Object.entries(weights)) {
    roll -= weight;
    if (roll <= 0) return BLOCK_TYPES.find(b => b.id === type);
  }
  return BLOCK_TYPES[0]; // dirt fallback
}

// Pick the current target (one of the visible block letters)
function pickPracticeTarget() {
  const blocks = document.querySelectorAll('#grid .block');
  if (blocks.length === 0) {
    createPracticeGrid();
    return pickPracticeTarget();
  }

  const available = Array.from(blocks).map(b => b.dataset.letter);
  practiceState.currentTarget = available[Math.floor(Math.random() * available.length)];

  // Update UI
  document.getElementById('target').textContent = practiceState.currentTarget;

  // Highlight on virtual keyboard
  highlightTargetKey(practiceState.currentTarget);

  // Show hand diagram for current finger
  renderHands('handsDisplay', practiceState.currentTarget);

  practiceState.lastKeyTime = Date.now();
}

// Handle block click (mouse fallback)
function handleBlockClick(letter) {
  processKeystroke(letter);
}

// Process a keystroke in practice mode
function processKeystroke(key) {
  if (practiceState.completed) return;
  if (!practiceState.currentTarget) return;

  const reactionTime = Date.now() - practiceState.lastKeyTime;
  const isCorrect = key === practiceState.currentTarget;

  // Track stats
  trackKeystroke(App.state, key, isCorrect, reactionTime);

  if (isCorrect) {
    // CORRECT!
    practiceState.roundHits++;
    flashKeyCorrect(key);
    pressKey(key);
    playHitSound();
    // Clear target immediately to prevent double-mining
    const targetLetter = practiceState.currentTarget;
    practiceState.currentTarget = null;
    minePracticeBlock(targetLetter);
  } else {
    // WRONG
    practiceState.roundMisses++;
    flashKeyWrong(key);
    pressKey(key);
    playWrongSound();
    screenFlash();
    // Show feedback
    const fi = getFingerForKey(practiceState.currentTarget);
    showMessage(`❌ 不对哦！用 ${fi.fingerName} 按【${practiceState.currentTarget}】`, '#FF6B6B');
  }

  updatePracticeStats(App.state);
}

// Mine a block (correct answer)
function minePracticeBlock(letter) {
  const block = document.querySelector(`#grid .block[data-letter="${letter}"]:not(.block-minecrafted)`);
  if (!block) return;

  const blockType = block.dataset.type;
  const bt = BLOCK_TYPES.find(b => b.id === blockType) || BLOCK_TYPES[0];

  // Play sound
  playMineSound(bt.id);

  // Calculate XP with combo bonus
  const comboBonus = 1 + App.state.combo * 0.1;
  const xpGain = Math.floor(bt.xp * comboBonus);
  const leveledUp = addXP(App.state, xpGain);

  // Add to inventory
  addToInventory(App.state, bt);
  // Daily challenge: free mine (free play mode id === 0)
  if (practiceState.lesson && practiceState.lesson.id === 0 && typeof challengeTrackFreeMine === 'function') challengeTrackFreeMine();
  if (practiceState.lesson && practiceState.lesson.id === 0 && typeof challengeTrackBlockCollected === 'function') challengeTrackBlockCollected();

  // Effects
  if (leveledUp) {
    playLevelUpSound();
    showAchievement('⬆️ 升级了！', `现在是 ${App.state.level} 级矿工！`, '⬆️');
  }
  showMessage(`+${xpGain} XP！${App.state.combo >= 10 ? '🔥连击x' + App.state.combo : ''}`, '#7CFC00');

  // Animate block
  block.classList.add('block-minecrafted');

  // Replace block after animation
  setTimeout(() => {
    block.remove();
    addPracticeBlock();
    pickPracticeTarget();
    advanceLessonRound();
  }, 300);

  updateInventoryUI(App.state);

  // Float XP number
  const rect = block.getBoundingClientRect();
  floatNumber(`+${xpGain}`, '#FFD700', rect.left + rect.width / 2, rect.top);
}

// Add a new block to the grid
function addPracticeBlock() {
  const grid = document.getElementById('grid');
  if (!grid || grid.children.length >= 15) return;

  const lesson = practiceState.lesson;
  const allKeys = lesson.practiceKeys;

  let key;
  if (lesson.newKeys.length > 0 && Math.random() < 0.6) {
    key = lesson.newKeys[Math.floor(Math.random() * lesson.newKeys.length)];
  } else {
    key = allKeys[Math.floor(Math.random() * allKeys.length)];
  }

  const bt = pickBlockType(App.state.level);
  const block = document.createElement('div');
  block.className = `block block-${bt.id} block-new`;
  block.innerHTML = `<span class="block-letter">${key}</span>`;
  block.dataset.letter = key;
  block.dataset.type = bt.id;

  const fi = getFingerForKey(key);
  const dot = document.createElement('span');
  dot.className = 'finger-dot';
  dot.style.background = fi.color;
  block.appendChild(dot);

  block.addEventListener('click', () => handleBlockClick(key));
  grid.appendChild(block);
}

// Advance to next round
function advanceLessonRound() {
  practiceState.roundIndex++;

  updateLessonProgress();

  if (practiceState.roundIndex >= practiceState.totalRounds) {
    completeLesson();
  }
}

// Update progress bar
function updateLessonProgress() {
  const bar = document.getElementById('lessonProgressBar');
  const text = document.getElementById('lessonProgressText');
  if (!bar || !text) return;

  const pct = Math.round((practiceState.roundIndex / practiceState.totalRounds) * 100);
  bar.style.width = pct + '%';
  text.textContent = `${practiceState.roundIndex}/${practiceState.totalRounds}`;

  // Accuracy
  const total = practiceState.roundHits + practiceState.roundMisses;
  const acc = total === 0 ? 100 : Math.round((practiceState.roundHits / total) * 100);
  const accEl = document.getElementById('lessonAccuracy');
  if (accEl) {
    accEl.textContent = acc + '%';
    accEl.style.color = acc >= 90 ? 'var(--green)' : acc >= 80 ? 'var(--gold)' : 'var(--red)';
  }
}

// Complete the lesson
function completeLesson() {
  practiceState.completed = true;

  const total = practiceState.roundHits + practiceState.roundMisses;
  const accuracy = total === 0 ? 100 : Math.round((practiceState.roundHits / total) * 100);
  const stars = calculateStars(accuracy, practiceState.lesson.accuracyTarget);

  // Record daily session
  recordDailySession(App.state);

  // Update completed lessons
  if (!App.state.completedLessons.includes(practiceState.lesson.id)) {
    App.state.completedLessons.push(practiceState.lesson.id);
  }

  // Update stars (keep best)
  const prevStars = App.state.lessonStars[practiceState.lesson.id] || 0;
  if (stars > prevStars) {
    App.state.lessonStars[practiceState.lesson.id] = stars;
  }

  // Check for perfect lesson
  App.state._justPerfectLesson = accuracy === 100;
  // Daily challenge: lesson star
  if (stars >= 2 && typeof challengeTrackLessonStar === 'function') challengeTrackLessonStar();
  if (stars >= 3 && typeof challengeTrackLesson3Star === 'function') challengeTrackLesson3Star();
  if (accuracy === 100 && typeof challengeTrackPerfectRound === 'function') challengeTrackPerfectRound();
  // Calculate mode-specific WPM (not global session WPM)
  const elapsedMin = practiceState.startTime ? (Date.now() - practiceState.startTime) / 60000 : 0;
  const modeWPM = elapsedMin >= 0.1 ? Math.round((practiceState.roundHits / 5) / elapsedMin) : 0;
  if (typeof challengeTrackSessionEnd === 'function') challengeTrackSessionEnd(practiceState.roundHits, practiceState.roundMisses, modeWPM);

  // Check achievements
  const newAchs = checkAchievements(App.state);
  App.state._justPerfectLesson = false;

  // Save
  saveState(App.state);

  // Show completion screen
  showLessonCompleteScreen(stars, accuracy);

  // Sound
  if (stars >= 2) {
    playLessonCompleteSound();
  }

  // Show achievements
  newAchs.forEach(ach => showAchievement(ach));

  // Check if boss unlocked
  const boss = getBossForLesson(practiceState.lesson.id);
  if (boss && stars >= 2) {
    setTimeout(() => {
      showMessage(`⚔️ Boss 试炼已解锁：${boss.name}！`, '#FFD700');
    }, 1500);
  }
}

// Show lesson complete overlay
function showLessonCompleteScreen(stars, accuracy) {
  const overlay = document.getElementById('lessonComplete');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  document.getElementById('lcTitle').textContent =
    stars >= 3 ? '🎉 完美通关！' : stars >= 2 ? '✅ 顺利通过！' : '📚 继续加油！';

  // Render stars
  const starsDiv = document.getElementById('lcStars');
  starsDiv.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const star = document.createElement('span');
    star.className = 'star';
    star.textContent = i < stars ? '⭐' : '☆';
    starsDiv.appendChild(star);
  }

  document.getElementById('lcAccuracy').textContent = `准确率：${accuracy}%`;
  document.getElementById('lcCombo').textContent = `最高连击：${App.state.maxCombo}`;

  const nextLesson = getNextLesson(practiceState.lesson.id);
  const continueBtn = document.getElementById('btnContinue');

  if (stars >= 2 && nextLesson) {
    document.getElementById('lcNext').textContent = `下一课：第 ${nextLesson.id} 课 - ${nextLesson.title}`;
    if (continueBtn) {
      continueBtn.textContent = '▶ 下一课';
      continueBtn.onclick = () => {
        overlay.classList.add('hidden');
        startLesson(nextLesson.id);
      };
    }
  } else if (stars < 2) {
    document.getElementById('lcNext').textContent = '再试一次达到 ⭐⭐ 即可解锁下一课！';
    if (continueBtn) {
      continueBtn.textContent = '🔄 再试一次';
      continueBtn.onclick = () => {
        overlay.classList.add('hidden');
        startLesson(practiceState.lesson.id);
      };
    }
  } else {
    document.getElementById('lcNext').textContent = '🎊 所有课程已完成！';
    if (continueBtn) {
      continueBtn.textContent = '🏠 返回菜单';
      continueBtn.onclick = () => {
        overlay.classList.add('hidden');
        showMenu();
      };
    }
  }

  // Boss button
  const boss = getBossForLesson(practiceState.lesson.id);
  const bossBtn = document.getElementById('btnBoss');
  if (boss && stars >= 2 && bossBtn) {
    bossBtn.classList.remove('hidden');
    bossBtn.textContent = `⚔️ 挑战 Boss：${boss.name}`;
    bossBtn.onclick = () => {
      overlay.classList.add('hidden');
      startBossTrial(boss.id);
    };
  } else if (bossBtn) {
    bossBtn.classList.add('hidden');
  }
}

// Continue from lesson complete overlay
function continueLesson() {
  const overlay = document.getElementById('lessonComplete');
  if (!overlay) return;
  overlay.classList.add('hidden');

  const stars = App.state.lessonStars[practiceState.lesson.id] || 0;
  const nextLesson = getNextLesson(practiceState.lesson.id);

  if (stars >= 2 && nextLesson) {
    startLesson(nextLesson.id);
  } else if (stars < 2) {
    startLesson(practiceState.lesson.id);
  } else {
    showMenu();
  }
}
