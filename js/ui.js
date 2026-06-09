/* === UI Helpers — DOM manipulation, messaging, rendering === */

// Show/hide screens
function showScreen(id) {
  document.querySelectorAll('.container').forEach(el => el.classList.add('hidden'));
  document.getElementById('gameOver')?.classList.add('hidden');
  document.getElementById('lessonComplete')?.classList.add('hidden');
  document.getElementById('pauseOverlay')?.classList.add('hidden');
  const target = document.getElementById(id);
  if (target) target.classList.remove('hidden');
  document.getElementById('backBtn')?.classList.toggle('hidden', id === 'menu');
}

// Show toast message
let messageTimer = null;
function showMessage(text, color = '#7CFC00') {
  const el = document.getElementById('message');
  if (!el) return;
  if (messageTimer) clearTimeout(messageTimer);
  el.textContent = text;
  el.style.color = color;
  el.classList.add('show');
  messageTimer = setTimeout(() => el.classList.remove('show'), 1500);
}

// Show achievement popup
let achievementQueue = [];
let achievementShowing = false;

function showAchievement(achOrTitle, text, icon) {
  // Accept either an achievement object or raw title/text/icon
  const data = achOrTitle.title
    ? achOrTitle  // It's an achievement object from ACHIEVEMENTS
    : { title: achOrTitle, text, icon };

  achievementQueue.push(data);
  if (!achievementShowing) processAchievementQueue();
}

function processAchievementQueue() {
  if (achievementQueue.length === 0) { achievementShowing = false; return; }
  achievementShowing = true;
  const data = achievementQueue.shift();
  const el = document.getElementById('achievement');
  if (!el) { achievementShowing = false; return; }

  document.getElementById('achievementTitle').textContent = data.title;
  document.getElementById('achievementIcon').textContent = data.icon || '⭐';
  document.getElementById('achievementText').textContent = data.text || '';

  el.classList.add('show');
  el.classList.remove('hide');

  setTimeout(() => {
    el.classList.add('hide');
    setTimeout(() => {
      el.classList.remove('show', 'hide');
      processAchievementQueue();
    }, 300);
  }, 2500);
}

// Update stats bar
function updatePracticeStats(state) {
  const xpEl = document.getElementById('xp');
  const levelEl = document.getElementById('level');
  const comboEl = document.getElementById('combo');
  const accEl = document.getElementById('accuracy');
  const wpmEl = document.getElementById('wpm');

  if (xpEl) xpEl.textContent = state.xp;
  if (levelEl) levelEl.textContent = state.level;
  if (comboEl) comboEl.textContent = state.combo;
  if (accEl) accEl.textContent = sessionAccuracy(state) + '%';
  if (wpmEl) wpmEl.textContent = sessionWPM(state);
}

// Update HP bar
function updateHPBar(hp, maxHp = 100) {
  const bar = document.getElementById('hpBar');
  const text = document.getElementById('hpText');
  if (!bar) return;
  const pct = (hp / maxHp) * 100;
  bar.style.width = pct + '%';
  bar.className = 'hp-bar' + (pct > 60 ? '' : pct > 30 ? ' medium' : ' low');
  if (text) text.textContent = Math.max(0, hp);
}

// Update score display
function updateScore(score) {
  const el = document.getElementById('score');
  if (el) el.textContent = score;
}

// Update inventory display
function updateInventoryUI(state) {
  const slots = document.querySelectorAll('#inventory .inv-slot, #inventoryWord .inv-slot');
  if (!slots.length) return;

  const sortedInv = getSortedInventory(state);

  // Clear all slots
  slots.forEach(slot => { slot.innerHTML = ''; slot.classList.remove('filled'); });

  // Fill with sorted inventory
  sortedInv.slice(0, slots.length).forEach((item, i) => {
    const slot = slots[i];
    slot.innerHTML = `<span style="font-size:18px">${item.icon}</span>` +
      (item.count > 1 ? `<span class="inv-count">${item.count}</span>` : '');
    slot.classList.add('filled');
  });
}

// Update BGM icon across all screens
function updateBGMIcons(playing) {
  const icon = playing ? '🔊' : '🔇';
  ['bgmIcon', 'bgmIcon2', 'bgmIcon3', 'bgmIcon4', 'bgmIcon5'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = icon;
  });
}

// Create background decoration blocks
function createBgBlocks() {
  const bg = document.getElementById('bgBlocks');
  if (!bg) return;
  bg.innerHTML = '';
  const colors = ['#5D4037', '#757575', '#424242', '#3E2723'];
  for (let i = 0; i < 20; i++) {
    const block = document.createElement('div');
    block.className = 'bg-block';
    block.style.left = Math.random() * 100 + '%';
    block.style.top = Math.random() * 100 + '%';
    block.style.background = colors[Math.floor(Math.random() * colors.length)];
    block.style.transform = `rotate(${Math.random() * 90}deg)`;
    bg.appendChild(block);
  }
}

// Toggle element visibility
function toggleVisibility(el, show) {
  if (typeof el === 'string') el = document.getElementById(el);
  if (!el) return;
  el.classList.toggle('hidden', !show);
}

// Render a simple progress bar
function renderProgressBar(containerId, percent, label) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div style="width:100%;height:12px;background:#1a1a1a;border:2px solid #0f0f0f;border-radius:6px;overflow:hidden;">
      <div style="width:${percent}%;height:100%;background:linear-gradient(90deg,var(--green),var(--green-dark));transition:width 0.3s;"></div>
    </div>
    ${label ? `<span style="font-size:var(--font-xs);color:var(--text-muted)">${label}</span>` : ''}
  `;
}

// Screen flash effect (for wrong answers / damage)
function screenFlash() {
  document.body.style.animation = 'none';
  document.body.offsetHeight; // trigger reflow
  document.body.style.animation = 'screen-flash-red 0.4s ease-out';
}

// Floating number animation (e.g., "+10 XP!")
function floatNumber(text, color, x, y) {
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText = `
    position: fixed; left: ${x}px; top: ${y}px;
    color: ${color}; font-family: 'Press Start 2P', monospace;
    font-size: 12px; pointer-events: none; z-index: 200;
    animation: xp-float 1s forwards;
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}
