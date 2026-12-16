// THE FACE-ONLY ACTS: ROWS OF F1 WITH NO RECORDING (the lead's B8262, B8283 and B8293, Dec 16, 2026).
//
// Twenty-two rows of the script's F1 ("Sounds that are not words") have no voice file: F1.07, F1.09 to F1.15,
// F1.17, F1.21, F1.28, F1.30, F1.36 to F1.44 and F1.46. A row with no shipped voice file makes no sound and
// moves no mouth (B679 (2)); nothing here makes one. Each of the 22 has a face file all the same, made by the
// pipeline before any sound was (`silent: true`, 1.2 s). Where that file moves the face ABOVE THE MOUTH (lids,
// brows, nose), a man can still act the row without its sound: the eyes go wide, the brows go up. That is a
// face-only act, and this file is its whole rule.
//
// WHAT IS PLAYED: the row's own file, its shapes that are not the mouth's (no jaw, no lip, no cigar, no
// toothpick: `isMouthShape`) and not the eyes' aim, added to his live face. No sound row, no line row, no
// `lineId`, no laugh: his mouth, his body and the talk are as they are with no act. The files do not begin
// and end on a resting face (F1.42 stands at eyeWide 0.561 on its first and last frame: the mood it was made
// in), so the act is eased in and out over the live layer's `lineEaseSeconds` (the way out of a line): no shape jumps on its first tick or after its last.
//
// WHEN: read from world.men alone, at the tick asked for: no memory is kept, so a tick asked for alone, a take
// and a live night give the same face. A row of the talk or a wordless sound on his face owns it: the act adds
// nothing while one plays or eases out.
//   F1.12 Sal, "one slow puff and a long breath out": the last 1.2 s of his action "puff his cigar" in its
//         variant 1, the one he puffs with no hand at his mouth and the longest of the three (216 ticks
//         against 176 and 184, MEASURED on night.first seed 2: 13 of his 43 puffs).
//   F1.42 Donnie, "a gasp": the 1.2 s from the tick a thrown or dropped thing hits him
//         (world.men.Donnie.startledAt, written by the men's step).
//
// NOT HERE, and why (the whole account is tests/faces.unvoiced.test.ts):
//   - F1.17 is played whole, voice and face, as the script's cue D2.r04 on Vince's laugh.
//   - F1.13, F1.14, F1.15, F1.28, F1.30, F1.44 are business of the body the men already do; their files move
//     the jaw alone, so there is no face to add.
//   - F1.07, F1.09, F1.36 to F1.40, F1.43, F1.46: the file moves the jaw alone and the row is a sound of the
//     mouth: with no recording there is nothing to act.
//   - F1.10, F1.11, F1.21, F1.41 have a face above the mouth and no trigger yet that the world's state gives.
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import { liveOf } from "./live";
import { isEyeLook, isMouthShape } from "./names";
import { valuesAt } from "./performance";
import type { FaceWorld, Performance } from "./types";

export interface FaceActRow {
  id: string;
  man: ManName;
  /** The script's own words for the row (script/lines.json, `text`). */
  text: string;
  /** What it is keyed to, in words. */
  on: string;
}

export const FACE_ACTS: readonly FaceActRow[] = [
  { id: "F1.12", man: "Sal", text: "one slow puff and a long breath out", on: 'the last 1.2 s of his action "puff his cigar", variant 1' },
  { id: "F1.42", man: "Donnie", text: "a gasp", on: "a thrown or dropped thing hits him (startledAt)" },
];
const ROW = new Map(FACE_ACTS.map((r) => [r.id, r]));

/** The length of every face file made with no recording, in seconds (public/faces/F1.NN.json, `seconds`). */
export const ACT_SECONDS = 1.2;
export const PUFF_ACTION = "puff his cigar";
export const SLOW_PUFF_VARIANT = 1;

/** The act `man` is on at `tick`, with its first tick and the tick after its last; or null. World.men alone. */
export const faceActAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): { id: string; since: number; until: number } | null => {
  const s = world.men[man];
  if (!s) return null;
  const ticks = Math.max(1, Math.round(ACT_SECONDS * c.clock.tickHz));
  if (man === "Sal" && s.action === PUFF_ACTION && s.variant === SLOW_PUFF_VARIANT) {
    const since = s.actionUntil - ticks;
    return since >= s.actionSince && tick >= since && tick < s.actionUntil ? { id: "F1.12", since, until: s.actionUntil } : null;
  }
  if (man === "Donnie" && typeof s.startledAt === "number" && tick >= s.startledAt && tick < s.startledAt + ticks) return { id: "F1.42", since: s.startledAt, until: s.startledAt + ticks };
  return null;
};

// The files, as the loader read them (src/faces/store.ts gives each one it loads): the rows of the table, and
// only where the file says it was made with no recording.
const files = new Map<string, Performance>();
export const giveActFile = (file: Performance | null | undefined): void => {
  if (file && file.silent && ROW.get(file.id)?.man === file.man) files.set(file.id, file);
};
export const actFileOf = (id: string): Performance | null => files.get(id) ?? null;
/** For a test alone: no file is held. */
export const forgetActFiles = (): void => files.clear();

/** The shapes of a file's frame that a face-only act plays: not the mouth's, not the eyes' aim. */
export const aboveTheMouth = (file: Performance, frame: number, man: ManName, c: ShowcaseConfig): Record<string, number> => {
  const out: Record<string, number> = {};
  const all = valuesAt(file, frame);
  for (const name in all) if (!isMouthShape(name, man, c) && !isEyeLook(name)) out[name] = all[name]!;
  return out;
};

/** What the act he is on adds to his face at `tick`, with the frame of the file shown; null with no act or no file. */
export const faceActAdds = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): { id: string; frame: number; values: Record<string, number> } | null => {
  const act = faceActAt(world, man, tick, c);
  if (!act) return null;
  const file = actFileOf(act.id);
  if (!file) return null;
  const frame = Math.min(file.frames - 1, Math.max(0, Math.round(((tick - act.since) * file.hz) / c.clock.tickHz)));
  // Eased in from its first tick and out to the tick after its last: 0 on both.
  const ease = Math.max(1, Math.round(liveOf(c).lineEaseSeconds * c.clock.tickHz));
  const k = Math.max(0, Math.min(1, (tick - act.since) / ease, (act.until - tick) / ease));
  const smooth = k * k * (3 - 2 * k);
  const values = aboveTheMouth(file, frame, man, c);
  for (const name in values) values[name] = values[name]! * smooth;
  return { id: act.id, frame, values };
};
