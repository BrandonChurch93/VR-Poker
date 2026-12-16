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
// SAL. His body is not drawn by drawn.ts: the plan of its mix (src/scenes/sal/built/plan.ts, read through
// `headPlanAt` of his headdrawn.ts, the port of his head) names the pose under the mix and the chain of poses
// he is still easing out of, each with its share; his hold's places are mixed by the same shares, as his
// drawer mixes his wrists (man.ts: "the straight way"). His table holds places alone (cards.ts, `salFanHoldAt`).
//
// The turn of Sal's trunk (the shoulders' yaw of his face, his breath) is laid from his headdrawn.ts
// (`trunkTurnAt`) where the whole world is given (`fanAimIn`).
//
// NOT IN IT: Vince's and Donnie's breath and look; a reach that solves an arm after the clip; Sal's lean over
// the table (tests/table.fanaim.test.ts measures how far the drawn cards stand from this). A performance the
// table does not hold gives no place: the card's own place stands.
//
// WHAT THE WORLD KEEPS. His cards' own place in the world is not moved: it is the seat's fixed hold. Where
// this file has a place for a card (his row of world.men is there and the card is of his fan), that place is
// the card's for a closing hand and its own place counts for nothing (the lead's B8309: "let the live target
// replace the invisible one ONLY where the drawn fan and the man exist, keep the absent-body fallback");
// where it has none, the card's own place stands.
import { config } from "../../core/config";
import type { ManState, Pose, Quat, Thing, Vec3, World } from "../../core/world";
import type { ManName, SeatName } from "../../game/events";
import { ownDrawnAt as donnieDrawnAt } from "../donnie/built/played";
import type { Drawn } from "../men/drawn";
import { fanDownAt, fanFlipTicksAt, fanHoldOf } from "../men/holds";
import { headPlanAt, trunkTurnAt, type HeadDrawnWorld, type TrunkTurn } from "../sal/built/headdrawn";
import { ownDrawnAt as vinceDrawnAt } from "../vince/built/played";
import { fanCardPose, fanUpOf, fanWayPose, fanWayShare, rowCardPose, salFanHoldAt, salFanUp, spotOf } from "./cards";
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
class Unmapped extends Error {}
const rowOf = (table: FanHoldTable, d: Readonly<Plain>): readonly number[] => {
  const rows = Object.prototype.hasOwnProperty.call(table.clips, d.name) ? table.clips[d.name] : undefined;
  // A performance the table does not hold (a body's file newer than the table): no place is made up for it.
  if (!rows || rows.length === 0) throw new Unmapped(d.name);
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

/** Sal's left hold's place for what his drawer's plan says of the tick, room metres. */
const salHoldLAt = (table: FanHoldTable, state: Readonly<ManState>, tick: number, world: unknown): Vec3 => {
  // (a cut sip's own step on its walk home may be a fraction: between the two steps)
  const rowAt = (p: Readonly<{ name: string; step: number }>): number[] => {
    const lo = Math.floor(p.step);
    const a = rowOf(table, { name: p.name, step: lo, as: "PLAYS" });
    const part = p.step - lo;
    if (!(part > 0)) return [a[0]!, a[1]!, a[2]!];
    const b = rowOf(table, { name: p.name, step: lo + 1, as: "PLAYS" });
    return [a[0]! + (b[0]! - a[0]!) * part, a[1]! + (b[1]! - a[1]!) * part, a[2]! + (b[2]! - a[2]!) * part];
  };
  const plan = headPlanAt(state, tick, config);
  let v = rowAt(plan.now);
  if (plan.base && plan.chain.length > 0) {
    v = rowAt(plan.base);
    // (each pose of the chain is laid over the mix below it by its share, from the last to the first)
    for (let i = plan.chain.length - 1; i >= 0; i -= 1) {
      const seg = plan.chain[i]!;
      const over = rowAt(seg.pose);
      for (let c = 0; c < 3; c += 1) v[c] = v[c]! + (over[c]! - v[c]!) * seg.weight;
    }
  }
  const hold: Vec3 = [v[0]! / 1000, v[1]! / 1000, v[2]! / 1000];
  // THE TURN OF HIS TRUNK (the lead's B8335): his chest carries his arms, and his drawer turns it by the
  // shoulders' yaw of his face and lifts it by his breath after the pose (his headdrawn.ts, `trunkTurnAt`: the
  // numbers his head's port is summed with). Laid where the whole world is given (the face player reads who he
  // looks at); with the men alone, or a world it cannot be read from, the pose's place stands.
  if (!world) return hold;
  let trunk: TrunkTurn;
  try {
    trunk = trunkTurnAt(world as HeadDrawnWorld, tick, config);
  } catch {
    return hold;
  }
  if (![trunk.yaw, trunk.riseM, ...trunk.chest].every(Number.isFinite)) return hold;
  const x = hold[0] - trunk.chest[0];
  const z = hold[2] - trunk.chest[2];
  const cos = Math.cos(trunk.yaw);
  const sin = Math.sin(trunk.yaw);
  return [trunk.chest[0] + x * cos + z * sin, hold[1] + trunk.riseM, trunk.chest[2] - x * sin + z * cos];
};

/** The ticks of a puppet step (src/scenes/men/holds.ts reads the same two numbers). */
const PER_STEP = config.clock.tickHz / config.clock.puppetStepHz;
const TABLES = { Vince: vinceTable as unknown as FanHoldTable, Donnie: donnieTable as unknown as FanHoldTable, Sal: salTable as unknown as FanHoldTable };
const DRAWN = { Vince: vinceDrawnAt, Donnie: donnieDrawnAt };
const clipsOf = (t: FanHoldTable): ReadonlyMap<string, { steps: number }> => new Map(Object.entries(t.clips).map(([name, rows]) => [name, { steps: rows.length }]));
const CLIPS = { Vince: clipsOf(TABLES.Vince), Donnie: clipsOf(TABLES.Donnie) };
const NAMES = { Vince: new Set(Object.keys(TABLES.Vince.clips)) as ReadonlySet<string>, Donnie: new Set(Object.keys(TABLES.Donnie.clips)) as ReadonlySet<string> };
const isMan = (seat: unknown): seat is ManName => seat === "Vince" || seat === "Donnie" || seat === "Sal";

/**
 * The frame his fan is drawn in on `tick` (for `fanCardPose`), from his row of world.men; `k` the ticks of a
 * puppet step. Null for a seat with no port (the player) and for a row that cannot be read: the world's own
 * place of his cards then stands alone.
 */
export const manFanHold = (seat: SeatName, state: Readonly<ManState> | null | undefined, tick: number, k: number = PER_STEP, world: unknown = null): Pose | null => {
  if (!isMan(seat) || !state || !Number.isFinite(tick) || !(k > 0)) return null;
  try {
    const hold =
      seat === "Sal"
        ? salFanHoldAt(salHoldLAt(TABLES.Sal, state, tick, world))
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
export const manFanPlayed = (seat: SeatName, state: Readonly<ManState> | null | undefined, tick: number, k: number = PER_STEP): number | null => {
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
 * `sayGrabbed`; peanut.ts gives it on the tick a hand closes). As draw.ts lays it (`carryFan`): the cards of
 * his fan by slot, each at its place in the fan in his hand, at its place face down in his row where his fan
 * is down (what he plays, or the card's own `fanUp`: a man who says "Private."), and on the way between as
 * `fanWayPose` has it. Read only when asked, once a seat; nothing is written and no thing is moved.
 * Null for a card where there is no man of that seat in `men` or no reading of him: its own place stands.
 */
export const fanAimOf = (list: readonly Thing[], men: Readonly<Partial<Record<ManName, ManState>>> | null | undefined, tick: number, k: number = PER_STEP, world: unknown = null): FanAim => {
  const seats = new Map<ManName, { fan: Thing[]; hold: Pose; played: number } | null>();
  const seatOf = (seat: ManName) => {
    if (seats.has(seat)) return seats.get(seat)!;
    const hold = manFanHold(seat, men?.[seat], tick, k, world);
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
    const inHand = fanCardPose(row.hold, i, row.fan.length);
    if (share >= 1) return inHand.p;
    const lying = rowCardPose(seat, Number(t.data.slot), false);
    if (share <= 0) return lying.p;
    return fanWayPose(lying, inHand, share, row.hold.p, t.data.faceUp === true, list).p;
  };
};

/** `fanAimOf` of a whole world on `tick`: its things, its men, and the world itself for the turn of Sal's trunk. */
export const fanAimIn = (world: Readonly<Pick<World, "things" | "men">>, tick: number): FanAim => fanAimOf(world.things.list, world.men, tick, PER_STEP, world);
