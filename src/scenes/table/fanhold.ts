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
// The turn of a man's trunk (the shoulders' yaw of his face, his breath) is laid where the whole world is
// given (`fanAimIn`): Sal's from his headdrawn.ts (`trunkTurnAt`), Vince's and Donnie's from their head's sum
// (src/scenes/men/headsum.ts, `trunkAt`).
//
// NOT IN IT: a reach that solves an arm after the clip; a laugh laid over, Donnie's bend, a lean at the
// counter; Sal's lean over the table (tests/table.fanaim.test.ts measures how far the drawn cards stand from this). A performance the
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
import { HEAD_SUM as DONNIE_SUM } from "../donnie/built/headdrawn";
import { ownDrawnAt as donnieDrawnAt } from "../donnie/built/played";
import type { Drawn } from "../men/drawn";
import type { HeadSum } from "../men/headsum";
import { fanDownAt, fanFlipTicksAt, fanHoldOf } from "../men/holds";
import { headPlanAt, trunkTurnAt, type HeadDrawnWorld, type TrunkTurn } from "../sal/built/headdrawn";
import { HEAD_SUM as VINCE_SUM } from "../vince/built/headdrawn";
import { ownDrawnAt as vinceDrawnAt } from "../vince/built/played";
import { salSipGlassRow } from "./glass";
import { TABLE } from "./layout";
import { fanCardPose, fanUpOf, fanWayPose, fanWayShare, rowCardPose, salFanHoldAt, salFanUp, salShowFanHoldAt, showSinceOf, showTurnShare, spotOf } from "./cards";
import donnieTable from "./fanhold.donnie.json";
import salArmTable from "./fanhold.salarm.json";
import salTable from "./fanhold.sal.json";
import salTurnTable from "./fanhold.salturn.json";
import vinceTable from "./fanhold.vince.json";
import vinceArmTable from "./fanhold.vincearm.json";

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
export const holdLAt = (table: FanHoldTable, drawn: Readonly<Drawn>, arm: ArmRead | null = null): Pose => {
  const n = lay(table, drawn);
  // (a going-over laid on his bones, where his arm's file is given and has every step of it)
  const gone = arm ? armGoneOver(arm, table, drawn) : null;
  if (gone) return gone;
  const l = n.length >= 7 ? Math.hypot(n[3]!, n[4]!, n[5]!, n[6]!) : 0;
  const q: Quat = l > 1e-9 ? [n[3]! / l, n[4]! / l, n[5]! / l, n[6]! / l] : [0, 0, 0, 1];
  return { p: [n[0]! / 1000, n[1]! / 1000, n[2]! / 1000], q };
};

/**
 * The numbers of the rise of Sal's left hand over the rail, as his drawer has them (src/scenes/sal/built/man.ts:
 * REST_RISE_M, REST_RISE_RAMP_M, GLASS_EASE_STEPS; tests/table.fanaim.test.ts holds these against those).
 * Stated here and not read from there: his builder's file is not one for a port to load.
 */
export const SAL_REST_RISE_M = 0.0075;
export const SAL_REST_RISE_RAMP_M = 0.03;
export const SAL_GLASS_EASE_STEPS = 4;
/** His drawer's own ease (man.ts, `smoothstep01`: 0.7 of the cubic step and 0.3 of the quintic). */
const smooth01 = (u: number): number => {
  if (!Number.isFinite(u)) return 0;
  const t = Math.max(0, Math.min(1, u));
  return 0.7 * (t * t * (3 - 2 * t)) + 0.3 * (t * t * t * (t * (t * 6 - 15) + 10));
};

/**
 * THE WAY FROM SAL'S BODY DOWN TO HIS LEFT HOLD (fanhold.salarm.json, made by fanhold.tool.ts): the fixed frame
 * over the first bone that turns, each node under it with its fixed place in its parent, and the turns of the
 * nodes that turn on every step of every performance. Kept small: every distinct row of turns once, as whole
 * numbers of 1/32767 in 16 bits (the low byte first, base64), and for every step the row it stands in.
 */
