/* === Daily Practice Mode ===
 * Auto-generates practice content based on the user's weak keys.
 * Three phases: single keys → combos → words
 */

let dailyState = {
  targetKeys: [],        // 4-6 weak keys for today
  sequence: [],          // Full practice sequence (letters/combos/words)
  currentIndex: 0,
  typedSoFar: '',
  hits: 0,
  misses: 0,
  startTime: 0,          // Mode start timestamp for WPM calculation
  lastKeyTime: 0,
  completed: false,
  phase: 'single'        // 'single' | 'combo' | 'word'
};

// Analyze user's per-key stats and pick today's focus keys
function getDailyWeakKeys(state) {
  const untouched = [];
  const weak = [];     // accuracy < 70%
  const shaky = [];    // accuracy 70-85%

  for (const key of LETTERS) {
    const ks = state.perKeyStats[key];
    if (!ks || (ks.hits + ks.misses) < 5) {
      untouched.push(key);
    } else {
      const acc = Math.round((ks.hits / (ks.hits + ks.misses)) * 100);
      if (acc < 70) weak.push(key);
      else if (acc < 85) shaky.push(key);
    }
  }

  // Shuffle each category
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // Priority: untouched > weak > shaky, pick 5 keys
  const candidates = [...shuffle(untouched), ...shuffle(weak), ...shuffle(shaky)];
  // Fallback: if no weak keys found, pick random letters
  if (candidates.length === 0) {
    return shuffle(LETTERS.slice()).slice(0, 5);
  }
  return candidates.slice(0, 5);
}

// Generate today's practice sequence
function generateDailySequence(targetKeys) {
  const seq = [];

  // Phase 1: Single key drills (~15 rounds, each key 3 times)
  for (let i = 0; i < 3; i++) {
    for (const k of targetKeys) {
      seq.push({ type: 'single', key: k, display: k });
    }
  }

  // Phase 2: 2-letter combos containing target keys (~15 rounds)
  // Generate pairs where at least one letter is a target key
  const allKeys = LETTERS.slice();
  const comboMap = new Set();
  for (const tk of targetKeys) {
    // Pair with home row keys for stability
    const partners = ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'];
    for (const p of partners) {
      if (p !== tk && !comboMap.has(tk + p)) {
        comboMap.add(tk + p);
      }
    }
    // Also pair with another random target key
    const other = targetKeys.find(k => k !== tk);
    if (other && !comboMap.has(tk + other)) {
      comboMap.add(tk + other);
    }
  }

  const combos = [...comboMap];
  // Shuffle
  for (let i = combos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combos[i], combos[j]] = [combos[j], combos[i]];
  }
  for (const combo of combos.slice(0, 15)) {
    seq.push({ type: 'combo', key: combo, display: combo });
  }

  // Phase 3: Words containing target keys (~10 rounds)
  // Use simple words that include at least one target key
  const wordPool = getDailyWordPool(targetKeys);
  for (const w of shuffleArray(wordPool).slice(0, 10)) {
    seq.push({ type: 'word', key: w, display: w });
  }

  // Shuffle within each phase for variety
  return seq;
}

