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
// WHEN: read at the tick asked for, from world.men and, for three rows, from what the game shows every seat
// (world.game: the stage, what it waits for and since which tick, the showdown as the cards were shown; never
// a hidden card, a plan or a tell): no memory is kept, so a tick asked for alone, a take and a live night give
// the same face. THE SPOKEN HANDOFF (the lead's B8512): the first row of his that begins in an act (a line
// or a wordless sound; `firstRowSince` reads it from the night's sound log, read only) takes the face from it
// over the live layer's `lineEaseSeconds` (0.2 s, 12 ticks), and the act does not come back when that row
// ends or another begins. Only what the act adds goes out; the row's own face is not changed. A row he was
// already saying when the act began keeps his mouth and the act plays above it. An action of his that
// another cuts short takes its act with it over the same 0.2 s. Where two acts of one man overlap, each
// shape takes the greater. So no shape jumps (the test says how far it steps).
//   F1.10 Sal, "clearing his throat before a big statement": the 1.2 s from the tick the game begins to wait
//         for him to name the pot at a showdown (pending name_pot; he names it 90 ticks or more later).
//   F1.11 Sal, "a short smoker's cough": the last 1.2 s of his action "puff his cigar" in its variants 0 and
//         2, on about one such puff in three (a value of the seed and the puff's first tick; not of a tell).
//   F1.12 Sal, "one slow puff and a long breath out": the last 1.2 s of his action "puff his cigar" in its
//         variant 1, the one he puffs with no hand at his mouth and the longest of the three (216 ticks
//         against 176 and 184, MEASURED on night.first seed 2: 13 of his 43 puffs).
//   F1.17 Vince, "one breath out through the nose": the first 1.2 s of his action "lean back" with the
//         argument "pleased" (`SILENT_REACTION`, ./silent-reaction.ts: what the men's step starts when he is
//         pleased and no laugh of his may sound; the lead's B8576). His nose alone, 9 frames of the file. No
//         other lean back (a lost bet has no argument) and no other man. Cut by another action it is gone on
//         that tick, with no way out of its own: the action that comes in has his face. The script's cue
//         D2.r04, the same breath WITH its voice, is the talk's and is not this act.
//   F1.21 Vince, "a slow breath in through the teeth" (the script: "at somebody's bad beat"): the 1.2 s from
//         the tick a showdown's pot ends (pending push_pot), when a man other than Vince showed two pair or
//         better and lost, and Vince did not win it.
//   F1.41 Donnie, "a groan with his head on the table": the 1.2 s from the tick a showdown's pot ends, when he
//         showed his cards and lost. This is his face alone. The one physical reaction belongs to pot_ended
//         (scenes/donnie/loss.ts); the file never starts or restarts it.
//   F1.42 Donnie, "a gasp": the 1.2 s from the tick a thrown or dropped thing hits him
//         (world.men.Donnie.startledAt, written by the men's step). HIT AGAIN IN IT (the lead's B8567): the
//         gasp he is in is not begun again from nothing. Every hit the world still knows has its own 1.2 s
//         (`hitsKnown`: his startledAt, the last one, and each loose thing's own last hit on him, which the
//         table keeps on the thing: `data.lastHitTick`, `data.lastHitOn`), and each shape takes the greater:
//         the first gasp plays on to its end while the second comes in under it, and where the first goes
//         out as the second comes in the two hand over, so the face does not sink between them. It never
//         adds up (at most the file's own most) and it ends 1.2 s after the last hit, no later. One thing
//         that hits him again, or hits him and then the table, keeps only its last hit on itself: the men's
//         step keeps the ticks of his earlier hits that are still in the 1.2 s (`startledBefore`, at most
//         `HITS_KEPT_MOST`, ./hit-window.ts; the lead's B8602 and B8611), so those gasps play on as well.
//         NOT COVERED, said plainly: (a) more hits on him on different ticks inside 1.2 s than are kept: the
//         oldest is known no longer and what its gasp alone still held goes in one tick (the later gasps
//         play on); (b) hit again in the last 0.2 s of a gasp, the face holds where it had sunk to and rises.
//
// The other fifteen silent files play on the public witness marker (witness.ts)
// or an action already being drawn (body-act.ts). They use this same registry
// and upper-face filter, but their timing comes from the observer or body.
import { valueAt } from "../core/random";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import { liveOf } from "./live";
import { isEyeLook, isMouthShape } from "./names";
import { SILENT_REACTION } from "./silent-reaction";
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
  { id: "F1.10", man: "Sal", text: "clearing his throat before a big statement", on: "the game begins to wait for him to name the pot at a showdown" },
  { id: "F1.11", man: "Sal", text: "a short smoker's cough", on: 'the last 1.2 s of his action "puff his cigar", variants 0 and 2, about one in three' },
  { id: "F1.12", man: "Sal", text: "one slow puff and a long breath out", on: 'the last 1.2 s of his action "puff his cigar", variant 1' },
  { id: "F1.17", man: "Vince", text: "one breath out through the nose", on: 'the first 1.2 s of his action "lean back" with the argument "pleased" (SILENT_REACTION)' },
  { id: "F1.21", man: "Vince", text: "a slow breath in through the teeth", on: "a showdown's pot ends that another man showed two pair or better in and lost, and Vince did not win" },
  { id: "F1.41", man: "Donnie", text: "a groan with his head on the table", on: "a showdown's pot ends that he showed his cards in and lost" },
  { id: "F1.42", man: "Donnie", text: "a gasp", on: "a thrown or dropped thing hits him (startledAt)" },
];
type Owner = Pick<FaceActRow, "id" | "man">;
export const WITNESS_ACTS: readonly Owner[] = [
  { id: "F1.07", man: "Sal" }, { id: "F1.09", man: "Sal" },
  { id: "F1.36", man: "Donnie" }, { id: "F1.37", man: "Donnie" },
  { id: "F1.38", man: "Donnie" }, { id: "F1.39", man: "Donnie" },
  { id: "F1.40", man: "Donnie" }, { id: "F1.43", man: "Donnie" },
  { id: "F1.46", man: "Donnie" },
];
export const BODY_ACTS: readonly Owner[] = [
  { id: "F1.13", man: "Sal" }, { id: "F1.14", man: "Sal" }, { id: "F1.15", man: "Sal" },
  { id: "F1.28", man: "Vince" }, { id: "F1.30", man: "Vince" }, { id: "F1.44", man: "Donnie" },
];
export const ALL_ACTS: readonly Owner[] = [...FACE_ACTS, ...WITNESS_ACTS, ...BODY_ACTS]
  .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const ROW = new Map(ALL_ACTS.map((r) => [r.id, r]));

