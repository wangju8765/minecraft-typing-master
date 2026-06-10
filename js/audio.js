/* === NES-Style Audio System ===
 * Based on NES APU 5-channel architecture research
 *
 * Channels: Pulse1 (旋律), Pulse2 (和声), Triangle (低音), Noise (打击乐)
 *
 * Scene-based BGM:
 *   menu       — Zelda-inspired calm adventure, C major, BPM 120
 *   lesson     — Tetris-inspired focused practice, C pentatonic, BPM 138
 *   free       — C418-inspired ambient mining, pentatonic/dorian, BPM 72
 *   daily      — Mega Man-inspired energetic, F major, BPM 150
 *   word       — Zelda lullaby-inspired calm focus, G major, BPM 100
 *   boss       — Contra/Castlevania fusion tense, D minor, BPM 145
 *   bossRage   — Same song intensified: BPM 175, +1 oct, double noise
 *   victory    — Existing fanfare SFX (unchanged)
 */

/* ================================================================
 *  SECTION 1: Audio Engine Core
 * ================================================================ */

let audioCtx = null;
let masterGain = null;
let sfxEnabled = true;
let bgmPlaying = false;
let currentScene = null;

// PeriodicWave cache for exact NES duty cycles
const pulseWaveCache = {};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.3;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Must be called before any audio playback
function ensureAudio() {
  return initAudio();
}

// Generate noise buffer for percussion
function createNoiseBuffer(dur) {
  const sr = audioCtx.sampleRate;
  const len = Math.ceil(sr * dur);
  const buf = audioCtx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

// Create PeriodicWave with exact NES pulse duty cycle
// duty: 0.125 (12.5%), 0.25 (25%), 0.5 (50%), 0.75 (75%)
function createPulseWave(duty) {
  if (pulseWaveCache[duty]) return pulseWaveCache[duty];
  const real = new Float32Array(256);
  const imag = new Float32Array(256);
  for (let i = 1; i < 256; i++) {
    imag[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
  }
  const wave = audioCtx.createPeriodicWave(real, imag);
  pulseWaveCache[duty] = wave;
  return wave;
}

// Frequency from note name
function noteToFreq(note, octave) {
  const semitones = { 'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,
    'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11 };
  const n = semitones[note] + (octave + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
}

// Parse note string like "C5" or "C#4" to frequency
function parseNote(s) {
  if (!s) return 0;
  if (typeof s === 'number') return s;
  const m = s.match(/^([A-G]#?)(\d)$/);
  if (!m) return 0;
  return noteToFreq(m[1], parseInt(m[2]));
}

// ADSR envelope scheduler
function scheduleADSR(gain, time, { attack=0.008, decay=0.04, sustain=0.6, release=0.06, peak=0.35 }) {
  gain.setValueAtTime(0, time);
  gain.linearRampToValueAtTime(peak, time + attack);
  gain.linearRampToValueAtTime(sustain * peak, time + attack + decay);
  return {
    releaseAt: (t) => {
      const curVal = gain.value;
      gain.cancelScheduledValues(t);
      gain.setValueAtTime(curVal, t);
      gain.linearRampToValueAtTime(0.001, t + release);
    }
  };
}

/* ================================================================
 *  SECTION 2: Channel Players
 * ================================================================ */

// Pulse 1 — main melody (25% duty — Mario-style)
function playPulse1(freq, dur, time, duty = 0.25) {
  if (!audioCtx || freq <= 0) return;
  const wave = createPulseWave(duty);
  const osc = audioCtx.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.value = freq;
  const gainNode = audioCtx.createGain();
  scheduleADSR(gainNode.gain, time, { peak: 0.35 });
  gainNode.gain.setValueAtTime(0.001, time + dur);
  osc.connect(gainNode);
  gainNode.connect(masterGain);
  osc.start(time);
  osc.stop(time + dur + 0.01);
  osc.onended = () => { osc.disconnect(); gainNode.disconnect(); };
}

// Pulse 2 — harmony/counter-melody (50% duty — fuller)
function playPulse2(freq, dur, time, duty = 0.5) {
  if (!audioCtx || freq <= 0) return;
  const wave = createPulseWave(duty);
  const osc = audioCtx.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.value = freq;
  const gainNode = audioCtx.createGain();
  scheduleADSR(gainNode.gain, time, { peak: 0.22, sustain: 0.5 });
  gainNode.gain.setValueAtTime(0.001, time + dur);
  osc.connect(gainNode);
  gainNode.connect(masterGain);
  osc.start(time);
  osc.stop(time + dur + 0.01);
  osc.onended = () => { osc.disconnect(); gainNode.disconnect(); };
}

// Triangle — bass line
function playTriangle(freq, dur, time) {
  if (!audioCtx || freq <= 0) return;
  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  const gainNode = audioCtx.createGain();
  scheduleADSR(gainNode.gain, time, { peak: 0.45, sustain: 0.7, attack: 0.01, decay: 0.06, release: 0.08 });
  gainNode.gain.setValueAtTime(0.001, time + dur);
  osc.connect(gainNode);
  gainNode.connect(masterGain);
  osc.start(time);
  osc.stop(time + dur + 0.01);
  osc.onended = () => { osc.disconnect(); gainNode.disconnect(); };
}

// Triangle slide — Mega Man style tom drum fill
function playTriangleSlide(startFreq, endFreq, dur, time, vol = 0.35) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.linearRampToValueAtTime(endFreq, time + dur);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(time);
  osc.stop(time + dur + 0.01);
  osc.onended = () => { osc.disconnect(); gain.disconnect(); };
}

// Noise — percussion
// type: 'kick' | 'snare' | 'hihat' | 'white'
function playNoise(type, time) {
  if (!audioCtx) return;
  if (type === 'kick') {
    // Sine kick drum: 150Hz → 0.001Hz
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    const gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(0.001, time + 0.4);
    gain.gain.setValueAtTime(0.8, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.5);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  } else if (type === 'snare') {
    // White noise bandpass + triangle hit
    const noise = audioCtx.createBufferSource();
    noise.buffer = createNoiseBuffer(0.12);
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 10000;
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.7, time);
    ng.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(masterGain);
    noise.start(time);
    noise.stop(time + 0.15);
    noise.onended = () => { noise.disconnect(); bp.disconnect(); ng.disconnect(); };
    // Triangle body
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 100;
    const og = audioCtx.createGain();
    og.gain.setValueAtTime(0.5, time);
    og.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(og);
    og.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.12);
    osc.onended = () => { osc.disconnect(); og.disconnect(); };
  } else if (type === 'hihat') {
    // Six metallic squares
    [1, 2, 3, 5, 7, 11].forEach(r => {
      const osc = audioCtx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = 200 * r;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.08 / 6, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(time);
      osc.stop(time + 0.05);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  } else if (type === 'white') {
    // Plain white noise burst
    const noise = audioCtx.createBufferSource();
    noise.buffer = createNoiseBuffer(0.15);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    noise.connect(gain);
    gain.connect(masterGain);
    noise.start(time);
    noise.stop(time + 0.18);
    noise.onended = () => { noise.disconnect(); gain.disconnect(); };
  }
}

/* ================================================================
 *  SECTION 3: SFX Sound Effects (14 recipes from research)
 * ================================================================ */

// Simple tone (kept for backward compat)
function playTone(freq, duration, type = 'square', volume = 0.3) {
  if (!audioCtx || !sfxEnabled) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(masterGain);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  } catch (e) { /* ignore */ }
}

// Mining sound based on block type
function playMineSound(blockType) {
  const freqs = { dirt: 200, stone: 300, coal: 400, iron: 500, gold: 600, diamond: 800 };
  playTone(freqs[blockType] || 200, 0.15, 'square', 0.2);
  if (blockType === 'diamond') {
    setTimeout(() => playTone(1000, 0.2, 'square', 0.15), 100);
  }
}

// Correct keystroke — NES coin pickup style
function playHitSound() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  [659.25, 1318.5].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const tt = t + i * 0.06;
    gain.gain.setValueAtTime(0.18, tt);
    gain.gain.exponentialRampToValueAtTime(0.001, tt + 0.07);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(tt);
    osc.stop(tt + 0.08);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  });
}

// Wrong keystroke — mode-aware
function playWrongSound() {
  if (!audioCtx || !sfxEnabled) return;
  const mode = App.state && App.state.settings ? App.state.settings.errorBeepMode : 'buzz';
  if (mode === 'off') return;
  if (mode === 'beep') {
    playTone(800, 0.08, 'square', 0.15);
  } else {
    // 'buzz' — NES-style deny sound
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.18);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.25);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }
}

