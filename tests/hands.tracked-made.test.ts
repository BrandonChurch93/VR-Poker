// A TRACKED HAND THAT IS NOT THE MODEL'S HAND (the lead's B6208 (5), Dec 11, 2026).
//
// Every other row that names the tracked source feeds it joints made by the hands' own jointsOf: the model's hand
// said again as 25 joints, with no noise. This row feeds trackedHand a MADE hand: the model's joints laid again
// from the wrist outward with each bone's length multiplied, and each joint moved and turned by a draw of its own
// on every tick. It is a made hand, not a headset: what a tracked hand in a headset does stays UNKNOWN.
// Words, bars and forecast: pipeline/look/bench/hands_tools/TRACKED_MADE_HAND_ROW.md (pushed before this file).
// A red here is a found fault by name. No line of the hands' source is changed for it.
// SECOND BUILD (the lead's B6218 (2)): the take's tick printed truly, a hand shut in one tick, a hand carried while
// shut, and an error that drifts beside the white one (TRACKED_MADE_HAND_ROW_2.md, pushed before it). The first
// build's cells, draws and bars stand as they were.
// THE HOLD-OVER'S BUILD (the lead's B6238 (5), B6243 (4); scratch only): the let-go's tick is printed truly (it may
// be under 0: so many ticks BEFORE the hand is whole open; it was printed as 0), F4's limit as it was; and a second
// line, [tracked-made+], beside each run: the drops that begin on a tick the palm reads under 0.4 m/s and on a tick
// it reads that or faster, apart. No cell, draw or bar of the three builds is changed.
// THE PALM'S SPEED OVER 3 TICKS (the lead's B6264 (5): "print it beside the present measure on the same starts and
// call no bar by it"): a third line, [tracked-made++], beside each run: the shut ticks on which the palm reads
// under 0.4 m/s by its way over 1 tick and by its way over 3 ticks. No bar, no fall, no test.
// THIRD BUILD (the lead's B6238 (2)): three GROWN lengths (every bone x 1.17, x 1.24, x 1.33) and a whole fist at
// the card with the bar "takes none" (TRACKED_MADE_HAND_ROW_3.md, pushed before it). The first two builds' cells,
// draws and bars stand as they were.
// FIFTH BUILD (the lead's B6284 (4); scratch only): A CHOICE OF HOW A MADE HAND CLOSES, NOT A MEASURE OF A PERSON'S
// HAND. The four builds above shut the made hand at the MODEL's joint angles whatever its lengths, so a hand with
// longer fingers passes its own finger ends by each other and its pinch reads short of a full one. G4 shuts the
// thumb and the index until the made hand's OWN two pads meet: the pair of curls, sought once for each hand on a
// grid of 0.01 (the model's own shut pinch first), at which its thumb-tip and index-tip joints stand 18 to 20 mm
// apart, the pair nearest the model's shut curls; where there is none, the pair of least gap, printed as PADS DO
// NOT MEET (those cells are the maker's limit and are read as such). It is one way a longer hand could close,
// chosen by the builder; how a person's hand closes is UNKNOWN. Words and forecast: PADS_MEET_FORECAST.md (pushed
// before this). No cell, draw, bar or printed line of the four builds is changed.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FiveFingers, HandInput, Inputs, Pose, Quat, Vec3 } from "../src/core/world";
import { handsBench, handsSystem, handsTuning, jointsOf, trackedHand } from "../src/hands";
import { add, qMul, rot, scale, sub, toRoom } from "../src/hands/math";
import { CURLS, graspPose, restPose } from "../src/hands/poses";
import type { TablePort, ThingShape } from "../src/hands/port";
import { JOINT, PINCH, jointPlace, palmPointLocal, pinchPointLocal } from "../src/hands/skeleton";

const HEAD: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const THING_ID = "thing.made";
const fistOf = (c: FiveFingers) => (c[2] + c[3] + c[4]) / 3;
const mix = (a: number, b: number, f: number) => a + (b - a) * f;

