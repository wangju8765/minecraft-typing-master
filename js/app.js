/* === App Controller ===
 * Entry point, global event handling, mode switching.
 */

// Global app namespace
const App = {
  state: null,
  mode: 'menu',  // 'menu' | 'lessonSelect' | 'practice' | 'bossBattle' | 'paused'
  paused: false
};

// Initialize application
function initApp() {
  // Load saved state
  App.state = loadState();

  // Set initial mode
  App.mode = 'menu';

  // Configure BGM
  updateBGMIcons(isBGMPlaying());

  // Show menu
  showMenu();

  // Global keyboard handler
  document.addEventListener('keydown', handleGlobalKeydown);

  // Prevent default for game-related keys
  document.addEventListener('keydown', function(e) {
    // Prevent space from scrolling
    if (e.code === 'Space' && App.mode !== 'menu') {
      e.preventDefault();
    }
    // Prevent Tab from blurring
    if (e.code === 'Tab') {
      e.preventDefault();
    }
  });

  // Save on page close
  window.addEventListener('beforeunload', () => {
    if (App.mode === 'practice') {
      recordDailySession(App.state);
    }
    saveState(App.state);
  });

  // Create background blocks on menu
  createBgBlocks();
}

// Global keydown handler — routes to active mode
function handleGlobalKeydown(e) {
  // Ignore if user is typing in an input
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  // Ignore key repeat (holding a key down)
  if (e.repeat) return;

  const key = e.key.toUpperCase();

  // ESC — pause/unpause or go back
  if (e.key === 'Escape') {
    if (App.mode === 'practice' || App.mode === 'daily' || App.mode === 'word') {
      togglePause();
    } else if (App.mode === 'bossBattle') {
      togglePause();
    } else if (App.mode === 'lessonSelect') {
      showMenu();
    }
    return;
  }

  // Only handle single letter keys for typing
  if (key.length === 1 && LETTERS.includes(key)) {
    initAudio();

    if (App.mode === 'practice' && !App.paused) {
      processKeystroke(key);
    } else if (App.mode === 'bossBattle' && !App.paused) {
      processBossKeystroke(key);
    } else if (App.mode === 'daily' && !App.paused) {
      processDailyKeystroke(key);
    } else if (App.mode === 'word' && !App.paused) {
      processWordKeystroke(key);
    }
  }

  // Semicolon handling (keyboard reports ';' differently)
  if (e.key === ';' || e.code === 'Semicolon') {
    initAudio();
    if (App.mode === 'practice' && !App.paused) {
      processKeystroke(';');
    } else if (App.mode === 'bossBattle' && !App.paused) {
      processBossKeystroke(';');
    } else if (App.mode === 'daily' && !App.paused) {
      processDailyKeystroke(';');
    } else if (App.mode === 'word' && !App.paused) {
      processWordKeystroke(';');
    }
  }

  // Comma
  if (e.key === ',' || e.code === 'Comma') {
    initAudio();
    if (App.mode === 'practice' && !App.paused) {
      processKeystroke(',');
    } else if (App.mode === 'bossBattle' && !App.paused) {
      processBossKeystroke(',');
    } else if (App.mode === 'daily' && !App.paused) {
      processDailyKeystroke(',');
    } else if (App.mode === 'word' && !App.paused) {
      processWordKeystroke(',');
    }
  }

  // Period
  if (e.key === '.' || e.code === 'Period') {
    initAudio();
    if (App.mode === 'practice' && !App.paused) {
      processKeystroke('.');
    } else if (App.mode === 'bossBattle' && !App.paused) {
      processBossKeystroke('.');
    } else if (App.mode === 'daily' && !App.paused) {
      processDailyKeystroke('.');
    } else if (App.mode === 'word' && !App.paused) {
      processWordKeystroke('.');
    }
  }

  // Slash
  if (e.key === '/' || e.code === 'Slash') {
    initAudio();
    if (App.mode === 'practice' && !App.paused) {
      processKeystroke('/');
    } else if (App.mode === 'bossBattle' && !App.paused) {
      processBossKeystroke('/');
    } else if (App.mode === 'daily' && !App.paused) {
      processDailyKeystroke('/');
    } else if (App.mode === 'word' && !App.paused) {
      processWordKeystroke('/');
    }
  }
}

// Show main menu
function showMenu() {
  App.mode = 'menu';
  App.paused = false;
  hideAllOverlays();
  showScreen('menu');
  createBgBlocks();
  updateBGMIcons(isBGMPlaying());
}

// Show lesson selection screen
function showLessonSelect() {
  App.mode = 'lessonSelect';
  App.paused = false;
  hideAllOverlays();
  showScreen('lessonSelect');
  renderLessonSelect();
  updateBGMIcons(isBGMPlaying());
}