// Get words that contain target keys (filtered from curriculum patterns)
function getDailyWordPool(targetKeys) {
  const targetSet = new Set(targetKeys.map(k => k.toUpperCase()));
  const words = [];

  // Determine which non-letter characters the user has seen based on completed lessons
  const knownChars = new Set(LETTERS);
  for (const lesson of CURRICULUM) {
    if (App.state.completedLessons.includes(lesson.id)) {
      (lesson.practiceKeys || []).forEach(k => knownChars.add(k));
    }
  }

  // Collect multi-letter patterns from all lessons up to the user's progress
  for (const lesson of CURRICULUM) {
    const patterns = lesson.practicePatterns || [];
    for (const p of patterns) {
      if (p.length >= 3 && p.length <= 6) {
        const chars = [...p.toUpperCase()];
        // Include only if: contains a target key AND all characters are known
        const hasTarget = chars.some(ch => targetSet.has(ch));
        const allKnown = chars.every(ch => knownChars.has(ch));
        if (hasTarget && allKnown) words.push(p.toUpperCase());
      }
    }
  }

  // Deduplicate
  return [...new Set(words)];
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Start daily practice
function startDailyPractice() {
  initAudio();

  App.mode = 'daily';
  App.paused = false;
  updateBGMForScene();
  if (!isBGMPlaying()) playBGM();
  if (typeof challengeTrackModeUsed === 'function') challengeTrackModeUsed('daily');

  // Check if already completed today
  const today = new Date().toISOString().split('T')[0];
  const alreadyDone = App.state.dailyPractice &&
    App.state.dailyPractice.date === today &&
    App.state.dailyPractice.completed;

  // Analyze weak keys
  const targetKeys = getDailyWeakKeys(App.state);

  // Generate sequence
  const sequence = generateDailySequence(targetKeys);

  dailyState = {
    targetKeys: targetKeys,
    sequence: sequence,
    currentIndex: 0,
    typedSoFar: '',
    hits: 0,
    misses: 0,
    startTime: Date.now(),
    lastKeyTime: Date.now(),
    completed: false,
    phase: 'single'
  };

  // Start session (reset per mode for accurate WPM)
  startSession(App.state);

  showScreen('daily');
  document.getElementById('dailyTitle').textContent = '📅 每日练习';
  document.getElementById('dailySubtitle').textContent = alreadyDone ? '✅ 今日已完成 — 再来一轮巩固！' : '今日重点键位练习';

  // Show today's focus keys
  renderDailyFocusKeys(targetKeys);

  // Determine if we need the number row (non-letter chars in any sequence item)
  const needsNumber = sequence.some(item => {
    return [...item.key.toUpperCase()].some(ch => !LETTERS.includes(ch));
  });

  // Render keyboard (show number row only if sequences contain digits/symbols)
  renderKeyboard('dailyKeyboard', needsNumber);
  renderHands('dailyHandsDisplay', null);

  // Update streak
  document.getElementById('dailyStreak').textContent = App.state.dailyStreak || 0;

  // Set up target display
  pickDailyTarget();
  updateDailyProgress();

  updateBGMIcons(isBGMPlaying());
  createBgBlocks();
}

// Show today's focus key badges
function renderDailyFocusKeys(targetKeys) {
  const container = document.getElementById('dailyFocusKeys');
  if (!container) return;
  container.innerHTML = '';

  targetKeys.forEach(key => {
    const fi = getFingerForKey(key);
    const badge = document.createElement('div');
    badge.className = 'new-key-badge';
    badge.innerHTML = `
      <div class="key-letter">${key}</div>
      <div class="key-finger" style="color:${fi.color}">${fi.fingerName}</div>
    `;
    container.appendChild(badge);
  });
}

// Pick the current daily target
function pickDailyTarget() {
  if (dailyState.currentIndex >= dailyState.sequence.length) {
    completeDailyPractice();
    return;
  }

  const item = dailyState.sequence[dailyState.currentIndex];
  dailyState.typedSoFar = '';
  dailyState.phase = item.type;

  // Update target display
  const targetEl = document.getElementById('dailyTarget');
  if (targetEl) {
    if (item.type === 'single') {
      targetEl.innerHTML = `<span class="target-letter">${item.display}</span>`;
    } else if (item.type === 'combo') {
      // Render per-character with guidance on first char
      let html = '';
      for (let i = 0; i < item.display.length; i++) {
        if (i === 0) {
          html += `<span class="next-char">${item.display[i]}</span>`;
        } else {
          html += item.display[i];
        }
      }
      targetEl.innerHTML = `<span class="target-letter" style="font-size:28px">${html}</span>`;
    } else {
      // Word — render per-character with guidance on first char
      let html = '';
      for (let i = 0; i < item.display.length; i++) {
        if (i === 0) {
          html += `<span class="next-char">${item.display[i]}</span>`;
        } else {
          html += item.display[i];
        }
      }
      targetEl.innerHTML = `<span class="target-letter" style="font-size:24px">${html}</span>`;
    }
  }

  // Highlight first key on keyboard
  const firstKey = item.type === 'word' ? item.display[0] :
                   item.type === 'combo' ? item.display[0] : item.display;
  highlightTargetKey(firstKey);
  renderHands('dailyHandsDisplay', firstKey);
}

// Process keystroke in daily mode
function processDailyKeystroke(key) {
  if (dailyState.completed) return;
  if (dailyState.currentIndex >= dailyState.sequence.length) return;

  const item = dailyState.sequence[dailyState.currentIndex];
  const expectedChar = item.key[dailyState.typedSoFar.length];

  if (!expectedChar) return;

  const reactionTime = Date.now() - dailyState.lastKeyTime;
  dailyState.lastKeyTime = Date.now();
  const isCorrect = key === expectedChar;

  // Track stats
  trackKeystroke(App.state, key, isCorrect, reactionTime);

  if (isCorrect) {
    dailyState.hits++;
    dailyState.typedSoFar += key;
    flashKeyCorrect(key);
    pressKey(key);
    playHitSound();

    // Check if this item is complete
    if (dailyState.typedSoFar === item.key) {
      // Item complete — move to next
      showMessage(item.type === 'word' ? `✅ ${item.key}` : '✅', '#7CFC00');
      dailyState.currentIndex++;
      pickDailyTarget();
      updateDailyProgress();
    } else {
      // Highlight next key in sequence
      const nextKey = item.key[dailyState.typedSoFar.length];
      highlightTargetKey(nextKey);
      renderHands('dailyHandsDisplay', nextKey);
      updateDailyTargetProgress();
    }
  } else {
    dailyState.misses++;
    flashKeyWrong(key);
    pressKey(key);
    playWrongSound();
    screenFlash();

    // Show correction hint
    const fi = getFingerForKey(expectedChar);
    showMessage(`❌ 试试用 ${fi.fingerName} 按【${expectedChar}】`, '#FF6B6B');
  }

  updateDailyStats();
}

// Update progress on current multi-char target
function updateDailyTargetProgress() {
  const item = dailyState.sequence[dailyState.currentIndex];
  const targetEl = document.getElementById('dailyTarget');
  if (!targetEl) return;

  const typed = dailyState.typedSoFar.length;
  let html = '';
  for (let i = 0; i < item.key.length; i++) {
    if (i < typed) {
      html += `<span class="typed-char">${item.key[i]}</span>`;
    } else if (i === typed) {
      html += `<span class="next-char">${item.key[i]}</span>`;
    } else {
      html += item.key[i];
    }
  }
  targetEl.innerHTML = `<span class="target-letter" style="font-size:24px">${html}</span>`;
}

// Update daily progress bar and counts
function updateDailyProgress() {
  const total = dailyState.sequence.length;
  const done = dailyState.currentIndex;
  const pct = Math.round((done / total) * 100);

  const bar = document.getElementById('dailyProgressBar');
  const text = document.getElementById('dailyProgressText');
  if (bar) bar.style.width = pct + '%';
  if (text) text.textContent = `${done}/${total}`;

  // Update phase indicator
  const phaseEl = document.getElementById('dailyPhase');
  if (phaseEl) {
    const item = dailyState.sequence[dailyState.currentIndex];
    if (item) {
      const labels = { single: '🔤 单键', combo: '🔗 组合', word: '📝 单词' };
      phaseEl.textContent = labels[item.type] || '';
    }
  }
}

// Update stats display
function updateDailyStats() {
  const total = dailyState.hits + dailyState.misses;
  const acc = total === 0 ? 100 : Math.round((dailyState.hits / total) * 100);

  const accEl = document.getElementById('dailyAccuracy');
  const comboEl = document.getElementById('dailyCombo');
  if (accEl) {
    accEl.textContent = acc + '%';
    accEl.style.color = acc >= 90 ? 'var(--green)' : acc >= 80 ? 'var(--gold)' : 'var(--red)';
  }
  if (comboEl) comboEl.textContent = App.state.combo;
}

// Complete daily practice
function completeDailyPractice() {
  dailyState.completed = true;

  const today = new Date().toISOString().split('T')[0];
  const total = dailyState.hits + dailyState.misses;
  const accuracy = total === 0 ? 100 : Math.round((dailyState.hits / total) * 100);

  // Update daily streak
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const lastDate = App.state.dailyPractice ? App.state.dailyPractice.date : null;

  if (lastDate === yesterday) {
    App.state.dailyStreak = (App.state.dailyStreak || 0) + 1;
  } else if (lastDate !== today) {
    App.state.dailyStreak = 1;
  }

  // Save daily practice record
  App.state.dailyPractice = {
    date: today,
    completed: true,
    weakKeys: dailyState.targetKeys.slice(),
    hits: dailyState.hits,
    misses: dailyState.misses,
    accuracy: accuracy
  };

  // Record session
  recordDailySession(App.state);

  // Check achievements
  const newAchs = checkAchievements(App.state);

  saveState(App.state);

  // Show completion overlay
  showDailyCompleteScreen(accuracy, newAchs);

  playLessonCompleteSound();
  // Calculate mode-specific WPM (not global session WPM)
  const elapsedMin = dailyState.startTime ? (Date.now() - dailyState.startTime) / 60000 : 0;
  const modeWPM = elapsedMin >= 0.1 ? Math.round((dailyState.hits / 5) / elapsedMin) : 0;
  if (typeof challengeTrackSessionEnd === 'function') challengeTrackSessionEnd(dailyState.hits, dailyState.misses, modeWPM);
}

// Show daily practice completion overlay
function showDailyCompleteScreen(accuracy, newAchs) {
  const overlay = document.getElementById('dailyComplete');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  document.getElementById('dcTitle').textContent =
    accuracy >= 95 ? '🎉 完美练习！' :
    accuracy >= 85 ? '✅ 练习完成！' :
    accuracy >= 70 ? '👍 继续加油！' : '📚 需要更多练习！';

  document.getElementById('dcAccuracy').textContent = `准确率：${accuracy}%`;
  document.getElementById('dcStreak').textContent = `连续打卡：${App.state.dailyStreak || 0} 天`;
  document.getElementById('dcKeys').textContent = `重点键位：${dailyState.targetKeys.join(' ')}`;

  // Show new achievements
  if (newAchs.length > 0) {
    newAchs.forEach(ach => showAchievement(ach));
  }

  // Button handlers
  const againBtn = document.getElementById('btnDailyAgain');
  const menuBtn = document.getElementById('btnDailyMenu');

  if (againBtn) {
    againBtn.onclick = () => {
      overlay.classList.add('hidden');
      startDailyPractice();
    };
  }
  if (menuBtn) {
    menuBtn.onclick = () => {
      overlay.classList.add('hidden');
      showMenu();
    };
  }

  // Keyboard shortcuts
  function handleDailyCompleteKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      overlay.classList.add('hidden');
      startDailyPractice();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      overlay.classList.add('hidden');
      showMenu();
    }
  }
  document.addEventListener('keydown', handleDailyCompleteKey, { once: true });
}