// Cycle through error beep modes
function cycleErrorBeepMode() {
  const modes = ['buzz', 'beep', 'off'];
  const current = App.state.settings.errorBeepMode || 'buzz';
  const idx = modes.indexOf(current);
  const next = modes[(idx + 1) % modes.length];
  App.state.settings.errorBeepMode = next;
  return next;
}

// Damage taken — NES hurt sound
function playHurtSound() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(300, t);
  osc.frequency.exponentialRampToValueAtTime(100, t + 0.2);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.35, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t);
  osc.stop(t + 0.28);
  osc.onended = () => { osc.disconnect(); gain.disconnect(); };
}

// Level up fanfare — NES powerup style (C5→E5→G5→C6)
function playLevelUpSound() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  [523, 659, 784, 1047].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const dur = i === 3 ? 0.3 : 0.08;
    const tt = t + i * (i === 2 ? 0.1 : 0.08);
    gain.gain.setValueAtTime(0.22, tt);
    gain.gain.exponentialRampToValueAtTime(0.001, tt + dur);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(tt);
    osc.stop(tt + dur);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  });
}

// Lesson complete — ascending major pentatonic
function playLessonCompleteSound() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  [523, 659, 784, 880, 1047].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const tt = t + i * 0.12;
    gain.gain.setValueAtTime(0.22, tt);
    gain.gain.exponentialRampToValueAtTime(0.001, tt + 0.25);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(tt);
    osc.stop(tt + 0.28);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  });
}

// Boss intro — descending growl
function playBossIntro() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  [200, 150, 100, 80].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const tt = t + i * 0.18;
    gain.gain.setValueAtTime(0.3, tt);
    gain.gain.exponentialRampToValueAtTime(0.001, tt + 0.3);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(tt);
    osc.stop(tt + 0.32);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  });
}

// Boss defeated — ascending victory
function playBossDefeated() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  [200, 300, 400, 500, 600, 800].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const tt = t + i * 0.08;
    gain.gain.setValueAtTime(0.22, tt);
    gain.gain.exponentialRampToValueAtTime(0.001, tt + 0.2);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(tt);
    osc.stop(tt + 0.22);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  });
}

// Achievement unlock — sparkle
function playAchievementSound() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  [784, 988, 1175, 1319].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    const tt = t + i * 0.15;
    gain.gain.setValueAtTime(0.2, tt);
    gain.gain.exponentialRampToValueAtTime(0.001, tt + 0.3);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(tt);
    osc.stop(tt + 0.32);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  });
}

