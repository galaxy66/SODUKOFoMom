let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, durationMs: number, volume = 0.05, type: OscillatorType = 'sine', delayMs = 0) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // Ignore audio errors
  }
}

export const soundFx = {
  place(enabled: boolean) {
    if (!enabled) return;
    playTone(520, 65, 0.04, 'triangle');
  },
  note(enabled: boolean) {
    if (!enabled) return;
    playTone(680, 45, 0.025, 'sine');
  },
  undo(enabled: boolean) {
    if (!enabled) return;
    playTone(360, 75, 0.035, 'sine');
  },
  victory(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 160, 0.06, 'triangle', 0);
    playTone(659.25, 160, 0.06, 'triangle', 100);
    playTone(783.99, 240, 0.07, 'triangle', 200);
    playTone(1046.5, 360, 0.07, 'sine', 310);
  },
};
