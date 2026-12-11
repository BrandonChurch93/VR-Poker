// A TRACKED HAND THAT IS NOT THE MODEL'S HAND (the lead's B6208 (5), Dec 11, 2026).
//
// Every other row that names the tracked source feeds it joints made by the hands' own jointsOf: the model's hand
// said again as 25 joints, with no noise. This row feeds trackedHand a MADE hand: the model's joints laid again
// from the wrist outward with each bone's length multiplied, and each joint moved and turned by a draw of its own
// on every tick. It is a made hand, not a headset: what a tracked hand in a headset does stays UNKNOWN.
// Words, bars and forecast: pipeline/look/bench/hands_tools/TRACKED_MADE_HAND_ROW.md (pushed before this file).
// A red here is a found fault by name. No line of the hands' source is changed for it.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FiveFingers, HandInput, Inputs, Pose, Quat, Vec3 } from "../src/core/world";
import { handsBench, handsSystem, handsTuning, jointsOf, trackedHand } from "../src/hands";
import { add, qMul, rot, scale, sub, toRoom } from "../src/hands/math";
import { CURLS, graspPose, restPose } from "../src/hands/poses";
import type { TablePort, ThingShape } from "../src/hands/port";
import { JOINT, jointPlace, palmPointLocal } from "../src/hands/skeleton";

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
interface Noise { name: string; m: number; deg: number }
const NOISES: Noise[] = [
  { name: "N0 none", m: 0, deg: 0 },
  { name: "N1 1 mm, 1 deg", m: 0.001, deg: 1 },
  { name: "N2 3 mm, 3 deg", m: 0.003, deg: 3 },
  { name: "N3 11 mm, 9.6 deg", m: 0.011, deg: 9.6 },
];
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
/** Each joint moved and turned by its own draw. */
const noisy = (joints: readonly number[], N: Noise, g: () => number): number[] => {
  if (N.m === 0 && N.deg === 0) return [...joints];
  const out = [...joints];
  const sdM = N.m / MEAN_OF_3, sdR = ((N.deg * Math.PI) / 180) / MEAN_OF_3;
  for (let j = 0; j < 25; j++) {
    const o = j * 7;
    out[o] += g() * sdM; out[o + 1] += g() * sdM; out[o + 2] += g() * sdM;
    const v: Vec3 = [g() * sdR, g() * sdR, g() * sdR];
    const ang = Math.hypot(v[0], v[1], v[2]);
    const s = ang > 1e-12 ? Math.sin(ang / 2) / ang : 0.5;
    const turn: Quat = [v[0] * s, v[1] * s, v[2] * s, Math.cos(ang / 2)];
    const q = qMul(turn, [out[o + 3], out[o + 4], out[o + 5], out[o + 6]] as Quat);
    out[o + 3] = q[0]; out[o + 4] = q[1]; out[o + 5] = q[2]; out[o + 6] = q[3];
  }
  return out;
};