// ---- the made hand's lengths: [the palm's bones, the thumb's bones, the fingers' bones past the knuckle] ----
interface Lengths { name: string; palm: number; thumb: number; finger: number }
const LENGTHS: Lengths[] = [
  { name: "L0 the model's lengths", palm: 1, thumb: 1, finger: 1 },
  { name: "L1 every bone x 0.88", palm: 0.88, thumb: 0.88, finger: 0.88 },
  { name: "L2 every bone x 1.12", palm: 1.12, thumb: 1.12, finger: 1.12 },
  { name: "L3 thumb x 0.90, fingers x 1.10", palm: 1, thumb: 0.9, finger: 1.1 },
];
// ---- the noise: the mean length of each joint's move (metres) and the mean angle of its turn (degrees), drawn again every tick ----
/** `tau`: seconds the error stays (it drifts: carried from tick to tick); none: drawn anew each tick (white). */
interface Noise { name: string; m: number; deg: number; tau?: number }
const NOISES: Noise[] = [
  { name: "N0 none", m: 0, deg: 0 },
  { name: "N1 1 mm, 1 deg", m: 0.001, deg: 1 },
  { name: "N2 3 mm, 3 deg", m: 0.003, deg: 3 },
  { name: "N3 11 mm, 9.6 deg", m: 0.011, deg: 9.6 },
];
// The drift's sizes are the white levels' own; how long it stays (0.5 s) is the builder's choice, no source read.
const DRIFT_TAU_S = 0.5;
const DRIFTS: Noise[] = [
  { name: "D1 drift 1 mm, 1 deg", m: 0.001, deg: 1, tau: DRIFT_TAU_S },
  { name: "D2 drift 3 mm, 3 deg", m: 0.003, deg: 3, tau: DRIFT_TAU_S },
  { name: "D3 drift 11 mm, 9.6 deg", m: 0.011, deg: 9.6, tau: DRIFT_TAU_S },
];
// The third build's lengths. The sizes are from a survey STATED for grown hands over the model's 145.3 mm BY SUM
// (wrist joint to the middle finger's end joint): x 1.24 a woman's middle hand, x 1.33 a man's; x 1.17 is the
// builder's choice. They are apart from LENGTHS so that no bar of the first two builds reads them.
const GROWN: Lengths[] = [
  { name: "L4 every bone x 1.17", palm: 1.17, thumb: 1.17, finger: 1.17 },
  { name: "L5 every bone x 1.24", palm: 1.24, thumb: 1.24, finger: 1.24 },
  { name: "L6 every bone x 1.33", palm: 1.33, thumb: 1.33, finger: 1.33 },
];
const ALL_LENGTHS: Lengths[] = [...LENGTHS, ...GROWN];
// The fourth build's lengths (the lead's B6267 (1)(a)): the model's palm kept, the fingers at the index bones STATED
// for people (75.7 / 83.0 / 90.4 mm at the 5th / mean / 95th) over the model's 62.0; the thumb at x 1.00 and at the
// fingers' factor, since no thumb figure is held. Apart from ALL_LENGTHS so that no cell of the first three reads them.
const RESHAPED: Lengths[] = [
  { name: "R1 palm x 1.00, fingers x 1.22, thumb x 1.00", palm: 1, thumb: 1, finger: 1.22 },
  { name: "R2 palm x 1.00, fingers x 1.22, thumb x 1.22", palm: 1, thumb: 1.22, finger: 1.22 },
  { name: "R3 palm x 1.00, fingers x 1.34, thumb x 1.00", palm: 1, thumb: 1, finger: 1.34 },
  { name: "R4 palm x 1.00, fingers x 1.34, thumb x 1.34", palm: 1, thumb: 1.34, finger: 1.34 },
  { name: "R5 palm x 1.00, fingers x 1.46, thumb x 1.00", palm: 1, thumb: 1, finger: 1.46 },
  { name: "R6 palm x 1.00, fingers x 1.46, thumb x 1.46", palm: 1, thumb: 1.46, finger: 1.46 },
];
/** A length's number in the draw: the first three builds' as they were; the fourth's after them. */
const lengthNo = (L: Lengths) => (ALL_LENGTHS.includes(L) ? ALL_LENGTHS.indexOf(L) : ALL_LENGTHS.length + RESHAPED.indexOf(L));
const SEEDS = [1987, 2, 5, 9];
/** The mean length of a draw of three even axes is this many times one axis's sd. */
const MEAN_OF_3 = Math.sqrt(8 / Math.PI);

const rng = (seed: number) => {
  let a = seed >>> 0;
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(Math.max(1e-12, u()))) * Math.cos(2 * Math.PI * u());
};

