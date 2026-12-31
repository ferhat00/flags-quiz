import { context } from "../sound";
import { renderLoop } from "./render";

// The drawn loop peaks at 0.89 with an RMS near 0.12; this keeps it about 7 dB under the cheer tones.
const LEVEL = 0.2;
// The share of LEVEL left while the voice reads, so a child can still hear each word.
const DUCKED = 0.3;
const FADE_SECONDS = 0.4;
const VOICE_CHECK_MS = 150;
// Browsers play sound only after a press; Chrome, Firefox and Safari each count a different one of these.
const PRESS_EVENTS = ["pointerdown", "pointerup", "click", "keydown", "touchend"] as const;

let wanted = false;
let pressed = false;
let listening = false;
let drawing: Promise<AudioBuffer | null> | null = null;
let playing: { source: AudioBufferSourceNode; fade: GainNode; startedAt: number } | null = null;
let duck: GainNode | null = null;
let ducked = false;
let voiceTimer: ReturnType<typeof setInterval> | undefined;
let position = 0;

export function setMusicOn(on: boolean): void {
  wanted = on;
  if (typeof window === "undefined") return;
  // A browser that cannot draw the loop plays the games without music.
  if (on) drawing ??= renderLoop().catch(() => null);
  if (!listening) {
    listening = true;
    for (const type of PRESS_EVENTS) window.addEventListener(type, onPress, true);
    document.addEventListener("visibilitychange", sync);
  }
  sync();
}

function shouldPlay(): boolean {
  return wanted && pressed && document.visibilityState !== "hidden";
}

function onPress() {
  pressed = true;
  const ctx = context();
  // Safari lets a context start only inside the press itself, so this cannot wait for the loop.
  if (ctx && ctx.state !== "running") void ctx.resume();
  sync();
}

function sync() {
  if (shouldPlay()) void start();
  else stop();
}

async function start() {
  const ctx = context();
  if (!ctx || playing || !drawing) return;
  const loop = await drawing;
  if (!loop || playing || !shouldPlay()) return;
  if (!duck) {
    duck = ctx.createGain();
    duck.connect(ctx.destination);
  }
  const now = ctx.currentTime;
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(0, now);
  fade.gain.linearRampToValueAtTime(LEVEL, now + FADE_SECONDS);
  fade.connect(duck);
  const source = ctx.createBufferSource();
  source.buffer = loop;
  source.loop = true;
  source.connect(fade);
  source.start(now, position % loop.duration);
  playing = { source, fade, startedAt: now };
  voiceTimer = setInterval(followVoice, VOICE_CHECK_MS);
}

function stop() {
  if (!playing) return;
  const { source, fade, startedAt } = playing;
  const now = source.context.currentTime;
  // Picks up where it left off when a hidden page comes back or the music is turned on again.
  position += now - startedAt;
  fade.gain.cancelScheduledValues(now);
  fade.gain.setValueAtTime(fade.gain.value, now);
  fade.gain.linearRampToValueAtTime(0, now + FADE_SECONDS / 2);
  source.stop(now + FADE_SECONDS / 2);
  playing = null;
  clearInterval(voiceTimer);
}

// Polled rather than tied to each utterance's end event, which Chrome can drop.
function followVoice() {
  if (!duck) return;
  const speaking = window.speechSynthesis?.speaking ?? false;
  if (speaking === ducked) return;
  ducked = speaking;
  duck.gain.setTargetAtTime(speaking ? DUCKED : 1, duck.context.currentTime, 0.08);
}