interface ArmFile {
  base: { p: number[]; q: number[] };
  nodes: { name: string; at: number[]; turn: number[] | null }[];
  wrist: string;
  moving: number;
  rows: number;
  turns: string;
  home: number;
  clips: Record<string, number[]>;
}
type Q4 = [number, number, number, number];
const qUnit = (x: number, y: number, z: number, w: number): Q4 => {
  const l = Math.hypot(x, y, z, w);
  return l > 1e-9 ? [x / l, y / l, z / l, w / l] : [0, 0, 0, 1];
};
/** The file read once as the module is read, and never written after: the rows of unit turns, null where the file is not as the tool makes it. */
export type ArmRead = Readonly<{ file: ArmFile; rows: readonly (readonly Q4[])[] }>;
const readArm = (table: unknown): ArmRead | null => {
  const file = table as ArmFile;
  if (!file || typeof file.turns !== "string" || !Array.isArray(file.nodes) || !(file.moving > 0) || !(file.rows > 0)) return null;
  if (file.nodes.filter((n) => n.turn === null).length !== file.moving) return null;
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const bytes: number[] = [];
  let held = 0;
  let bits = 0;
  for (let i = 0; i < file.turns.length; i += 1) {
    const v = ABC.indexOf(file.turns[i]!);
    if (v < 0) continue;
    held = (held << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((held >> bits) & 255);
      held &= (1 << bits) - 1;
    }
  }
  if (bytes.length !== file.rows * file.moving * 8) return null;
  const at = (n: number): number => {
    const u = bytes[n * 2]! | (bytes[n * 2 + 1]! << 8);
    return (u >= 32768 ? u - 65536 : u) / 32767;
  };
  const rows: Q4[][] = [];
  for (let r = 0; r < file.rows; r += 1) {
    const row: Q4[] = [];
    for (let m = 0; m < file.moving; m += 1) {
      const n = (r * file.moving + m) * 4;
      row.push(qUnit(at(n), at(n + 1), at(n + 2), at(n + 3)));
    }
    rows.push(row);
  }
  return { file, rows };
};
const SAL_ARM: ArmRead | null = readArm(salArmTable);
/** Vince's (fanhold.vincearm.json): read once as the module is read, never written after. */
export const VINCE_ARM: ArmRead | null = readArm(vinceArmTable);
/** `a` then `b`'s own turn: a * b. */
const qMul = (a: Readonly<Q4>, b: Readonly<Q4>): Q4 => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qTurn = (q: Readonly<Q4>, v: readonly number[]): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2]! - z * v[1]!);
  const ty = 2 * (z * v[0]! - x * v[2]!);
  const tz = 2 * (x * v[1]! - y * v[0]!);
  return [v[0]! + w * tx + y * tz - z * ty, v[1]! + w * ty + z * tx - x * tz, v[2]! + w * tz + x * ty - y * tx];
};
/** His drawer's own mix of two turns (three's Quaternion.slerp: the near side, a plain mix under 1.8 degrees). */
const qSlerp = (a: Readonly<Q4>, b: Readonly<Q4>, t: number): Q4 => {
  let [x, y, z, w] = b;
  let dot = a[0] * x + a[1] * y + a[2] * z + a[3] * w;
  if (dot < 0) {
    x = -x;
    y = -y;
    z = -z;
    w = -w;
    dot = -dot;
  }
  let sa = 1 - t;
  let sb = t;
  if (dot < 0.9995) {
    const theta = Math.acos(dot);
    const sin = Math.sin(theta);
    sa = Math.sin(sa * theta) / sin;
    sb = Math.sin(sb * theta) / sin;
    return [a[0] * sa + x * sb, a[1] * sa + y * sb, a[2] * sa + z * sb, a[3] * sa + w * sb];
  }
  return qUnit(a[0] * sa + x * sb, a[1] * sa + y * sb, a[2] * sa + z * sb, a[3] * sa + w * sb);
};
type PlanPose = Readonly<{ name: string; step: number; stroke?: unknown }>;
type PlanMix = Readonly<{ now: PlanPose; base?: PlanPose | null; chain: readonly Readonly<{ pose: PlanPose; weight: number }>[] }>;
/** The turns of the nodes that turn on a pose of his plan (a cut sip's own step on its walk home may be a fraction: his drawer poses between the two steps, bone by bone). */
const salArmTurns = (p: PlanPose): Q4[] | null => {
  if (!SAL_ARM) return null;
  const steps = Object.prototype.hasOwnProperty.call(SAL_ARM.file.clips, p.name) ? SAL_ARM.file.clips[p.name] : undefined;
  if (!steps || steps.length === 0 || !Number.isFinite(p.step)) return null;
  const rowOn = (step: number): readonly Q4[] | undefined => SAL_ARM.rows[steps[step < 0 ? 0 : step >= steps.length ? steps.length - 1 : step]!];
  const lo = Math.floor(p.step);
  const a = rowOn(lo);
  if (!a) return null;
  const part = p.step - lo;
  const b = part > 0 ? rowOn(lo + 1) : null;
  if (b === undefined) return null;
  return a.map((q, m) => (b ? qSlerp(q, b[m]!, part) : [q[0], q[1], q[2], q[3]]));
};
/** The hold's place and turn and his wrist's place in the room (metres) with these turns on the nodes that turn. */
const salArmLaid = (turns: readonly Q4[]): { hold: Vec3; wrist: Vec3; turn: Quat } | null => armLaid(SAL_ARM, turns);
const armLaid = (arm: ArmRead | null, turns: readonly Q4[]): { hold: Vec3; wrist: Vec3; turn: Quat } | null => {
  if (!arm) return null;
  const { base, nodes, wrist: wristName } = arm.file;
  let p: Vec3 = [base.p[0]!, base.p[1]!, base.p[2]!];
  let q: Q4 = qUnit(base.q[0]!, base.q[1]!, base.q[2]!, base.q[3]!);
  let wrist: Vec3 | null = null;
  let m = 0;
  for (const node of nodes) {
    const d = qTurn(q, node.at);
    p = [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
    if (node.name === wristName) wrist = p;
    q = qMul(q, node.turn ? qUnit(node.turn[0]!, node.turn[1]!, node.turn[2]!, node.turn[3]!) : turns[m++]!);
  }
  if (!wrist || ![...p, ...q, ...wrist].every(Number.isFinite)) return null;
  return { hold: p, wrist, turn: q };
};
/**
 * A GOING-OVER LAID ON THE BONES OF A MAN'S LEFT ARM (the lead's B9077: "correcting Vince and Sal hold sampling
 * without weakening identity/pose bars").
 *
 * After a change of performance his drawer lays what is left of the gap on EVERY BONE (src/scenes/men/mix.ts,
 * `makePoser`): on the step the going-over began each bone's turn of the new pose is slerped to the pose he was
 * in by what is left; after it the turn from the new performance's pose on that step to the old pose, by what is
 * left, goes before the step's own. The hold then goes an arc. `lay` above lays the same gap straight between
 * two places of the hold. MEASURED before, night.first, seed 2, Vince, "show his cards" out of his idle, ticks
 * 8188 to 8207: his drawn hold 0.6, 7.1, 9.0, 6.5 and 2.6 mm from the straight lay on the five steps, 0.1 after.
 *
 * So the same is done here with the turns of his arm's file: `armDrawnTurns` is `makePoser`'s `poser` and
 * `armUnderTurns` its `under`, on the nodes from his hips down to his hold (the bones of an arm that goes ahead,
 * `Drawn.ahead`, and of one that stands in another performance's step, `Drawn.arm`, as there: drawn.ts,
 * AHEAD_BONES, stated here by name since a port loads no three.js). The hold is then the step's own row of his
 * table (to the digit) and, laid on it, how far the bones' lay stands from the same step's pose laid from the
 * same file: the file's whole numbers of 1/32767 cancel but for the gap's share.
 * Null, and the straight lay stands: nothing of a gap is left and no arm stands apart; a performance or step
 * the file has no row of; no file.
 */
const ARM_AHEAD_L: readonly string[] = ["shoulder_L", "upper_arm_L", "forearm_L"];
const armTurnsOn = (arm: ArmRead, name: string, step: number): readonly Q4[] | null => {
  const steps = Object.prototype.hasOwnProperty.call(arm.file.clips, name) ? arm.file.clips[name] : undefined;
  if (!steps || steps.length === 0 || !Number.isFinite(step)) return null;
  return arm.rows[steps[step < 0 ? 0 : step >= steps.length ? steps.length - 1 : Math.floor(step)]!] ?? null;
};
/** Which of the nodes that turn are bones of his left arm that may go ahead. */
const armAhead = (arm: ArmRead): boolean[] => arm.file.nodes.filter((n) => n.turn === null).map((n) => ARM_AHEAD_L.includes(n.name));
const Q_NONE: Q4 = [0, 0, 0, 1];
const armUnderTurns = (arm: ArmRead, d: Readonly<Drawn>, ahead: readonly boolean[]): readonly Q4[] | null => {
  const now = armTurnsOn(arm, d.name, d.step);
  if (!now) return null;
  if (!d.from || d.mix === undefined || d.mix >= 1) return now;
  const from = armDrawnTurns(arm, d.from, ahead);
  if (!from) return null;
  const left = 1 - Math.max(0, d.mix);
  const over = d.over ?? d;
  const goes = d.ahead === "L";
  // (the step the going-over began on: the new pose, the old one laid over it by what is left)
  if (over.name === d.name && over.step === d.step) return now.map((q, m) => (goes && ahead[m] ? q : qSlerp(q, from[m]!, left)));
  const began = armTurnsOn(arm, over.name, over.step);
  if (!began) return null;
  // (the turn from the first pose to the old one, in the parent's frame, by what is left, before the step's own)
  return now.map((q, m) => {
    if (goes && ahead[m]) return q;
    const b = began[m]!;
    return qMul(qSlerp(Q_NONE, qMul(from[m]!, [-b[0], -b[1], -b[2], b[3]]), left), q);
  });
};
const armDrawnTurns = (arm: ArmRead, d: Readonly<Drawn>, ahead: readonly boolean[]): readonly Q4[] | null => {
  const under = armUnderTurns(arm, d, ahead);
  if (!under || d.arm?.side !== "L") return under;
  // (his left arm stands in another performance's step whole; the rest of him is kept)
  const its = armTurnsOn(arm, d.arm.name, d.arm.step);
  return its ? under.map((q, m) => (ahead[m] ? its[m]! : q)) : null;
};
const armGoneOver = (arm: ArmRead, table: FanHoldTable, d: Readonly<Drawn>): Pose | null => {
  const gap = d.from !== undefined && d.from !== null && d.mix !== undefined && d.mix < 1;
  if (!gap && d.arm?.side !== "L") return null;
  const own = armTurnsOn(arm, d.name, d.step);
  const drawn = armDrawnTurns(arm, d, armAhead(arm));
  if (!own || !drawn) return null;
  const a = armLaid(arm, own);
  const b = armLaid(arm, drawn);
  if (!a || !b) return null;
  let row: readonly number[];
  try {
    row = rowOf(table, d);
  } catch {
    return null;
  }
  const p: Vec3 = [row[0]! / 1000 + b.hold[0] - a.hold[0], row[1]! / 1000 + b.hold[1] - a.hold[1], row[2]! / 1000 + b.hold[2] - a.hold[2]];
  return p.every(Number.isFinite) ? { p, q: b.turn } : null;
};
/** For tests/table.fangoing.test.ts: the hold as Vince's arm's file lays it on one step of a performance (room metres), null with no row. */
export const vinceArmHoldOn = (name: string, step: number): { hold: Vec3; turn: Quat } | null => {
  const turns = VINCE_ARM ? armTurnsOn(VINCE_ARM, name, step) : null;
  const laid = turns ? armLaid(VINCE_ARM, turns) : null;
  return laid ? { hold: laid.hold, turn: laid.turn } : null;
};
/** For tests/table.fancarry.test.ts: the hold as the arm's file lays it on one step of a performance (room metres), null with no row. */
export const salArmHoldOn = (name: string, step: number): { hold: Vec3; wrist: Vec3; turn: Quat } | null => {
  const turns = salArmTurns({ name, step });
  return turns ? salArmLaid(turns) : null;
};
/**
 * SAL'S LEFT HOLD WHERE HIS DRAWER MIXES POSES (the lead's B8820: "no free cards where the live hand is
 * carrying").
 *
 * Going into an action his drawer lays the new pose over the old one by a share that grows step by step, BONE BY
 * BONE (his man.ts, `mixPoses`: each bone's turn slerped; from the pose under the chain, each pose of the chain
 * from the last to the first). His hand then swings on an arc round his shoulder and elbow. Mixing the two
 * PLACES of the hold instead goes straight from one to the other: MEASURED, idle to "look at another man" the
 * hold goes 196.6 mm and the straight way stands 42.4 mm off the arc at a half share (night.first, seed 2,
 * ticks 7456 to 7471: his whole fan 36.6 to 42.5 mm from the port's place of it).
 *
 * So with a mix the turns of the bones are mixed as his drawer mixes them and the hold is laid from them: its
 * place, its turn, and his wrist's place (for the rise of his hand over the rail), in the room, before the turn
 * of his trunk. Null, and the straight mix of the places stands as before: with no mix (the pose's own row, to
 * the digit); in a stroke of the draw (his drawer walks the wrist straight there: man.ts, `straight`); with a
 * pose the file has no row for.
 * NOT LAID: what his drawer does to the arm after the mix (his wrist's guard, the lift of a mixed arm clear of
 * the rail and of his glass), and a cut sip's walk home, which his drawer also walks straight and his plan does
 * not name: tests/table.fancarry.test.ts and tests/table.fanaim.test.ts say how far that leaves the port.
 */
const salArmAt = (plan: PlanMix): { hold: Vec3; wrist: Vec3; turn: Quat } | null => {
  if (!plan.base || plan.chain.length === 0 || plan.base.stroke) return null;
  const mix = salArmTurns(plan.base);
  if (!mix) return null;
  for (let i = plan.chain.length - 1; i >= 0; i -= 1) {
    const seg = plan.chain[i]!;
    const over = salArmTurns(seg.pose);
    if (!over || !Number.isFinite(seg.weight)) return null;
    for (let m = 0; m < mix.length; m += 1) mix[m] = qSlerp(mix[m]!, over[m]!, seg.weight);
  }
  return salArmLaid(mix);
};

/** Sal's left hold's place for what his drawer's plan says of the tick, room metres. */
const salHoldLAt = (table: FanHoldTable, state: Readonly<ManState>, tick: number, world: unknown): Vec3 => {
  // (a cut sip's own step on its walk home may be a fraction: between the two steps)
  const rowAt = (p: Readonly<{ name: string; step: number }>): number[] => {
    const lo = Math.floor(p.step);
    const a = rowOf(table, { name: p.name, step: lo, as: "PLAYS" });
    const part = p.step - lo;
    if (!(part > 0)) return [...a];
    const b = rowOf(table, { name: p.name, step: lo + 1, as: "PLAYS" });
    return a.map((v, c) => v + (b[c]! - v) * part);
  };
  const plan = headPlanAt(state, tick, config);
  let v = rowAt(plan.now);
  if (plan.base && plan.chain.length > 0) {
    v = rowAt(plan.base);
    // (each pose of the chain is laid over the mix below it by its share, from the last to the first)
    for (let i = plan.chain.length - 1; i >= 0; i -= 1) {
      const seg = plan.chain[i]!;
      const over = rowAt(seg.pose);
      for (let c = 0; c < v.length; c += 1) v[c] = v[c]! + (over[c]! - v[c]!) * seg.weight;
    }
  }
  // (with a mix: the bones mixed as his drawer mixes them, `salArmAt`; else the pose's own row)
  const arm = salArmAt(plan);
  const hold: Vec3 = arm ? arm.hold : [v[0]! / 1000, v[1]! / 1000, v[2]! / 1000];
  // (his left wrist with it, where the table holds it: the bone his drawer asks for the hand's rise)
  const wrist: Vec3 | null = arm ? arm.wrist : v.length >= 6 ? [v[3]! / 1000, v[4]! / 1000, v[5]! / 1000] : null;
  // THE TURN OF HIS TRUNK (the lead's B8335): his chest carries his arms, and his drawer turns it by the
  // shoulders' yaw of his face and lifts it by his breath after the pose (his headdrawn.ts, `trunkTurnAt`: the
  // numbers his head's port is summed with). Laid where the whole world is given (the face player reads who he
  // looks at); with the men alone, or a world it cannot be read from, the pose's place stands.
  let turn: (p: Vec3) => Vec3 = (p) => p;
  if (world) {
    try {
      const trunk: TrunkTurn = trunkTurnAt(world as HeadDrawnWorld, tick, config);
      if ([trunk.yaw, trunk.riseM, ...trunk.chest].every(Number.isFinite)) {
        const cos = Math.cos(trunk.yaw);
        const sin = Math.sin(trunk.yaw);
        turn = (p) => {
          const x = p[0] - trunk.chest[0];
          const z = p[2] - trunk.chest[2];
          return [trunk.chest[0] + x * cos + z * sin, p[1] + trunk.riseM, trunk.chest[2] - x * sin + z * cos];
        };
      }
    } catch {
      // (a world his trunk cannot be read from: the pose's place stands)
    }
  }
  const at = turn(hold);
  if (!wrist) return at;
  // THE RISE OF HIS LEFT HAND OVER THE RAIL (his man.ts, REST_RISE_M: the last thing his drawer does to the hand,
  // after the turn of his shoulders and his breath have carried it): the whole hand goes up by SAL_REST_RISE_M
  // times the share its wrist has by where it stands (0 inside the felt's edge, 1 from SAL_REST_RISE_RAMP_M
  // outside it) times the share of a sip (0 from its grab to its setting back, his hand the glass's place then,
  // going and coming over SAL_GLASS_EASE_STEPS steps). MEASURED before (tests/table.fanaim.test.ts, a night of
  // seed 1987): the port stood 7.5 mm under his cards as drawn on every tick of "call" and of "raise" and 7.3 to
  // 7.6 in "turn to the player"; that was the port's median distance from the picture. NOT LAID: a serve's
  // hand (his drawer lays no rise in a serve; his fan lies in his row then).
  const w = turn(wrist);
  const sip = salSipGlassRow(plan.now);
  const fromGlass = !sip ? 1 : plan.now.step < sip.grab ? (sip.grab - plan.now.step) / Math.min(SAL_GLASS_EASE_STEPS, Math.max(1, sip.grab)) : plan.now.step > sip.back ? (plan.now.step - sip.back) / SAL_GLASS_EASE_STEPS : 0;
  const riseM = SAL_REST_RISE_M * smooth01((Math.hypot(w[0], w[2]) - TABLE.feltRadius) / SAL_REST_RISE_RAMP_M) * smooth01(Math.min(1, fromGlass));
  return [at[0], at[1] + riseM, at[2]];
};

/**
 * THE TURN OF SAL'S LEFT HOLD for what his drawer's plan says of the tick (fanhold.salturn.json: the turn of the
 * same node on the same steps as the places): the plan's poses mixed by the shares `salHoldLAt` mixes their
 * places by, then the yaw of his trunk before it (as `trunkTurned` lays Donnie's). The rise of his hand over the
 * rail turns nothing. Null where the table holds no turn for a pose of the plan.
 */
const salHoldTurnAt = (table: FanHoldTable, state: Readonly<ManState>, tick: number, world: unknown): Quat | null => {
  const rowAt = (p: Readonly<{ name: string; step: number }>): number[] => {
    const lo = Math.floor(p.step);
    const a = rowOf(table, { name: p.name, step: lo, as: "PLAYS" });
    const part = p.step - lo;
    if (!(part > 0)) return [...a];
    const b = rowOf(table, { name: p.name, step: lo + 1, as: "PLAYS" });
    const side = a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]! < 0 ? -1 : 1;
    return a.map((v, c) => v + (side * b[c]! - v) * part);
  };
  const plan = headPlanAt(state, tick, config);
  let v = rowAt(plan.now);
  if (plan.base && plan.chain.length > 0) {
    v = rowAt(plan.base);
    for (let i = plan.chain.length - 1; i >= 0; i -= 1) {
      const seg = plan.chain[i]!;
      const over = rowAt(seg.pose);
      const side = v[0]! * over[0]! + v[1]! * over[1]! + v[2]! * over[2]! + v[3]! * over[3]! < 0 ? -1 : 1;
      for (let c = 0; c < v.length; c += 1) v[c] = v[c]! + (side * over[c]! - v[c]!) * seg.weight;
    }
  }
  const l = v.length >= 4 ? Math.hypot(v[0]!, v[1]!, v[2]!, v[3]!) : 0;
  if (!(l > 1e-9) || !Number.isFinite(l)) return null;
  const mixed: Quat = [v[0]! / l, v[1]! / l, v[2]! / l, v[3]! / l];
  // (with a mix: the hold's turn from the bones mixed as his drawer mixes them, `salArmAt`, on the table's side
  // of the turn's two numberings)
  const arm = salArmAt(plan);
  const side = arm && arm.turn[0] * mixed[0] + arm.turn[1] * mixed[1] + arm.turn[2] * mixed[2] + arm.turn[3] * mixed[3] < 0 ? -1 : 1;
  const q: Quat = arm ? [side * arm.turn[0], side * arm.turn[1], side * arm.turn[2], side * arm.turn[3]] : mixed;
  if (!world) return q;
  try {
    const trunk: TrunkTurn = trunkTurnAt(world as HeadDrawnWorld, tick, config);
    if (!Number.isFinite(trunk.yaw)) return q;
    const h = Math.sin(trunk.yaw / 2);
    const w = Math.cos(trunk.yaw / 2);
    // (the turn about the room's up, [0, h, 0, w], before his hold's own)
    return [h * q[2] + w * q[0], h * q[3] + w * q[1], w * q[2] - h * q[0], w * q[3] - h * q[1]];
  } catch {
    return q;
  }
};

