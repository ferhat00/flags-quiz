// Short tones from the browser, so cheer and retry need no downloaded sound files.
let audio: AudioContext | null = null;

// Shared with the music, so the press that lets the browser play sound unlocks both.
export function context(): AudioContext | null {
  if (!window.AudioContext) return null;
  const Ctx = window.AudioContext;
  if (!audio) audio = new Ctx();
  return audio;
}

function tone(frequency: number, when: number, duration: number, peak: number): void {
  const ctx = context();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(when);
  oscillator.stop(when + duration + 0.02);
}

export function playCheer(): void {
  const ctx = context();
  if (!ctx) return;
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    tone(frequency, ctx.currentTime + index * 0.08, 0.22, 0.08);
  });
}

export function playRetry(): void {
  const ctx = context();
  if (!ctx) return;
  [392, 311.13].forEach((frequency, index) => {
    tone(frequency, ctx.currentTime + index * 0.12, 0.2, 0.05);
  });
}

export function playPop(): void {
  const ctx = context();
  if (!ctx) return;
  tone(659.25, ctx.currentTime, 0.12, 0.06);
}
