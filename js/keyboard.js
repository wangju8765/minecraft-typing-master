/* === Virtual Keyboard with Finger Zone Visualization === */

// Render the virtual keyboard
// showNumberRow: whether to include the number/symbol row (row 0). Default false.
function renderKeyboard(containerId, showNumberRow) {
  showNumberRow = showNumberRow === true; // default false
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  // Determine which rows to render
  const rows = showNumberRow ? KEYBOARD_ROWS : KEYBOARD_ROWS.slice(1);

  rows.forEach((row, rowIdx) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'key-row';

    // Offset logic depends on whether number row is present
    if (!showNumberRow) {
      // Classic 3-row layout
      if (rowIdx === 1) rowDiv.style.paddingLeft = '22px';  // home row
      if (rowIdx === 2) rowDiv.style.paddingLeft = '50px';  // bottom row
    } else {
      // 4-row layout (with number row)
      if (rowIdx === 2) rowDiv.style.paddingLeft = '22px';  // home row
      if (rowIdx === 3) rowDiv.style.paddingLeft = '50px';  // bottom row
    }

    row.forEach(key => {
      const keyEl = document.createElement('div');
      keyEl.className = 'key';
      keyEl.textContent = key;
      keyEl.id = 'key-' + key;

      const finger = FINGER_MAP[key];
      if (finger && FINGER_ZONE_CLASS[finger]) {
        keyEl.classList.add(FINGER_ZONE_CLASS[finger]);
      }

      if (HOME_ROW_KEYS.has(key)) {
        keyEl.classList.add('home-row-key');
      }

      rowDiv.appendChild(keyEl);
    });
    container.appendChild(rowDiv);
  });

  // Space bar
  const spaceRow = document.createElement('div');
  spaceRow.className = 'key-row';
  const spaceKey = document.createElement('div');
  spaceKey.className = 'key key-space zone-thumb';
  spaceKey.id = 'key- ';
  spaceKey.textContent = '␣ 空格键';
  spaceKey.style.fontSize = '10px';
  spaceKey.style.width = '240px';
  spaceRow.appendChild(spaceKey);
  container.appendChild(spaceRow);
}

// Check if a set of keys includes any number/symbol requiring the number row
function needsNumberRow(keys) {
  if (!keys || !keys.length) return false;
  const numberRowKeys = new Set(['1','2','3','4','5','6','7','8','9','0','-','=','!','@','#','$','%','^','&','*','(',')']);
  return keys.some(k => numberRowKeys.has(k));
}

// Highlight a key as the current target
function highlightTargetKey(key) {
  document.querySelectorAll('.key.key-target').forEach(el => el.classList.remove('key-target'));
  const keyEl = document.getElementById('key-' + key);
  if (keyEl) keyEl.classList.add('key-target');
}

// Flash a key as correct (green glow via ::before)
function flashKeyCorrect(key) {
  const keyEl = document.getElementById('key-' + key);
  if (!keyEl) return;
  keyEl.classList.remove('wrong');
  keyEl.classList.add('correct');
  setTimeout(() => keyEl.classList.remove('correct'), 300);
}

// Flash a key as wrong (shake + red flash via ::before)
function flashKeyWrong(key) {
  const keyEl = document.getElementById('key-' + key);
  if (!keyEl) return;
  keyEl.classList.remove('correct');
  keyEl.classList.add('wrong');
  setTimeout(() => keyEl.classList.remove('wrong'), 350);
}

// Mark a key as pressed (physical press feedback)
function pressKey(key) {
  const keyEl = document.getElementById('key-' + key);
  if (!keyEl) return;
  keyEl.classList.add('pressed');
  setTimeout(() => keyEl.classList.remove('pressed'), 100);
}

// Get finger info for a key
function getFingerForKey(key) {
  const finger = FINGER_MAP[key];
  return {
    fingerId: finger || '??',
    fingerName: FINGER_NAMES[finger] || '未知',
    zoneClass: FINGER_ZONE_CLASS[finger] || '',
    color: FINGER_COLORS[finger] || '#888'
  };
}

// Render hand diagrams above keyboard
function renderHands(containerId, activeKey) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const fingerInfo = activeKey ? getFingerForKey(activeKey) : null;
  const activeFingerId = fingerInfo ? fingerInfo.fingerId : null;
  const leftFingers = ['PL', 'RL', 'ML', 'IL'];
  const rightFingers = ['IR', 'MR', 'RR', 'PR'];
  let html = '<div class="hands-row"><div class="hand-left">';
  leftFingers.forEach(fid => {
    const active = fid === activeFingerId ? ' active-finger' : '';
    html += `<div class="hand-finger${active}" style="background:${FINGER_COLORS[fid]}"></div>`;
  });
  html += '</div><div style="width:40px"></div><div class="hand-right">';
  rightFingers.forEach(fid => {
    const active = fid === activeFingerId ? ' active-finger' : '';
    html += `<div class="hand-finger${active}" style="background:${FINGER_COLORS[fid]}"></div>`;
  });
  html += '</div></div>';
  container.innerHTML = html;
}

// Show finger hint for the active key
function showFingerHint(key) {
  const fingerInfo = getFingerForKey(key);
  return { fingerInfo, message: `${fingerInfo.fingerName} → 按【${key}】键` };
}

// Get all keys for a lesson's finger zones
function getKeysForFingerZones(zoneIds) {
  const keys = [];
  for (const [key, zone] of Object.entries(FINGER_MAP)) {
    if (zoneIds.includes(zone)) {
      keys.push(key);
    }
  }
  return keys;
}