/**
 * VINCE'S AND DONNIE'S HOLD WITH THE TURN OF THE TRUNK LAID (the lead's B8372): the hold's place and turn go
 * round his chest by the shoulders' yaw his head's sum lays and up by his breath (src/scenes/men/headsum.ts,
 * `trunkAt`). With the men alone, or a world it cannot be read from, the pose's hold stands.
 */
const trunkTurned = (hold: Pose, sum: HeadSum, tick: number, world: unknown, yawLaid: boolean): Pose => {
  if (!world) return hold;
  let trunk: TrunkTurn;
  try {
    trunk = sum.trunkAt(world as never, tick, config);
  } catch {
    return hold;
  }
  if (![trunk.yaw, trunk.riseM, ...trunk.chest].every(Number.isFinite)) return hold;
  const yaw = yawLaid ? trunk.yaw : 0;
  const x = hold.p[0] - trunk.chest[0];
  const z = hold.p[2] - trunk.chest[2];
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const h = Math.sin(yaw / 2);
  const w = Math.cos(yaw / 2);
  const q = hold.q;
  // (the turn about the room's up, [0, h, 0, w], before his hold's own)
  return {
    p: [trunk.chest[0] + x * cos + z * sin, hold.p[1] + trunk.riseM, trunk.chest[2] - x * sin + z * cos],
    q: [h * q[2] + w * q[0], h * q[3] + w * q[1], w * q[2] - h * q[0], w * q[3] - h * q[1]],
  };
};

