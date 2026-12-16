// WHERE A MAN'S FAN OF CARDS IS DRAWN, FOR THE WORLD'S STEP (the lead's B8264, Dec 16, 2026: "fix visible fan
// grab aiming ... no hand should need to guess a point 239 mm away"; B8286: "choose the moving per-step card
// hold using a pure port like the men's drawn-head and own ports. A fixed target misses far too many hands.
// No game logic in draw; preserve the headless fallback for a run without assets.").
//
// THE FAULT. A man's fan in the world stands at his seat's fixed hold (cards.ts, `holdPoseOf`); his built body
// draws it in his left hand (draw.ts, `carryFan`, from `body.holds.L`). MEASURED before this, real night, seed
// 1987, 40,000 ticks, rough tier: the world's hold stood 118 mm (Vince) and 197 mm (Donnie) from the mean of
// the drawn one, and the drawn one moved up to 182.7 mm (Vince, a sip) and 412.9 mm (Donnie, pulling in the
// pot) from its own mean. The table's "grabbed" (queries.ts, `sayGrabbed`) measured from the world's place, so
// a hand that closed on the cards it saw was told of nothing.
//
// THE PORT. The way src/scenes/men/own.ts gives his own things' places: a table beside this file
// (fanhold.<man>.json, made by fanhold.tool.ts from his body's file) holds his left hold's place and turn on
// every step of every performance; what is drawn of him on a tick is read as his drawer reads it (drawn.ts,
// his `ownDrawnAt`), and over the first steps after a change what is left of the gap is laid on, as his body
// is drawn. The fan's frame on that hold is the men's own rule (src/scenes/men/holds.ts, `fanHoldOf`), the one
// draw.ts uses. No three.js, no file read, nothing of the picture: the same answer in a run that draws nothing.
//
// NOT IN IT: his breath; a reach that solves an arm after the clip; the look's turn laid on his trunk
// (tests/table.fanaim.test.ts measures how far the drawn cards stand from this). Sal: his body is drawn by a
// mix of poses of his own (src/scenes/sal/built/man.ts) that no pure reading gives; his row is the step his
// scene says he plays (`performanceAt`), with nothing laid on it.
//
// WHAT THE WORLD KEEPS. His cards' own place in the world is not moved: it is the seat's fixed hold, where a
// run without his body's file draws them (draw.ts, `carryFan` is not called without a built man), and a step
// cannot know which was drawn. `fanAimOf` is one more place the same card is measured at.
import type { ManState, Pose, Quat, Thing, Vec3 } from "../../core/world";
import type { ManName, SeatName } from "../../game/events";
import { ownDrawnAt as donnieDrawnAt } from "../donnie/built/played";
import type { Drawn } from "../men/drawn";
import { fanDownAt, fanFlipTicksAt, fanHoldOf } from "../men/holds";
import { performanceAt as salPerformanceAt } from "../sal/built/played";
import { ownDrawnAt as vinceDrawnAt } from "../vince/built/played";
import { fanCardPose, fanUpOf, fanWayShare, rowCardPose, salFanHoldAt, salFanUp, spotOf } from "./cards";
import donnieTable from "./fanhold.donnie.json";
import salTable from "./fanhold.sal.json";
import vinceTable from "./fanhold.vince.json";

export interface FanHoldTable {
  /** The first step of his idle at the table: x y z millimetres of the room and, but in Sal's, the turn x y z w. */
  home: number[];
  /** By performance: the same numbers for every step. */
  clips: Record<string, number[][]>;
}
type Plain = { name: string; step: number; as: string };

/** The row of a step he plays or holds (a held step is posed as it is played: `as` "HOLD" names his home's first step). */
const rowOf = (table: FanHoldTable, d: Readonly<Plain>): readonly number[] => {
  const rows = table.clips[d.name];
  if (!rows || rows.length === 0) return table.home;
  return rows[d.step < 0 ? 0 : d.step >= rows.length ? rows.length - 1 : d.step]!;
};
/** `b`'s turn numbered on `a`'s side (a turn has two numberings; rows are laid on each other on one). */
const sided = (a: readonly number[], b: readonly number[]): readonly number[] =>
  a.length >= 7 && a[3]! * b[3]! + a[4]! * b[4]! + a[5]! * b[5]! + a[6]! * b[6]! < 0 ? [b[0]!, b[1]!, b[2]!, -b[3]!, -b[4]!, -b[5]!, -b[6]!] : b;

const lay = (table: FanHoldTable, d: Readonly<Drawn>): number[] => {
  // (an arm that stands in another performance's step whole: drawn.ts, `arm`)
  const row = d.arm?.side === "L" ? rowOf(table, { name: d.arm.name, step: d.arm.step, as: "PLAYS" }) : rowOf(table, d);
  const out = [...row];
  const left = d.from && d.mix !== undefined ? 1 - d.mix : 0;
  // (the left arm ahead: it stands in this performance's pose whole from the going-over's first step)
  if (!d.from || !(left > 0) || d.ahead === "L" || d.arm?.side === "L") return out;
  // What is left of the gap there was at the change: from this performance's pose on the step the going-over
  // began (`over`) to the pose he was in (`from`), as drawn.ts lays it on his bones.
  const from = sided(row, lay(table, d.from));
  const over = sided(row, d.over ? rowOf(table, d.over as Plain) : row);
  for (let i = 0; i < out.length; i += 1) out[i] = out[i]! + left * (from[i]! - over[i]!);
  return out;
};

