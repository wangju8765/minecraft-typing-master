/* === Daily Challenge System ===
 * 10 challenge types, 3 randomly selected per day.
 * Progress auto-tracked at session checkpoints.
 * Rewards: bonus XP + rare block drops.
 */

const CHALLENGE_POOL = [
  {
    id: 'daily_complete',
    icon: '📅',
    title: '每日一练',
    desc: '完成每日练习',
    target: 1,
    reward: 300,
    rewardBlock: 'gold',
    // Progress: 0 or 1
    check: function(state, today) {
      return state.dailyPractice && state.dailyPractice.date === today && state.dailyPractice.completed ? 1 : 0;
    }
  },
  {
    id: 'combo_15',
    icon: '🔥',
    title: '连击达人',
    desc: '在任意模式达成 15 连击',
    target: 1,
    reward: 200,
    rewardBlock: 'iron',
    check: function(state, today) {
      return state._challengeCombo15 ? 1 : 0;
    }
  },
  {
    id: 'accuracy_95',
    icon: '🎯',
    title: '神射手',
    desc: '在任意模式单次练习保持 95% 以上准确率（至少20次击键）',
    target: 1,
    reward: 250,
    rewardBlock: 'gold',
    check: function(state, today) {
      return state._challengeAccuracy95 ? 1 : 0;
    }
  },
  {
    id: 'weak_keys_5',
    icon: '🔑',
    title: '薄弱键特训',
    desc: '在任意模式练习 5 个不同的薄弱键位',
    target: 5,
    reward: 250,
    rewardBlock: 'iron',
    check: function(state, today) {
      return Math.min(state._challengeWeakKeys ? state._challengeWeakKeys.size : 0, 5);
    }
  },
  {
    id: 'words_10',
    icon: '📝',
    title: '词汇大师',
    desc: '在单词拼写模式完成 10 个单词',
    target: 10,
    reward: 200,
    rewardBlock: 'coal',
    check: function(state, today) {
      return Math.min(state._challengeWordsDone || 0, 10);
    }
  },
  {
    id: 'speed_racer',
    icon: '⚡',
    title: '速度狂飙',
    desc: '在任意模式达到 WPM 20',
    target: 1,
    reward: 250,
    rewardBlock: 'gold',
    check: function(state, today) {
      return state._challengeWPM20 ? 1 : 0;
    }
  },
  {
    id: 'perfect_round',
    icon: '💯',
    title: '完美无缺',
    desc: '完成任意一轮练习且零失误',
    target: 1,
    reward: 300,
    rewardBlock: 'diamond',
    check: function(state, today) {
      return state._challengePerfectRound ? 1 : 0;
    }
  },
  {
    id: 'lesson_star',
    icon: '⭐',
    title: '课程之星',
    desc: '完成任意一课并获得 ⭐⭐ 以上评价',
    target: 1,
    reward: 200,
    rewardBlock: 'iron',
    check: function(state, today) {
      return state._challengeLessonStar ? 1 : 0;
    }
  },
  {
    id: 'free_mine_10',
    icon: '⛏️',
    title: '矿工本色',
    desc: '在自由挖矿模式挖到 10 个方块',
    target: 10,
    reward: 150,
    rewardBlock: 'stone',
    check: function(state, today) {
      return Math.min(state._challengeFreeMine || 0, 10);
    }
  },
  {
    id: 'boss_attempt',
    icon: '⚔️',
    title: '勇气可嘉',
    desc: '挑战任意 Boss 一次（不论胜负）',
    target: 1,
    reward: 300,
    rewardBlock: 'diamond',
    check: function(state, today) {
      return state._challengeBossAttempt ? 1 : 0;
    }
  },

  // ── New challenge types ──
  {
    id: 'combo_25',
    icon: '💥',
    title: '连击之王',
    desc: '在任意模式达成 25 连击',
    target: 1,
    reward: 350,
    rewardBlock: 'gold',
    check: function(state, today) {
      return state._challengeCombo25 ? 1 : 0;
    }
  },
  {
    id: 'zero_mistake',
    icon: '🛡️',
    title: '零失误',
    desc: '完成任意一轮练习且零错误',
    target: 1,
    reward: 400,
    rewardBlock: 'diamond',
    check: function(state, today) {
      return state._challengeZeroMistake ? 1 : 0;
    }
  },
  {
    id: 'practice_3',
    icon: '🔄',
    title: '勤奋矿工',
    desc: '今日完成 3 次任意模式的练习',
    target: 3,
    reward: 200,
    rewardBlock: 'iron',
    check: function(state, today) {
      return Math.min(state._challengePracticeCount || 0, 3);
    }
  },
  {
    id: 'modes_3',
    icon: '🎮',
    title: '全能选手',
    desc: '今日体验 3 种不同的练习模式',
    target: 3,
    reward: 300,
    rewardBlock: 'gold',
    check: function(state, today) {
      return Math.min((state._challengeModesUsed ? state._challengeModesUsed.size : 0), 3);
    }
  },
  {
    id: 'wpm_35',
    icon: '🌈',
    title: '闪电手指',
    desc: '在任意模式达到 WPM 35',
    target: 1,
    reward: 400,
    rewardBlock: 'diamond',
    check: function(state, today) {
      return state._challengeWPM35 ? 1 : 0;
    }
  },
  {
    id: 'lesson_3star',
    icon: '🌟',
    title: '完美课程',
    desc: '完成任意一课并获得 ⭐⭐⭐ 满分评价',
    target: 1,
    reward: 350,
    rewardBlock: 'gold',
    check: function(state, today) {
      return state._challengeLesson3Star ? 1 : 0;
    }
  },
  {
    id: 'collect_15',
    icon: '🎒',
    title: '物质丰富',
    desc: '今日收集 15 个方块（任意品质）',
    target: 15,
    reward: 250,
    rewardBlock: 'coal',
    check: function(state, today) {
      return Math.min(state._challengeBlocksCollected || 0, 15);
    }
  }
];