/** The ticks of a puppet step (src/scenes/men/holds.ts reads the same two numbers). */
const PER_STEP = config.clock.tickHz / config.clock.puppetStepHz;
const TABLES = { Vince: vinceTable as unknown as FanHoldTable, Donnie: donnieTable as unknown as FanHoldTable, Sal: salTable as unknown as FanHoldTable };
const SAL_TURNS = salTurnTable as unknown as FanHoldTable;
const DRAWN = { Vince: vinceDrawnAt, Donnie: donnieDrawnAt };
const SUMS = { Vince: VINCE_SUM, Donnie: DONNIE_SUM };
/**
 * WHOSE SHOULDERS' YAW IS LAID. Donnie's: yes. Vince's: his breath alone. MEASURED (tests/table.fanaim.test.ts,
 * which prints both choices for both men by the size of the yaw, nights of seeds 1987 and 3): where his sum
 * gives 4 to 6 degrees, Vince's cards as drawn stand a mean 0.0 mm from the port with his breath alone and
 * 22.5 mm with the yaw laid (4,320 and 4,240 card ticks, a held idle step); Donnie's 1.3 and 1.6 mm with the
 * yaw laid and 38.9 and 37.6 without. Why Vince's drawn hold does not go with the yaw his sum gives there:
 * UNKNOWN (his sum against his drawer is the men's: tests/men.headdrawn).
 */
