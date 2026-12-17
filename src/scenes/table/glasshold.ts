// WHERE A MAN'S GLASS IS DRAWN WHILE HE CARRIES IT, FOR THE WORLD'S STEP (the lead's B8355 and B8358, Dec 16,
// 2026: "own the carried-glass correction end to end ... the logical glass anchor ... deterministic tick/world
// coordinates without relying on the draw, seek, all three men and both tiers ... a touch on a glass doesn't
// also hit a toothpick/head, and a glass down again can be grabbed at its felt location").
//
// THE FAULT. A man's glass in the world stands at its place on the felt all night (where "table"); while he
// plays a sip between its steps `grab` and `back` his built body draws it in his hand (draw.ts, `carryGlass`).
// MEASURED before this, real night, night.later seed 1987, rough tier: Vince's glass drawn off its place for
// 104 ticks at a time, up to 508 mm away; Donnie's 96 ticks, 503 mm. A hand that closed on the empty felt was
// told it had his glass; a hand that closed on the glass it saw was told of his head or his toothpick.
//
// THE PORT, the way fanhold.ts gives his fan: a table beside this file (glasshold.<man>.json, made by
// glasshold.tool.ts from his body's file) holds the place and turn of the hold of the hand that lifts the glass
// on every step; what is drawn of him on a tick is read as his drawer reads it (drawn.ts, his `ownDrawnAt`;
// Sal's plan, `headPlanAt`), and the glass is carried from its rest by the turn and the move of that hold since
// the step `grab`: `salSipGlassPose` of glass.ts, the rule draw.ts carries it by, asked on the same conditions
// (`mayCarryGlass`, the glass on the felt and upright, a step between `grab` and `back`). No three.js, no file
// read, nothing of the picture: the same answer in a run that draws nothing, after a seek or a restore.
//
// SAL. Between `grab` and `back` his sip's rig (src/scenes/sal/built/sip.ts), not his clip, says where his left
// hand is: it brings the rim's lowest point to his lips, the glass tilted for its whiskey's level. The same sum
// is made here from his head as drawn (world.men.Sal.headDrawn, his own system's read) and the glass's fill.
//
// NOT IN IT: his breath; the look's turn laid on his trunk; for Sal the poses he still eases out of and his cut
// sip walked home by the glass's way (here by the steps), and an arm too short for the rig's aim
// (tests/shop.glass-anchor.test.ts measures how far the drawn glass stands from this).
//
// WHAT THE WORLD KEEPS. The glass's own place in the world is not moved: it is its rest on the felt, where he
// puts it down again. Where this file has a place for it, that place is the glass's for a closing hand and its
// rest counts for nothing; where it has none (he carries nothing, no row of his in world.men), its own place stands.
import { config } from "../../core/config";
import { hyp2, hyp3, hyp4 } from "./hyp";
import type { ManState, Pose, Quat, Thing, Vec3 } from "../../core/world";
import type { ManName } from "../../game/events";
import donnieGlass from "../donnie/built/glass.json";
import { ownDrawnAt as donnieDrawnAt } from "../donnie/built/played";
import type { Drawn } from "../men/drawn";
import { mayCarryGlass, sipHomeTicks } from "../men/holds";
import salGlass from "../sal/built/glass.json";
import { headDrawnOf, headPlanAt, sipLipsWeightOf, sipTiltOf } from "../sal/built/headdrawn";
import vinceGlass from "../vince/built/glass.json";
import { ownDrawnAt as vinceDrawnAt } from "../vince/built/played";
import { salSipGlassPose, tiltOf } from "./glass";
import donnieTable from "./glasshold.donnie.json";
import salTable from "./glasshold.sal.json";
import vinceTable from "./glasshold.vince.json";
import { kindOf, qAxis, qMul, qTurn, qUnit } from "./kinds";
import { TABLE } from "./layout";

export interface GlassHoldTable {
  /** The first step of his idle at the table: x y z millimetres of the room and the turn x y z w. */
  home: number[];
  /** By performance: the same numbers for every step. */
  clips: Record<string, number[][]>;
}
type Plain = { name: string; step: number; as: string };
interface GlassRow { grab: number; back: number; steps: number }

/** The hand that lifts his glass (src/scenes/men/holds.ts, `glassHand`; Sal's left, draw.ts). */
export const GLASS_HAND: Readonly<Record<ManName, "L" | "R">> = { Sal: "L", Vince: "R", Donnie: "R" };
const ROWS: Readonly<Record<ManName, Readonly<Record<string, GlassRow>>>> = { Sal: salGlass.performances, Vince: vinceGlass.performances, Donnie: donnieGlass.performances };
const TABLES: Readonly<Record<ManName, GlassHoldTable>> = { Vince: vinceTable as unknown as GlassHoldTable, Donnie: donnieTable as unknown as GlassHoldTable, Sal: salTable as unknown as GlassHoldTable };
const DRAWN = { Vince: vinceDrawnAt, Donnie: donnieDrawnAt };
/** The ticks of a puppet step (src/scenes/men/holds.ts reads the same two numbers). */
const PER_STEP = config.clock.tickHz / config.clock.puppetStepHz;
const isMan = (seat: unknown): seat is ManName => seat === "Vince" || seat === "Donnie" || seat === "Sal";

