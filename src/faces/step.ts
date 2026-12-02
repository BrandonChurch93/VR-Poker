// STEPPING WITHOUT LOSING THE WORDS (kit/14-FACES.md, section 5; pipeline/faces/FORMAT.md, section 4).
// The face changes faces.stepHz times a second, on the night's own tick grid. Each step shows ONE
// frame of the line, the whole face from that frame. Which frame is the file's to say
// (steps.picks). The same rule is written out here too, for a file made for another step rate and
// for the tests, which hold the two against each other.
import type { Mark, Performance } from "./types";

const RANK: Mark["kind"][] = ["closed", "teeth", "open", "rest"];

/** How many frames lie between the last line of the step grid and the line's frame 0. */
export const phaseOf = (lineSince: number, tickHz: number, stepHz: number, hz: number): number => {
  const ticksPerStep = tickHz / stepHz;
  return Math.round(((((lineSince % ticksPerStep) + ticksPerStep) % ticksPerStep) * hz) / tickHz);
};

/** How many steps a line of `frames` frames takes when it starts `phase` frames into a step. */
export const stepCount = (frames: number, per: number, phase: number): number => Math.ceil((frames + phase) / per);

/** The frames step `s` covers, cut to the file: [first, last]. */
export const stepSpan = (s: number, per: number, phase: number, frames: number): [number, number] => [
  Math.max(0, s * per - phase),
  Math.min(frames - 1, s * per - phase + per - 1),
];

/**
 * The rule. Gives, for every step, the frame it shows.
 * 1. Every closure, in order of time, takes the first step that holds one of its frames and is still
 *    free; the step shows the closure's frame nearest to its best frame.
 * 2. Then the lip-to-teeth marks the same way, then the widest moments, then the rests.
 * 3. A step no mark took shows its middle frame.
 * 4. The last step shows the last frame: the resting mouth.
 * No step ever shows its first instant because it is the first.
 */
export const pickSteps = (marks: readonly Mark[], frames: number, per: number, phase: number): number[] => {
  const n = stepCount(frames, per, phase);
  const shown: number[] = new Array(n).fill(-1);
  for (const kind of RANK) {
    const mine = marks.filter((m) => m.kind === kind).sort((a, b) => a.first - b.first);
    for (const m of mine) {
      const s0 = Math.max(0, Math.floor((m.first + phase) / per));
      const s1 = Math.min(n - 1, Math.floor((m.last + phase) / per));
      for (let s = s0; s <= s1; s++) {
        if (shown[s] !== -1) continue;
        const [a, b] = stepSpan(s, per, phase, frames);
        shown[s] = Math.max(Math.max(a, m.first), Math.min(Math.min(b, m.last), m.best));
        break;
      }
    }
  }
  for (let s = 0; s < n; s++) {
    if (shown[s] === -1) shown[s] = Math.max(0, Math.min(frames - 1, s * per - phase + Math.floor(per / 2)));
  }
  shown[n - 1] = frames - 1;
  return shown;
};

/** The same as the digits the file carries: one digit a step. */
export const digitsOf = (shown: readonly number[], per: number, phase: number): string =>
  shown.map((f, s) => String(Math.max(0, Math.min(per - 1, f - (s * per - phase))))).join("");

/** The frames the file's digits name, for one phase. Null when the file has no digits for it. */
export const framesOfDigits = (p: Performance, phase: number): number[] | null => {
  const text = p.steps.picks[phase];
  const per = p.steps.per;
  if (text === undefined || !(per > 0)) return null;
  const out: number[] = [];
  for (let s = 0; s < text.length; s++) out.push(Math.max(0, Math.min(p.frames - 1, s * per - phase + Number(text[s]))));
  return out;
};

// A memo, not a state: it holds only what the rule gives again from the same file.
const worked = new WeakMap<Performance, Map<string, number[]>>();
const told = new WeakSet<Performance>();

/** The frame step `s` of a line shows. `s` is counted from the step the line's frame 0 lies in. Past the end: the last frame. */
export const shownFrame = (p: Performance, phase: number, s: number, stepHz: number): number => {
  if (s < 0) return 0;
  const per = p.hz / stepHz;
  if (p.steps.hz === stepHz && p.steps.per === per) {
    const text = p.steps.picks[phase];
    if (text !== undefined) {
      if (s >= text.length) return p.frames - 1;
      return Math.max(0, Math.min(p.frames - 1, s * per - phase + Number(text[s])));
    }
  } else if (!told.has(p)) {
    told.add(p);
    console.warn(`faces: the file of ${p.id} was stepped for ${p.steps.hz} steps a second, the config says ${stepHz}: the files are stale, run npm run faces. The player works the steps out itself.`);
  }
  if (!Number.isInteger(per)) return Math.max(0, Math.min(p.frames - 1, Math.round((s + 0.5) * per - phase)));
  let mine = worked.get(p);
  if (!mine) worked.set(p, (mine = new Map()));
  const key = `${per}:${phase}`;
  let shown = mine.get(key);
  if (!shown) mine.set(key, (shown = pickSteps(p.marks, p.frames, per, phase)));
  return s >= shown.length ? p.frames - 1 : shown[s]!;
};