export const TRUNK_YAW_LAID = { Vince: false, Donnie: true } as const;
const clipsOf = (t: FanHoldTable): ReadonlyMap<string, { steps: number }> => new Map(Object.entries(t.clips).map(([name, rows]) => [name, { steps: rows.length }]));
const CLIPS = { Vince: clipsOf(TABLES.Vince), Donnie: clipsOf(TABLES.Donnie) };
const NAMES = { Vince: new Set(Object.keys(TABLES.Vince.clips)) as ReadonlySet<string>, Donnie: new Set(Object.keys(TABLES.Donnie.clips)) as ReadonlySet<string> };
const isMan = (seat: unknown): seat is ManName => seat === "Vince" || seat === "Donnie" || seat === "Sal";

/** His row as it stood on an earlier `tick`: what he played then, from the performances it keeps behind it (draw.ts, `sliceThen`: the same reading). */
type Kept = { action: unknown; variant: unknown; since: number };
const stateThen = (state: Readonly<ManState>, tick: number): Readonly<ManState> => {
  let slice = state as unknown as { action: unknown; variant: unknown; actionSince: number; actionUntil?: number | null; before?: Kept | null; befores?: Kept[] };
  for (let n = 0; n < 12 && tick < slice.actionSince; n += 1) {
    const before = slice.befores && slice.befores.length > 0 ? slice.befores[0] : slice.before;
    if (!before) break;
    const rest = (slice.befores ?? []).slice(1);
    slice = { ...slice, action: before.action, variant: before.variant, actionSince: before.since, actionUntil: slice.actionSince, before: rest[0] ?? null, befores: rest };
  }
  return slice as unknown as Readonly<ManState>;
};
/**
 * SAL'S FAN WHILE HE SHOWS IT (the lead's B8767; cards.ts, `salShowFanHoldAt`; draw.ts, carryFan for Sal): from
 * the tick the game shows his hand (`since`, `showSinceOf` of the first card of his fan) his drawn fan is the
 * upright fan of that tick carried by the turn his left hold has made since, a puppet step's turn over its
 * ticks. The same reading here, of the tables: his hold's place and turn on `since`, on `tick`, and on the
 * last tick of the step before. MEASURED before this (tests/table.fanaim.test.ts, rough, seed 1987): the port
 * stood to 161.6 mm from his cards as drawn on 36 ticks of each of his three shows.
 * Null (the upright fan at his hold stands, as before) with no show, on its first tick, and where a place or
 * a turn cannot be read for one of those ticks.
 */
