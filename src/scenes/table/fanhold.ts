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
import { rollBreakIn } from "../sal/built/rollbreak";
import { slideBackIn } from "../sal/built/slideback";
import { HEAD_SUM as VINCE_SUM } from "../vince/built/headdrawn";
import { ownDrawnAt as vinceDrawnAt } from "../vince/built/played";
import { salSipGlassRow } from "./glass";
import { kindOf } from "./kinds";
import { TABLE } from "./layout";
import { fanCardPose, fanUpOf, fanWayPose, fanWayShare, rowCardPose, salFanHoldAt, salFanUp, salShowFanHoldAt, showSinceOf, showTurnShare, spotOf } from "./cards";
import donnieTable from "./fanhold.donnie.json";
import salArmTable from "./fanhold.salarm.json";
import salLayTable from "./fanhold.sallay.json";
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
type PlanMix = Readonly<{ now: PlanPose; base?: PlanPose | null; chain: readonly Readonly<{ pose: PlanPose; weight: number }>[]; carryingCutSip?: boolean; homeStraight?: boolean; glassClear?: Readonly<{ weight: number; eased?: number }> | null }>;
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
/**
 * WHY THE THREE BELOW (`salWristReached`, `salArmSolved`, `salGlassCleared`) ARE WRITTEN HERE AND NOT SHARED WITH
 * HIS DRAWER (the lead, B9167: "prefer a shared pure function to an identical copied solver; where joint state
 * truly differs, separate operations are fine with coverage and a comment"). His drawer's `reachWrist`,
 * `solveLeftArm` and `clearGlassOnRelease` turn the bones of the posed rig in place: each bone's own turn under
 * its parent, read back through the rig's world matrices, the hand and its fingers going with them. The port has
 * no rig: five points and one turn in the room (`SalArm`), laid from the file's table of turns. The steps are his
 * and in his order; the state they are done on is not his. He has no pure export of them yet (men_builder, Dec
 * 16, 2026: queued); when he has, these three go and the port calls his.
 * COVERAGE: tests/table.fancarry.test.ts rows 5 to 7 hold the port's hold against sal_hold_L AS DRAWN on every
 * tick his drawer clears his hand over the glass (28 mm, 5 degrees); tests/table.salfan.test.ts holds every card
 * of his fan taken up and held through real nights at the bars of a fan in his hand.
 */
/** The two bones his drawer re-solves when it carries his left wrist somewhere (his sip.ts `solveLeftArm`, his man.ts `reachWrist`). */
const SAL_UPPER_ARM = "upper_arm_L";
const SAL_FOREARM = "forearm_L";
/** His left arm laid: the hold's place and turn, his wrist, and his shoulder and elbow where the file names those bones (room metres). */
type SalArm = { hold: Vec3; wrist: Vec3; turn: Quat; shoulder: Vec3 | null; elbow: Vec3 | null };
const vSub = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vAdd = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vLen = (a: Readonly<Vec3>): number => Math.hypot(a[0], a[1], a[2]);
const vDot = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vUnit = (a: Readonly<Vec3>): Vec3 => {
  const l = vLen(a);
  return l > 0 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
};
/** The turn that carries one unit direction onto another (three's Quaternion.setFromUnitVectors, number for number). */
const qFromTo = (a: Readonly<Vec3>, b: Readonly<Vec3>): Q4 => {
  const r = vDot(a, b) + 1;
  if (r < Number.EPSILON) return Math.abs(a[0]) > Math.abs(a[2]) ? qUnit(-a[1], a[0], 0, 0) : qUnit(0, -a[2], a[1], 0);
  return qUnit(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], r);
};
const qAbout = (axis: Readonly<Vec3>, angle: number): Q4 => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
/** A turn about a point laid on the arm below it: the places go round the point, the hold's turn with them. */
const armTurned = (arm: SalArm, about: Readonly<Vec3>, q: Readonly<Q4>, elbowToo: boolean): SalArm => {
  const round = (p: Readonly<Vec3>): Vec3 => vAdd(about, qTurn(q, vSub(p, about)));
  return {
    shoulder: arm.shoulder,
    elbow: elbowToo && arm.elbow ? round(arm.elbow) : arm.elbow,
    wrist: round(arm.wrist),
    hold: round(arm.hold),
    turn: qMul(q, arm.turn as Q4) as Quat,
  };
};
/**
 * His drawer's own carrying of his wrist to a place with the bend kept in its plane (his man.ts, `reachWrist`, in
 * its order): the forearm bent about the elbow until the wrist is as far from the shoulder as the place is, then
 * the upper arm swung until the wrist is on the place. His hand keeps its turn on the forearm, so his hold goes
 * and turns with it. The arm as it was where the file names no shoulder or elbow.
 */