/** The length of every face file made with no recording, in seconds (public/faces/F1.NN.json, `seconds`). */
export const ACT_SECONDS = 1.2;
export const PUFF_ACTION = "puff his cigar";
export const SLOW_PUFF_VARIANT = 1;
/** A cough ends about one in this many of his puffs that are not the slow one. */
export const COUGH_ONE_IN = 3;
const COUGH_SALT = 0xf111;
/** The hands a man is beaten badly with: two pair or better, shown and lost. */
export const BAD_BEAT_KINDS: readonly string[] = ["two_pair", "three_of_a_kind", "straight", "flush", "full_house", "four_of_a_kind", "straight_flush"];

export interface FaceAct {
  id: string;
  since: number;
  until: number;
  /** The tick another action cut its own short on: from there it goes to nothing over the ease. Left out of an act that runs whole. */
  fadeFrom?: number;
}
const easeTicksOf = (c: ShowcaseConfig): number => Math.max(1, Math.round(liveOf(c).lineEaseSeconds * c.clock.tickHz));

/**
 * The ticks a thing hit `man` on that the world still knows, from `tick - within + 1` to `tick`: his
 * `startledAt` and `startledBefore` (the last hit and the ones before it that are no older than the gasp is
 * long, written by the men's step: the lead's B8602 and B8611) and each loose thing's own last hit on him (the
 * table's `data.lastHitTick` and `data.lastHitOn`, plain world state; read only). No memory is kept here, so a
 * tick asked for alone gives the same list. With no hit of his in reach the things are not read.
 */
export const hitsKnown = (world: Readonly<FaceWorld>, man: ManName, tick: number, within: number): number[] => {
  const last = world.men[man]?.startledAt;
  if (typeof last !== "number" || !Number.isFinite(last) || tick >= last + within) return [];
  const out: number[] = [];
  const add = (h: unknown): void => {
    if (typeof h === "number" && Number.isFinite(h) && h <= tick && h > tick - within && !out.includes(h)) out.push(h);
  };
  add(last);
  const before = world.men[man]?.startledBefore;
  if (Array.isArray(before)) for (const t of before) add(t);
  // Read by its shape, not named in FaceWorld: a whole World has the list, a bench or a viewer has none.
  const things = (world as { things?: { list?: readonly { data?: Readonly<Record<string, unknown>> | null }[] } }).things?.list;
  if (Array.isArray(things)) for (const t of things) if (t && t.data && t.data.lastHitOn === man) add(t.data.lastHitTick);
  return out.sort((x, y) => x - y);
};