const salShownHold = (state: Readonly<ManState>, first: Readonly<Thing> | null | undefined, tick: number, k: number, world: unknown): Pose | null => {
  const since = showSinceOf(first);
  if (since === null || !(tick > since)) return null;
  const at = (then: number): Pose | null => {
    const was = then === tick ? state : stateThen(state, then);
    const w = world && was !== state ? { ...(world as object), men: { ...((world as { men?: object }).men ?? {}), Sal: was } } : world;
    const q = salHoldTurnAt(SAL_TURNS, was, then, w);
    return q ? { p: salHoldLAt(TABLES.Sal, was, then, w), q } : null;
  };
  const now = at(tick);
  const from = at(since);
  if (!now || !from) return null;
  const { ago, share } = showTurnShare(Number((state as unknown as { actionSince: number }).actionSince), tick, k);
  const before = share >= 1 ? null : tick - ago > since ? at(tick - ago) : from;
  if (share < 1 && !before) return null;
  const hold = salShowFanHoldAt(now, from, before, share);
  return hold.p.every(Number.isFinite) && hold.q.every(Number.isFinite) ? hold : null;
};
/**
 * The frame his fan is drawn in on `tick` (for `fanCardPose`), from his row of world.men; `k` the ticks of a
 * puppet step. Null for a seat with no port (the player) and for a row that cannot be read: the world's own
 * place of his cards then stands alone.
 */