/** The bone that ends at joint `j`: where it starts, and which of the three lengths it is. */
const boneOf = (j: number): { from: number; of: keyof Omit<Lengths, "name"> } => {
  if (j <= 4) return { from: j - 1, of: j === 1 ? "palm" : "thumb" };
  const k = (j - 5) % 5;
  return { from: k === 0 ? 0 : j - 1, of: k <= 1 ? "palm" : "finger" };
};
/** The model's joints laid again from the wrist outward, each bone's direction and each joint's turn kept, its length multiplied. */
const relaid = (joints: readonly number[], L: Lengths): number[] => {
  const out = [...joints];
  for (let j = 1; j < 25; j++) {
    const b = boneOf(j);
    const bone = sub(jointPlace(joints, j), jointPlace(joints, b.from));
    const p = add(jointPlace(out, b.from), scale(bone, L[b.of]));
    out[j * 7] = p[0]; out[j * 7 + 1] = p[1]; out[j * 7 + 2] = p[2];
  }
  return out;
};
/** Each joint moved and turned by its own draw: drawn anew each tick, or (a drift) carried from the tick before. */
const noiseOf = (N: Noise, g: () => number, hz: number) => {
  const sdM = N.m / MEAN_OF_3, sdR = ((N.deg * Math.PI) / 180) / MEAN_OF_3;
  const keep = N.tau ? Math.exp(-1 / (N.tau * hz)) : 0;
  const fresh = Math.sqrt(1 - keep * keep);
  // a drift begins from a draw of its resting spread
  const e: number[] | null = N.tau ? Array.from({ length: 25 * 6 }, (_, i) => g() * (i % 6 < 3 ? sdM : sdR)) : null;
  return (joints: readonly number[]): number[] => {
    if (N.m === 0 && N.deg === 0) return [...joints];
    const out = [...joints];
    for (let j = 0; j < 25; j++) {
      const o = j * 7;
      const d: number[] = [0, 0, 0, 0, 0, 0];
      for (let k = 0; k < 6; k++) {
        const sd = k < 3 ? sdM : sdR;
        if (e) { e[j * 6 + k] = keep * e[j * 6 + k]! + fresh * sd * g(); d[k] = e[j * 6 + k]!; }
        else d[k] = g() * sd;
      }
      out[o] += d[0]!; out[o + 1] += d[1]!; out[o + 2] += d[2]!;
      const v: Vec3 = [d[3]!, d[4]!, d[5]!];
      const ang = Math.hypot(v[0], v[1], v[2]);
      const s = ang > 1e-12 ? Math.sin(ang / 2) / ang : 0.5;
      const turn: Quat = [v[0] * s, v[1] * s, v[2] * s, Math.cos(ang / 2)];
      const q = qMul(turn, [out[o + 3], out[o + 4], out[o + 5], out[o + 6]] as Quat);
      out[o + 3] = q[0]; out[o + 4] = q[1]; out[o + 5] = q[2]; out[o + 6] = q[3];
    }
    return out;
  };
};

// ---- the two grips ----
interface Grip {
  name: string;
  shut: { pinch: number; curl: FiveFingers };
  /** The fifth build: the shut of a made hand of these lengths, where it is not the model's (G4). */
  shutFor?: (L: Lengths) => { pinch: number; curl: FiveFingers };
  /** The wrist asked, and the thing laid for a made hand of these lengths (its own finger ends or palm on it). */
  lay: (L: Lengths) => { wrist: Pose; thing: ThingShape };
  /** The bar of this grip is that the thing is held on NO tick (its one fall is F5). */
  takesNone?: boolean;
}
const AIR: Vec3 = [0.2, config.seat.tableHeightM + 0.3, 0.45];
const PINCH_SHUT = { pinch: 1, curl: [0.3, 0.3, 0.1, 0.1, 0.1] as FiveFingers };
const GRIPS: Grip[] = [
  {
    name: "G1 pinch, the card out of the fan",
    shut: PINCH_SHUT,
    lay: (L) => {
      const wrist: Pose = { p: AIR, q: restPose("right", config).q };
      // the card's middle at the made hand's own thumb-and-index middle, shut, its face in the hand's frame
      const j = relaid(jointsOf("right", wrist, PINCH_SHUT.pinch, PINCH_SHUT.curl), L);
      const mid = scale(add(jointPlace(j, JOINT["thumb-tip"]), jointPlace(j, JOINT["index-finger-tip"])), 0.5);
      return { wrist, thing: { id: THING_ID, kind: "card", p: mid, q: wrist.q, radius: 0.045, halfHeight: 0.0002, flat: true, where: "hand", owner: "You" } as ThingShape };
    },
  },
  {
    name: "G2 whole fist, a glass",
    shut: { pinch: 0, curl: CURLS.fist },
    lay: (L) => {
      const glass = { id: THING_ID, kind: "glass", p: AIR, q: [0, 0, 0, 1] as Quat, radius: 0.034, halfHeight: 0.05, flat: false, where: "table", owner: "You" } as ThingShape;
      // the wrist the hands' own grasp of this glass asks; the glass then laid on the MADE hand's palm
      const g = graspPose("right", config, glass);
      const wrist: Pose = { p: g.p, q: g.q };
      return { wrist, thing: { ...glass, p: add(glass.p, rot(wrist.q, scale(palmPointLocal("right"), L.palm - 1))) } };
    },
  },
];
// The third build's grip: the pose of G2 at the place of G1. Apart from GRIPS so that no earlier bar reads it.
const FIST_AT_CARD: Grip = {
  name: "G3 whole fist, at the card out of the fan",
  shut: { pinch: 0, curl: CURLS.fist },
  lay: (L) => GRIPS[0]!.lay(L),
  takesNone: true,
};
// ---- the fifth build's grip: the made hand shuts until its OWN pads meet (a choice of how a made hand closes) ----
const PADS_FROM_M = 0.018, PADS_TO_M = 0.02;
interface Pads { thumb: number; index: number; gapM: number; meet: boolean }
const padsWrist = (): Pose => ({ p: AIR, q: restPose("right", config).q });
const padsJoints = (L: Lengths, thumb: number, index: number): number[] => relaid(jointsOf("right", padsWrist(), 0, [thumb, index, 0.1, 0.1, 0.1]), L);
const padsGap = (j: readonly number[]): number => {
  const a = jointPlace(j, JOINT["thumb-tip"]), b = jointPlace(j, JOINT["index-finger-tip"]);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};
