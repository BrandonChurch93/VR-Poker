// THE BREATH ACT: ONE PULSE OF THE BODY UNDER A ROW THAT IS A BREATH (the lead's B4063 and B4069 (4), Dec 8, 2026).
//
// The lead, B4063: "RULED by B1549 (2 or more voiced pulses keep a row in): D2.r04 (F1.17) is a breath and goes OUT
// of the body laugh's table. ... If you hold a breath act, the row takes it with a chest travel of at most 5 mm."
// B4069 (4): "under every saying of that wav ... the chest's travel is over 0 and at most 5 mm, the head's over 0 and
// at most 10 mm, and the body's one pulse peaks within 100 ms of the sound's pulse ... Then the act: one pulse, a
// small dip of the head, both tiers; where the row said is that wav, the game's laugh action draws the breath and
// not the laugh."
//
// THE ROW. D2.r04 (Vince; the script's cue, and what his reactive row F1.17 ships as: src/scenes/sal/puppet/system.ts,
// REACTIVE_LAUGH_ROWS). The sound's owner's measure of the wav (his B4057 line and his answer of Dec 8, 2026, 2:41 PM
// MT; MEASURED by him, not by this file): 0.740 s, ONE level pulse, its top in the 10 ms slice 160 to 170 ms from the
// file's first sample (the RMS smoothed over 3 slices; unsmoothed 150 to 160 ms), at or over half its top from the
// slice 90 to 100 ms to the slice 270 to 280 ms; the player adds no lead-in for a row begun on its own tick (STATED
// by him from a read of src/sound/player.ts). How it sounds: UNKNOWN.
//
// THE ACT. A size from 0 to 1 by the body's whole step (the puppet's step: the body moves on its own steps alone,
// the lead's B2864): one step up, the top on the step nearest the sound's pulse, three steps down. At 15 steps a
// second: half its size 67 ms before the top, the top, then 0.6, 0.3 and 0.1 of it, and nothing after: under way
// from about 100 ms to 430 ms after the row's first tick, where the sound is over half its top from about 95 ms to
// 280 ms. The drawer lays on that size (Vince's built/man.ts and, for his drawn head's sum, src/scenes/men/headsum.ts: the same numbers):
//   the chest sinks by BREATH_ACT_CHEST_M (what hangs over it goes with it: the arms and the head, as with his
//   idle breath), and the head dips by BREATH_ACT_DIP_RAD on top of the face's own pitch (the neck takes its share).
// The two sizes are STATED choices of the men's builder inside the lead's bars (5 mm, 10 mm); how they read from the
// seat is UNKNOWN and is the lead's to rule from the strip.
//
// Like src/scenes/men/laughs.ts it is a function of the row, its first tick and the tick: nothing is kept, so a
// night made again from a saved world breathes on the same ticks. No three.js is loaded here.

/** The rows that are a breath, and the time of the sound's one pulse from the file's first sample, ms. */
export const BREATH_ROWS: Readonly<Record<string, { pulseMs: number }>> = {
  "D2.r04": { pulseMs: 165 },
};

/** The chest's rise at the act's top, metres (under 0: it sinks as he breathes out). */
export const BREATH_ACT_CHEST_M = -0.004;
/** The head's pitch at the act's top on top of the face's own, radians (over 0: the face points lower). */
export const BREATH_ACT_DIP_RAD = 0.05;
/** The act's size by the body's steps, from the step before its top. */
export const BREATH_ACT_SHAPE: readonly number[] = [0.5, 1, 0.6, 0.3, 0.1];

/** True: the row is a breath. */
export const isBreathRow = (lineId: string | null | undefined): boolean => !!lineId && Object.prototype.hasOwnProperty.call(BREATH_ROWS, lineId);

/** The first tick of the body's step the act's top is drawn on, for a row begun on `lineSince`: the step nearest the sound's pulse. Null: the row is no breath. */
export const breathActTopTick = (lineId: string | null | undefined, lineSince: number, k: number, tickHz: number): number | null => {
  if (!isBreathRow(lineId) || !Number.isFinite(lineSince) || !(k > 0) || !(tickHz > 0)) return null;
  return Math.round((lineSince + (BREATH_ROWS[lineId!]!.pulseMs * tickHz) / 1000) / k) * k;
};

/** The act's size on `tick`, 0 to 1, read on the body's step the tick lies in; 0: none (he says no breath row, or the tick is outside its pulse). */
export const breathActAt = (lineId: string | null | undefined, lineSince: number, tick: number, k: number, tickHz: number): number => {
  const top = breathActTopTick(lineId, lineSince, k, tickHz);
  if (top === null) return 0;
  const T = Math.floor(tick / k) * k;
  if (T < lineSince) return 0;
  const i = (T - top) / k + 1;
  return i >= 0 && i < BREATH_ACT_SHAPE.length ? BREATH_ACT_SHAPE[i]! : 0;
};

/**
 * True where a laugh begun on `actionSince` began with a breath row begun on `lineSince`: on the row's first tick or
 * within two puppet steps after it, the rule each man's `actFor` (built/played.ts) has for an action begun with its
 * line. The drawer draws the breath under it and not the laugh's clip (the lead's B4069 (4): "where the row said is
 * that wav, the game's laugh action draws the breath and not the laugh").
 */
