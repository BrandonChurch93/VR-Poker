// A MAN'S HEAD AS DRAWN IS AN ELLIPSOID, NOT A BALL (the lead's B2948, B2951 (4)).
//
// world.men.<man>.headDrawn = { p, q, halfM }, with radiusM beside them as the least half size. Sal's half sizes
// are 0.164, 0.245 and 0.197 m (MEASURED by the shop's builder, tests/shop.drawnhead): a ball of the least of them
// stands 81 mm under his crown and 33 mm inside his nape.
//
// HELD HERE, with no night and no built man (the rows against the men as drawn are tests/hands.head-drawn.test.ts):
//   1. the ellipsoid's reading (src/hands/egg.ts) against the distance to the ellipsoid worked out the long way
//      (the nearest point of its skin, by halving), for balls of the hand's radii 30 mm inside to 30 mm outside;
//   2. the solid hand pressed PRESS_M inside the skin at the crown, at a temple and at the nape of a head turned
//      off the room's axes comes to rest with its nearest point on the skin, within WITHIN_M; and with the turn
//      and the half sizes left out of the solid (the ball of the least half size, as it was) it rests inside it;
//   3. the port: a row that carries { p, q, halfM, radiusM } gives the ellipsoid, a row that carries p and radiusM
//      alone gives a ball, and a row with neither gives the ball at world.men.<man>.head.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Quat, Vec3 } from "../src/core/world";
import { eggDepth } from "../src/hands/egg";
import { HEAD_BALL_R, headDrawnKind } from "../src/hands/head-ball";
import { qMul, rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { HAND, handPoints } from "../src/hands/skeleton";
import { keepOut } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const HALF: Vec3 = [0.164, 0.245, 0.197];
const C: Vec3 = [-0.4, 1.3, -0.7];
const PRESS_M = 0.03;
const WITHIN_M = 0.001;
const mm = (m: number): string => (m * 1000).toFixed(2);
const axisTurn = (axis: Vec3, deg: number): Quat => {
  const s = Math.sin((deg * Math.PI) / 360);
  const l = Math.hypot(axis[0], axis[1], axis[2]);
  return [(axis[0] / l) * s, (axis[1] / l) * s, (axis[2] / l) * s, Math.cos((deg * Math.PI) / 360)];
};
/** A head nodding 20 degrees and turned 35: off every one of the room's axes. */
const Q: Quat = qMul(axisTurn([0, 1, 0], 35), axisTurn([1, 0, 0], 20));
const inv = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

/** The distance from a point to the ellipsoid's skin, the long way: under 0 inside. The point in the room's axes. */
const farFromSkin = (at: Vec3): number => {
  const l = rot(inv(Q), [at[0] - C[0], at[1] - C[1], at[2] - C[2]]);
  const f = (t: number): number => {
    let s = 0;
    for (let i = 0; i < 3; i++) s += (HALF[i]! * l[i]!) ** 2 / (t + HALF[i]! ** 2) ** 2;
    return s - 1;
  };
  const inside = f(0) < 0;
  let lo = -(Math.min(...HALF) ** 2) + 1e-12;
  let hi = 0;
  if (!inside) {
    lo = 0;
    hi = Math.hypot(l[0], l[1], l[2]) * Math.max(...HALF) + 1;
  }
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  const x = [0, 1, 2].map((i) => (HALF[i]! ** 2 * l[i]!) / (t + HALF[i]! ** 2));
  const d = Math.hypot(l[0] - x[0]!, l[1] - x[1]!, l[2] - x[2]!);
  return inside ? -d : d;
};

const PLACES: { name: string; own: Vec3 }[] = [
  { name: "crown", own: [0, 1, 0] },
  { name: "temple", own: [1, 0, 0] },
  { name: "nape", own: [0, 0, -1] },
];

const offsetsOf = (q: Quat) => {
  const pts = handPoints("right", { p: [0, 0, 0], q }, 0, [0.1, 0.1, 0.1, 0.1, 0.1]);
  return [
    { d: [0, 0, 0] as Vec3, r: HAND.wristRadius },
    { d: rot(q, HAND.palmCollider), r: HAND.palmRadius },
    ...pts.tips.map((d) => ({ d, r: HAND.tipRadius })),
    ...pts.knuckles.map((d) => ({ d, r: HAND.knuckleRadius })),
  ];
};

describe("a man's head as an ellipsoid", () => {
  it("the reading of src/hands/egg.ts is the distance to the skin within 1 mm for a ball from 30 mm inside to 30 mm outside", () => {
    const out: Vec3 = [0, 0, 0];
    let worst = 0;
    let n = 0;
    for (let i = 0; i < 400; i++) {
      // directions all round, in the head's own axes
      const z = 1 - (2 * (i + 0.5)) / 400;
      const a = i * 2.399963229728653;
      const u: Vec3 = [Math.sqrt(1 - z * z) * Math.cos(a), z, Math.sqrt(1 - z * z) * Math.sin(a)];
      const k = 1 / Math.hypot(u[0] / HALF[0], u[1] / HALF[1], u[2] / HALF[2]);
      for (const off of [-0.03, -0.01, 0, 0.006, 0.02, 0.03]) {
        const own: Vec3 = [u[0] * (k + off), u[1] * (k + off), u[2] * (k + off)];
        const w = rot(Q, own);
        const at: Vec3 = [C[0] + w[0], C[1] + w[1], C[2] + w[2]];
        const far = farFromSkin(at);
        const depth = eggDepth(C, Q, HALF, at, 0.01, out);
        worst = Math.max(worst, Math.abs(0.01 - depth - far));
        expect(Math.abs(Math.hypot(out[0], out[1], out[2]) - 1)).toBeLessThan(1e-9);
        n++;
      }
    }
    console.log(`[head-egg] ${n} places round a head of half sizes ${HALF.join(", ")} m: the reading from the long way's distance, most ${mm(worst)} mm`);
    expect(worst, "the reading from the distance worked out the long way, metres").toBeLessThan(0.001);
    // a ball: the distance itself at any depth
    const R: Vec3 = [0.17, 0.17, 0.17];
    for (const far of [0.01, 0.1, 0.165, 0.3]) expect(eggDepth(C, Q, R, [C[0] + far, C[1], C[2]], 0, out)).toBeCloseTo(0.17 - far, 9);
  });

  it("the solid hand pressed 30 mm inside the skin at the crown, a temple and the nape rests on the skin within 1 mm; as a ball of the least half size it rests inside", () => {
    const wristQ: Quat = [0, 0, 0, 1];
    const offsets = offsetsOf(wristQ);
    const nearestOf = (p: Vec3): number => Math.min(...offsets.map((o) => farFromSkin([p[0] + o.d[0], p[1] + o.d[1], p[2] + o.d[2]]) - o.r));
    for (const place of PLACES) {
      const k = 1 / Math.hypot(place.own[0] / HALF[0], place.own[1] / HALF[1], place.own[2] / HALF[2]);
      const w = rot(Q, [place.own[0] * (k - PRESS_M), place.own[1] * (k - PRESS_M), place.own[2] * (k - PRESS_M)]);
      const asked: Vec3 = [C[0] + w[0], C[1] + w[1], C[2] + w[2]];
      const egg: Solid[] = [{ kind: "ball", name: "Sal.head", c: C, r: Math.min(...HALF), q: Q, half: HALF }];
      const ball: Solid[] = [{ kind: "ball", name: "Sal.head", c: C, r: Math.min(...HALF) }];
      const before = nearestOf(asked);
      const held = keepOut(asked, offsets, -10, 0, egg);
      const asBall = keepOut(asked, offsets, -10, 0, ball);
      const rest = nearestOf(held.p);
      const restBall = nearestOf(asBall.p);
      console.log(
        `[head-egg] ${place.name}: asked with the hand's nearest point ${mm(-before)} mm inside the skin; as the ellipsoid it rests ${mm(rest)} mm from the skin, held back by ${held.by?.name ?? "nothing"}; ` +
          `as a ball of ${Math.min(...HALF)} m it rests ${mm(-restBall)} mm inside the skin`,
      );
      expect(before, `${place.name}: the hand is asked inside the skin`).toBeLessThan(-0.02);
      expect(held.moved).toBe(true);
      expect(held.by?.name).toBe("Sal.head");
      expect(Math.abs(rest), `${place.name}: the hand's nearest point from the skin, metres`).toBeLessThanOrEqual(WITHIN_M);
      if (place.name !== "temple") expect(restBall, `${place.name}: as a ball it rests inside the skin`).toBeLessThan(-0.02);
    }
  });

  it("the port gives the ellipsoid for a row with p, q, halfM (at headDrawn.next where that is written); a ball for p and radiusM alone; the old ball with neither", async () => {
    await readTheList();
    const night = startNight({ preset: "night.later", seed: 1987 });
    night.engine.step(5);
    const world = night.engine.world;
    const row = world.men.Sal as unknown as { headDrawn?: unknown; head?: Vec3 };
    // the port reads a man's head only with a wrist within HEAD_GATE_M of his eyes of the layout (the lead's B3099;
    // tests/hands.head-gate.test.ts): the right wrist is put 0.3 m in front of Sal's
    const eyes = tablePort.layout(world).menEyes.Sal;
    world.hands.right.wrist = { p: [eyes[0], eyes[1], eyes[2] + 0.3], q: world.hands.right.wrist.q };
    const head = () => tablePort.solids(world).find((s) => s.name === "Sal.head") as Extract<Solid, { kind: "ball" }>;
    expect(headDrawnKind(row.headDrawn as never), "this tree's Sal writes no headDrawn of his own here, or the row below reads his").toBeDefined();
    // the row's headDrawn is put by defineProperty and its own form put back after: on a tree where it is a read
    // summed when asked (Sal's second's 80f8c892: a getter and no setter) a plain write throws
    const was = Object.getOwnPropertyDescriptor(row, "headDrawn");
    const put = (value: unknown) => Object.defineProperty(row, "headDrawn", { value, configurable: true, enumerable: true, writable: true });
    put(undefined);
    expect(head().q).toBeUndefined();
    expect(head().half).toBeUndefined();
    expect(head().r).toBe(HEAD_BALL_R.Sal);
    expect(head().c).toEqual([row.head![0], row.head![1], row.head![2]]);
    put({ p: C, radiusM: 0.164 });
    expect(headDrawnKind(row.headDrawn as never)).toBe("ball");
    expect([head().c, head().r, head().q, head().half]).toEqual([C, 0.164, undefined, undefined]);
    put({ p: C, q: [Q[0] * 2, Q[1] * 2, Q[2] * 2, Q[3] * 2], halfM: HALF, radiusM: 0.164 });
    expect(headDrawnKind(row.headDrawn as never)).toBe("egg");
    const egg = head();
    expect(egg.c).toEqual(C);
    expect(egg.r).toBe(0.164);
    expect(egg.half).toEqual(HALF);
    for (let i = 0; i < 4; i++) expect(egg.q![i]).toBeCloseTo(Q[i]!, 12);
    // the same solid handed out again, moved in place
    const same = head();
    expect(same).toBe(egg);
    expect(same.q).toBe(egg.q);
    // headDrawn.next (B2972, 2): the head one tick on is the one the hands' step reads; its half sizes are the row's
    const C2: Vec3 = [C[0] + 0.03, C[1] - 0.01, C[2] + 0.02];
    const Q2: [number, number, number, number] = [Q[3], Q[2], -Q[1], -Q[0]];
    put({ p: C, q: Q, halfM: HALF, radiusM: 0.164, next: { p: C2, q: Q2 } });
    expect(head().c).toEqual(C2);
    for (let i = 0; i < 4; i++) expect(head().q![i]).toBeCloseTo(Q2[i]!, 12);
    expect(head().half).toEqual(HALF);
    // next with a middle alone: its middle, the row's turn
    put({ p: C, q: Q, halfM: HALF, radiusM: 0.164, next: { p: C2 } });
    expect(head().c).toEqual(C2);
    for (let i = 0; i < 4; i++) expect(head().q![i]).toBeCloseTo(Q[i]!, 12);
    // next that is not a number: the row's own p and q
    put({ p: C, q: Q, halfM: HALF, radiusM: 0.164, next: { p: [NaN, 0, 0], q: Q2 } });
    expect(head().c).toEqual(C);
    for (let i = 0; i < 4; i++) expect(head().q![i]).toBeCloseTo(Q[i]!, 12);
    // a ball with next: the ball at next's middle
    put({ p: C, radiusM: 0.164, next: { p: C2 } });
    expect([head().c, head().r, head().q, head().half]).toEqual([C2, 0.164, undefined, undefined]);
    // a half size of 0, a turn that is not a number: not an ellipsoid
    put({ p: C, q: Q, halfM: [0.164, 0, 0.197], radiusM: 0.164 });
    expect(headDrawnKind(row.headDrawn as never)).toBe("ball");
    expect(head().half).toBeUndefined();
    put({ p: C, q: [NaN, 0, 0, 1], halfM: HALF, radiusM: NaN });
    expect(headDrawnKind(row.headDrawn as never)).toBeNull();
    expect(head().c).toEqual([row.head![0], row.head![1], row.head![2]]);
    if (was) Object.defineProperty(row, "headDrawn", was);
    else delete row.headDrawn;
  });
});