const padsFound = new Map<Lengths, Pads>();
const padsOf = (L: Lengths): Pads => {
  const had = padsFound.get(L);
  if (had) return had;
  const near = (t: number, x: number) => (t - PINCH.thumb) ** 2 + (x - PINCH.index) ** 2;
  let best: Pads | null = null, least: Pads = { thumb: PINCH.thumb, index: PINCH.index, gapM: Infinity, meet: false };
  const tryAt = (t: number, x: number) => {
    const gapM = padsGap(padsJoints(L, t, x));
    if (gapM < least.gapM) least = { thumb: t, index: x, gapM, meet: false };
    if (gapM >= PADS_FROM_M && gapM <= PADS_TO_M && (!best || near(t, x) < near(best.thumb, best.index))) best = { thumb: t, index: x, gapM, meet: true };
  };
  tryAt(PINCH.thumb, PINCH.index);
  for (let a = 0; a <= 100; a++) for (let b = 0; b <= 100; b++) tryAt(a / 100, b / 100);
  const out: Pads = best ?? least;
  padsFound.set(L, out);
  return out;
};
const PADS_MEET: Grip = {
  name: "G4 pinch that shuts until the made hand's own pads meet, the card out of the fan",
  shut: PINCH_SHUT,
  shutFor: (L) => ({ pinch: 0, curl: [padsOf(L).thumb, padsOf(L).index, 0.1, 0.1, 0.1] }),
  lay: (L) => {
    const wrist = padsWrist();
    const j = padsJoints(L, padsOf(L).thumb, padsOf(L).index);
    const mid = scale(add(jointPlace(j, JOINT["thumb-tip"]), jointPlace(j, JOINT["index-finger-tip"])), 0.5);
    return { wrist, thing: { id: THING_ID, kind: "card", p: mid, q: wrist.q, radius: 0.045, halfHeight: 0.0002, flat: true, where: "hand", owner: "You" } as ThingShape };
  },
};
/** One line for each hand of the fifth build: what the search found. */
const padsLine = (L: Lengths): void => {
  const f = padsOf(L), laid = PADS_MEET.lay(L);
  const j = padsJoints(L, f.thumb, f.index);
  const from = toRoom(laid.wrist, pinchPointLocal("right")), palm = toRoom(laid.wrist, palmPointLocal("right")), tip = jointPlace(j, JOINT["index-finger-tip"]);
  const d = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  console.log(`[tracked-made-pads] ${L.name}: ${f.meet ? "pads meet" : "PADS DO NOT MEET"}, thumb curl ${f.thumb.toFixed(3)} (the model's shut ${PINCH.thumb.toFixed(3)}), index curl ${f.index.toFixed(3)} (the model's ${PINCH.index.toFixed(3)}), gap ${(f.gapM * 1000).toFixed(1)} mm; the card lies ${(d(laid.thing.p, from) * 1000).toFixed(1)} mm from the pinch point the source reads; index end ${(d(tip, palm) * 1000).toFixed(1)} mm from the palm's middle`);
};
const gripNo = (G: Grip) => (G === FIST_AT_CARD ? 2 : G === PADS_MEET ? 3 : GRIPS.indexOf(G));