// Pick 3 random challenges for today
function rollDailyChallenges() {
  const today = new Date().toISOString().split('T')[0];

  // If already rolled today, return existing
  if (App.state.dailyChallenges && App.state.dailyChallenges.date === today) {
    return App.state.dailyChallenges;
  }

  // Reset tracking flags for new day
  resetChallengeFlags(App.state);

  // Pick 3 random unique challenges
  const pool = [...CHALLENGE_POOL];
  const picked = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push({ ...pool[idx], progress: 0, done: false });
    pool.splice(idx, 1);
  }

  const challenges = {
    date: today,
    list: picked,
    allDone: false,
    rewardsClaimed: false
  };

  App.state.dailyChallenges = challenges;
  saveState(App.state);
  return challenges;
}

// Check and update all challenge progress
function updateDailyChallenges() {
  const challenges = rollDailyChallenges();
  if (!challenges || challenges.rewardsClaimed) return;

  const today = new Date().toISOString().split('T')[0];
  let allDone = true;

  for (const ch of challenges.list) {
    if (ch.done) continue;
    const def = CHALLENGE_POOL.find(d => d.id === ch.id);
    if (!def) continue;
    ch.progress = def.check(App.state, today);
    if (ch.progress >= ch.target) {
      ch.done = true;
    } else {
      allDone = false;
    }
  }

  challenges.allDone = allDone;
  saveState(App.state);
  return challenges;
}

// Claim rewards for completed challenges
function claimChallengeRewards() {
  const challenges = App.state.dailyChallenges;
  if (!challenges || challenges.rewardsClaimed) return [];

  const rewards = [];
  for (const ch of challenges.list) {
    if (ch.done) {
      const def = CHALLENGE_POOL.find(d => d.id === ch.id);
      if (def && !ch._claimed) {
        ch._claimed = true;
        addXP(App.state, def.reward);
        const bt = BLOCK_TYPES.find(b => b.id === (def.rewardBlock || 'coal'));
        if (bt) addToInventory(App.state, bt);
        rewards.push({ ...def, reward: def.reward, block: bt });
      }
    }
  }

  challenges.rewardsClaimed = true;
  saveState(App.state);
  return rewards;
}

// Reset daily challenge tracking flags
function resetChallengeFlags(state) {
  state._challengeCombo15 = false;
  state._challengeAccuracy95 = false;
  state._challengeWeakKeys = new Set();
  state._challengeWordsDone = 0;
  state._challengeWPM20 = false;
  state._challengePerfectRound = false;
  state._challengeLessonStar = false;
  state._challengeFreeMine = 0;
  state._challengeBossAttempt = false;
  // ── New flags ──
  state._challengeCombo25 = false;
  state._challengeZeroMistake = false;
  state._challengePracticeCount = 0;
  state._challengeModesUsed = new Set();
  state._challengeWPM35 = false;
  state._challengeLesson3Star = false;
  state._challengeBlocksCollected = 0;
}