export const laughIsBreath = (action: string, actionSince: number, lineId: string | null | undefined, lineSince: number, k: number): boolean => {
  if (action !== "laugh" || !isBreathRow(lineId) || !Number.isFinite(lineSince) || !Number.isFinite(actionSince) || !(k > 0)) return false;
  const late = actionSince - lineSince;
  return late >= 0 && late < 2 * k;
};

/** A start of his as the puppet records it (src/scenes/men/drawn.ts, StartOf). */
interface StartLike {
  action: string;
  since: number;
  line: string | null;
  lineSince: number;
}
/** What of his slice says which row a laugh began with. */
interface SliceLike {
  action: string;
  actionSince: number;
  lineId?: string | null;
  lastLineId?: string | null;
  lineSince: number;
  faceLineId?: string | null;
  faceLineSince?: number;
  lineAtStart?: string | null;
  lineSinceAtStart?: number;
  before?: StartLike | null;
  befores?: readonly StartLike[];
  beforesLong?: readonly StartLike[];
  cutOf?: StartLike | null;
}

/**
 * His slice with the row a laugh of his began with written into that laugh's start, where the row is a breath.
 *
 * WHY. The puppet's record of a start holds "the line as it stands on this action's first tick" (`lineAtStart`,
 * and `line` of `before`, `befores`, `beforesLong`, `cutOf`), and the game's own laugh says its row on that very
 * step: the record holds the row BEFORE it (MEASURED Dec 8, 2026, 3:27 PM MT, tests/men.breathact on a tree with
 * `laughIsBreath` read from the record alone: a clip of his laugh drawn on 43 of 48 ticks under each of the 8
 * game's laughs of the three page nights). The slice itself holds the row he says: `lineId` (then `lastLineId`)
 * and `lineSince` from his next puppet step on, and until his next row begins. A laugh begun on the row's first
 * tick or within two puppet steps after it (`laughIsBreath`) is that row's, whether it is the action he is doing
 * or a start of his lists.
 *
 * THE ROW IS READ FROM HIS BODY'S STEP ALONE, NOT FROM HIS FACE'S COPY OF THE LINE (`faceLineId`). The face's copy
 * is written on the tick after the row's first, between two steps of his body; read here, the laugh's clip was
 * drawn on the laugh's first tick and his home pose from the tick after it, a change of pose between two body
 * steps (MEASURED Dec 8, 2026, gate g22 on 6fb157b0, tests/scene.vince.body-wholestep.test.ts, the list read: his
 * left hold 0.84 to 0.93 mm on the tick after each of the 8 game's laughs under D2.r04 of the three page nights;
 * the lead's B2864: his body moves on its own steps alone). src/scenes/sal/puppet/system.ts says the same of
 * `lineId` taken up between steps.
 *
 * WHAT IT DOES NOT HOLD (STATED, from the read of src/scenes/sal/puppet/system.ts): (1) on the laugh's own first
 * step (4 ticks at 15 steps a second) the slice does not hold the row yet: the laugh's clip is drawn on that step
 * and his home pose from his next step; the act's own size on that step is 0 (`breathActAt`); (2) once his NEXT
 * row begins, the slice holds that one, and a breath's laugh still under way or still in his lists reads as a
 * laugh again. Exact for both would be the row written by the puppet with the start; that file is not the men's
 * builder's.
 *
 * The same slice is given back where nothing is written (no copy is made on a tick he says no breath).
 */
export const breathSliceOf = <S extends SliceLike>(s: S, k: number): S => {
  const rows: { id: string; since: number }[] = [];
  const said = s.lineId ?? s.lastLineId ?? null;
  if (isBreathRow(said) && Number.isFinite(s.lineSince)) rows.push({ id: said!, since: s.lineSince });
  if (rows.length === 0) return s;
  const rowOf = (action: string, since: number) => rows.find((r) => laughIsBreath(action, since, r.id, r.since, k));
  const startOf = <T extends StartLike>(b: T): T => {
    const row = rowOf(b.action, b.since);
    return row && (b.line !== row.id || b.lineSince !== row.since) ? { ...b, line: row.id, lineSince: row.since } : b;
  };
  const listOf = <T extends StartLike>(list: readonly T[] | undefined): readonly T[] | undefined => {
    if (!list) return list;
    let changed = false;
    const next = list.map((b) => {
      const n = startOf(b);
      if (n !== b) changed = true;
      return n;
    });
    return changed ? next : list;
  };
  const own = rowOf(s.action, s.actionSince);
  const ownNew = own !== undefined && (s.lineAtStart !== own.id || s.lineSinceAtStart !== own.since);
  const before = s.before ? startOf(s.before) : s.before;
  const befores = listOf(s.befores);
  const beforesLong = listOf(s.beforesLong);
  const cutOf = s.cutOf ? startOf(s.cutOf) : s.cutOf;
  if (!ownNew && before === s.before && befores === s.befores && beforesLong === s.beforesLong && cutOf === s.cutOf) return s;
  return {
    ...s,
    ...(ownNew ? { lineAtStart: own!.id, lineSinceAtStart: own!.since } : {}),
    before,
    befores,
    beforesLong,
    cutOf,
  };
};
