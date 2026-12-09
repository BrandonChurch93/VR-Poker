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
// the lead's B2864). TRIAL (the lead's B4677, Dec 8, 2026): nothing before the pulse's tick, the top on the first
// body step at or after it, then 0.3 and 0.08 of it on the two steps after, and nothing from the third. At 15 steps
// a second the pulse of 165 ms lies in the row's tenth tick; the top is drawn on that tick or up to 3 ticks after.
// (Before the trial: one step up at half its size, the top on the step nearest the pulse, then 0.6, 0.3 and 0.1.)
// The drawer lays on that size (Vince's built/man.ts and, for his drawn head's sum, src/scenes/men/headsum.ts: the same numbers):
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
export const BREATH_ACT_CHEST_M = -0.008;
/**
 * The head's pitch at the act's top on top of the face's own, radians (over 0: the face points lower).
 * TRIAL (the lead's B4677 (a), Dec 8, 2026: "the head drops at most 1.5 times the chest"): 0.02, was 0.1 on the
 * middle size. MEASURED on the middle size as it stood (tests/men.breathshape.test.ts, Dec 8, 11:05 PM MT): with the
 * chest 8.00 mm lower a point 200 mm before the head stood 25.35 mm lower (3.17 times), 17.35 mm of it the dip's.
 */
export const BREATH_ACT_DIP_RAD = 0.02;
/**
 * The act's size by the body's steps, from the step of its top.
 * TRIAL (B4677 (b), (c)): nothing before the top (was half the size one step before it), and back sooner: 0.3 and
 * 0.08 of it on the two steps after, nothing from the third (was 0.6, 0.3, 0.1). A STATED choice inside the bars.
 */
export const BREATH_ACT_SHAPE: readonly number[] = [1, 0.3, 0.08];

/** True: the row is a breath. */
export const isBreathRow = (lineId: string | null | undefined): boolean => !!lineId && Object.prototype.hasOwnProperty.call(BREATH_ROWS, lineId);

/**
 * The first tick of the body's step the act's top is drawn on, for a row begun on `lineSince`. Null: the row is no breath.
 * TRIAL (B4677 (b): "nothing of the dip before the pulse's tick"): the first step at or after the tick the sound's
 * pulse lies in (was the step nearest the pulse, which can lie before it).
 */
export const breathActTopTick = (lineId: string | null | undefined, lineSince: number, k: number, tickHz: number): number | null => {
  if (!isBreathRow(lineId) || !Number.isFinite(lineSince) || !(k > 0) || !(tickHz > 0)) return null;
  return Math.ceil((lineSince + Math.floor((BREATH_ROWS[lineId!]!.pulseMs * tickHz) / 1000)) / k) * k;
};

/** The act's size on `tick`, 0 to 1, read on the body's step the tick lies in; 0: none (he says no breath row, or the tick is outside its pulse). */
export const breathActAt = (lineId: string | null | undefined, lineSince: number, tick: number, k: number, tickHz: number): number => {
  const top = breathActTopTick(lineId, lineSince, k, tickHz);
  if (top === null) return 0;
  const T = Math.floor(tick / k) * k;
  if (T < lineSince) return 0;
  const i = (T - top) / k;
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
 * game's laughs of the three page nights). The slice itself holds the row he says: `faceLineId` and
 * `faceLineSince` from the tick after the row's first, `lineId` (then `lastLineId`) and `lineSince` from his next
 * puppet step on, and until his next row begins. A laugh begun on the row's first tick or within two puppet steps
 * after it (`laughIsBreath`) is that row's, whether it is the action he is doing or a start of his lists.
 *
 * WHAT IT DID NOT HOLD, AND WHAT HOLDS IT NOW. (1) On the laugh's own first tick the slice does not hold the row
 * yet; (2) once his NEXT row begins, the slice holds that one. Read from the slice alone, (1) was a change of pose
 * between two body steps (MEASURED Dec 8, 2026, gate g22 on 6fb157b0, tests/scene.vince.body-wholestep.test.ts: his
 * left hold 0.84 to 0.93 mm on the tick after each of the 8 game's laughs under D2.r04 of the three page nights).
 * The puppet now writes the row a laugh begins with into the laugh's record (Sal's scene's second's 74d010af,
 * src/scenes/sal/puppet/system.ts, `askedNow`): the record holds the breath's row from the laugh's first tick and
 * keeps it, and nothing is written here for such a start (tests/men.breathcorners, three rows). This reading of the
 * slice stays for a record that does not hold the row (a slice made by hand, a world saved before the field).
 *
 * The same slice is given back where nothing is written (no copy is made on a tick he says no breath).
 */
export const breathSliceOf = <S extends SliceLike>(s: S, k: number): S => {
  const rows: { id: string; since: number }[] = [];
  if (isBreathRow(s.faceLineId) && Number.isFinite(s.faceLineSince)) rows.push({ id: s.faceLineId!, since: s.faceLineSince! });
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
