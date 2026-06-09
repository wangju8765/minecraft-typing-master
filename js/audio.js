/* === Audio System === */

let audioCtx = null;
let bgmGain = null;
let isBgmPlaying = false;
let bgmTimeoutIds = [];
let sfxEnabled = true;

// Initialize AudioContext (must be called from user gesture)
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Play a single tone
function playTone(freq, duration, type = 'square', volume = 0.3) {
  if (!audioCtx || !sfxEnabled) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
    // Clean up after stop
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  } catch (e) {
    // AudioContext might be in a bad state, ignore
  }
}

// Mining sound based on block type
function playMineSound(blockType) {
  const freqs = { dirt: 200, stone: 300, coal: 400, iron: 500, gold: 600, diamond: 800 };
  playTone(freqs[blockType] || 200, 0.15, 'square', 0.2);
  if (blockType === 'diamond') {
    setTimeout(() => playTone(1000, 0.2, 'square', 0.15), 100);
  }
}

// Correct keystroke
function playHitSound() {
  playTone(440, 0.08, 'square', 0.25);
}

// Wrong keystroke — mode-aware
function playWrongSound() {
  const mode = App.state && App.state.settings ? App.state.settings.errorBeepMode : 'buzz';
  if (mode === 'off') return;
  if (mode === 'beep') {
    playTone(800, 0.08, 'square', 0.15);
  } else {
    // 'buzz' — default
    playTone(150, 0.15, 'sawtooth', 0.2);
  }
}

// Cycle through error beep modes: buzz → beep → off → buzz
function cycleErrorBeepMode() {
  const modes = ['buzz', 'beep', 'off'];
  const current = App.state.settings.errorBeepMode || 'buzz';
  const idx = modes.indexOf(current);
  const next = modes[(idx + 1) % modes.length];
  App.state.settings.errorBeepMode = next;
  return next;
}

// Damage taken
function playHurtSound() {
  playTone(200, 0.3, 'sawtooth', 0.35);
}

// Level up fanfare
function playLevelUpSound() {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.3, 'square', 0.2), i * 100);
  });
}

// Lesson complete
function playLessonCompleteSound() {
  [523, 659, 784, 880, 1047].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.25, 'triangle', 0.2), i * 120);
  });
}

// Boss sounds
function playBossIntro() {
  [200, 150, 100, 80].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.3, 'sawtooth', 0.3), i * 200);
  });
}

function playBossDefeated() {
  [200, 300, 400, 500, 600, 800].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.2, 'square', 0.25), i * 80);
  });
}

// Achievement unlock
function playAchievementSound() {
  [784, 988, 1175, 1319].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.3, 'triangle', 0.2), i * 150);
  });
}

// Set SFX enabled
function setSfxEnabled(enabled) {
  sfxEnabled = enabled;
}

/* === BGM System === */

function playBGM() {
  if (!audioCtx || isBgmPlaying) return;
  isBgmPlaying = true;
  bgmGain = audioCtx.createGain();
  bgmGain.connect(audioCtx.destination);
  bgmGain.gain.setValueAtTime(0.06, audioCtx.currentTime);

  let currentSong = 0;

  function playSong(songIndex) {
    if (!isBgmPlaying) return;
    const song = SONGS[songIndex];
    let time = audioCtx.currentTime;
    let noteIndex = 0;

    function playNote() {
      if (!isBgmPlaying) return;
      const note = song.notes[noteIndex];
      if (note.f > 0) {
        // Melody
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.f, time);
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.5, time + 0.1);
        gain.gain.linearRampToValueAtTime(0.25, time + note.l * song.tempo * 0.7);
        gain.gain.linearRampToValueAtTime(0, time + note.l * song.tempo);
        osc.connect(gain);
        gain.connect(bgmGain);
        osc.start(time);
        osc.stop(time + note.l * song.tempo);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };

        // Bass
        const bass = audioCtx.createOscillator();
        const bg = audioCtx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(note.f / 2, time);
        bg.gain.setValueAtTime(0, time);
        bg.gain.linearRampToValueAtTime(0.25, time + 0.15);
        bg.gain.linearRampToValueAtTime(0, time + note.l * song.tempo);
        bass.connect(bg);
        bg.connect(bgmGain);
        bass.start(time);
        bass.stop(time + note.l * song.tempo);
        bass.onended = () => { bass.disconnect(); bg.disconnect(); };
      }
      time += note.l * song.tempo;
      noteIndex++;
      if (noteIndex >= song.notes.length) {
        currentSong = (currentSong + 1) % SONGS.length;
        const tid = setTimeout(() => playSong(currentSong), 500);
        bgmTimeoutIds.push(tid);
      } else {
        const tid = setTimeout(playNote, note.l * song.tempo * 1000);
        bgmTimeoutIds.push(tid);
      }
    }
    playNote();
  }
  playSong(0);
}

function stopBGM() {
  isBgmPlaying = false;
  // Clear pending timeouts
  bgmTimeoutIds.forEach(tid => clearTimeout(tid));
  bgmTimeoutIds = [];
  if (bgmGain) {
    bgmGain.disconnect();
    bgmGain = null;
  }
}

function toggleBGM() {
  initAudio();
  if (isBgmPlaying) {
    stopBGM();
    return false;
  } else {
    playBGM();
    return true;
  }
}

function isBGMPlaying() {
  return isBgmPlaying;
}