const OPEN_TICKS = 90, SHUT_OVER = 6, SHUT_TICKS = 240, GRACE = 12, AFTER = 60;
// the carry: from CARRY_FROM ticks after the shut, CARRY_M sideways in CARRY_TICKS, stands CARRY_TICKS, back in CARRY_TICKS
const CARRY_FROM = 30, CARRY_TICKS = 30, CARRY_M = 0.2;
const easeBoth = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
/** How far along the carry the asked wrist is, 0 to 1, `n` ticks after the hand is whole shut. */
const carried = (n: number): number => (n <= CARRY_FROM ? 0 : n <= CARRY_FROM + CARRY_TICKS ? easeBoth((n - CARRY_FROM) / CARRY_TICKS) : n <= CARRY_FROM + 2 * CARRY_TICKS ? 1 : 1 - easeBoth((n - CARRY_FROM - 2 * CARRY_TICKS) / CARRY_TICKS));
interface How { shutOver?: number; carry?: boolean }
interface Run { falls: string[]; tookAt: number; letAt: number; longest: number; pinchOpen: [number, number]; pinchShut: [number, number]; fistOpen: [number, number]; fistShut: [number, number]; indexOut: number; dropped: number; takenOpen: number; held: [number, number, number]; let: boolean; dropsSlow: number; dropsFast: number; fastTicks: number; slow1: number; slow3: number; slowBoth: number }
const played = (L: Lengths, N: Noise, G: Grip, seed: number, how: How = {}): Run => {
  const shutOver = how.shutOver ?? SHUT_OVER;
  const bench = handsBench({ seed: 6208 });
  bench.world.ui.screen = "seated";
  let thing: ThingShape | null = null;
  const port: TablePort = {
    ...bench.table.port,
    near: (w, at, r, side) => (thing ? [thing] : bench.table.port.near(w, at, r, side)),
    shape: (w, id) => (thing && id === THING_ID ? thing : bench.table.port.shape(w, id)),
  };
  const hands = handsSystem(port);
  hands.init?.(bench.world, bench.engine.ctx);
  const left = restPose("left", config);
  const laid = G.lay(L);
  const shut = G.shutFor?.(L) ?? G.shut;
  // (the first build's cells draw as they did; a drift, a one-tick shut and a carry each draw apart)
  // (the third build's cells, a grown length or the fist at the card, draw apart again)
  const g = rng(seed * 7919 + lengthNo(L) * 101 + (N.tau ? 4 + DRIFTS.indexOf(N) : NOISES.indexOf(N)) * 11 + gripNo(G) + (how.shutOver !== undefined ? 1000003 : 0) + (how.carry ? 2000003 : 0) + (GROWN.includes(L) || G === FIST_AT_CARD ? 3000017 : 0) + (RESHAPED.includes(L) ? 4000037 : 0));
  const noisy = noiseOf(N, g, bench.engine.ctx.clock.tickHz);
  let along = 0;
  const wristNow = (): Pose => ({ p: [laid.wrist.p[0] + along * CARRY_M, laid.wrist.p[1], laid.wrist.p[2]], q: laid.wrist.q });
  let last: HandInput = { tracked: true, wrist: laid.wrist, pinch: 0, curl: CURLS.open, joints: null };
  const inputs = (tick: number, closed: number): Inputs => {
    const model = jointsOf("right", wristNow(), mix(0, shut.pinch, closed), CURLS.open.map((c, i) => mix(c, shut.curl[i]!, closed)) as FiveFingers);
    last = trackedHand("right", noisy(relaid(model, L)), last);
    return { tick, head: HEAD, hands: { left: { tracked: true, wrist: { p: left.p, q: left.q }, pinch: 0, curl: left.curl, joints: null }, right: last }, presses: [] };
  };
  const held = () => bench.world.hands.right.holds === THING_ID;
  const span = (): [number, number] => [Infinity, -Infinity];
  const see = (s: [number, number], v: number) => { s[0] = Math.min(s[0], v); s[1] = Math.max(s[1], v); };
  const r: Run = { falls: [], tookAt: -1, letAt: -1, longest: 0, pinchOpen: span(), pinchShut: span(), fistOpen: span(), fistShut: span(), indexOut: NaN, dropped: 0, takenOpen: 0, held: [0, 0, 0], let: false, dropsSlow: 0, dropsFast: 0, fastTicks: 0, slow1: 0, slow3: 0, slowBoth: 0 };
  let tick = 0;
  for (; tick < 40; tick++) hands.step?.(bench.world, inputs(tick, 0), tick, bench.engine.ctx);
  thing = laid.thing;
  // open at the thing
  for (let i = 0; i < OPEN_TICKS; i++, tick++) {
    hands.step?.(bench.world, inputs(tick, 0), tick, bench.engine.ctx);
    see(r.pinchOpen, last.pinch); see(r.fistOpen, fistOf(last.curl));
    if (held()) { r.takenOpen++; r.held[0]++; }
  }
  // shut over `shutOver` ticks, then shut; `tookAt` is the tick of the closing on which the thing is first held
  let stretch = 0;
  // (the palm's speed as system.ts reads it: the tracked wrist's palm point, from the tick before, x, y and z)
  const palmOf = (): Vec3 => toRoom(last.wrist, palmPointLocal("right"));
  let palmWas = palmOf(), heldWas = held();
  const palms: Vec3[] = [palmWas];
  for (let i = 1; i <= shutOver + SHUT_TICKS; i++, tick++) {
    if (how.carry) {
      along = carried(i - shutOver);
      // the made thing goes with the asked wrist, as a held thing does (and on a tick it is dropped too: the kinder reading)
      thing = { ...laid.thing, p: [laid.thing.p[0] + along * CARRY_M, laid.thing.p[1], laid.thing.p[2]] };
    }
    hands.step?.(bench.world, inputs(tick, Math.min(1, i / shutOver)), tick, bench.engine.ctx);
    if (i >= shutOver) { see(r.pinchShut, last.pinch); see(r.fistShut, fistOf(last.curl)); }
    if (i === shutOver && last.joints) {
      const tip = jointPlace(last.joints, JOINT["index-finger-tip"]), palm = toRoom(last.wrist, palmPointLocal("right"));
      r.indexOut = Math.hypot(tip[0] - palm[0], tip[1] - palm[1], tip[2] - palm[2]);
    }
    const palmNow = palmOf();
    const fast = Math.hypot(palmNow[0] - palmWas[0], palmNow[1] - palmWas[1], palmNow[2] - palmWas[2]) * bench.engine.ctx.clock.tickHz >= handsTuning.carryMetresPerSecond;
    palmWas = palmNow;
    palms.push(palmNow);
    if (i > shutOver && palms.length >= 4) {
      const was3 = palms[palms.length - 4]!;
      const over3 = (Math.hypot(palmNow[0] - was3[0], palmNow[1] - was3[1], palmNow[2] - was3[2]) * bench.engine.ctx.clock.tickHz) / 3 < handsTuning.carryMetresPerSecond;
      if (!fast) r.slow1++;
      if (over3) r.slow3++;
      if (!fast && over3) r.slowBoth++;
    }
    if (i > shutOver && fast) r.fastTicks++;
    if (i > shutOver && heldWas && !held()) { if (fast) r.dropsFast++; else r.dropsSlow++; }
    heldWas = held();
    if (r.tookAt < 0 && held()) r.tookAt = i;
    if (held()) r.held[1]++;
    if (r.tookAt >= 0 && i > shutOver && !held()) { r.dropped++; stretch++; r.longest = Math.max(r.longest, stretch); } else stretch = 0;
  }
  along = 0;
  if (how.carry) thing = laid.thing;
  const heldAtOpening = held();
  // opens over SHUT_OVER ticks, then open
  for (let i = 1; i <= SHUT_OVER + AFTER; i++, tick++) {
    hands.step?.(bench.world, inputs(tick, 1 - Math.min(1, i / SHUT_OVER)), tick, bench.engine.ctx);
    if (heldAtOpening && !r.let && !held()) { r.let = true; r.letAt = i - SHUT_OVER; }
    if (i > SHUT_OVER + GRACE && held()) r.takenOpen++;
    if (held()) r.held[2]++;
  }
  hands.dispose();
  if (G.takesNone) {
    // F5: the thing is held on any tick (the three stretches named apart: open before, from the shut, on and after the opening)
    if (r.held[0] + r.held[1] + r.held[2] > 0) r.falls.push(`F5 the card held: ${r.held[0]} ticks open before, ${r.held[1]} of ${shutOver + SHUT_TICKS} ticks from the shut${r.tookAt >= 0 ? ` (first on tick ${r.tookAt} of the closing)` : ""}, ${r.held[2]} ticks on and after the opening`);
    return r;
  }
  if (r.tookAt < 0 || r.tookAt > shutOver + GRACE) r.falls.push(r.tookAt < 0 ? "F1 not taken" : `F1 taken late, tick ${r.tookAt - shutOver} after shut`);
  if (r.dropped > 0) r.falls.push(`F2 dropped, ${r.dropped} of ${SHUT_TICKS} ticks, longest stretch ${r.longest}`);
  if (r.takenOpen > 0) r.falls.push(`F3 taken open, ${r.takenOpen} ticks`);
  if (heldAtOpening && (!r.let || r.letAt > GRACE)) r.falls.push(!r.let ? "F4 not let go" : `F4 let go late, tick ${r.letAt} after open`);
  return r;
};