/** His left hold for what is drawn of him, room metres (the turn is none where the table holds places alone). */
export const holdLAt = (table: FanHoldTable, drawn: Readonly<Drawn>): Pose => {
  const n = lay(table, drawn);
  const l = n.length >= 7 ? Math.hypot(n[3]!, n[4]!, n[5]!, n[6]!) : 0;
  const q: Quat = l > 1e-9 ? [n[3]! / l, n[4]! / l, n[5]! / l, n[6]! / l] : [0, 0, 0, 1];
  return { p: [n[0]! / 1000, n[1]! / 1000, n[2]! / 1000], q };
};

const TABLES = { Vince: vinceTable as unknown as FanHoldTable, Donnie: donnieTable as unknown as FanHoldTable, Sal: salTable as unknown as FanHoldTable };
const DRAWN = { Vince: vinceDrawnAt, Donnie: donnieDrawnAt };
const clipsOf = (t: FanHoldTable): ReadonlyMap<string, { steps: number }> => new Map(Object.entries(t.clips).map(([name, rows]) => [name, { steps: rows.length }]));
const CLIPS = { Vince: clipsOf(TABLES.Vince), Donnie: clipsOf(TABLES.Donnie) };
const NAMES: Record<ManName, ReadonlySet<string>> = { Vince: new Set(Object.keys(TABLES.Vince.clips)), Donnie: new Set(Object.keys(TABLES.Donnie.clips)), Sal: new Set(Object.keys(TABLES.Sal.clips)) };
const isMan = (seat: unknown): seat is ManName => seat === "Vince" || seat === "Donnie" || seat === "Sal";

/**
 * The frame his fan is drawn in on `tick` (for `fanCardPose`), from his row of world.men; `k` the ticks of a
 * puppet step. Null for a seat with no port (the player) and for a row that cannot be read: the world's own
 * place of his cards then stands alone.
 */
export const manFanHold = (seat: SeatName, state: Readonly<ManState> | null | undefined, tick: number, k: number): Pose | null => {
  if (!isMan(seat) || !state || !Number.isFinite(tick) || !(k > 0)) return null;
  try {
    const hold =
      seat === "Sal"
        ? salFanHoldAt(holdLAt(TABLES.Sal, salPerformanceAt(state, tick, k, NAMES.Sal) as Drawn).p)
        : fanHoldOf(seat, holdLAt(TABLES[seat], DRAWN[seat](state, tick, k)));
    return hold.p.every(Number.isFinite) && hold.q.every(Number.isFinite) ? hold : null;
  } catch {
    return null;
  }
};

/**
 * How far his fan is from his row (0) to his hand (1) by what he plays, as draw.ts asks it: Sal's `salFanUp`;
 * Vince's and Donnie's the men's own rule (`fanDownAt`, `fanFlipTicksAt`), with the steps of each performance
 * counted from the table beside this file.
 */
export const manFanPlayed = (seat: SeatName, state: Readonly<ManState> | null | undefined, tick: number, k: number): number | null => {
  if (!isMan(seat) || !state || !Number.isFinite(tick) || !(k > 0)) return null;
  try {
    if (seat === "Sal") return salFanUp(state as never, tick);
    const gone = fanWayShare(fanFlipTicksAt(seat, state, tick, CLIPS[seat], NAMES[seat]));
    return fanDownAt(seat, DRAWN[seat](state, tick, k), CLIPS[seat]) ? 1 - gone : gone;
  } catch {
    return null;
  }
};

/** Where a thing is drawn where that is not its own place in the world, or null: its own place is all there is. */
export type FanAim = (t: Readonly<Thing>) => Vec3 | null;

/**
 * WHERE EACH CARD OF A MAN'S FAN IS DRAWN ON `tick`, for a hand that closes on what it sees (queries.ts,
 * `sayGrabbed`). As draw.ts lays it (`carryFan`): the cards of his fan by slot, each at its place in the fan
 * in his hand, at its place face down in his row where his fan is down (what he plays, or the card's own
 * `fanUp`: a man who says "Private."), and on the straight line between over the ticks of the way. Read only
 * when asked, once a seat; nothing is written and no thing is moved.
 */
export const fanAimOf = (list: readonly Thing[], men: Readonly<Partial<Record<ManName, ManState>>> | null | undefined, tick: number, k: number): FanAim => {
  const seats = new Map<ManName, { fan: Thing[]; hold: Pose; played: number } | null>();
  const seatOf = (seat: ManName) => {
    if (seats.has(seat)) return seats.get(seat)!;
    const hold = manFanHold(seat, men?.[seat], tick, k);
    const played = manFanPlayed(seat, men?.[seat], tick, k);
    const fan = list
      .filter((t) => t && t.kind === "card" && t.data?.seat === seat && (spotOf(t) === "fan" || (spotOf(t) === "row" && !t.data.path && t.where !== "away" && t.heldBy === null && fanUpOf(t) > 0)))
      .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    const row = hold && played !== null ? { fan, hold, played } : null;
    seats.set(seat, row);
    return row;
  };
  return (t) => {
    if (!t || t.kind !== "card" || t.where !== "man" || t.heldBy !== null || !t.data || spotOf(t as Thing) !== "fan" || t.data.path) return null;
    const seat = t.data.seat;
    if (!isMan(seat)) return null;
    const row = seatOf(seat);
    const i = row ? row.fan.indexOf(t as Thing) : -1;
    if (!row || i < 0) return null;
    const share = Math.min(row.played, fanUpOf(t as Thing));
    const inHand = fanCardPose(row.hold, i, row.fan.length).p;
    if (share >= 1) return inHand;
    const lying = rowCardPose(seat, Number(t.data.slot), false).p;
    if (share <= 0) return lying;
    return [lying[0] + (inHand[0] - lying[0]) * share, lying[1] + (inHand[1] - lying[1]) * share, lying[2] + (inHand[2] - lying[2]) * share];
  };
};