/** Every act `man` is on at `tick` (seldom more than two), each with its first tick and the tick after its last. */
export const faceActsAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): FaceAct[] => {
  const out: FaceAct[] = [];
  const s = world.men[man];
  if (!s) return out;
  const ticks = Math.max(1, Math.round(ACT_SECONDS * c.clock.tickHz));
  // What the game shows every seat: the wait it is in began on the tick before the first one drawn with it.
  const g = world.game;
  const wait = g && g.pending && g.view && Number.isFinite(g.waitingSince) ? g.pending : null;
  if (g && wait) {
    const since = g.waitingSince + 1;
    if (tick >= since && tick < since + ticks) {
      const shown = g.view!.showdown;
      if (man === "Sal" && wait.actor === "Sal" && wait.what === "name_pot" && g.view!.stage === "showdown") out.push({ id: "F1.10", since, until: since + ticks });
      else if (wait.what === "push_pot" && g.view!.stage === "pot" && shown && shown.endedBy === "showdown" && !shown.winners.includes(man)) {
        if (man === "Donnie" && shown.shown.some((x) => x.seat === "Donnie")) out.push({ id: "F1.41", since, until: since + ticks });
        if (man === "Vince" && shown.shown.some((x) => x.seat !== "Vince" && !shown.winners.includes(x.seat) && BAD_BEAT_KINDS.includes(x.handKind))) out.push({ id: "F1.21", since, until: since + ticks });
      }
    }
  }
  if (man === "Sal") {
    // The puff he is on; or the puff another action of his cut short (`before`), which goes out over the ease.
    const on = s.action === PUFF_ACTION;
    const b = !on && s.before && s.before.action === PUFF_ACTION && typeof s.before.span === "number" ? s.before : null;
    if (on || b) {
      const first = on ? s.actionSince : b!.since;
      const until = on ? s.actionUntil : b!.since + (b!.span ?? 0);
      const variant = on ? s.variant : b!.variant;
      const since = until - ticks;
      const cut = b ? s.actionSince : null;
      const live = cut === null ? tick < until : cut > since && cut < until && tick < Math.min(until, cut + easeTicksOf(c));
      if (since >= first && tick >= since && live) {
        const id = variant === SLOW_PUFF_VARIANT ? "F1.12" : valueAt(world.seed, COUGH_SALT, first) * COUGH_ONE_IN < 1 ? "F1.11" : null;
        if (id) out.push({ id, since, until, ...(cut === null ? {} : { fadeFrom: cut }) });
      }
    }
  }
  // His silent reaction, while it is the action he is on: from its first tick, and gone on the tick another takes him.
  if (man === "Vince" && s.action === SILENT_REACTION.action && s.args?.[0] === SILENT_REACTION.arg && Number.isFinite(s.actionSince) && tick >= s.actionSince && tick < s.actionSince + ticks) {
    out.push({ id: "F1.17", since: s.actionSince, until: s.actionSince + ticks });
  }
  if (man === "Donnie") for (const hit of hitsKnown(world, man, tick, ticks)) out.push({ id: "F1.42", since: hit, until: hit + ticks });
  return out;
};