const rowOf = (table: Readonly<{ home: number[]; clips: Record<string, number[][]> }>, d: Readonly<Plain>): readonly number[] => {
  const rows = table.clips[d.name];
  if (!rows || rows.length === 0) return table.home;
  return rows[d.step < 0 ? 0 : d.step >= rows.length ? rows.length - 1 : d.step]!;
};
/** `b`'s turn numbered on `a`'s side (a turn has two numberings; rows are laid on each other on one). */
const sided = (a: readonly number[], b: readonly number[]): readonly number[] =>
  a[3]! * b[3]! + a[4]! * b[4]! + a[5]! * b[5]! + a[6]! * b[6]! < 0 ? [b[0]!, b[1]!, b[2]!, -b[3]!, -b[4]!, -b[5]!, -b[6]!] : b;
const poseOf = (n: readonly number[]): Pose => {
  const l = hyp4(n[3]!, n[4]!, n[5]!, n[6]!);
  const q: Quat = l > 1e-9 ? [n[3]! / l, n[4]! / l, n[5]! / l, n[6]! / l] : [0, 0, 0, 1];
  return { p: [n[0]! / 1000, n[1]! / 1000, n[2]! / 1000], q };
};

/** Vince's and Donnie's: the hold of `side` for what is drawn of him, as fanhold.ts lays his left one. */
const lay = (table: GlassHoldTable, d: Readonly<Drawn>, side: "L" | "R"): number[] => {
  // (an arm that stands in another performance's step whole: drawn.ts, `arm`)
  const row = d.arm?.side === side ? rowOf(table, { name: d.arm.name, step: d.arm.step, as: "PLAYS" }) : rowOf(table, d);
  const out = [...row];
  const left = d.from && d.mix !== undefined ? 1 - d.mix : 0;
  if (!d.from || !(left > 0) || d.ahead === side || d.arm?.side === side) return out;
  // What is left of the gap there was at the change: from this performance's pose on the step the going-over
  // began (`over`) to the pose he was in (`from`), as drawn.ts lays it on his bones.
  const from = sided(row, lay(table, d.from, side));
  const over = sided(row, d.over ? rowOf(table, d.over as Plain) : row);
  for (let i = 0; i < out.length; i += 1) out[i] = out[i]! + left * (from[i]! - over[i]!);
  return out;
};

/** Sal's: a row at a step that may be a fraction (a cut sip's own step on its walk home): between the two steps. */
const between = (table: Readonly<{ home: number[]; clips: Record<string, number[][]> }>, p: Readonly<{ name: string; step: number }>): number[] => {
  const lo = Math.floor(p.step);
  const a = rowOf(table, { name: p.name, step: lo, as: "PLAYS" });
  const part = p.step - lo;
  if (!(part > 0)) return [...a];
  const b = a.length >= 7 ? sided(a, rowOf(table, { name: p.name, step: lo + 1, as: "PLAYS" })) : rowOf(table, { name: p.name, step: lo + 1, as: "PLAYS" });
  return a.map((v, i) => v + (b[i]! - v) * part);
};

/** Vince's and Donnie's: the hand's hold on this tick and on the step `grab` of the sip he plays; null where he carries nothing. */
const holdsAt = (man: "Vince" | "Donnie", state: Readonly<ManState>, tick: number, k: number): { now: Pose; grab: Pose } | null => {
  const table = TABLES[man];
  const d = DRAWN[man](state, tick, k);
  const row = d.as === "PLAYS" ? ROWS[man][d.name] : undefined;
  if (!row || table.clips[d.name]?.length !== row.steps || !(d.step > row.grab && d.step < row.back)) return null;
  return { now: poseOf(lay(table, d, GLASS_HAND[man])), grab: poseOf(table.clips[d.name]![row.grab]!) };
};