const salWristReached = (arm: SalArm, target: Readonly<Vec3>): SalArm => {
  if (!arm.shoulder || !arm.elbow) return arm;
  const sh = arm.shoulder;
  const l1 = vLen(vSub(sh, arm.elbow));
  const l2 = vLen(vSub(arm.elbow, arm.wrist));
  if (l1 < 1e-4 || l2 < 1e-4) return arm;
  const d = Math.min((l1 + l2) * 0.996, Math.max(Math.abs(l1 - l2) + 0.01, vLen(vSub(sh, target))));
  let out = arm;
  const a = vUnit(vSub(sh, arm.elbow));
  const b = vUnit(vSub(arm.wrist, arm.elbow));
  const axis: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  if (vDot(axis, axis) > 1e-10) {
    const bendNow = Math.acos(Math.max(-1, Math.min(1, vDot(a, b))));
    const bendWant = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
    out = armTurned(out, arm.elbow, qAbout(vUnit(axis), bendWant - bendNow), false);
  }
  return armTurned(out, sh, qFromTo(vUnit(vSub(out.wrist, sh)), vUnit(vSub(target, sh))), true);
};
/**
 * His drawer's own two-bone solve of his left arm for a place of his wrist (his sip.ts, `solveLeftArm` with no
 * lift of the pole, in its order): the elbow down and a little out to his left, the upper arm turned onto it, the
 * forearm turned onto the place. The arm as it was where the file names no shoulder or elbow.
 */