// Ensure challenge flags exist on state
function ensureChallengeFlags(state) {
  if (state._challengeWeakKeys && !(state._challengeWeakKeys instanceof Set)) {
    state._challengeWeakKeys = new Set(Object.values(state._challengeWeakKeys || {}));
  }
  if (state._challengeModesUsed && !(state._challengeModesUsed instanceof Set)) {
    state._challengeModesUsed = new Set(Object.values(state._challengeModesUsed || {}));
  }
  if (!state._challengeWeakKeys) state._challengeWeakKeys = new Set();
  if (!state._challengeModesUsed) state._challengeModesUsed = new Set();
  if (state._challengeWordsDone === undefined) state._challengeWordsDone = 0;
  if (state._challengeCombo15 === undefined) state._challengeCombo15 = false;
  if (state._challengeAccuracy95 === undefined) state._challengeAccuracy95 = false;
  if (state._challengeWPM20 === undefined) state._challengeWPM20 = false;
  if (state._challengePerfectRound === undefined) state._challengePerfectRound = false;
  if (state._challengeLessonStar === undefined) state._challengeLessonStar = false;
  if (state._challengeFreeMine === undefined) state._challengeFreeMine = 0;
  if (state._challengeBossAttempt === undefined) state._challengeBossAttempt = false;
  // ── New flags ──
  if (state._challengeCombo25 === undefined) state._challengeCombo25 = false;
  if (state._challengeZeroMistake === undefined) state._challengeZeroMistake = false;
  if (state._challengePracticeCount === undefined) state._challengePracticeCount = 0;
  if (state._challengeWPM35 === undefined) state._challengeWPM35 = false;
  if (state._challengeLesson3Star === undefined) state._challengeLesson3Star = false;
  if (state._challengeBlocksCollected === undefined) state._challengeBlocksCollected = 0;
}

// ── Inline tracking hooks (called from game modes) ──

// Call after each keystroke in any mode
function challengeTrackKeystroke(isCorrect) {
  ensureChallengeFlags(App.state);
  // Track perfect round: if a miss happens, flag is cleared at round start
  if (!isCorrect) App.state._challengePerfectRound = false;
}

// Call when combo updates
function challengeTrackCombo(combo) {
  ensureChallengeFlags(App.state);
  if (combo >= 15) App.state._challengeCombo15 = true;
  if (combo >= 25) App.state._challengeCombo25 = true;
}

// Call at end of a practice round/session
// `wpm` is the mode-specific WPM (calculated from mode start time, not global session)
function challengeTrackSessionEnd(hits, misses, wpm) {
  ensureChallengeFlags(App.state);
  const total = hits + misses;
  if (total >= 20) {
    const acc = Math.round((hits / total) * 100);
    if (acc >= 95) App.state._challengeAccuracy95 = true;
  }
  // Track zero mistake
  if (total >= 1 && misses === 0) App.state._challengeZeroMistake = true;
  // Track WPM — use mode-specific WPM if provided, fall back to session
  const effectiveWPM = (typeof wpm === 'number' && wpm > 0) ? wpm : sessionWPM(App.state);
  if (effectiveWPM >= 20) App.state._challengeWPM20 = true;
  if (effectiveWPM >= 35) App.state._challengeWPM35 = true;
  // Track practice count
  App.state._challengePracticeCount = (App.state._challengePracticeCount || 0) + 1;
}

// Call when a weak key is practiced (key is the letter)
function challengeTrackWeakKey(key) {
  ensureChallengeFlags(App.state);
  const weakKeys = getDailyWeakKeys(App.state);
  if (weakKeys.includes(key) && App.state._challengeWeakKeys) {
    App.state._challengeWeakKeys.add(key);
  }
}

// Call when a word is completed in word spelling mode
function challengeTrackWordDone() {
  ensureChallengeFlags(App.state);
  App.state._challengeWordsDone = (App.state._challengeWordsDone || 0) + 1;
}

// Call when free play mines a block
function challengeTrackFreeMine() {
  ensureChallengeFlags(App.state);
  App.state._challengeFreeMine = (App.state._challengeFreeMine || 0) + 1;
}