const f2 = (s: [number, number]) => `${s[0].toFixed(2)} to ${s[1].toFixed(2)}`;
/** One cell's runs, printed; the falls come back named. */
const cell = (L: Lengths, N: Noise, G: Grip, how: How = {}): string[] => {
  const way = `${how.shutOver !== undefined ? `shut in ${how.shutOver} tick` : "shut over 6 ticks"}${how.carry ? ", carried" : ""}`;
  const wrong: string[] = [];
  for (const seed of N.m === 0 ? [0] : SEEDS) {
    const r = played(L, N, G, seed, how);
    console.log(`[tracked-made] ${L.name} | ${N.name} | ${G.name} | ${way} | seed ${seed}: pinch open ${f2(r.pinchOpen)}, shut ${f2(r.pinchShut)}; last three fingers open ${f2(r.fistOpen)}, shut ${f2(r.fistShut)}; index end ${(r.indexOut * 1000).toFixed(1)} mm from the palm's middle at the shut; took ${r.tookAt < 0 ? "never" : `on tick ${r.tookAt} of the closing (whole shut on tick ${how.shutOver ?? SHUT_OVER})`}, let go ${!r.let ? "never" : `tick ${r.letAt}`}; ${r.falls.length ? "FALLS: " + r.falls.join("; ") : "no fall"}`);
    console.log(`[tracked-made+] ${L.name} | ${N.name} | ${G.name} | ${way} | seed ${seed}: drops begun on a slow tick ${r.dropsSlow}, on a fast tick ${r.dropsFast}; the palm read at ${handsTuning.carryMetresPerSecond} m/s or over on ${r.fastTicks} of ${SHUT_TICKS} shut ticks`);
    console.log(`[tracked-made++] ${L.name} | ${N.name} | ${G.name} | ${way} | seed ${seed}: of ${SHUT_TICKS} shut ticks the palm reads under ${handsTuning.carryMetresPerSecond} m/s by its way over 1 tick on ${r.slow1}, over 3 ticks on ${r.slow3}, by both on ${r.slowBoth}`);
    for (const f of r.falls) wrong.push(`${L.name} | ${N.name} | ${G.name} | ${way} | seed ${seed}: ${f}`);
  }
  return wrong;
};
const over = (Ls: Lengths[], Ns: Noise[], how: How = {}, Gs: Grip[] = GRIPS): string[] => Ls.flatMap((L) => Ns.flatMap((N) => Gs.flatMap((G) => cell(L, N, G, how))));
const [L0, L1, L2, L3] = LENGTHS as [Lengths, Lengths, Lengths, Lengths];
const [L4, L5, L6] = GROWN as [Lengths, Lengths, Lengths];
const [N0, N1, N2, N3] = NOISES as [Noise, Noise, Noise, Noise];
const [D1, D2, D3] = DRIFTS as [Noise, Noise, Noise];