const qBack = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
/** From `a` to `b` by `w`, the short way. */
const qBetween = (a: Quat, b: Quat, w: number): Quat => {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const to: Quat = dot < 0 ? [-b[0], -b[1], -b[2], -b[3]] : b;
  dot = Math.abs(dot);
  if (dot > 0.9995) return qUnit([a[0] + (to[0] - a[0]) * w, a[1] + (to[1] - a[1]) * w, a[2] + (to[2] - a[2]) * w, a[3] + (to[3] - a[3]) * w]);
  const angle = Math.acos(Math.min(1, dot));
  const sa = Math.sin((1 - w) * angle) / Math.sin(angle);
  const sb = Math.sin(w * angle) / Math.sin(angle);
  return [a[0] * sa + to[0] * sb, a[1] * sa + to[1] * sb, a[2] * sa + to[2] * sb, a[3] * sa + to[3] * sb];
};
const GLASS_SIZE = kindOf("glass").size;
/** Where his sip's rig brings the lowest point of the rim, in the axes of his head as drawn, metres (glasshold.tool.ts measures it). */
const SAL_LIPS: Vec3 = [(salTable as { lips: number[] }).lips[0]! / 1000, (salTable as { lips: number[] }).lips[1]! / 1000, (salTable as { lips: number[] }).lips[2]! / 1000];
/** Metres the rig bows the hold out to his left between the felt and his lips (sip.ts: "gentle outward arc", 0.028). */
const SAL_ARC_M = 0.028;

/**
 * SAL'S: the hold of his left hand as his sip's rig solves his arm (src/scenes/sal/built/sip.ts, `apply`), and the
 * hold on the step `grab`. Between `grab` and `back` the lips' weight is over 0 on every step of his three sips
 * and the rig, not the clip, says where the hand is: from the hold at `grab` to the hold that sets the rim's
 * lowest point at his lips with the glass tilted for its whiskey's level (`sipTiltOf`), by the weight, bowed out
 * to his left. His lips are a fixed point of his head as drawn (`head`: world.men.Sal.headDrawn's p and q, which
 * has the sip's tip of the head back in it).
 */
const salHoldsAt = (state: Readonly<ManState>, glass: Readonly<Thing>, head: Readonly<{ p: Vec3; q: readonly number[] }> | null | undefined, tick: number): { now: Pose; grab: Pose } | null => {
  const table = TABLES.Sal;
  const plan = headPlanAt(state, tick, config);
  const now = plan.now;
  const row = now.as === "PLAYS" ? ROWS.Sal[now.name] : undefined;
  if (!row || table.clips[now.name]?.length !== row.steps || !(now.step > row.grab && now.step < row.back)) return null;
  const grab = poseOf(table.clips[now.name]![row.grab]!);
  const w = sipLipsWeightOf(now.name, now.step);
  // (no step of his sips between `grab` and `back` has no weight; were there one, the clip's own hold)
  if (!(w > 0)) return { now: poseOf(between(table, now)), grab };
  if (!head || !Array.isArray(head.p) || !Array.isArray(head.q) || head.q.length !== 4 || ![...head.p, ...head.q].every(Number.isFinite)) return null;
  const hq = head.q as unknown as Quat;
  const lips = qTurn(hq, SAL_LIPS);
  for (let c = 0; c < 3; c += 1) lips[c] = lips[c]! + head.p[c]!;
  // His head's forward, level; the glass's top leans to his mouth about the level axis across it.
  let fwd = qTurn(hq, [0, 0, 1]);
  const fl = hyp2(fwd[0], fwd[2]);
  fwd = fl > 1e-3 ? [fwd[0] / fl, 0, fwd[2] / fl] : [0, 0, 1];
  const rawFill = Number(glass.data?.fill);
  const theta = sipTiltOf(Number.isFinite(rawFill) ? rawFill : NaN);
  const dq = qUnit(qAxis([-fwd[2], 0, fwd[0]], theta));
  const targetQ = qUnit(qMul(dq, glass.q));
  const u = qTurn(targetQ, [0, 1, 0]);
  let level: Vec3 = [u[0] * u[1], u[1] * u[1] - 1, u[2] * u[1]];
  const ll = hyp3(level[0], level[1], level[2]);
  level = ll > 1e-5 ? [level[0] / ll, level[1] / ll, level[2] / ll] : [-fwd[0], 0, -fwd[2]];
  const target: Vec3 = [0, 0, 0];
  for (let c = 0; c < 3; c += 1) target[c] = lips[c]! - (u[c]! * GLASS_SIZE[1]) / 2 - level[c]! * (GLASS_SIZE[0] / 2);
  if (target[1] < TABLE.feltY + GLASS_SIZE[1] / 2) target[1] = TABLE.feltY + GLASS_SIZE[1] / 2;
  // The hold that carries the glass there (`salSipGlassPose` undone), and the way to it from the hold at `grab`.
  const off = qTurn(dq, [glass.p[0] - grab.p[0], glass.p[1] - grab.p[1], glass.p[2] - grab.p[2]]);
  const holdQ = qUnit(qMul(dq, grab.q));
  const p: Vec3 = [0, 0, 0];
  for (let c = 0; c < 3; c += 1) p[c] = grab.p[c]! + (target[c]! - off[c]! - grab.p[c]!) * w;
  if (w < 1) p[0] += SAL_ARC_M * Math.sin(Math.PI * w) ** 2;
  return { now: { p, q: qBetween(grab.q, holdQ, w) }, grab };
};