// Call when boss attempt starts
function challengeTrackBossAttempt() {
  ensureChallengeFlags(App.state);
  App.state._challengeBossAttempt = true;
}

// Call when lesson completed with stars >= 2
function challengeTrackLessonStar() {
  ensureChallengeFlags(App.state);
  App.state._challengeLessonStar = true;
}

// Call when a mode is entered (for mode diversity challenge)
function challengeTrackModeUsed(modeId) {
  ensureChallengeFlags(App.state);
  if (App.state._challengeModesUsed) {
    App.state._challengeModesUsed.add(modeId);
  }
}

// Call when a lesson gets 3 stars
function challengeTrackLesson3Star() {
  ensureChallengeFlags(App.state);
  App.state._challengeLesson3Star = true;
}

// Call when a block is collected in free play
function challengeTrackBlockCollected() {
  ensureChallengeFlags(App.state);
  App.state._challengeBlocksCollected = (App.state._challengeBlocksCollected || 0) + 1;
}

// Call when a round is completed perfectly
function challengeTrackPerfectRound() {
  ensureChallengeFlags(App.state);
  App.state._challengePerfectRound = true;
}

// ── Render challenge cards on the main menu ──
function renderDailyChallenges() {
  const container = document.getElementById('dailyChallenges');
  if (!container) return;

  const challenges = rollDailyChallenges();
  updateDailyChallenges();

  // Check if all done and rewards not yet claimed
  const allDone = challenges.list.every(ch => ch.done);
  const canClaim = allDone && !challenges.rewardsClaimed;

  let html = '<div style="text-align:center;margin-bottom:8px">';
  html += '<span style="color:var(--gold);font-size:var(--font-xs)">🎯 今日挑战</span>';

  if (canClaim) {
    html += ' <span style="color:var(--green);font-size:9px;animation:key-target-pulse 1.2s ease-in-out infinite">✅ 全部完成！</span>';
  }
  html += '</div>';

  html += '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">';

  for (const ch of challenges.list) {
    const pct = ch.target > 0 ? Math.round((ch.progress / ch.target) * 100) : 0;
    const done = ch.done;

    html += `<div style="
      background: ${done ? 'linear-gradient(180deg,#2a3a1a,#1a2a0a)' : 'linear-gradient(180deg,#2D2D2D,#1C1C1C)'};
      border: 3px solid ${done ? 'var(--green)' : 'var(--brown-mid)'};
      border-radius: var(--radius-md);
      padding: 10px 14px;
      text-align: center;
      min-width: 130px;
      flex: 1;
      max-width: 160px;
      opacity: ${done ? '1' : '0.85'};
    ">
      <div style="font-size:22px;margin-bottom:2px">${done ? '✅' : ch.icon}</div>
      <div style="color:${done ? 'var(--green)' : 'var(--gold)'};font-size:9px;margin-bottom:2px">${ch.title}</div>
      <div style="color:var(--text-muted);font-size:7px;margin-bottom:4px">${ch.desc}</div>
      <div style="background:#1a1a1a;border-radius:3px;height:6px;overflow:hidden;margin-bottom:2px">
        <div style="width:${pct}%;height:100%;background:${done ? 'var(--green)' : 'var(--gold)'};transition:width 0.3s"></div>
      </div>
      <div style="color:var(--text-muted);font-size:7px">${ch.progress}/${ch.target} · 🎁 ${ch.reward}XP</div>
    </div>`;
  }

  html += '</div>';

  // Claim rewards button
  if (canClaim) {
    html += `<div style="text-align:center;margin-top:10px">
      <button onclick="claimAndRefresh()" style="
        background:linear-gradient(180deg,var(--gold),var(--gold-dark));
        border:3px solid #FF6F00;
        border-radius:var(--radius-md);
        padding:10px 24px;
        cursor:pointer;
        font-family:inherit;
        font-size:10px;
        color:#1a1a1a;
      ">🎁 领取奖励</button>
    </div>`;
  }

  container.innerHTML = html;
}

// Claim rewards and refresh display
function claimAndRefresh() {
  const rewards = claimChallengeRewards();
  if (rewards.length > 0) {
    for (const r of rewards) {
      showMessage(`🎁 ${r.title} 完成！+${r.reward}XP`, '#FFD700');
    }
    playAchievementSound();
    updateInventoryUI(App.state);
    saveState(App.state);
  }
  renderDailyChallenges();
}