// Boss roar — low triangle growl + noise (for phase transition)
function playBossRoar() {
  if (!audioCtx || !sfxEnabled) return;
  const t = audioCtx.currentTime;
  // Triangle growl
  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(80, t);
  osc.frequency.linearRampToValueAtTime(40, t + 0.15);
  osc.frequency.linearRampToValueAtTime(120, t + 0.25);
  osc.frequency.linearRampToValueAtTime(30, t + 0.5);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.6, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t);
  osc.stop(t + 0.55);
  osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  // Noise layer
  const noise = audioCtx.createBufferSource();
  noise.buffer = createNoiseBuffer(0.5);
  const lp = audioCtx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 300;
  const ng = audioCtx.createGain();
  ng.gain.setValueAtTime(0.5, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  noise.connect(lp);
  lp.connect(ng);
  ng.connect(masterGain);
  noise.start(t);
  noise.stop(t + 0.55);
  noise.onended = () => { noise.disconnect(); lp.disconnect(); ng.disconnect(); };
}

function setSfxEnabled(enabled) {
  sfxEnabled = enabled;
}

/* ================================================================
 *  SECTION 4: Music Pattern Data — 7 Scenes
 * ================================================================
 * Each pattern step = 1/4 beat (16th note subdivision)
 * stepSec = (60 / bpm) / 4
 *
 * Row format: { p1, p2, tri, noise }
 *   p1/p2/tri: note string "C5" | null (rest) | number (freq)
 *   noise: 'kick' | 'snare' | 'hihat' | 'tom' | 'crash' | null
 *   tom: triangle slide effect
 */

// Helper: generate a pattern of rests
function R(len) {
  const arr = [];
  for (let i = 0; i < len; i++) arr.push({ p1: null, p2: null, tri: null, noise: null });
  return arr;
}

// Helper: transpose all p1/p2/tri notes in a pattern up by N octaves
function transposePattern(pattern, octaves) {
  return pattern.map(row => {
    const trans = (note) => {
      if (!note || typeof note === 'number') return note;
      const m = note.match(/^([A-G]#?)(\d)$/);
      if (!m) return note;
      return m[1] + (parseInt(m[2]) + octaves);
    };
    return {
      p1: trans(row.p1),
      p2: trans(row.p2),
      tri: trans(row.tri),
      noise: row.noise
    };
  });
}

// Helper: double noise density (for boss rage)
function doubleNoise(pattern) {
  return pattern.map((row, i) => {
    if (i % 2 === 1 && !row.noise) {
      // Add extra percussion on off-beats
      const prevNoise = pattern[i - 1]?.noise;
      return { ...row, noise: prevNoise === 'kick' ? 'hihat' : (prevNoise === 'snare' ? 'kick' : null) };
    }
    return row;
  });
}

// ─── Scene 1: MENU — Zelda-inspired calm adventure (C major, BPM 120) ───

const MENU_INTRO = [
  // Bar 1 - arpeggio build
  { p1:'C5', p2:'E4', tri:'C3', noise:null },
  { p1:null,  p2:'G4', tri:null, noise:null },
  { p1:'E5', p2:'C5', tri:'E3', noise:null },
  { p1:null,  p2:'G4', tri:null, noise:null },
  { p1:'G5', p2:'E5', tri:'C3', noise:'kick' },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'C6', p2:'G5', tri:'E3', noise:null },
  { p1:null,  p2:'E5', tri:null, noise:null },
  // Bar 2 - descending
  { p1:'B5', p2:'D5', tri:'G3', noise:'snare' },
  { p1:null,  p2:'G4', tri:null, noise:null },
  { p1:'G5', p2:'B4', tri:'C3', noise:null },
  { p1:null,  p2:'D5', tri:null, noise:null },
  { p1:'E5', p2:'G4', tri:'E3', noise:'kick' },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'C5', p2:'E4', tri:'C3', noise:null },
  { p1:null,  p2:null,  tri:null, noise:null },
];

const MENU_VERSE = [
  // Bar 1 - main theme
  { p1:'C5', p2:'G4', tri:'C3', noise:'kick' },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'E5', p2:'G4', tri:'E3', noise:null },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'D5', p2:'G4', tri:'F3', noise:'snare' },
  { p1:null,  p2:'B4', tri:null, noise:null },
  { p1:'E5', p2:'G4', tri:'C3', noise:null },
  { p1:null,  p2:'E5', tri:null, noise:null },
  // Bar 2
  { p1:'G5', p2:'C5', tri:'G3', noise:'kick' },
  { p1:null,  p2:'E5', tri:null, noise:null },
  { p1:'A5', p2:'C5', tri:'E3', noise:null },
  { p1:null,  p2:'E5', tri:null, noise:'hihat' },
  { p1:'B5', p2:'D5', tri:'A3', noise:'snare' },
  { p1:null,  p2:'G4', tri:null, noise:null },
  { p1:'C6', p2:'E5', tri:'C3', noise:null },
  { p1:null,  p2:'G4', tri:null, noise:null },
  // Bar 3
  { p1:'A5', p2:'F5', tri:'F3', noise:'kick' },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'G5', p2:'F5', tri:'A3', noise:null },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'F5', p2:'D5', tri:'G3', noise:'snare' },
  { p1:null,  p2:'B4', tri:null, noise:null },
  { p1:'E5', p2:'G4', tri:'C3', noise:null },
  { p1:null,  p2:'E5', tri:null, noise:null },
  // Bar 4 - back to tonic
  { p1:'C5', p2:'E4', tri:'C3', noise:'kick' },
  { p1:null,  p2:'G4', tri:null, noise:null },
  { p1:'D5', p2:'G4', tri:'E3', noise:null },
  { p1:null,  p2:'C5', tri:null, noise:null },
  { p1:'E5', p2:'G4', tri:'F3', noise:'snare' },
  { p1:null,  p2:'C5', tri:null, noise:'hihat' },
  { p1:'G4', p2:'E4', tri:'C3', noise:null },
  { p1:null,  p2:null,  tri:null, noise:null },
];

