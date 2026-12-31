// An original 16 bar funk loop in C major: eight bars of hook, then eight bars of answer with an arpeggio.
// Pitches are MIDI note numbers; steps are sixteenth notes from the start of a bar.

const BPM = 114;
const STEPS_PER_BAR = 16;
export const STEP_SECONDS = 60 / BPM / 4;

export type Note = { step: number; pitch: number; steps: number };

type Chord = { root: number; voicing: number[] };

const CHORDS: Record<string, Chord> = {
  Fmaj7: { root: 41, voicing: [57, 60, 64, 67] },
  G7: { root: 43, voicing: [59, 62, 65, 69] },
  Em7: { root: 40, voicing: [55, 59, 62, 64] },
  Am7: { root: 45, voicing: [60, 64, 67, 71] },
  Dm7: { root: 38, voicing: [53, 57, 60, 64] },
  Cmaj7: { root: 36, voicing: [59, 64, 67, 72] },
  C7: { root: 36, voicing: [58, 64, 67, 72] },
  E7: { root: 40, voicing: [56, 59, 62, 66] },
};

const PROGRESSION = [
  "Fmaj7", "G7", "Em7", "Am7", "Fmaj7", "G7", "Cmaj7", "C7",
  "Dm7", "Em7", "Fmaj7", "G7", "Em7", "Am7", "Dm7", "E7",
].map((name) => CHORDS[name]);

const BARS = PROGRESSION.length;
export const LOOP_SECONDS = BARS * STEPS_PER_BAR * STEP_SECONDS;

type Hit = [step: number, pitch: number, steps: number];

const HOOK_A: Hit[] = [[2, 81, 2], [4, 79, 1], [5, 81, 1], [6, 84, 2], [8, 81, 2], [10, 79, 2], [12, 76, 4]];
const HOOK_B: Hit[] = [[2, 74, 2], [4, 76, 1], [5, 79, 1], [6, 77, 2], [8, 76, 2], [10, 74, 2], [12, 71, 2], [14, 74, 2]];

const MELODY: Hit[][] = [
  HOOK_A,
  HOOK_B,
  [[0, 76, 3], [4, 83, 2], [6, 81, 1], [7, 79, 1], [8, 76, 2], [10, 74, 1], [11, 76, 5]],
  [[2, 72, 1], [3, 74, 1], [4, 76, 2], [6, 79, 2], [8, 81, 6], [14, 79, 2]],
  HOOK_A,
  HOOK_B,
  [[0, 76, 2], [2, 79, 2], [4, 83, 2], [6, 84, 4], [10, 83, 1], [11, 81, 1], [12, 79, 4]],
  [[2, 82, 2], [4, 81, 2], [6, 79, 2], [8, 76, 2], [10, 72, 2], [12, 74, 1], [13, 76, 1], [14, 79, 2]],
  [[0, 74, 1], [1, 77, 1], [2, 81, 3], [6, 79, 1], [7, 77, 1], [8, 76, 4], [12, 74, 2], [14, 72, 2]],
  [[0, 76, 1], [1, 79, 1], [2, 83, 3], [6, 81, 1], [7, 79, 1], [8, 76, 4], [12, 74, 2], [14, 76, 2]],
  [[0, 77, 1], [1, 81, 1], [2, 84, 3], [6, 83, 1], [7, 81, 1], [8, 79, 4], [12, 81, 2], [14, 84, 2]],
  [[0, 83, 4], [4, 81, 2], [6, 79, 2], [8, 77, 2], [10, 74, 2], [12, 71, 2], [14, 74, 2]],
  [[0, 76, 6], [6, 79, 2], [8, 83, 4], [12, 81, 2], [14, 79, 2]],
  [[0, 81, 6], [6, 84, 2], [8, 81, 2], [10, 79, 2], [12, 76, 4]],
  [[0, 77, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2], [8, 74, 4], [12, 77, 2], [14, 81, 2]],
  [[0, 80, 3], [4, 83, 4], [8, 86, 2], [10, 83, 2], [12, 80, 2], [14, 76, 2]],
];

// Octave-popping funk bass, as [step, semitones above the root, steps].
const BASS_GROOVE: Hit[] = [[0, 0, 2], [3, 0, 1], [4, 12, 1], [6, 0, 1], [7, 12, 1], [8, 0, 2], [10, 12, 1], [11, 0, 1], [13, 7, 1], [14, 12, 1]];
const BASS_FILL: Hit[] = [[0, 0, 2], [3, 0, 1], [4, 12, 1], [6, 0, 1], [8, 7, 1], [9, 10, 1], [10, 12, 1], [11, 10, 1], [12, 7, 1], [13, 5, 1], [14, 3, 1]];

const STAB_STEPS = [2, 6, 10, 14];
const ARP_ORDER = [0, 1, 2, 3, 4, 3, 2, 1];

const isPhraseEnd = (bar: number) => bar % 4 === 3;
const isAnswer = (bar: number) => bar >= 8;

function place(bar: number, hits: Hit[], transpose = 0): Note[] {
  return hits.map(([step, pitch, steps]) => ({ step: bar * STEPS_PER_BAR + step, pitch: pitch + transpose, steps }));
}

export const melody: Note[] = MELODY.flatMap((hits, bar) => place(bar, hits));

export const bass: Note[] = PROGRESSION.flatMap((chord, bar) =>
  place(bar, isPhraseEnd(bar) ? BASS_FILL : BASS_GROOVE, chord.root),
);

export const stabs: { step: number; pitches: number[] }[] = PROGRESSION.flatMap((chord, bar) =>
  STAB_STEPS.map((step) => ({ step: bar * STEPS_PER_BAR + step, pitches: chord.voicing })),
);

export const arpeggio: Note[] = PROGRESSION.flatMap((chord, bar) => {
  if (!isAnswer(bar)) return [];
  const tones = [...chord.voicing, chord.voicing[0] + 12];
  return Array.from({ length: STEPS_PER_BAR }, (_, step) => ({
    step: bar * STEPS_PER_BAR + step,
    pitch: tones[ARP_ORDER[step % ARP_ORDER.length]],
    steps: 1,
  }));
});

export type Drum = { step: number; kind: "kick" | "snare" | "hat" | "open-hat" | "crash"; level: number };

function drumBar(bar: number): Drum[] {
  const at = (step: number, kind: Drum["kind"], level = 1): Drum => ({ step: bar * STEPS_PER_BAR + step, kind, level });
  const hits: Drum[] = [];
  const lastBar = bar === BARS - 1;
  if (bar === 0 || bar === 8) hits.push(at(0, "crash"));
  for (const step of isPhraseEnd(bar) && !lastBar ? [0, 7, 10, 14] : [0, 7, 10]) hits.push(at(step, "kick"));
  if (lastBar) {
    // A snare roll that climbs back into the hook.
    [4, 8, 10, 12, 13, 14, 15].forEach((step, index) => hits.push(at(step, "snare", 0.45 + index * 0.09)));
  } else {
    hits.push(at(4, "snare"), at(12, "snare"), at(9, "snare", 0.2), at(15, "snare", 0.2));
  }
  for (let step = 0; step < STEPS_PER_BAR; step += 1) {
    if (step === 14 && !isPhraseEnd(bar)) hits.push(at(step, "open-hat"));
    else hits.push(at(step, "hat", step % 2 === 0 ? 1 : 0.55));
  }
  return hits;
}

export const drums: Drum[] = Array.from({ length: BARS }, (_, bar) => drumBar(bar)).flat();

export function hz(pitch: number): number {
  return 440 * 2 ** ((pitch - 69) / 12);
}
