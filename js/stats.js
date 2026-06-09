/* === Statistics & Analytics === */

// Calculate detailed session report
function getSessionReport(state) {
  return {
    hits: state.sessionHits,
    misses: state.sessionMisses,
    total: state.sessionHits + state.sessionMisses,
    accuracy: sessionAccuracy(state),
    wpm: sessionWPM(state),
    combo: state.combo,
    maxCombo: state.maxCombo,
    durationMin: state.sessionStartTime
      ? Math.round((Date.now() - state.sessionStartTime) / 60000 * 10) / 10
      : 0
  };
}

// Get per-key heatmap data (for keyboard coloring)
function getHeatmapData(state) {
  const maxHits = Math.max(1, ...LETTERS.map(k => {
    const ks = state.perKeyStats[k];
    return ks ? ks.hits : 0;
  }));

  const data = {};
  for (const key of LETTERS) {
    const ks = state.perKeyStats[key];
    if (!ks || ks.hits + ks.misses === 0) {
      data[key] = { level: 'untouched', hits: 0, accuracy: null };
      continue;
    }
    const acc = Math.round((ks.hits / (ks.hits + ks.misses)) * 100);
    const ratio = ks.hits / maxHits;

    let level;
    if (acc >= 90 && ratio > 0.5) level = 'hot';
    else if (acc >= 80) level = 'warm';
    else if (ratio > 0) level = 'cold';
    else level = 'untouched';

    data[key] = { level, hits: ks.hits, accuracy: acc, avgTime: keyAvgTime(state, key) };
  }
  return data;
}

// Render a heatmap keyboard (practice stats visualization)
function renderHeatmapKeyboard(state, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  const heatmap = getHeatmapData(state);

  KEYBOARD_ROWS.forEach((row, rowIdx) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'key-row';
    if (rowIdx === 1) rowDiv.style.paddingLeft = '22px';
    if (rowIdx === 2) rowDiv.style.paddingLeft = '50px';

    row.forEach(key => {
      const keyEl = document.createElement('div');
      keyEl.className = 'key heatmap-key';
      keyEl.textContent = key;
      keyEl.style.width = '40px';
      keyEl.style.height = '40px';
      keyEl.style.fontSize = '12px';

      const hd = heatmap[key];
      if (hd) {
        keyEl.classList.add(hd.level);
        // Add mastery level class
        if (typeof getKeyMastery === 'function') {
          const m = getKeyMastery(state, key);
          keyEl.classList.add('key-mastery-' + m);
        }
        if (hd.accuracy !== null) {
          const mStars = typeof getKeyMastery === 'function' ? ' ⭐' + getKeyMastery(state, key) : '';
          keyEl.title = `${key}: ${hd.accuracy}% 准确率, ${hd.hits} 次练习${mStars}`;
        } else {
          keyEl.title = `${key}: 尚未练习`;
        }
      }

      rowDiv.appendChild(keyEl);
    });
    container.appendChild(rowDiv);
  });
}

// Get progress summary for parent dashboard
function getProgressSummary(state) {
  const totalHits = Object.values(state.perKeyStats).reduce((sum, ks) => sum + ks.hits, 0);
  const totalMisses = Object.values(state.perKeyStats).reduce((sum, ks) => sum + ks.misses, 0);
  const overallAcc = totalHits + totalMisses > 0
    ? Math.round((totalHits / (totalHits + totalMisses)) * 100)
    : 0;

  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const dateStr = d.toISOString().split('T')[0];
    const dayData = state.dailyHistory[dateStr];
    last7Days.push({
      date: dateStr,
      practiced: !!dayData,
      hits: dayData ? dayData.hits : 0,
      minutes: dayData ? Math.round(dayData.timeSec / 60) : 0
    });
  }

  return {
    totalHits,
    totalMisses,
    overallAccuracy: overallAcc,
    level: state.level,
    lessonsCompleted: state.completedLessons.length,
    achievements: state.achievements.length,
    streakDays: state.streakDays,
    totalPlayTimeMin: Math.round(state.totalPlayTimeMin),
    problemKeys: getProblemKeys(state, 85),
    last7Days
  };
}
