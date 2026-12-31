import { arpeggio, bass, drums, hz, LOOP_SECONDS, melody, stabs, STEP_SECONDS, type Drum } from "./score";

// The loop is drawn once with the browser's own oscillators, so the music needs no downloaded files.
// A fixed rate rather than the live context's, so the loop can be drawn before the first press browsers need to play sound.
const RENDER_SAMPLE_RATE = 44_100;

// Long enough to catch the echo and the crash that ring past the last bar; they are folded into the start.
const TAIL_SECONDS = 2;
const PEAK = 0.89;

type Bus = { input: AudioNode };

function bus(ctx: BaseAudioContext, output: AudioNode, level: number, pan: number): Bus {
  const gain = ctx.createGain();
  gain.gain.value = level;
  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;
  gain.connect(panner).connect(output);
  return { input: gain };
}

// A pulse narrower than a square is the thin, bright lead voice of 1980s arcade sound chips.
function pulseWave(ctx: BaseAudioContext, duty: number): PeriodicWave {
  const size = 64;
  const real = new Float32Array(size);
  const imag = new Float32Array(size);
  for (let n = 1; n < size; n += 1) {
    real[n] = Math.sin(2 * Math.PI * n * duty) / (n * Math.PI);
    imag[n] = (1 - Math.cos(2 * Math.PI * n * duty)) / (n * Math.PI);
  }
  return ctx.createPeriodicWave(real, imag);
}

// Seeded so every draw of the loop sounds the same. Two seconds outlasts the longest hit, the crash.
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 0x2f6b45;
  for (let index = 0; index < data.length; index += 1) {
    seed = (seed * 1_664_525 + 1_013_904_223) >>> 0;
    data[index] = seed / 2 ** 31 - 1;
  }
  return buffer;
}

function envelope(param: AudioParam, at: number, peak: number, attack: number, hold: number, sustain: number, release: number) {
  param.setValueAtTime(0, at);
  param.linearRampToValueAtTime(peak, at + attack);
  param.exponentialRampToValueAtTime(Math.max(peak * sustain, 0.0001), at + Math.max(hold, attack + 0.001));
  param.linearRampToValueAtTime(0, at + Math.max(hold, attack + 0.001) + release);
}