/** What is read of the world: the three men's rows. */
export type GlassHoldWorld = Readonly<{ men?: Readonly<Partial<Record<ManName, ManState>>> | null }> | null | undefined;

/**
 * WHERE A MAN'S GLASS IS ON `tick` WHILE HE CARRIES IT: its place and turn in his hand, as draw.ts draws it, from
 * his row of world.men and the glass's own rest; `k` the ticks of a puppet step. Null where he does not carry it
 * (he plays no step between `grab` and `back` of a sip, the glass is not standing on the felt), for a seat with
 * no port, and for a row that cannot be read: the glass's own place then stands. Nothing is written or moved.
 */
export const carriedGlassAt = (man: ManName, world: GlassHoldWorld, glass: Readonly<Thing> | null | undefined, tick: number, k: number = PER_STEP): Pose | null => {
  const state = world?.men?.[man];
  if (!isMan(man) || !state || !glass || !Number.isFinite(tick) || !(k > 0)) return null;
  if (glass.where !== "table" || glass.heldBy !== null || glass.data?.on !== "felt") return null;
  try {
    if (!mayCarryGlass(state, tick, sipHomeTicks(man))) return null;
    if (tiltOf(glass as Thing) >= 0.25) return null;
    // (Sal's head as drawn: his system's read on his row; in a world that has none, a take's or a copy's, the same sum made here)
    const holds = man === "Sal" ? salHoldsAt(state, glass, state.headDrawn ?? headDrawnOf(world as never, tick), tick) : holdsAt(man, state, tick, k);
    if (!holds) return null;
    const pose = salSipGlassPose(holds.now, holds.grab, { p: glass.p, q: glass.q }, TABLE.feltY);
    return pose.p.every(Number.isFinite) && pose.q.every(Number.isFinite) ? pose : null;
  } catch {
    return null;
  }
};

/** The man whose own glass `t` is (the table sets one at each man's place: `glass.<man>`, the one draw.ts carries), or null. */
export const glassManOf = (t: Readonly<Thing> | null | undefined): ManName | null =>
  !t || t.kind !== "glass" ? null : t.id === "glass.Sal" ? "Sal" : t.id === "glass.Vince" ? "Vince" : t.id === "glass.Donnie" ? "Donnie" : null;

/** Where the glass `t` is in its man's hand on `tick`, or null: it is no man's own glass, or he does not carry it (`carriedGlassAt`). */
export const carriedGlassOf = (world: GlassHoldWorld, t: Readonly<Thing> | null | undefined, tick: number, k: number = PER_STEP): Pose | null => {
  const man = glassManOf(t);
  return man ? carriedGlassAt(man, world, t, tick, k) : null;
};

/** The id of each man's own glass (the table's setup). */
export const GLASS_ID: Readonly<Record<ManName, string>> = { Sal: "glass.Sal", Vince: "glass.Vince", Donnie: "glass.Donnie" };
/** Whether a man may have his glass in his hand on `tick` (`mayCarryGlass`: he sips, or walks a cut sip home): asked before his glass is looked for. Makes nothing. */
export const mayCarryOn = (world: GlassHoldWorld, man: ManName, tick: number): boolean => {
  const state = world?.men?.[man];
  if (!state || !Number.isFinite(tick)) return false;
  try {
    return mayCarryGlass(state, tick, sipHomeTicks(man));
  } catch {
    return false;
  }
};

const NO_GLASSES: readonly Thing[] = Object.freeze([]) as readonly Thing[];
/** The men's own glasses of `list` that a man has in his hand on `tick` (none, most ticks: one shared empty list, nothing made). */
export const carriedGlassesIn = (world: GlassHoldWorld, list: readonly Thing[], tick: number, k: number = PER_STEP): readonly Thing[] => {
  let out: Thing[] | null = null;
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    if (!mayCarryOn(world, man, tick)) continue;
    const id = GLASS_ID[man];
    const t = list.find((x) => x && x.id === id);
    if (t && carriedGlassAt(man, world, t, tick, k) !== null) (out ??= []).push(t);
  }
  return out ?? NO_GLASSES;
};

/** Where a thing is drawn where that is not its own place in the world, or null: its own place is all there is. */
export type GlassAim = (t: Readonly<Thing>) => Vec3 | null;

/**
 * WHERE EACH MAN'S GLASS IS DRAWN ON `tick` WHILE HE CARRIES IT, for a hand that closes on what it sees
 * (queries.ts, `sayGrabbed`; the hands' port; the shop's hearing). Null for every other thing and for a glass
 * that stands at its own place.
 */
export const glassAimOf = (world: GlassHoldWorld, tick: number, k: number = PER_STEP): GlassAim => (t) => carriedGlassOf(world, t, tick, k)?.p ?? null;
