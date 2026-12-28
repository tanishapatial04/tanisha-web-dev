// Cozy Web Audio synthesizer: gentle music-box ambient loop + soft click chimes
// Zero external MP3 files, zero copyright risk, strictly opt-in (never autoplays before interaction)
let audioCtx: AudioContext | null = null;
let musicGain: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let stepIndex = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

// Dreamy cozy pentatonic lullaby progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
// Feels like a gentle Minecraft music-box at twilight!
const MELODY_HZ = [
  523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
  587.33, 659.25, 523.25, 0,      // D5 E5 C5 rest
  440.00, 523.25, 659.25, 587.33, // A4 C5 E5 D5
  523.25, 0,      392.00, 440.00, // C5 rest G4 A4
  349.23, 440.00, 523.25, 659.25, // F4 A4 C5 E5
  587.33, 523.25, 440.00, 0,      // D5 C5 A4 rest
  392.00, 493.88, 587.33, 523.25, // G4 B4 D5 C5
  440.00, 392.00, 0,      0       // A4 G4 rest rest
];

const PAD_CHORDS: number[][] = [
  [174.61, 220.00, 261.63], // Fmaj
  [164.81, 196.00, 246.94], // Emin
  [146.83, 174.61, 220.00], // Dmin
  [130.81, 164.81, 196.00]  // Cmaj
];

function playMusicBoxNote(ctx: AudioContext, dest: AudioNode, freq: number, duration = 1.6): void {
  if (freq <= 0) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const env = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1950, now);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.075, now + 0.035);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.18, now);

  osc.connect(filter);
  overtone.connect(overGain);
  overGain.connect(filter);
  filter.connect(env);
  env.connect(dest);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + duration + 0.05);
  overtone.stop(now + duration + 0.05);
}

function playWarmPad(ctx: AudioContext, dest: AudioNode, chord: number[]): void {
  const now = ctx.currentTime;
  const duration = 5.4;

  for (const freq of chord) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const lp = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.018, now + 1.1);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(lp);
    lp.connect(env);
    env.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.1);
  }
}

export function startAmbientMusic(): void {
  const ctx = getCtx();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (!musicGain) {
      musicGain = ctx.createGain();
      musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      musicGain.connect(ctx.destination);
    }
    // Smooth warm fade-in
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setTargetAtTime(0.58, ctx.currentTime, 0.35);

    if (musicTimer) return; // already looping

    const tick = () => {
      if (!audioCtx || !musicGain || audioCtx.state === 'closed') return;
      const note = MELODY_HZ[stepIndex % MELODY_HZ.length];
      playMusicBoxNote(audioCtx, musicGain, note, 1.55);

      if (stepIndex % 8 === 0) {
        const chordIdx = Math.floor(stepIndex / 8) % PAD_CHORDS.length;
        playWarmPad(audioCtx, musicGain, PAD_CHORDS[chordIdx]);
      }
      stepIndex = (stepIndex + 1) % MELODY_HZ.length;
    };

    tick();
    musicTimer = setInterval(tick, 680);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function stopAmbientMusic(): void {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  if (audioCtx && musicGain) {
    try {
      musicGain.gain.cancelScheduledValues(audioCtx.currentTime);
      musicGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.15);
    } catch {
      // ignore
    }
  }
}

export function playSoftPop(enabled: boolean, pitch = 520): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.32, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function playAchievementChime(enabled: boolean): void {
  if (!enabled) return;
  playSoftPop(true, 523);
  setTimeout(() => playSoftPop(true, 659), 90);
  setTimeout(() => playSoftPop(true, 784), 180);
}

export function playZombieGrowl(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(98, ctx.currentTime + 0.28);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio errors on restricted devices
  }
}