export const manFanHold = (seat: SeatName, state: Readonly<ManState> | null | undefined, tick: number, k: number = PER_STEP, world: unknown = null, first: Readonly<Thing> | null = null): Pose | null => {
  if (!isMan(seat) || !state || !Number.isFinite(tick) || !(k > 0)) return null;
  try {
    const hold =
      seat === "Sal"
        ? ((first ? salShownHold(state, first, tick, k, world) : null) ?? salFanHoldAt(salHoldLAt(TABLES.Sal, state, tick, world)))
        : fanHoldOf(seat, trunkTurned(holdLAt(TABLES[seat], DRAWN[seat](state, tick, k), seat === "Vince" ? VINCE_ARM : null), SUMS[seat], tick, world, TRUNK_YAW_LAID[seat]));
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
export type FanAim = ((t: Readonly<Thing>) => Vec3 | null) & {
  /** The same card as it lies there, its turn with its place (its own x across it, its own z along it), or null. */
  pose?: (t: Readonly<Thing>) => Pose | null;
};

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
    const played = manFanPlayed(seat, men?.[seat], tick, k);
    const fan = list
      .filter((t) => t && t.kind === "card" && t.data?.seat === seat && (spotOf(t) === "fan" || (spotOf(t) === "row" && !t.data.path && t.where !== "away" && t.heldBy === null && fanUpOf(t) > 0)))
      .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    // (the first card of his fan says whether his hand shows it, as his drawer asks it: draw.ts, carryFan)
    const hold = manFanHold(seat, men?.[seat], tick, k, world, fan[0] ?? null);
    const row = hold && played !== null ? { fan, hold, played } : null;
    seats.set(seat, row);
    return row;
  };
  // His fan's frame as it stood on a tick gone by (draw.ts, `holdLThen`): his row of `men` read back to the
  // start he was in on that tick (`stateThen`). Read once a seat and tick of this asking; nothing is kept after.
  const thens = new Map<string, Pose | null>();
  const holdThen = (seat: ManName, then: number, first: Readonly<Thing>): Pose | null => {
    const key = `${seat}|${then}|${showSinceOf(first as Thing) ?? ""}`;
    if (thens.has(key)) return thens.get(key)!;
    const state = men?.[seat];
    const slice = state ? stateThen(state, then) : null;
    const w = slice && world && typeof world === "object" ? { ...(world as object), men: { ...(men ?? {}), [seat]: slice } } : world;
    const hold = slice ? manFanHold(seat, slice, then, k, w, first) : null;
    thens.set(key, hold);
    return hold;
  };
  const pose = (t: Readonly<Thing>): Pose | null => {
    if (!t || t.kind !== "card" || t.heldBy !== null || !t.data || t.data.path) return null;
    // A CARD ON ITS WAY DOWN FROM HIS HAND TO HIS ROW (the lead's B9044, Dec 16, 2026) is of his row already
    // (`layFanOnItsWay`) and is drawn on the way from his hand as it is drawn (draw.ts, `carryFan`), while its
    // own place in the world is on the way from the seat's fixed hold. MEASURED before, list-read nights of
    // seeds 2 and 5, Sal built: 575 of 936 and 614 of 1,068 card ticks of such a card over 70 mm from its own
    // place, the most 307.9 mm (seed 2 tick 26229) and 265.4 mm on the first tick after a deal began (5965).
    // It is told on the same way as it is drawn: from its place in his row to the card of the fan it was
    // (`fanI` of `fanN`) at the port's hold of this tick, by what is left of its way (`fanUpOf`).
    const down = spotOf(t as Thing) === "row" && t.where !== "away" && fanUpOf(t as Thing) > 0;
    if (!down && (t.where !== "man" || spotOf(t as Thing) !== "fan")) return null;
    const seat = t.data.seat;
    if (!isMan(seat)) return null;
    const row = seatOf(seat);
    const i = row ? row.fan.indexOf(t as Thing) : -1;
    if (!row || i < 0) return null;
    if (down) {
      const was = typeof t.data.fanI === "number" && typeof t.data.fanN === "number" && t.data.fanN >= 1;
      const held = was ? fanCardPose(row.hold, Number(t.data.fanI), Number(t.data.fanN)) : fanCardPose(row.hold, i, row.fan.length);
      // It turns from the hand as it stood on the tick it was laid (draw.ts, the lead's B1084 (1)): its place
      // is on the line to his hand of this tick, its turn from the fan as his hand held it then.
      const laid = was && typeof t.data.fanAt === "number" && Number.isFinite(t.data.fanAt) && t.data.fanAt < tick ? t.data.fanAt : null;
      const then = laid === null ? null : holdThen(seat, laid, t);
      const turnedAs = then ? fanCardPose(then, Number(t.data.fanI), Number(t.data.fanN)).q : held.q;
      const open = t.data.faceUp === true;
      return fanWayPose({ p: rowCardPose(seat, Number(t.data.slot), open).p, q: t.q }, { p: held.p, q: turnedAs }, fanUpOf(t as Thing), row.hold.p, open, list);
    }
    // A CARD SAL GIVES UP IN HIS OWN EXCHANGE is in his left hand until it lets it go, whatever his play says of
    // his fan, and is the card of the whole fan it was (salswap.ts, `holdSalSwap`; draw.ts, `givesUp`). MEASURED
    // before, night.first, seeds 2 and 1987: on the first one or two ticks of "dealer draws" the port laid such a
    // card on the way down to his row, 30 to 61.5 mm from the card drawn in his hand.
    const d = t.data;
    if (seat === "Sal" && typeof d.swapFrom === "number" && typeof d.fanI === "number" && typeof d.fanN === "number" && d.fanN >= 1) return fanCardPose(row.hold, d.fanI, d.fanN);
    const share = Math.min(row.played, fanUpOf(t as Thing));
    const inHand = fanCardPose(row.hold, i, row.fan.length);
    if (share >= 1) return inHand;
    const lying = rowCardPose(seat, Number(t.data.slot), false);
    if (share <= 0) return lying;
    return fanWayPose(lying, inHand, share, row.hold.p, t.data.faceUp === true, list);
  };
  const aim: FanAim = (t) => {
    const at = pose(t);
    return at ? at.p : null;
  };
  aim.pose = pose;
  return aim;
};

/** `fanAimOf` of a whole world on `tick`: its things, its men, and the world itself for the turn of Sal's trunk. */
export const fanAimIn = (world: Readonly<Pick<World, "things" | "men">>, tick: number): FanAim => fanAimOf(world.things.list, world.men, tick, PER_STEP, world);