function playBass(ctx: BaseAudioContext, out: Bus, at: number, pitch: number, steps: number) {
  const length = steps * STEP_SECONDS * 0.8;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = hz(pitch);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 7;
  filter.frequency.setValueAtTime(2600, at);
  filter.frequency.exponentialRampToValueAtTime(280, at + 0.16);
  const gain = ctx.createGain();
  envelope(gain.gain, at, 1, 0.004, length, 0.55, 0.03);
  osc.connect(filter).connect(gain).connect(out.input);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

function playStab(ctx: BaseAudioContext, out: Bus, at: number, pitches: number[]) {
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 2800;
  const gain = ctx.createGain();
  envelope(gain.gain, at, 1, 0.003, 0.1, 0.02, 0.02);
  filter.connect(gain).connect(out.input);
  for (const pitch of pitches) {
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = hz(pitch);
    osc.connect(filter);
    osc.start(at);
    osc.stop(at + 0.14);
  }
}

function playLead(ctx: BaseAudioContext, out: Bus, wave: PeriodicWave, at: number, pitch: number, steps: number) {
  const length = steps * STEP_SECONDS * 0.88;
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.value = hz(pitch);
  if (steps >= 3) {
    // Vibrato waits until the note has sounded, as an arcade lead does.
    const wobble = ctx.createOscillator();
    wobble.frequency.value = 5.5;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(0, at + 0.14);
    depth.gain.linearRampToValueAtTime(22, at + 0.3);
    wobble.connect(depth).connect(osc.detune);
    wobble.start(at);
    wobble.stop(at + length + 0.06);
  }
  const gain = ctx.createGain();
  envelope(gain.gain, at, 1, 0.006, length, 0.7, 0.04);
  osc.connect(gain).connect(out.input);
  osc.start(at);
  osc.stop(at + length + 0.06);
}

function playArp(ctx: BaseAudioContext, out: Bus, wave: PeriodicWave, at: number, pitch: number) {
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.value = hz(pitch);
  const gain = ctx.createGain();
  envelope(gain.gain, at, 1, 0.003, 0.08, 0.1, 0.02);
  osc.connect(gain).connect(out.input);
  osc.start(at);
  osc.stop(at + 0.12);
}

function playNoise(
  ctx: BaseAudioContext,
  out: Bus,
  noise: AudioBuffer,
  at: number,
  shape: { type: BiquadFilterType; frequency: number; q?: number; level: number; decay: number },
  offset: number,
) {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = shape.type;
  filter.frequency.value = shape.frequency;
  if (shape.q) filter.Q.value = shape.q;
  const gain = ctx.createGain();
  envelope(gain.gain, at, shape.level, 0.001, shape.decay, 0.001, 0.01);
  source.connect(filter).connect(gain).connect(out.input);
  source.start(at, offset % (noise.duration - shape.decay - 0.05));
  source.stop(at + shape.decay + 0.02);
}

function playDrum(ctx: BaseAudioContext, out: Bus, noise: AudioBuffer, at: number, drum: Drum, index: number) {
  const offset = index * 0.137;
  if (drum.kind === "kick") {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(165, at);
    osc.frequency.exponentialRampToValueAtTime(48, at + 0.11);
    const gain = ctx.createGain();
    envelope(gain.gain, at, drum.level, 0.002, 0.26, 0.001, 0.02);
    osc.connect(gain).connect(out.input);
    osc.start(at);
    osc.stop(at + 0.3);
  } else if (drum.kind === "snare") {
    playNoise(ctx, out, noise, at, { type: "bandpass", frequency: 1900, q: 0.7, level: 0.55 * drum.level, decay: 0.16 }, offset);
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.value = 185;
    const gain = ctx.createGain();
    envelope(gain.gain, at, 0.35 * drum.level, 0.001, 0.08, 0.001, 0.01);
    body.connect(gain).connect(out.input);
    body.start(at);
    body.stop(at + 0.1);
  } else if (drum.kind === "hat") {
    playNoise(ctx, out, noise, at, { type: "highpass", frequency: 7500, level: 0.14 * drum.level, decay: 0.035 }, offset);
  } else if (drum.kind === "open-hat") {
    playNoise(ctx, out, noise, at, { type: "highpass", frequency: 7000, level: 0.1, decay: 0.22 }, offset);
  } else {
    playNoise(ctx, out, noise, at, { type: "highpass", frequency: 4500, level: 0.16, decay: 1.4 }, offset);
  }
}

export async function renderLoop(): Promise<AudioBuffer> {
  const rate = RENDER_SAMPLE_RATE;
  const loopFrames = Math.round(LOOP_SECONDS * rate);
  const ctx = new OfflineAudioContext(2, loopFrames + TAIL_SECONDS * rate, rate);

  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -14;
  glue.ratio.value = 3;
  glue.attack.value = 0.005;
  glue.release.value = 0.12;
  glue.connect(ctx.destination);

  const leadBus = bus(ctx, glue, 0.17, -0.25);
  // A dotted eighth echo on the lead, the 1980s studio trick.
  const echo = ctx.createDelay(1);
  echo.delayTime.value = STEP_SECONDS * 3;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.32;
  const echoReturn = bus(ctx, glue, 0.5, 0.25);
  leadBus.input.connect(echo);
  echo.connect(feedback).connect(echo);
  echo.connect(echoReturn.input);

  const bassBus = bus(ctx, glue, 0.34, 0);
  const stabBus = bus(ctx, glue, 0.05, 0.3);
  const arpBus = bus(ctx, glue, 0.055, 0.45);
  const drumBus = bus(ctx, glue, 0.62, 0);
  const lead = pulseWave(ctx, 0.25);
  const thin = pulseWave(ctx, 0.125);
  const noise = noiseBuffer(ctx);
  const time = (step: number) => step * STEP_SECONDS;

  for (const note of bass) playBass(ctx, bassBus, time(note.step), note.pitch, note.steps);
  for (const stab of stabs) playStab(ctx, stabBus, time(stab.step), stab.pitches);
  for (const note of melody) playLead(ctx, leadBus, lead, time(note.step), note.pitch, note.steps);
  for (const note of arpeggio) playArp(ctx, arpBus, thin, time(note.step), note.pitch);
  drums.forEach((drum, index) => playDrum(ctx, drumBus, noise, time(drum.step), drum, index));

  const drawn = await ctx.startRendering();
  const loop = new AudioBuffer({ numberOfChannels: 2, length: loopFrames, sampleRate: rate });
  let peak = 0;
  const channels = [0, 1].map((channel) => {
    const data = drawn.getChannelData(channel);
    const folded = data.slice(0, loopFrames);
    // Folding the tail onto the start lets the last bar ring into the first, so the loop has no seam.
    for (let index = 0; index + loopFrames < data.length; index += 1) folded[index] += data[index + loopFrames];
    for (const sample of folded) peak = Math.max(peak, Math.abs(sample));
    return folded;
  });
  const scale = peak > 0 ? PEAK / peak : 1;
  channels.forEach((folded, channel) => {
    for (let index = 0; index < folded.length; index += 1) folded[index] *= scale;
    loop.copyToChannel(folded, channel);
  });
  return loop;
}