/** The act `man` is on at `tick` (of two, the one that began first), or null. */
export const faceActAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): FaceAct | null => {
  const all = faceActsAt(world, man, tick, c);
  if (all.length === 0) return null;
  let first = all[0]!;
  for (const a of all) if (a.since < first.since) first = a;
  return first;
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

/** Read only the authored channels of a silent gesture. Some finish early;
 * a resting frame is not a reason to hide another act's name. */
export function gestureSample(id: string, man: ManName, phase: number, weight: number, c: ShowcaseConfig) {
  const file = actFileOf(id);
  if (!file || file.man !== man || !(phase >= 0 && phase < 1 && weight > 0)) return null;
  const frame = Math.round(phase * (file.frames - 1));
  const values = aboveTheMouth(file, frame, man, c);
  let visible = false;
  for (const name in values) {
    values[name] = values[name]! * Math.min(1, weight);
    if (values[name]! > 0) visible = true;
  }
  return visible ? { id, frame, values } : null;
}

/** What the acts he is on add to his face at `tick`, with the frame shown of the one that began first; null with no act or no file. */
export const faceActAdds = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): { id: string; frame: number; values: Record<string, number> } | null => {
  const acts = faceActsAt(world, man, tick, c);
  if (acts.length === 0) return null;
  // Eased in from its first tick and out to the tick after its last: 0 on both.
  const ease = easeTicksOf(c);
  let shown: { id: string; frame: number; since: number } | null = null;
  const values: Record<string, number> = {};
  const again: Record<string, { weight: number; coming: number; going: number; sum: Record<string, number> }> = {};
  for (const act of acts) {
    const file = actFileOf(act.id);
    if (!file) continue;
    const frame = Math.min(file.frames - 1, Math.max(0, Math.round(((tick - act.since) * file.hz) / c.clock.tickHz)));
    // The spoken handoff: the first row of his that begins in the act takes the face from it over the ease, for good.
    const row = firstRowSince(world, man, act.since, tick);
    const k = Math.max(0, Math.min(1, (tick - act.since) / ease, (act.until - tick) / ease, act.fadeFrom === undefined ? 1 : 1 - (tick - act.fadeFrom) / ease, row === null ? 1 : 1 - (tick - row) / ease));
    const smooth = k * k * (3 - 2 * k);
    const one = aboveTheMouth(file, frame, man, c);
    // Of two acts at once each shape takes the greater (both are continuous, so the greater is).
    for (const name in one) values[name] = name in values ? Math.max(values[name]!, one[name]! * smooth) : one[name]! * smooth;
    // The same act more than once (the gasp, hit again): what each gives and how much of it, to hand over below.
    const m = (again[act.id] ??= { weight: 0, coming: 0, going: 0, sum: {} });
    m.weight += k;
    // Coming in or whole, or going out (its end, a cut or a row of his has it): the most of each.
    if (k >= Math.min(1, (tick - act.since) / ease)) m.coming = Math.max(m.coming, k);
    else m.going = Math.max(m.going, k);
    for (const name in one) m.sum[name] = (m.sum[name] ?? 0) + one[name]! * k;
    if (!shown || act.since < shown.since) shown = { id: act.id, frame, since: act.since };
  }
  // One act going out while the same act comes in: the two hand over (their mean by how much of each there is,
  // whole while the one going out and the one coming in are whole together), so the face does not sink between
  // them. Never under the greater of them, never over the file's own most, and no faster in or out than one act
  // alone (many at once come in as one does); with one act alone it is that act, unchanged.
  for (const id in again) {
    const m = again[id]!;
    if (m.weight <= 0) continue;
    const both = Math.min(1, m.coming + m.going);
    const whole = (both * both * (3 - 2 * both)) / m.weight;
    for (const name in m.sum) values[name] = Math.max(values[name] ?? 0, m.sum[name]! * whole);
  }
  return shown ? { id: shown.id, frame: shown.frame, values } : null;
};

const MOUTH_OF: Record<ManName, string> = { Sal: "Sal.mouth", Vince: "Vince.mouth", Donnie: "Donnie.mouth" };

/**
 * The first tick from `from` to `tick` on which a row of his began (a line of the talk or a wordless sound),
 * or null. Read from the night's sound log, which is only read here: every row is written there on its first
 * tick and stays, so a later row cannot hide an earlier one and a tick asked for alone gives the same answer.
 * The row he is saying and the row on his face are read too, for a caller with no log (a bench, a viewer).
 */
export const firstRowSince = (world: Readonly<FaceWorld>, man: ManName, from: number, tick: number): number | null => {
  let first: number | null = null;
  const s = world.men[man];
  if (s) {
    const since = s.lineSince ?? 0;
    const until = s.lineUntil ?? 0;
    if (((s.lineId !== null && s.lineId !== undefined) || until > since) && since >= from && since <= tick) first = since;
  }
  for (const l of world.talk.speaking) {
    if (l.speaker === man && l.startTick >= from && l.startTick <= tick && (first === null || l.startTick < first)) first = l.startTick;
  }
  const events = world.sound?.events;
  if (events) {
    const source = MOUTH_OF[man];
    // In tick order: from the newest back to the act's first tick.
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i]!;
      if (e.tick < from) break;
      if (e.tick <= tick && e.kind === "line" && e.action === "play" && e.source === source && (first === null || e.tick < first)) first = e.tick;
    }
  }
  return first;
};