// ---- the two grips ----
interface Grip {
  name: string;
  shut: { pinch: number; curl: FiveFingers };
  /** The wrist asked, and the thing laid for a made hand of these lengths (its own finger ends or palm on it). */
  lay: (L: Lengths) => { wrist: Pose; thing: ThingShape };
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

const OPEN_TICKS = 90, SHUT_OVER = 6, SHUT_TICKS = 240, GRACE = 12, AFTER = 60;
interface Run { falls: string[]; tookAt: number; letAt: number; pinchOpen: [number, number]; pinchShut: [number, number]; fistOpen: [number, number]; fistShut: [number, number]; indexOut: number; dropped: number; takenOpen: number }
const played = (L: Lengths, N: Noise, G: Grip, seed: number): Run => {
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
  const g = rng(seed * 7919 + LENGTHS.indexOf(L) * 101 + NOISES.indexOf(N) * 11 + GRIPS.indexOf(G));
  let last: HandInput = { tracked: true, wrist: laid.wrist, pinch: 0, curl: CURLS.open, joints: null };
  const inputs = (tick: number, closed: number): Inputs => {
    const model = jointsOf("right", laid.wrist, mix(0, G.shut.pinch, closed), CURLS.open.map((c, i) => mix(c, G.shut.curl[i]!, closed)) as FiveFingers);
    last = trackedHand("right", noisy(relaid(model, L), N, g), last);
    return { tick, head: HEAD, hands: { left: { tracked: true, wrist: { p: left.p, q: left.q }, pinch: 0, curl: left.curl, joints: null }, right: last }, presses: [] };
  };
  const held = () => bench.world.hands.right.holds === THING_ID;
  const span = (): [number, number] => [Infinity, -Infinity];
  const see = (s: [number, number], v: number) => { s[0] = Math.min(s[0], v); s[1] = Math.max(s[1], v); };
  const r: Run = { falls: [], tookAt: -1, letAt: -1, pinchOpen: span(), pinchShut: span(), fistOpen: span(), fistShut: span(), indexOut: NaN, dropped: 0, takenOpen: 0 };
  let tick = 0;
  for (; tick < 40; tick++) hands.step?.(bench.world, inputs(tick, 0), tick, bench.engine.ctx);
  thing = laid.thing;
  // open at the thing
  for (let i = 0; i < OPEN_TICKS; i++, tick++) {
    hands.step?.(bench.world, inputs(tick, 0), tick, bench.engine.ctx);
    see(r.pinchOpen, last.pinch); see(r.fistOpen, fistOf(last.curl));
    if (held()) r.takenOpen++;
  }
  // shut over SHUT_OVER ticks, then shut
  for (let i = 1; i <= SHUT_OVER + SHUT_TICKS; i++, tick++) {
    hands.step?.(bench.world, inputs(tick, Math.min(1, i / SHUT_OVER)), tick, bench.engine.ctx);
    if (i >= SHUT_OVER) { see(r.pinchShut, last.pinch); see(r.fistShut, fistOf(last.curl)); }
    if (i === SHUT_OVER && last.joints) {
      const tip = jointPlace(last.joints, JOINT["index-finger-tip"]), palm = toRoom(last.wrist, palmPointLocal("right"));
      r.indexOut = Math.hypot(tip[0] - palm[0], tip[1] - palm[1], tip[2] - palm[2]);
    }
    if (r.tookAt < 0 && held()) r.tookAt = i - SHUT_OVER;
    else if (r.tookAt >= 0 && !held()) r.dropped++;
  }
  const heldAtOpening = held();
  // opens over SHUT_OVER ticks, then open
  for (let i = 1; i <= SHUT_OVER + AFTER; i++, tick++) {
    hands.step?.(bench.world, inputs(tick, 1 - Math.min(1, i / SHUT_OVER)), tick, bench.engine.ctx);
    if (heldAtOpening && r.letAt < 0 && !held()) r.letAt = i - SHUT_OVER;
    if (i > SHUT_OVER + GRACE && held()) r.takenOpen++;
  }
  hands.dispose();
  if (r.tookAt < 0 || r.tookAt > GRACE) r.falls.push(r.tookAt < 0 ? "F1 not taken" : `F1 taken late, tick ${r.tookAt} after shut`);
  if (r.dropped > 0) r.falls.push(`F2 dropped, ${r.dropped} of ${SHUT_TICKS} ticks`);
  if (r.takenOpen > 0) r.falls.push(`F3 taken open, ${r.takenOpen} ticks`);
  if (heldAtOpening && (r.letAt < 0 || r.letAt > GRACE)) r.falls.push(r.letAt < 0 ? "F4 not let go" : `F4 let go late, tick ${r.letAt} after open`);
  return r;
};

const f2 = (s: [number, number]) => `${s[0].toFixed(2)} to ${s[1].toFixed(2)}`;
/** One cell's runs, printed; the falls come back named. */
const cell = (L: Lengths, N: Noise, G: Grip): string[] => {
  const wrong: string[] = [];
  for (const seed of N.m === 0 ? [0] : SEEDS) {
    const r = played(L, N, G, seed);
    console.log(`[tracked-made] ${L.name} | ${N.name} | ${G.name} | seed ${seed}: pinch open ${f2(r.pinchOpen)}, shut ${f2(r.pinchShut)}; last three fingers open ${f2(r.fistOpen)}, shut ${f2(r.fistShut)}; index end ${(r.indexOut * 1000).toFixed(1)} mm from the palm's middle at the shut; took ${r.tookAt < 0 ? "never" : `tick ${r.tookAt}`}, let go ${r.letAt < 0 ? "never" : `tick ${r.letAt}`}; ${r.falls.length ? "FALLS: " + r.falls.join("; ") : "no fall"}`);
    for (const f of r.falls) wrong.push(`${L.name} | ${N.name} | ${G.name} | seed ${seed}: ${f}`);
  }
  return wrong;
};
const over = (Ls: Lengths[], Ns: Noise[], Gs: Grip[] = GRIPS): string[] => Ls.flatMap((L) => Ns.flatMap((N) => Gs.flatMap((G) => cell(L, N, G))));
const [L0, L1, L2, L3] = LENGTHS as [Lengths, Lengths, Lengths, Lengths];
const [N0, N1, N2, N3] = NOISES as [Noise, Noise, Noise, Noise];

describe("a tracked hand that is not the model's hand: other bone lengths, and noise from tick to tick (ruling B6208 (5))", () => {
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
});