describe("a tracked hand that is not the model's hand: other bone lengths, and noise from tick to tick (ruling B6208 (5))", () => {
  // (the fifth build's search, once for each hand, before any test runs: no test's time holds it)
  for (const L of [L0, ...RESHAPED]) padsOf(L);
  it("(TM1) the control, the model's lengths and no noise: a pinch takes the card, a fist the glass, each is held 240 ticks and let go", () => {
    expect(handsTuning.grabPinch).toBeGreaterThan(handsTuning.releasePinch);
    expect(over([L0], [N0])).toEqual([]);
  });
  it("(TM2) lengths alone: every bone x 0.88, every bone x 1.12, thumb x 0.90 with fingers x 1.10", () => {
    expect(over([L1, L2, L3], [N0])).toEqual([]);
  });
  it("(TM3) noise alone on the model's lengths: 1 mm and 1 degree, 3 mm and 3 degrees, four seeds", () => {
    expect(over([L0], [N1, N2])).toEqual([]);
  });
  for (const L of [L1, L2, L3])
    it(`(TM4) lengths with noise, ${L.name}: 1 mm and 1 degree, 3 mm and 3 degrees, four seeds`, () => {
      expect(over([L], [N1, N2])).toEqual([]);
    });
  for (const L of LENGTHS)
    it(`(TM5) the figures STATED for a headset laid on white, 11 mm and 9.6 degrees, ${L.name}, four seeds`, () => {
      expect(over([L], [N3])).toEqual([]);
    });
  // ---- the second build ----
  it("(TM6) shut in ONE tick, no noise: the four lengths, both grips", () => {
    expect(over(LENGTHS, [N0], { shutOver: 1 })).toEqual([]);
  });
  it("(TM7) carried while shut, 0.20 m sideways in 30 ticks and back: the four lengths, no noise, 1 mm and 1 degree, 3 mm and 3 degrees", () => {
    expect(over(LENGTHS, [N0, N1, N2], { carry: true })).toEqual([]);
  });
  it("(TM8) carried while shut with the figures STATED for a headset laid on white, 11 mm and 9.6 degrees", () => {
    expect(over(LENGTHS, [N3], { carry: true })).toEqual([]);
  });
  it("(TM9) an error that drifts (it stays 0.5 s), the hand still: 1 mm and 1 degree, 3 mm and 3 degrees", () => {
    expect(over(LENGTHS, [D1, D2])).toEqual([]);
  });
  it("(TM10) an error that drifts at the figures STATED for a headset, 11 mm and 9.6 degrees, the hand still", () => {
    expect(over(LENGTHS, [D3])).toEqual([]);
  });
  // ---- the third build ----
  it("(TM11) grown lengths alone, every bone x 1.17, x 1.24, x 1.33, no noise: both grips, shut over 6 ticks", () => {
    expect(over(GROWN, [N0])).toEqual([]);
  });
  for (const L of [L4, L5, L6])
    it(`(TM12) grown lengths with noise, ${L.name}: 1 mm and 1 degree, 3 mm and 3 degrees, four seeds`, () => {
      expect(over([L], [N1, N2])).toEqual([]);
    });
  it("(TM13) a WHOLE FIST at the card out of the fan, shut in ONE tick, no noise, the seven lengths: the card is taken on no tick", () => {
    expect(over(ALL_LENGTHS, [N0], { shutOver: 1 }, [FIST_AT_CARD])).toEqual([]);
  });
  for (const L of [L4, L5, L6])
    it(`(TM14) the figures STATED for a headset laid on white, 11 mm and 9.6 degrees, ${L.name}, four seeds`, () => {
      expect(over([L], [N3])).toEqual([]);
    });
  it("(TM15) grown lengths shut in ONE tick, no noise: both grips", () => {
    expect(over(GROWN, [N0], { shutOver: 1 })).toEqual([]);
  });
  // ---- the fourth build: the palm kept, the fingers longer ----
  it("(TM16) the palm kept and the fingers x 1.22, x 1.34, x 1.46, the thumb kept or grown with them, no noise: both grips, shut over 6 ticks", () => {
    expect(over(RESHAPED, [N0])).toEqual([]);
  });
  for (const L of RESHAPED)
    it(`(TM17) the palm kept and the fingers longer, with noise, ${L.name}: 1 mm and 1 degree, 3 mm and 3 degrees, four seeds`, () => {
      expect(over([L], [N1, N2])).toEqual([]);
    });
  it("(TM18) a WHOLE FIST at the card out of the fan, shut in ONE tick, no noise, the palm kept and the fingers longer: the card is taken on no tick", () => {
    expect(over(RESHAPED, [N0], { shutOver: 1 }, [FIST_AT_CARD])).toEqual([]);
  });
  for (const L of RESHAPED)
    it(`(TM19) the figures STATED for a headset laid on white, 11 mm and 9.6 degrees, ${L.name}, four seeds`, () => {
      expect(over([L], [N3])).toEqual([]);
    });
  it("(TM20) the palm kept and the fingers longer, shut in ONE tick, no noise: both grips", () => {
    expect(over(RESHAPED, [N0], { shutOver: 1 })).toEqual([]);
  });
  // ---- the fifth build: the made hand shuts until its own pads meet (a choice of how a made hand closes) ----
  it("(TM21) the pinch that shuts until the made hand's own pads meet, no noise, shut over 6 ticks: the control (the model's lengths) and the six hands with longer fingers", () => {
    for (const L of [L0, ...RESHAPED]) padsLine(L);
    expect(over([L0, ...RESHAPED], [N0], {}, [PADS_MEET])).toEqual([]);
  });
  for (const L of RESHAPED)
    it(`(TM22) the pinch that shuts until the pads meet, with noise, ${L.name}: 1 mm and 1 degree, 3 mm and 3 degrees, four seeds`, () => {
      expect(over([L], [N1, N2], {}, [PADS_MEET])).toEqual([]);
    });
  for (const L of RESHAPED)
    it(`(TM23) the pinch that shuts until the pads meet, the figures STATED for a headset laid on white, 11 mm and 9.6 degrees, ${L.name}, four seeds`, () => {
      expect(over([L], [N3], {}, [PADS_MEET])).toEqual([]);
    });
  it("(TM24) the pinch that shuts until the pads meet, shut in ONE tick, no noise: the control and the six hands with longer fingers", () => {
    expect(over([L0, ...RESHAPED], [N0], { shutOver: 1 }, [PADS_MEET])).toEqual([]);
  });
});