const salArmSolved = (arm: SalArm, target: Readonly<Vec3>): SalArm => {
  if (!arm.shoulder || !arm.elbow) return arm;
  const sh = arm.shoulder;
  const l1 = vLen(vSub(sh, arm.elbow));
  const l2 = vLen(vSub(arm.elbow, arm.wrist));
  if (l1 < 1e-4 || l2 < 1e-4) return arm;
  let to = vSub(target, sh);
  let dist = vLen(to);
  const maxR = (l1 + l2) * 0.996;
  const minR = Math.abs(l1 - l2) + 0.01;
  if (dist > maxR) {
    to = [(to[0] * maxR) / dist, (to[1] * maxR) / dist, (to[2] * maxR) / dist];
    dist = maxR;
  } else if (dist < minR && dist > 1e-6) {
    to = [(to[0] * minR) / dist, (to[1] * minR) / dist, (to[2] * minR) / dist];
    dist = minR;
  }
  const dir = vUnit(to);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  let pole = vUnit([0.55, -0.82, 0.15]);
  const along = vDot(pole, dir);
  pole = [pole[0] - dir[0] * along, pole[1] - dir[1] * along, pole[2] - dir[2] * along];
  if (vDot(pole, pole) < 1e-6) pole = [1 - dir[0] * dir[0], -dir[1] * dir[0], -dir[2] * dir[0]];
  pole = vUnit(pole);
  const wantEl: Vec3 = [sh[0] + dir[0] * l1 * cosA + pole[0] * l1 * sinA, sh[1] + dir[1] * l1 * cosA + pole[1] * l1 * sinA, sh[2] + dir[2] * l1 * cosA + pole[2] * l1 * sinA];
  const up = armTurned(arm, sh, qFromTo(vUnit(vSub(arm.elbow, sh)), vUnit(vSub(wantEl, sh))), true);
  return armTurned(up, up.elbow!, qFromTo(vUnit(vSub(up.wrist, up.elbow!)), vUnit(vSub(target, up.elbow!))), false);
};
/** The hold's place and turn and his wrist's place in the room (metres) with these turns on the nodes that turn. */
const salArmLaid = (turns: readonly Q4[]): SalArm | null => armLaid(SAL_ARM, turns);
const armLaid = (arm: ArmRead | null, turns: readonly Q4[]): SalArm | null => {
  if (!arm) return null;
  const { base, nodes, wrist: wristName } = arm.file;
  let p: Vec3 = [base.p[0]!, base.p[1]!, base.p[2]!];
  let q: Q4 = qUnit(base.q[0]!, base.q[1]!, base.q[2]!, base.q[3]!);
  let wrist: Vec3 | null = null;
  let shoulder: Vec3 | null = null;
  let elbow: Vec3 | null = null;
  let m = 0;
  for (const node of nodes) {
    const d = qTurn(q, node.at);
    p = [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
    if (node.name === wristName) wrist = p;
    else if (node.name === SAL_UPPER_ARM) shoulder = p;
    else if (node.name === SAL_FOREARM) elbow = p;
    q = qMul(q, node.turn ? qUnit(node.turn[0]!, node.turn[1]!, node.turn[2]!, node.turn[3]!) : turns[m++]!);
  }
  if (!wrist || ![...p, ...q, ...wrist].every(Number.isFinite)) return null;
  return { hold: p, wrist, turn: q, shoulder, elbow };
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
const salArmAt = (plan: PlanMix, held: boolean): SalArm | null => {
  if (!plan.base || plan.chain.length === 0 || plan.base.stroke) return null;
  const mix = salArmTurns(plan.base);
  if (!mix) return null;
  // (a named cut sip's ease home: his drawer carries his wrist straight from pose to pose, man.ts `straight`)
  let straight: Vec3 | null = held && plan.homeStraight ? (salArmLaid(mix)?.wrist ?? null) : null;
  for (let i = plan.chain.length - 1; i >= 0; i -= 1) {
    const seg = plan.chain[i]!;
    const over = salArmTurns(seg.pose);
    if (!over || !Number.isFinite(seg.weight)) return null;
    if (straight) {
      const to = salArmLaid(over)?.wrist;
      straight = to ? [straight[0] + (to[0] - straight[0]) * seg.weight, straight[1] + (to[1] - straight[1]) * seg.weight, straight[2] + (to[2] - straight[2]) * seg.weight] : null;
    }
    for (let m = 0; m < mix.length; m += 1) mix[m] = qSlerp(mix[m]!, over[m]!, seg.weight);
  }
  const laid = salArmLaid(mix);
  return laid && straight ? salWristReached(laid, straight) : laid;
};

/** His glass's kind: how tall it stands (his sip.ts, GLASS_TALL). */
const SAL_GLASS_TALL_M = kindOf("glass").size[1];
/**
 * THE CLEARING OF HIS EMPTY LEFT HAND OVER HIS STANDING GLASS on a cut sip's way home (his sip.ts,
 * `clearGlassOnRelease`, with the two numbers his plan hands it: the ease's share and how much of the clearance
 * is asked). His hold is lifted toward 95 mm over the glass's top: all of that inside 115 mm of the glass's
 * middle, none from 265 mm, shed over the ease's last two fifths; on a walk the state does not name, up and out
 * of 115 mm. His drawer moves his wrist by that and solves his arm for it, so his hold goes and turns with his
 * forearm. `arm` in the room after the turn of his trunk. The arm as it was with no glass standing on the felt.
 */
const salGlassCleared = (arm: SalArm, clear: Readonly<{ weight: number; eased?: number }>, world: unknown): SalArm => {
  const list = (world as { things?: { list?: readonly Thing[] } } | null)?.things?.list;
  const glass = list?.find((t) => t && t.id === "glass.Sal");
  if (!glass || glass.where !== "table" || glass.data.on !== "felt") return arm;
  const dx = arm.hold[0] - glass.p[0];
  const dz = arm.hold[2] - glass.p[2];
  const distXZ = Math.hypot(dx, dz);
  const minClearR = 0.115;
  const minClearY = TABLE.feltY + SAL_GLASS_TALL_M + 0.095;
  const unit = (v: number): number => Math.max(0, Math.min(1, v));
  if (clear.eased !== undefined) {
    const fadeR = minClearR + 0.15;
    const nearT = unit((fadeR - distXZ) / (fadeR - minClearR));
    const shed = unit(2.5 * (1 - clear.weight));
    const lift = Math.max(0, minClearY - arm.hold[1]) * unit(clear.eased) * Math.min(nearT * nearT * (3 - 2 * nearT), shed);
    if (lift <= 1e-5) return arm;
    return salArmSolved(arm, [arm.wrist[0], arm.wrist[1] + lift, arm.wrist[2]]);
  }
  const arc = Math.sin(Math.PI * unit(clear.weight));
  if (!(distXZ < minClearR && arm.hold[1] < minClearY) && arc <= 1e-4) return arm;
  const liftY = Math.max(0, minClearY - arm.hold[1]) + 0.055 * arc;
  const pushR = Math.max(0, minClearR - distXZ);
  const to: Vec3 = [arm.wrist[0], arm.wrist[1] + liftY, arm.wrist[2]];
  if (pushR > 0) {
    if (distXZ > 1e-4) {
      to[0] += (dx / distXZ) * pushR;
      to[2] += (dz / distXZ) * pushR;
    } else to[0] += pushR;
  }
  return salArmSolved(arm, to);
};

/** Where the turn of his trunk carries a place of his arm (his headdrawn.ts, `trunkTurnAt`: round his chest by the shoulders' yaw, up by his breath); the place itself with no world, or one his trunk cannot be read from. */
/**
 * WHAT SAL'S DRAWER LAYS OVER THE MIX ON THE FIRST STEPS OF A DEAL OF THE DRAW
 * (fanhold.sallay.json; the lead's B9167: "sample a deterministic transform from the actual rig at build time on
 * those beats. Don't feed live drawer state back into logic"; B9190: "including actual base,chain, no separate
 * truth table fitted to two nights").
 *
 * On those steps his drawer does more to his left arm than mix two poses: the deal's pose is its stroke's (his
 * man.ts, `poseStroke`: the arm re-timed between the performance's first step and its pick), the mix is read
 * once more at its half with the lift of his fingers out of the felt and the guard of his glass, what they move
 * his wrist there is laid on by a bell of the newest pose's share, and both guards run again on what is left.
 * They probe his posed fingers; the port has no fingers. MEASURED before (tests/table.salfan.test.ts, real
 * nights of seeds 2 and 5): the card under the palm named on 558 of 816 and 596 of 828 closings on his cards on
 * their way down. MEASURED at his body (the rows): 7.4 mm of it on step 0, 29.6 on step 1, 51 to 56 on step 2,
 * 68 to 129 on step 3, the same to every seat on steps 0 and 1.
 *
 * So src/scenes/table/fanhold.tool.ts seats his body, gives his drawer his state of each such deal (each seat
 * and count his game can order, out of his home pose) and writes how far the drawer's own hold, wrist and
 * hold's turn stand from THE PORT'S OWN MIX OF THE SAME PLAN (`salArmMixAt`), before the turn of his trunk and
 * the rise over the rail (`salPoseFromRoom`). The port lays a row on its mix of the poses his plan really has
 * there, whatever is under the deal's pose and however many are in the mix: the base and the chain are the
 * live plan's, the row is the transform. It is laid where the newest pose of the mix is the deal's own on that
 * step (with its stroke's seat) by the share the row was made with, and neither a cut sip is carried nor his
 * glass cleared (those the port reads itself). Any other plan: the mix as before.
 * Out of his home pose a row gives the drawer's own hold back to the tenth of a millimetre. Out of another pose
 * it is a reading: how far it then stands from his drawer is measured by the tool over his game's own list of
 * actions (`npx tsx src/scenes/table/fanhold.tool.ts --spread`) and on real nights by tests/table.salfan.test.ts.
 */
type SalLay = { hold: Vec3; wrist: Vec3; turn: Quat };
type SalLayTable = { base: [string, number]; rows: Record<string, number[]> };
const SAL_LAY = salLayTable as unknown as SalLayTable;
/** How a row of fanhold.sallay.json is named: the deal's performance, its stroke's seat ("-" with no stroke) and its step. */
export const salLayKey = (name: string, seat: string | null, step: number): string => `${name}|${seat ?? "-"}|${step}`;
/** The port's own mix of a plan's poses, before anything is laid over it: what the tool makes the rows from. */
export const salArmMixAt = (plan: PlanMix): SalLay | null => {
  const arm = salArmAt(plan, true);
  return arm ? { hold: arm.hold, wrist: arm.wrist, turn: arm.turn } : null;
};
const salLayAt = (plan: PlanMix, arm: SalArm): SalArm | null => {
  const base = plan.base;
  if (!base || base.stroke || plan.chain.length < 1 || plan.glassClear || plan.carryingCutSip) return null;
  const seg = plan.chain[0]!;
  if (seg.pose.name !== plan.now.name || seg.pose.step !== plan.now.step) return null;
  const seat = (plan.now.stroke as { route?: { seat?: unknown } } | undefined)?.route?.seat;
  const row = SAL_LAY.rows[salLayKey(plan.now.name, typeof seat === "string" ? seat : null, plan.now.step)];
  if (!row || row.length !== 11 || !row.every(Number.isFinite) || !(Math.abs(row[0]! - seg.weight) < 1e-5)) return null;
  return {
    ...arm,
    hold: [arm.hold[0] + row[1]! / 1000, arm.hold[1] + row[2]! / 1000, arm.hold[2] + row[3]! / 1000],
    wrist: [arm.wrist[0] + row[4]! / 1000, arm.wrist[1] + row[5]! / 1000, arm.wrist[2] + row[6]! / 1000],
    turn: qMul([row[7]!, row[8]!, row[9]!, row[10]!], arm.turn as Q4) as Quat,
  };
};
/** For the tool's spread: the port's mix of a plan with its row laid over it, or null where the port lays none. */
export const salLaidAt = (plan: PlanMix): SalLay | null => {
  const arm = salArmAt(plan, true);
  const laid = arm ? salLayAt(plan, arm) : null;
  return laid ? { hold: laid.hold, wrist: laid.wrist, turn: laid.turn } : null;
};
/**
 * For src/scenes/table/fanhold.tool.ts: what `salHoldLAt` and `salHoldTurnAt` lay AFTER the pose, undone. His
 * hold, his left wrist and the hold's turn as they stand in the room on a tick, back to where the pose alone
 * has them: the rise of his hand over the rail taken off (by where his wrist stands in the room, as it is laid),
 * then the turn of his trunk and his breath. Null where his trunk cannot be read. Not for a step of a sip (the
 * rise has a share of its own there).
 */
export const salPoseFromRoom = (world: unknown, tick: number, hold: Readonly<Vec3>, wrist: Readonly<Vec3>, turn: Readonly<Quat>): SalLay | null => {
  let trunk: TrunkTurn;
  try {
    trunk = trunkTurnAt(world as HeadDrawnWorld, tick, config);
  } catch {
    return null;
  }
  if (![trunk.yaw, trunk.riseM, ...trunk.chest].every(Number.isFinite)) return null;
  const riseM = SAL_REST_RISE_M * smooth01((Math.hypot(wrist[0], wrist[2]) - TABLE.feltRadius) / SAL_REST_RISE_RAMP_M);
  const cos = Math.cos(trunk.yaw);
  const sin = Math.sin(trunk.yaw);
  const back = (p: Readonly<Vec3>): Vec3 => {
    const x = p[0] - trunk.chest[0];
    const z = p[2] - trunk.chest[2];
    return [trunk.chest[0] + x * cos - z * sin, p[1] - riseM - trunk.riseM, trunk.chest[2] + x * sin + z * cos];
  };
  const h = -Math.sin(trunk.yaw / 2);
  const w = Math.cos(trunk.yaw / 2);
  return { hold: back(hold), wrist: back(wrist), turn: [h * turn[2] + w * turn[0], h * turn[3] + w * turn[1], w * turn[2] - h * turn[0], w * turn[3] - h * turn[1]] };
};
const salTrunkPlace = (world: unknown, tick: number): ((p: Vec3) => Vec3) => {
  if (!world) return (p) => p;
  try {
    const trunk: TrunkTurn = trunkTurnAt(world as HeadDrawnWorld, tick, config);
    if (![trunk.yaw, trunk.riseM, ...trunk.chest].every(Number.isFinite)) return (p) => p;
    const cos = Math.cos(trunk.yaw);
    const sin = Math.sin(trunk.yaw);
    return (p) => {
      const x = p[0] - trunk.chest[0];
      const z = p[2] - trunk.chest[2];
      return [trunk.chest[0] + x * cos + z * sin, p[1] + trunk.riseM, trunk.chest[2] - x * sin + z * cos];
    };
  } catch {
    // (a world his trunk cannot be read from: the pose's place stands)
    return (p) => p;
  }
};
/**
 * His arm in the room after the clearing over his standing glass (`salGlassCleared`), null where his drawer
 * clears nothing on this tick: no such call in his plan, no glass standing, no lift asked. `arm`: the mixed arm
 * (`salArmAt`), or null on a step with no mix, where the pose's own row of the arm's file is laid. `turnInRoom`:
 * the hold's turn after his trunk's, where the caller wants the turn; else the arm's own stands in for it.
 */
const salArmCleared = (plan: PlanMix, arm: SalArm | null, place: (p: Vec3) => Vec3, turnInRoom: Quat | null, world: unknown, tick: number): SalArm | null => {
  const clear = plan.glassClear;
  if (!clear || !world) return null;
  // (his drawer clears nothing under a plan for his arms, which his plan of poses does not know: a roll he
  // breaks, an extra he slides back, read from the things as his drawer reads them)
  const things = (world as { things?: { list?: readonly Thing[] } }).things?.list;
  if (rollBreakIn(things, tick) || slideBackIn(things, tick)) return null;
  const from = arm ?? ((): SalArm | null => {
    const own = salArmTurns(plan.now);
    return own ? salArmLaid(own) : null;
  })();
  if (!from || !from.shoulder || !from.elbow) return null;
  const room: SalArm = { hold: place(from.hold), wrist: place(from.wrist), turn: turnInRoom ?? from.turn, shoulder: place(from.shoulder), elbow: place(from.elbow) };
  const cleared = salGlassCleared(room, clear, world);
  return cleared === room ? null : cleared;
};

/** Sal's left hold's place for what his drawer's plan says of the tick, room metres. */
const salHoldLAt = (table: FanHoldTable, state: Readonly<ManState>, tick: number, world: unknown, held = false): Vec3 => {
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
  // (a fan of his in his hand on the first steps of a deal of the draw out of his home pose: his hold as his
  // drawer itself draws it there, `salLayAt`; nothing is mixed then)
  const mixed = salArmAt(plan, held);
  const arm = (held && mixed ? salLayAt(plan, mixed) : null) ?? mixed;
  const hold: Vec3 = arm ? arm.hold : [v[0]! / 1000, v[1]! / 1000, v[2]! / 1000];
  // (his left wrist with it, where the table holds it: the bone his drawer asks for the hand's rise)
  const wrist: Vec3 | null = arm ? arm.wrist : v.length >= 6 ? [v[3]! / 1000, v[4]! / 1000, v[5]! / 1000] : null;
  // THE TURN OF HIS TRUNK (the lead's B8335): his chest carries his arms, and his drawer turns it by the
  // shoulders' yaw of his face and lifts it by his breath after the pose (his headdrawn.ts, `trunkTurnAt`: the
  // numbers his head's port is summed with). Laid where the whole world is given (the face player reads who he
  // looks at); with the men alone, or a world it cannot be read from, the pose's place stands.
  const turn = salTrunkPlace(world, tick);
  let at = turn(hold);
  let wristAt: Vec3 | null = wrist ? turn(wrist) : null;
  // (his empty hand cleared over his standing glass on a cut sip's way home: his sip.ts `clearGlassOnRelease`)
  const cleared = held ? salArmCleared(plan, arm, turn, null, world, tick) : null;
  if (cleared) {
    at = cleared.hold;
    wristAt = cleared.wrist;
  }
  if (!wrist || !wristAt) return at;
  // THE RISE OF HIS LEFT HAND OVER THE RAIL (his man.ts, REST_RISE_M: the last thing his drawer does to the hand,
  // after the turn of his shoulders and his breath have carried it): the whole hand goes up by SAL_REST_RISE_M
  // times the share its wrist has by where it stands (0 inside the felt's edge, 1 from SAL_REST_RISE_RAMP_M
  // outside it) times the share of a sip (0 from its grab to its setting back, his hand the glass's place then,
  // going and coming over SAL_GLASS_EASE_STEPS steps). MEASURED before (tests/table.fanaim.test.ts, a night of
  // seed 1987): the port stood 7.5 mm under his cards as drawn on every tick of "call" and of "raise" and 7.3 to
  // 7.6 in "turn to the player"; that was the port's median distance from the picture. NOT LAID: a serve's
  // hand (his drawer lays no rise in a serve; his fan lies in his row then).
  const w = wristAt;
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
const salHoldTurnAt = (table: FanHoldTable, state: Readonly<ManState>, tick: number, world: unknown, held = false): Quat | null => {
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
  // (a deal of the draw's first steps out of his home pose: the turn his drawer itself gives his hold, `salLayAt`)
  const armMixed = salArmAt(plan, held);
  const arm = (held && armMixed ? salLayAt(plan, armMixed) : null) ?? armMixed;
  const laid = arm;
  const side = laid && laid.turn[0] * mixed[0] + laid.turn[1] * mixed[1] + laid.turn[2] * mixed[2] + laid.turn[3] * mixed[3] < 0 ? -1 : 1;
  const q: Quat = laid ? [side * laid.turn[0], side * laid.turn[1], side * laid.turn[2], side * laid.turn[3]] : mixed;
  if (!world) return q;
  try {
    const trunk: TrunkTurn = trunkTurnAt(world as HeadDrawnWorld, tick, config);
    if (!Number.isFinite(trunk.yaw)) return q;
    const h = Math.sin(trunk.yaw / 2);
    const w = Math.cos(trunk.yaw / 2);
    // (the turn about the room's up, [0, h, 0, w], before his hold's own)
    const turned: Quat = [h * q[2] + w * q[0], h * q[3] + w * q[1], w * q[2] - h * q[0], w * q[3] - h * q[1]];
    // (his hold turns with his forearm where his drawer clears his hand over his standing glass)
    const cleared = held ? salArmCleared(plan, arm, salTrunkPlace(world, tick), turned, world, tick) : null;
    if (!cleared) return turned;
    const same = cleared.turn[0] * turned[0] + cleared.turn[1] * turned[1] + cleared.turn[2] * turned[2] + cleared.turn[3] * turned[3] < 0 ? -1 : 1;
    return [same * cleared.turn[0], same * cleared.turn[1], same * cleared.turn[2], same * cleared.turn[3]];
  } catch {
    return q;
  }
};

/**
 * For tests/table.fancarry.test.ts: Sal's left hold itself as the port lays it on a tick for a fan he holds (the
 * node `sal_hold_L`: its place, room metres, and its turn), null where the tables hold no turn for his plan.
 */
export const salHoldNodeAt = (state: Readonly<ManState>, tick: number, world: unknown = null): Pose | null => {
  const q = salHoldTurnAt(SAL_TURNS, state, tick, world, true);
  return q ? { p: salHoldLAt(TABLES.Sal, state, tick, world, true), q } : null;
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
    const q = salHoldTurnAt(SAL_TURNS, was, then, w, true);
    return q ? { p: salHoldLAt(TABLES.Sal, was, then, w, true), q } : null;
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
        ? ((first ? salShownHold(state, first, tick, k, world) : null) ?? salFanHoldAt(salHoldLAt(TABLES.Sal, state, tick, world, first !== null)))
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
