// Things the tests of src/faces share. A test row is made here from pipeline/faces/FORMAT.md alone,
// with a second, separate writing of its step rule, so the player's own rule is held against it.
import { config } from "../src/core/config";
import { valueAt } from "../src/core/random";
import { emptyWorld } from "../src/core/world";
import type { World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { readPerformance } from "../src/faces";
import type { Performance } from "../src/faces";

export const HZ = config.faces.bakeHz;
export const STEP_HZ = config.faces.stepHz;
export const PER = HZ / STEP_HZ;
export const TICK_HZ = config.clock.tickHz;
export const TICKS_PER_STEP = TICK_HZ / STEP_HZ;
export const TOP = config.faces.checks.maxShapeValue;

type RawMark = [string, number, number, number];

/** The step rule of FORMAT.md, section 4, written a second time and in another way: by walking the steps. */
export const referenceDigits = (marks: RawMark[], frames: number, per: number, phase: number): string => {
  const steps = Math.ceil((frames + phase) / per);
  const taken: (number | null)[] = Array.from({ length: steps }, () => null);
  const framesOf = (s: number) => {
    const list: number[] = [];
    for (let d = 0; d < per; d++) {
      const f = s * per - phase + d;
      if (f >= 0 && f <= frames - 1) list.push(f);
    }
    return list;
  };
  for (const kind of ["closed", "teeth", "open", "rest"]) {
    for (const [k, first, last, best] of marks) {
      if (k !== kind) continue;
      for (let s = 0; s < steps; s++) {
        if (taken[s] !== null) continue;
        const inside = framesOf(s).filter((f) => f >= first && f <= last);
        if (inside.length === 0) continue;
        let pick = inside[0]!;
        for (const f of inside) if (Math.abs(f - best) < Math.abs(pick - best)) pick = f;
        taken[s] = pick;
        break;
      }
    }
  }
  let text = "";
  for (let s = 0; s < steps; s++) {
    let f = taken[s];
    if (f === null || f === undefined) f = Math.max(0, Math.min(frames - 1, s * per - phase + Math.floor(per / 2)));
    if (s === steps - 1) f = frames - 1;
    text += String(f - (s * per - phase));
  }
  return text;
};

const b64 = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64");

export interface RowSpec {
  id?: string;
  man?: ManName;
  frames: number;
  /** [first frame, how many frames] of each lip closure. */
  closures?: [number, number][];
  teeth?: [number, number][];
  /** Frames at which the mouth is widest. */
  opens?: number[];
  /** Curves by name: a held byte, or a function of the frame giving a byte. */
  extra?: Record<string, number | ((frame: number) => number)>;
  accents?: [string, number, number, number, number][];
  looks?: [number, number][];
  stepsHz?: number;
  v?: number;
}

/** The JSON of a row's file as FORMAT.md describes it. Test data only: nothing like this runs in the game. */
export const rowJson = (spec: RowSpec): Record<string, unknown> => {
  const frames = spec.frames;
  const jaw = new Uint8Array(frames);
  const pp = new Uint8Array(frames);
  const ff = new Uint8Array(frames);
  const smile = new Uint8Array(frames);
  const marks: RawMark[] = [];
  // An open mouth with a grin all through, so a closure that is lost or torn open shows in the numbers.
  for (let f = 1; f < frames - 1; f++) {
    jaw[f] = 150;
    smile[f] = 120;
  }
  for (const [first, count] of spec.closures ?? []) {
    for (let f = first; f < first + count; f++) {
      jaw[f] = 0;
      smile[f] = 0;
      pp[f] = 255;
    }
    marks.push(["closed", first, first + count - 1, first + Math.floor(count / 2)]);
  }
  for (const [first, count] of spec.teeth ?? []) {
    for (let f = first; f < first + count; f++) {
      jaw[f] = 30;
      ff[f] = 255;
    }
    marks.push(["teeth", first, first + count - 1, first + Math.floor(count / 2)]);
  }
  for (const f of spec.opens ?? []) {
    jaw[f] = 255;
    marks.push(["open", Math.max(0, f - 2), Math.min(frames - 1, f + 2), f]);
  }
  marks.push(["rest", frames - 1, frames - 1, frames - 1]);
  marks.sort((a, b) => a[1] - b[1]);
  const curves: Record<string, string | number> = { jawOpen: b64(jaw), mouthSmileLeft: b64(smile), mouthSmileRight: b64(smile), viseme_PP: b64(pp), viseme_FF: b64(ff) };
  for (const [name, value] of Object.entries(spec.extra ?? {})) {
    curves[name] = typeof value === "number" ? value : b64(Uint8Array.from({ length: frames }, (_, f) => value(f)));
  }
  const hz = spec.stepsHz ?? STEP_HZ;
  const per = HZ / hz;
  return {
    v: spec.v ?? 1,
    id: spec.id ?? "T.1",
    man: spec.man ?? "Sal",
    kind: "line",
    silent: false,
    seconds: (frames - 1) / HZ,
    hz: HZ,
    frames,
    timing: { from: "service", checked: false, field: null, file: null, sha: null },
    made: { route: "letters", rules: 1, sound: null, words: null },
    curves,
    words: [],
    marks,
    steps: { hz, per, picks: Array.from({ length: per }, (_, phase) => referenceDigits(marks, frames, per, phase)) },
    accents: spec.accents ?? [],
    mood: [[0, "plain", 0.5]],
    looks: spec.looks ?? [],
  };
};

export const row = (spec: RowSpec): Performance => {
  const p = readPerformance(rowJson(spec), () => {});
  if (!p) throw new Error("the test row was refused");
  return p;
};

/** A row with closures at seeded places, each one step long at least and one step clear of both ends of the file (FORMAT, section 4, and the request in CONTRACT, section 10). */
export const seededRow = (seed: number, stepsHz?: number): Performance => {
  const frames = 60 + Math.floor(valueAt(seed, 1) * 240);
  const closures: [number, number][] = [];
  const teeth: [number, number][] = [];
  const opens: number[] = [];
  let f = PER + Math.floor(valueAt(seed, 2) * 6);
  let k = 0;
  while (f + 2 * PER < frames - 1 - PER) {
    k += 1;
    const what = valueAt(seed, 3, k);
    if (what < 0.5) {
      const count = PER + Math.floor(valueAt(seed, 4, k) * 3);
      if (f + count - 1 <= frames - 1 - PER) closures.push([f, count]);
      f += count;
    } else if (what < 0.75) {
      teeth.push([f, 3]);
      f += 3;
    } else {
      opens.push(f + 2);
      f += 5;
    }
    f += Math.floor(valueAt(seed, 5, k) * 9);
  }
  return row({ id: `T.${seed}`, frames, closures, teeth, opens, stepsHz });
};

export const SEAT = { eyes: [0, 1.2, 0] as [number, number, number], forward: [0, 0, 1] as [number, number, number], up: [0, 1, 0] as [number, number, number] };

/** A world with one man saying a row from a tick on. */
export const worldWith = (seed: number, man: ManName, p: Performance | null, lineSince = 0): World => {
  const world = emptyWorld(config, seed);
  const m = world.men[man];
  m.lookPoint = [0, 1.2, 2];
  m.lookFromPoint = [0, 1.2, 2];
  if (p) {
    m.lineId = p.id;
    m.lineSince = lineSince;
    m.lineUntil = lineSince + Math.ceil(((p.frames - 1) * TICK_HZ) / p.hz) + 1;
  }
  return world;
};