// ─── Scene 2: LESSON — Tetris-inspired focused practice (C pentatonic, BPM 138) ───

const LESSON_A = [
  // Bar 1 - pentatonic climb
  { p1:'C5', tri:'C3', noise:'kick' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'D5', tri:'G3', noise:null },
  { p1:null,  tri:'C3', noise:'hihat' },
  { p1:'E5', tri:'E3', noise:'snare' },
  { p1:null,  tri:'G3', noise:null },
  { p1:'G5', tri:'C4', noise:null },
  { p1:null,  tri:'E3', noise:null },
  // Bar 2 - descend
  { p1:'A5', tri:'A3', noise:'kick' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'G5', tri:'C3', noise:null },
  { p1:null,  tri:'A3', noise:'hihat' },
  { p1:'E5', tri:'G3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'D5', tri:'C3', noise:null },
  { p1:null,  tri:null,  noise:null },
  // Bar 3
  { p1:'C5', tri:'F3', noise:'kick' },
  { p1:null,  tri:'C3', noise:null },
  { p1:'D5', tri:'F3', noise:null },
  { p1:null,  tri:'A3', noise:'hihat' },
  { p1:'E5', tri:'G3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'C6', tri:'C3', noise:null },
  { p1:null,  tri:'E3', noise:null },
  // Bar 4
  { p1:'A5', tri:'D3', noise:'kick' },
  { p1:null,  tri:'A3', noise:null },
  { p1:'G5', tri:'D3', noise:null },
  { p1:null,  tri:'A3', noise:'hihat' },
  { p1:'E5', tri:'G3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'C5', tri:'C3', noise:null },
  { p1:null,  tri:null,  noise:null },
];

const LESSON_B = [
  // Bar 1 - variation
  { p1:'G4', tri:'C3', noise:'kick' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'A4', tri:'G3', noise:null },
  { p1:null,  tri:'C3', noise:'hihat' },
  { p1:'C5', tri:'E3', noise:'snare' },
  { p1:null,  tri:'G3', noise:null },
  { p1:'D5', tri:'C4', noise:null },
  { p1:null,  tri:'E3', noise:null },
  // Bar 2
  { p1:'E5', tri:'A3', noise:'kick' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'D5', tri:'C3', noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:'C5', tri:'G3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'A4', tri:'C3', noise:'hihat' },
  { p1:null,  tri:null,  noise:null },
  // Bar 3
  { p1:'G4', tri:'F3', noise:'kick' },
  { p1:null,  tri:'C3', noise:null },
  { p1:'C5', tri:'F3', noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:'E5', tri:'G3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'G5', tri:'C3', noise:null },
  { p1:null,  tri:'E3', noise:'hihat' },
  // Bar 4 - return
  { p1:'E5', tri:'D3', noise:'kick' },
  { p1:null,  tri:'A3', noise:null },
  { p1:'C5', tri:'D3', noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:'D5', tri:'C3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'C5', tri:'G3', noise:null },
  { p1:null,  tri:'C3', noise:null },
];

// ─── Scene 3: FREE PRACTICE — C418-inspired ambient mining (pentatonic/dorian, BPM 72) ───

const FREE_A = [
  // Bar 1 - very sparse, long notes
  { p1:'C5', tri:'C3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'E5', tri:'G3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  // Bar 2
  { p1:'G5', tri:'E3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'D5', tri:'C3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:'G3', noise:null },
  // Bar 3 - dorian feel
  { p1:'A5', tri:'D3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'E5', tri:'A3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  // Bar 4 - resolve
  { p1:'C5', tri:'F3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'G4', tri:null, noise:null },
  { p1:null,  tri:'C3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
];

const FREE_B = [
  // Bar 1 - slightly more movement
  { p1:'G5', tri:'C3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'A5', tri:null, noise:null },
  { p1:null,  tri:'E3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'G5', tri:null, noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:null,  tri:null, noise:null },
  // Bar 2
  { p1:'E5', tri:'D3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'D5', tri:null, noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'C5', tri:null, noise:null },
  { p1:null,  tri:'G3', noise:null },
  // Bar 3
  { p1:null,  tri:'F3', noise:null },
  { p1:'D5', tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:'C3', noise:null },
  { p1:'E5', tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:null,  tri:null, noise:null },
  // Bar 4 - dissolve
  { p1:'C5', tri:'E3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:'G4', tri:'C3', noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
  { p1:null,  tri:null, noise:null },
];

// ─── Scene 4: DAILY — Mega Man-inspired energetic (F major, BPM 150) ───

const DAILY_A = [
  // Bar 1 - punchy intro
  { p1:'F5', p2:'C5', tri:'F3', noise:'kick' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:'A5', p2:'F5', tri:'A3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'C6', p2:'A5', tri:'F3', noise:'snare' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:'A5', p2:'F5', tri:'A3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  // Bar 2 - tom fill
  { p1:'G5', p2:'E5', tri:'C4', noise:'kick' },
  { p1:null,  p2:null,  tri:null,  noise:null },
  { p1:'Bb5',p2:'G5', tri:'E4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'tom' },  // triangle tom slide
  { p1:'C6', p2:'A5', tri:'F3', noise:'snare' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:'A5', p2:'F5', tri:'A3', noise:'hihat' },
  { p1:null,  p2:null,  tri:null,  noise:null },
  // Bar 3
  { p1:'D6', p2:'A5', tri:'Bb3',noise:'kick' },
  { p1:null,  p2:null,  tri:'F4', noise:null },
  { p1:'C6', p2:'F5', tri:'D4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'Bb5',p2:'D5', tri:'Bb3',noise:'snare' },
  { p1:null,  p2:null,  tri:'F4', noise:null },
  { p1:'A5', p2:'C5', tri:'D4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:null },
  // Bar 4 - return
  { p1:'G5', p2:'E5', tri:'C4', noise:'kick' },
  { p1:null,  p2:null,  tri:'G3', noise:null },
  { p1:'A5', p2:'F5', tri:'E4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'C6', p2:'A5', tri:'F3', noise:'snare' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:'F5', p2:'C5', tri:'F3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:null },
];

const DAILY_B = [
  // Bar 1 - bridge, lower intensity
  { p1:'F5', p2:'A4', tri:'D3', noise:'kick' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'E5', p2:'G4', tri:'D4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'D5', p2:'F4', tri:'Bb2',noise:'snare' },
  { p1:null,  p2:null,  tri:'F3', noise:null },
  { p1:'C5', p2:'E4', tri:'Bb3',noise:null },
  { p1:null,  p2:null,  tri:null,  noise:null },
  // Bar 2
  { p1:'Bb4',p2:'D4', tri:'G2', noise:'kick' },
  { p1:null,  p2:null,  tri:'D3', noise:null },
  { p1:'C5', p2:'E4', tri:'G3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'D5', p2:'F4', tri:'C3', noise:'snare' },
  { p1:null,  p2:null,  tri:'G3', noise:null },
  { p1:'E5', p2:'G4', tri:'E3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:null },
  // Bar 3
  { p1:'F5', p2:'A4', tri:'F3', noise:'kick' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:'G5', p2:'Bb4',tri:'A3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'A5', p2:'C5', tri:'F3', noise:'snare' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:'G5', p2:'Bb4',tri:'E3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:null },
  // Bar 4 - build back
  { p1:'F5', p2:'A4', tri:'D3', noise:'kick' },
  { p1:null,  p2:null,  tri:'A3', noise:'hihat' },
  { p1:'A5', p2:'C5', tri:'D4', noise:'hihat' },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  { p1:'C6', p2:'F5', tri:'C4', noise:'snare' },
  { p1:null,  p2:null,  tri:'G3', noise:'hihat' },
  { p1:null,  p2:null,  tri:'C4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:null },
];

// ─── Scene 5: WORD PRACTICE — Zelda lullaby-inspired calm focus (G major, BPM 100) ───

const WORD_A = [
  // Bar 1 - gentle lullaby
  { p1:'G4', tri:'G3', noise:null },
  { p1:null,  tri:'B3', noise:null },
  { p1:'B4', tri:'D4', noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:'D5', tri:'B3', noise:'kick' },
  { p1:null,  tri:'D4', noise:null },
  { p1:'B4', tri:'G3', noise:null },
  { p1:null,  tri:'B3', noise:null },
  // Bar 2
  { p1:'A4', tri:'D3', noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:'C5', tri:'D4', noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:'E5', tri:'C4', noise:'snare' },
  { p1:null,  tri:'A3', noise:null },
  { p1:'D5', tri:'D3', noise:null },
  { p1:null,  tri:'A3', noise:null },
  // Bar 3
  { p1:'C5', tri:'C3', noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:'E5', tri:'C4', noise:null },
  { p1:null,  tri:'E3', noise:null },
  { p1:'D5', tri:'G3', noise:'kick' },
  { p1:null,  tri:'D4', noise:null },
  { p1:'B4', tri:'G3', noise:null },
  { p1:null,  tri:'B3', noise:null },
  // Bar 4 - resolve
  { p1:'A4', tri:'D3', noise:null },
  { p1:null,  tri:'A3', noise:null },
  { p1:'G4', tri:'D4', noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:'D5', tri:'C3', noise:'snare' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'G4', tri:'G2', noise:null },
  { p1:null,  tri:null,  noise:null },
];

const WORD_B = [
  // Bar 1 - bridge, more movement
  { p1:'E5', tri:'C3', noise:'kick' },
  { p1:null,  tri:'G3', noise:null },
  { p1:'D5', tri:'C4', noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:'C5', tri:'E3', noise:'snare' },
  { p1:null,  tri:'C4', noise:null },
  { p1:'B4', tri:'G3', noise:null },
  { p1:null,  tri:'E3', noise:null },
  // Bar 2
  { p1:'A4', tri:'A3', noise:'kick' },
  { p1:null,  tri:'E3', noise:null },
  { p1:'C5', tri:'A3', noise:null },
  { p1:null,  tri:'E4', noise:null },
  { p1:'E5', tri:'C4', noise:'snare' },
  { p1:null,  tri:'A3', noise:null },
  { p1:'D5', tri:'E3', noise:null },
  { p1:null,  tri:null,  noise:null },
  // Bar 3
  { p1:'G5', tri:'G3', noise:'kick' },
  { p1:null,  tri:'D4', noise:null },
  { p1:'E5', tri:'B3', noise:null },
  { p1:null,  tri:'G3', noise:null },
  { p1:'D5', tri:'D4', noise:'snare' },
  { p1:null,  tri:'B3', noise:null },
  { p1:'B4', tri:'G3', noise:null },
  { p1:null,  tri:'D4', noise:null },
  // Bar 4 - return to calm
  { p1:'C5', tri:'C3', noise:'kick' },
  { p1:null,  tri:'G3', noise:null },
  { p1:'A4', tri:'E3', noise:null },
  { p1:null,  tri:'C3', noise:null },
  { p1:'G4', tri:'D3', noise:'snare' },
  { p1:null,  tri:'A3', noise:null },
  { p1:null,  tri:'D3', noise:null },
  { p1:null,  tri:'G2', noise:null },
];

// ─── Scene 6: BOSS NORMAL — Contra/Castlevania fusion (D minor, BPM 145) ───

const BOSS_A = [
  // Bar 1 - aggressive theme
  { p1:'D5', p2:'A4', tri:'D3', noise:'kick' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'F5', p2:'D5', tri:'D4', noise:null },
  { p1:null,  p2:null,  tri:'A3', noise:'hihat' },
  { p1:'A5', p2:'F5', tri:'D3', noise:'snare' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'F5', p2:'D5', tri:'D4', noise:'hihat' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  // Bar 2 - call and response
  { p1:'G5', p2:'D5', tri:'C3', noise:'kick' },
  { p1:null,  p2:'F5', tri:'G3', noise:null },
  { p1:'A5', p2:'D5', tri:'C4', noise:null },
  { p1:null,  p2:'F5', tri:'G3', noise:'hihat' },
  { p1:'Bb5',p2:'G5', tri:'C3', noise:'snare' },
  { p1:null,  p2:'D5', tri:'G3', noise:null },
  { p1:'A5', p2:'F5', tri:'C4', noise:'hihat' },
  { p1:null,  p2:null,  tri:'G3', noise:null },
  // Bar 3 - chromatic tension
  { p1:'C6', p2:'A5', tri:'Bb2',noise:'kick' },
  { p1:null,  p2:null,  tri:'F3', noise:null },
  { p1:'Bb5',p2:'G5', tri:'Bb3',noise:null },
  { p1:null,  p2:null,  tri:'F3', noise:'hihat' },
  { p1:'A5', p2:'F5', tri:'A2', noise:'snare' },
  { p1:null,  p2:null,  tri:'E3', noise:null },
  { p1:'G5', p2:'E5', tri:'A3', noise:'hihat' },
  { p1:null,  p2:null,  tri:'E3', noise:null },
  // Bar 4 - driving return
  { p1:'F5', p2:'D5', tri:'D3', noise:'kick' },
  { p1:null,  p2:null,  tri:'A3', noise:'hihat' },
  { p1:'E5', p2:'C5', tri:'D4', noise:'hihat' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'D5', p2:'A4', tri:'D3', noise:'snare' },
  { p1:null,  p2:null,  tri:'A3', noise:'hihat' },
  { p1:null,  p2:null,  tri:'D4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'kick' },
];

const BOSS_B = [
  // Bar 1 - half-step tension, diminished feel
  { p1:'A5', p2:'E5', tri:'A2', noise:'kick' },
  { p1:null,  p2:null,  tri:'E3', noise:null },
  { p1:'Bb5',p2:'F5', tri:'A3', noise:null },
  { p1:null,  p2:null,  tri:'E3', noise:'hihat' },
  { p1:'C6', p2:'G5', tri:'Bb2',noise:'snare' },
  { p1:null,  p2:null,  tri:'F3', noise:null },
  { p1:'Bb5',p2:'F5', tri:'Bb3',noise:'hihat' },
  { p1:null,  p2:null,  tri:'F3', noise:null },
  // Bar 2
  { p1:'A5', p2:'E5', tri:'D3', noise:'kick' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'G5', p2:'D5', tri:'D4', noise:null },
  { p1:null,  p2:null,  tri:'A3', noise:'hihat' },
  { p1:'F5', p2:'C5', tri:'G3', noise:'snare' },
  { p1:null,  p2:null,  tri:'D4', noise:null },
  { p1:'E5', p2:'C5', tri:'G3', noise:'hihat' },
  { p1:null,  p2:null,  tri:null,  noise:null },
  // Bar 3 - building intensity
  { p1:'D5', p2:'A4', tri:'D3', noise:'kick' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'F5', p2:'D5', tri:'D4', noise:'hihat' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:'A5', p2:'F5', tri:'C3', noise:'snare' },
  { p1:null,  p2:null,  tri:'G3', noise:'hihat' },
  { p1:'C6', p2:'A5', tri:'C4', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'hihat' },
  // Bar 4 - crash back
  { p1:'Bb5',p2:'G5', tri:'Bb2',noise:'kick' },
  { p1:null,  p2:null,  tri:'F3', noise:null },
  { p1:'A5', p2:'F5', tri:'Bb3',noise:'hihat' },
  { p1:null,  p2:null,  tri:'F3', noise:null },
  { p1:'G5', p2:'E5', tri:'A2', noise:'snare' },
  { p1:null,  p2:null,  tri:'E3', noise:'hihat' },
  { p1:null,  p2:null,  tri:'A3', noise:null },
  { p1:null,  p2:null,  tri:null,  noise:'kick' },
];

// BOSS RAGE = same patterns but played at BPM 175 with +1 oct and double noise
// Generated dynamically in the engine when switching

/* ================================================================
 *  SECTION 5: BGM Engine
 * ================================================================ */

const SCENE_SONGS = {
  menu: {
    bpm: 120,
    patterns: {
      intro: MENU_INTRO,
      verse: MENU_VERSE,
    },
    // Structure defines the playback sequence
    structure: [
      { pattern: 'intro', repeats: 1 },
      { pattern: 'verse', repeats: 2 },
      { pattern: 'verse', repeats: 2 },  // repeat verse again for length
    ],
    // Play intro only once, then loop from structure[1]
    loopStart: 1,
  },
  lesson: {
    bpm: 138,
    patterns: {
      a: LESSON_A,
      b: LESSON_B,
    },
    structure: [
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
      { pattern: 'a', repeats: 2 },
    ],
    loopStart: 0,  // Loop entire structure
  },
  free: {
    bpm: 72,
    patterns: {
      a: FREE_A,
      b: FREE_B,
    },
    structure: [
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
    ],
    loopStart: 0,
  },
  daily: {
    bpm: 150,
    patterns: {
      a: DAILY_A,
      b: DAILY_B,
    },
    structure: [
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
      { pattern: 'a', repeats: 2 },
    ],
    loopStart: 0,
  },
  word: {
    bpm: 100,
    patterns: {
      a: WORD_A,
      b: WORD_B,
    },
    structure: [
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
      { pattern: 'a', repeats: 2 },
    ],
    loopStart: 0,
  },
  boss: {
    bpm: 145,
    patterns: {
      a: BOSS_A,
      b: BOSS_B,
    },
    structure: [
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
      { pattern: 'a', repeats: 2 },
      { pattern: 'b', repeats: 1 },
    ],
    loopStart: 0,
  },
};

// BGM Engine — pattern sequencer with scene management
class BGMEngine {
  constructor() {
    this.ctx = null;
    this.bpm = 120;
    this.stepSec = 0.125; // (60/bpm)/4
    this.patterns = {};
    this.patternCache = null;
    this.structure = [];
    this.loopStart = 0;
    this.currentStructIdx = 0;
    this.currentRepeat = 0;
    this.nextStepTime = 0;
    this._timeouts = [];
    this.playing = false;
    this.scene = null;
    this.rageMode = false;
    this._masterGainNode = null;
  }

  // Load a scene's song data
  loadScene(sceneName) {
    const song = SCENE_SONGS[sceneName];
    if (!song) {
      console.warn('BGM: unknown scene', sceneName);
      return false;
    }
    this.scene = sceneName;
    this.bpm = song.bpm;
    this.stepSec = (60 / this.bpm) / 4;
    this.patterns = {};
    // Deep copy patterns
    for (const [name, data] of Object.entries(song.patterns)) {
      this.patterns[name] = data.map(row => ({ ...row }));
    }
    this.structure = song.structure.map(s => ({ ...s }));
    this.loopStart = song.loopStart || 0;
    this.rageMode = false;
    return true;
  }

  // Apply rage transformation (boss only)
  enableRage() {
    if (this.scene !== 'boss') return;
    this.rageMode = true;
    this.bpm = 175;
    this.stepSec = (60 / this.bpm) / 4;
    // Transpose patterns up an octave
    for (const name of Object.keys(this.patterns)) {
      this.patterns[name] = transposePattern(this.patterns[name], 1);
    }
  }

  // Schedule one pattern worth of notes
  _schedulePattern(patternName) {
    const pattern = this.patterns[patternName];
    if (!pattern) return patternName;

    const now = audioCtx.currentTime;
    // If first pattern or there's a gap, reset the scheduler clock
    if (this.nextStepTime < now) {
      this.nextStepTime = now + 0.05; // Small scheduling buffer
    }

    let t = this.nextStepTime;
    for (let i = 0; i < pattern.length; i++) {
      const row = pattern[i];
      const dur = this.stepSec * 0.85;

      if (row.p1) playPulse1(parseNote(row.p1), dur, t, 0.25);
      if (row.p2) playPulse2(parseNote(row.p2), dur, t, 0.5);
      if (row.tri) playTriangle(parseNote(row.tri), dur, t);

      if (row.noise === 'kick' || row.noise === 'snare' || row.noise === 'hihat') {
        playNoise(row.noise, t);
      }
      if (row.noise === 'tom') {
        // Triangle tom slide
        const slideStart = row.tri ? parseNote(row.tri) : 400;
        playTriangleSlide(slideStart, slideStart * 0.3, this.stepSec * 0.7, t, 0.3);
      }

      t += this.stepSec;
    }

    this.nextStepTime = t;
    return patternName;
  }

  // Play the next segment in the structure
  _playNextSegment() {
    if (!this.playing) return;

    const struct = this.structure[this.currentStructIdx];
    if (!struct) {
      // End of structure, loop back
      this.currentStructIdx = this.loopStart;
      this.currentRepeat = 0;
      this._playNextSegment();
      return;
    }

    if (this.currentRepeat >= struct.repeats) {
      // Move to next structure element
      this.currentStructIdx++;
      this.currentRepeat = 0;
      this._playNextSegment();
      return;
    }

    this.currentRepeat++;
    const patternName = struct.pattern;
    this._schedulePattern(patternName);

    // Schedule next segment slightly before current one ends
    const patternLen = this.patterns[patternName]?.length || 16;
    const segmentDur = (patternLen * this.stepSec * 1000) * 0.95; // 5% early
    const tid = setTimeout(() => this._playNextSegment(), Math.max(segmentDur, 50));
    this._timeouts.push(tid);
  }

  // Start or restart playback
  play() {
    ensureAudio();
    this.stop();
    this.playing = true;
    this.currentStructIdx = 0;
    this.currentRepeat = 0;
    this.nextStepTime = 0;
    // Apply rage if boss and already in rage
    if (this.scene === 'boss' && this.rageMode) {
      this.enableRage();
    }
    this._playNextSegment();
  }

  // Stop and clean up
  stop() {
    this.playing = false;
    this._timeouts.forEach(clearTimeout);
    this._timeouts = [];
    this.nextStepTime = 0;
    this.currentStructIdx = 0;
    this.currentRepeat = 0;
  }

  // Transition to rage mode mid-playback
  transitionToRage() {
    if (this.scene !== 'boss' || this.rageMode) return;
    // Schedule a roar SFX at the transition point
    if (sfxEnabled) {
      const t = audioCtx.currentTime + 0.1;
      playBossRoarSFX(t);
    }
    // Give a brief moment, then switch
    setTimeout(() => {
      this.enableRage();
      this.stop();
      this.playing = true;
      this.nextStepTime = 0;
      this._playNextSegment();
    }, 600);
  }
}

// Helper: play boss roar SFX at a specific time
function playBossRoarSFX(t) {
  if (!audioCtx || !sfxEnabled) return;
  // Triangle growl
  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(80, t);
  osc.frequency.linearRampToValueAtTime(40, t + 0.15);
  osc.frequency.linearRampToValueAtTime(120, t + 0.25);
  osc.frequency.linearRampToValueAtTime(30, t + 0.5);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.6, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t);
  osc.stop(t + 0.55);
  osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  // Noise layer
  const noise = audioCtx.createBufferSource();
  noise.buffer = createNoiseBuffer(0.5);
  const lp = audioCtx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 300;
  const ng = audioCtx.createGain();
  ng.gain.setValueAtTime(0.5, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  noise.connect(lp);
  lp.connect(ng);
  ng.connect(masterGain);
  noise.start(t);
  noise.stop(t + 0.55);
  noise.onended = () => { noise.disconnect(); lp.disconnect(); ng.disconnect(); };
}

// Singleton BGM engine instance
let bgmEngine = null;

function getBGMEngine() {
  if (!bgmEngine) {
    bgmEngine = new BGMEngine();
  }
  return bgmEngine;
}

/* ================================================================
 *  SECTION 6: Public API
 * ================================================================ */

// Start BGM for a specific scene
function playSceneBGM(sceneName) {
  ensureAudio();
  const engine = getBGMEngine();
  if (engine.scene === sceneName && engine.playing) return; // Already playing this scene

  const success = engine.loadScene(sceneName);
  if (!success) return;

  engine.play();
  bgmPlaying = true;
  currentScene = sceneName;
  updateBGMIcons(true);
}

// Stop all BGM
function stopBGM() {
  if (bgmEngine) {
    bgmEngine.stop();
  }
  bgmPlaying = false;
  currentScene = null;
  updateBGMIcons(false);
}

// Toggle BGM on/off
function toggleBGM() {
  ensureAudio();
  if (bgmPlaying) {
    stopBGM();
    return false;
  } else {
    // Resume the current scene, or default to menu
    const scene = currentScene || detectCurrentScene();
    playSceneBGM(scene);
    return true;
  }
}

// Check if BGM is currently playing
function isBGMPlaying() {
  return bgmPlaying;
}

// Get the appropriate scene name based on App.mode
function detectCurrentScene() {
  if (!App || !App.mode) return 'menu';
  switch (App.mode) {
    case 'menu':       return 'menu';
    case 'lessonSelect': return 'menu';
    case 'practice':
      // Free play (lesson id === 0) vs curriculum lesson
      if (typeof practiceState !== 'undefined' && practiceState &&
          practiceState.lesson && practiceState.lesson.id === 0) {
        return 'free';
      }
      return 'lesson';
    case 'bossBattle': return 'boss';
    case 'daily':      return 'daily';
    case 'word':       return 'word';
    default:           return 'menu';
  }
}

// Transition boss music to rage phase
function transitionBossToRage() {
  if (!bgmEngine || !bgmPlaying) return;
  if (bgmEngine.scene !== 'boss') return;
  if (bgmEngine.rageMode) return;

  // The engine.transitionToRage() handles both roar SFX and music switch
  bgmEngine.transitionToRage();
}

// Legacy: playBGM for backward compatibility — uses detectCurrentScene
function playBGM() {
  const scene = detectCurrentScene();
  playSceneBGM(scene);
}

// Handle the global BGM toggle button
function handleToggleBGM() {
  const playing = toggleBGM();
  if (playing) {
    if (typeof showMessage === 'function') {
      const labels = {
        menu: '🔊 音乐: 大厅', lesson: '🔊 音乐: 课程',
        free: '🔊 音乐: 自由练习', daily: '🔊 音乐: 每日挑战',
        word: '🔊 音乐: 单词练习', boss: '🔊 音乐: Boss 战',
      };
      showMessage(labels[currentScene] || '🔊 音乐开启', '#7CFC00');
    }
  } else {
    if (typeof showMessage === 'function') {
      showMessage('🔇 音乐关闭', '#888');
    }
  }
}

// Auto-detect scene change and switch BGM
function updateBGMForScene() {
  if (!bgmPlaying) return;
  const scene = detectCurrentScene();
  if (scene !== currentScene) {
    playSceneBGM(scene);
  }
}