// Hide all overlays
function hideAllOverlays() {
  ['gameOver', 'lessonComplete', 'bossResult', 'pauseOverlay', 'dailyComplete', 'wordComplete', 'wordDiffSelect'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}


// Render progress dashboard (mastery heatmap + rank)
function renderProgressDashboard() {
  const container = document.getElementById('progressDashboard');
  if (!container) return;

  const rank = calcRank(App.state);
  const summary = getMasterySummary(App.state);

  let html = '<div class="dashboard">';
  html += '<div class="dashboard-header">📊 学习进度</div>';

  // Rank
  html += `<div style="text-align:center;margin:8px 0">
    <span style="font-size:36px">${rank.icon}</span>
    <div style="color:var(--gold);font-size:var(--font-sm)">${rank.title}</div>
    <div style="color:var(--text-muted);font-size:8px;margin-top:4px">
      键位掌握: ${rank.totalStars}/${rank.maxStars} ⭐ · XP: ${App.state.xp}
    </div>
  </div>`;

  // Mastery bar
  const pct = summary.average;
  html += `<div class="lesson-progress-bar" style="margin:8px auto">
    <div class="lesson-progress-fill" style="width:${pct}%;background:linear-gradient(90deg,var(--gold),var(--green))"></div>
  </div>`;
  html += `<div style="text-align:center;font-size:8px;color:var(--text-muted);margin-bottom:10px">总体掌握度 ${pct}%</div>`;

  // Heatmap keyboard
  html += '<div id="progressHeatmap" style="margin-bottom:12px"></div>';

  // Problem keys
  const problems = getProblemKeys(App.state, 80);
  if (problems.length > 0) {
    html += '<div style="text-align:center;margin-bottom:8px">';
    html += '<span style="color:var(--red);font-size:9px">⚠️ 需要加强: </span>';
    html += problems.slice(0, 6).map(p =>
      `<span style="color:var(--red);font-size:10px;margin:0 3px">${p.key}(${p.accuracy}%)</span>`
    ).join('');
    html += '</div>';
  }

  html += '</div>';
  container.innerHTML = html;

  // Render heatmap keyboard
  setTimeout(() => renderHeatmapKeyboard(App.state, 'progressHeatmap'), 50);
}

// Render lesson selection screen (with progress dashboard)
function renderLessonSelect() {
  // ── Progress Dashboard ──
  renderProgressDashboard();

  const grid = document.getElementById('lessonGrid');
  if (!grid) return;
  grid.innerHTML = '';

  CURRICULUM.forEach(lesson => {
    const card = document.createElement('div');
    const unlocked = isLessonUnlocked(lesson.id, App.state);
    const completed = App.state.completedLessons.includes(lesson.id);
    const stars = App.state.lessonStars[lesson.id] || 0;

    card.className = 'lesson-card';
    card.style.cssText = `
      background: ${completed ? 'linear-gradient(180deg, #2a3a1a, #1a2a0a)' :
                    unlocked ? 'linear-gradient(180deg, var(--brown-dark), #1a0f0a)' :
                    'linear-gradient(180deg, #2D2D2D, #1C1C1C)'};
      border: 4px solid ${completed ? 'var(--green)' : unlocked ? 'var(--brown-mid)' : '#555'};
      border-radius: var(--radius-md);
      padding: 16px;
      cursor: ${unlocked ? 'pointer' : 'default'};
      text-align: center;
      transition: transform 0.1s;
      opacity: ${unlocked ? '1' : '0.5'};
    `;
    card.onmouseenter = () => { if (unlocked) card.style.transform = 'scale(1.03)'; };
    card.onmouseleave = () => { card.style.transform = 'scale(1)'; };

    if (unlocked) {
      card.onclick = () => startLesson(lesson.id);
    }

    // Stars
    let starsHtml = '';
    for (let i = 0; i < 3; i++) {
      starsHtml += `<span class="lesson-star${i < stars ? ' earned' : ''}" style="font-size:14px">${i < stars ? '⭐' : '☆'}</span>`;
    }

    // Boss indicator
    const bossLabel = lesson.unlocksBoss
      ? `<div style="color:var(--red);font-size:9px;margin-top:4px">⚔️ Boss ${lesson.unlocksBoss}</div>`
      : '';

    card.innerHTML = `
      <div style="font-size:24px;margin-bottom:6px">${lesson.icon}</div>
      <div style="color:var(--gold);font-size:var(--font-xs);margin-bottom:2px">第 ${lesson.id} 课</div>
      <div style="color:white;font-size:var(--font-xs);margin-bottom:4px">${lesson.title}</div>
      <div style="color:var(--text-muted);font-size:9px;margin-bottom:6px">${lesson.subtitle}</div>
      <div style="margin-bottom:4px">${starsHtml}</div>
      ${bossLabel}
      ${!unlocked ? '<div style="color:var(--text-muted);font-size:8px;margin-top:4px">🔒 未解锁</div>' : ''}
    `;

    grid.appendChild(card);
  });

  // Add boss trial section header
  const bossGrid = document.getElementById('bossGrid');
  if (!bossGrid) return;
  bossGrid.innerHTML = '';

  const defeated = App.state.bossesDefeated;

  Object.values(BOSSES).forEach(boss => {
    // Boss is available if the corresponding lesson is completed with >= 2 stars
    const bossLesson = CURRICULUM.find(l => l.unlocksBoss === boss.id);
    const available = bossLesson && App.state.completedLessons.includes(bossLesson.id) &&
      (App.state.lessonStars[bossLesson.id] || 0) >= 2;
    const isDefeated = defeated.includes(boss.id);

    const card = document.createElement('div');
    card.style.cssText = `
      background: ${isDefeated ? 'linear-gradient(180deg, #2a3a1a, #1a2a0a)' :
                    available ? 'linear-gradient(180deg, #3a1a1a, #1a0a0a)' :
                    'linear-gradient(180deg, #2D2D2D, #1C1C1C)'};
      border: 4px solid ${isDefeated ? 'var(--green)' : available ? 'var(--red)' : '#555'};
      border-radius: var(--radius-md);
      padding: 14px;
      text-align: center;
      cursor: ${available ? 'pointer' : 'default'};
      opacity: ${available || isDefeated ? '1' : '0.5'};
    `;
    if (available) {
      card.onclick = () => startBossTrial(boss.id);
    }

    card.innerHTML = `
      <div style="font-size:32px;margin-bottom:4px">${isDefeated ? '✅' : boss.icon}</div>
      <div style="color:${isDefeated ? 'var(--green)' : 'var(--red)'};font-size:var(--font-xs);margin-bottom:2px">${boss.name}</div>
      <div style="color:var(--text-muted);font-size:8px">${boss.title}</div>
      ${isDefeated ? '<div style="color:var(--green);font-size:8px;margin-top:4px">已击败</div>' :
        !available ? '<div style="color:var(--text-muted);font-size:8px;margin-top:4px">🔒 完成第 ' + (bossLesson ? bossLesson.id : '?') + ' 课解锁</div>' :
        '<div style="color:var(--gold);font-size:8px;margin-top:4px">点击挑战！</div>'}
    `;

    bossGrid.appendChild(card);
  });
}

// Toggle pause
function togglePause() {
  App.paused = !App.paused;
  const overlay = document.getElementById('pauseOverlay');
  if (!overlay) return;

  if (App.paused) {
    overlay.classList.remove('hidden');
    showMessage('⏸️ 已暂停 — 按 ESC 继续', '#FFD700');
  } else {
    overlay.classList.add('hidden');
    showMessage('▶️ 继续！', '#7CFC00');
  }
}

// Toggle BGM
function handleToggleBGM() {
  const playing = toggleBGM();
  updateBGMIcons(playing);
  if (playing) {
    showMessage('🔊 音乐开启', '#7CFC00');
  } else {
    showMessage('🔇 音乐关闭', '#888');
  }
}

// Toggle error beep mode
function handleToggleErrorBeep() {
  const newMode = cycleErrorBeepMode();
  const labels = { buzz: '🔊 错误音:嗡声', beep: '🔔 错误音:提示', off: '🔕 错误音:关闭' };
  saveState(App.state);
  showMessage(labels[newMode] || newMode, newMode === 'off' ? '#888' : '#7CFC00');
}

// Toggle SFX
function handleToggleSFX() {
  const enabled = !App.state.settings.sfxEnabled;
  App.state.settings.sfxEnabled = enabled;
  setSfxEnabled(enabled);
  saveState(App.state);
  showMessage(enabled ? '🔔 音效开启' : '🔕 音效关闭', enabled ? '#7CFC00' : '#888');
}

// Reset progress
function handleResetProgress() {
  if (confirm('确定要重置所有进度吗？此操作不可撤销！')) {
    App.state = resetAllProgress();
    showMessage('🔄 进度已重置', '#FFD700');
  }
}

// Get the current lesson (for resume)
function getCurrentLesson() {
  if (App.state.completedLessons.length === 0) return 1;
  // Find first incomplete lesson
  for (let i = 0; i < CURRICULUM.length; i++) {
    const lesson = CURRICULUM[i];
    if (!App.state.completedLessons.includes(lesson.id)) {
      return lesson.id;
    }
    // Also check if completed but with low stars
    const stars = App.state.lessonStars[lesson.id] || 0;
    if (stars < 2) return lesson.id;
  }
  // All done, return last lesson
  return CURRICULUM.length;
}

// Auto-start: called when page loads
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});
