// B1428 (3): Sal's take-off palm keeps to the live thing from +156 to away (<= 10 mm from its hold
// in all 20 cases) and no step of the palm exceeds 60 mm/tick (B528) across the full 228-tick clip
// or on pre-touch abort rewind.
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import { BOUGHT, kindOf, type Kind } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { serveStart } from "../src/scenes/table/bought";
import { TAKE_OFF_TICKS, makeTakeOffTracker, takeOffPlanAtAge } from "../src/scenes/sal/built/takeoff";

const REST_SHOULDER = {
  L: [0.3312, 1.015, -0.8517] as Vec3,
  R: [-0.3348, 1.015, -0.8504] as Vec3,
};
const REST_HOLD = {
  L: [0.27, 0.8, -0.52] as Vec3,
  R: [-0.27, 0.8, -0.52] as Vec3,
};
const PALM_REACH_M = 0.6577;

const TAKE_WAY = {
  liftTicks: 60,
  upTicks: 76,
  railTicks: 136,
  clearTicks: 146,
  outTicks: 156,
  dropTicks: 176,
  awayTicks: 196,
  underOverFeltM: 0.1,
  out: [0.46, 0.04, -0.62] as Vec3,
  drop: [0.43, -0.17, -0.6] as Vec3,
  under: [0.31, -0.19, -0.49] as Vec3,
  edgeClearM: 0.01,
  underTopM: 0.08,
};

const smooth = (u: number): number => {
  const x = u <= 0 ? 0 : u >= 1 ? 1 : u;
  return x * x * (3 - 2 * x);
};
const mix = (a: Vec3, b: Vec3, u: number): Vec3 => [
  a[0] + (b[0] - a[0]) * u,
  a[1] + (b[1] - a[1]) * u,
  a[2] + (b[2] - a[2]) * u,
];
const mm = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;

const takeHoldOffset = (kind: Kind, side: 1 | -1): Vec3 => {
  const half = kind.size[0] / 2;
  const off = half + (half >= 0.029 ? 0.02 : 0.015);
  return [side * off * 0.85, 0, -off * 0.5];
};

const takeWayPoints = (kind: Kind, rest: Vec3, level: number, side: 1 | -1): [number, Vec3][] => {
  const reach = kind.shape === "disc" ? kind.size[0] / 2 : Math.hypot(kind.size[0] / 2, kind.size[2] / 2);
  const half = kind.size[1] / 2;
  const rawStart = serveStart(kind);
  const start: Vec3 = [Math.abs(rawStart[0]) * side, rawStart[1], rawStart[2]];
  const off = takeHoldOffset(kind, side);
  const flat = (p: Vec3): [number, number] => [side * p[0] - off[0], p[2] - off[2]];
  const beside = (p: Vec3): [number, number] => {
    const c = flat(p);
    const far = Math.hypot(c[0], c[1]);
    const least = TABLE.radius + reach + TAKE_WAY.edgeClearM;
    return far >= least || far < 1e-9 ? c : [(c[0] * least) / far, (c[1] * least) / far];
  };
  const out = beside(TAKE_WAY.out);
  const drop = beside(TAKE_WAY.drop);
  const under = flat(TAKE_WAY.under);
  const low = (y: number): number => Math.min(TABLE.feltY + y, TABLE.feltY - TAKE_WAY.underTopM - half);
  return [
    [TAKE_WAY.liftTicks, [rest[0], rest[1], rest[2]]],
    [TAKE_WAY.upTicks, [rest[0], level, rest[2]]],
    [TAKE_WAY.railTicks, [start[0], level, start[2]]],
    [TAKE_WAY.clearTicks, [out[0], level, out[1]]],
    [TAKE_WAY.outTicks, [out[0], Math.min(level, TABLE.feltY + TAKE_WAY.out[1]), out[1]]],
    [TAKE_WAY.dropTicks, [drop[0], low(TAKE_WAY.drop[1]), drop[1]]],
    [TAKE_WAY.awayTicks, [under[0], low(TAKE_WAY.under[1]), under[1]]],
  ];
};

const takeWayAt = (pts: readonly [number, Vec3][], age: number): Vec3 => {
  const first = pts[0]!;
  if (!(age > first[0])) return [first[1][0], first[1][1], first[1][2]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (age <= b[0]) return mix(a[1], b[1], smooth((age - a[0]) / (b[0] - a[0])));
  }
  const last = pts[pts.length - 1]![1];
  return [last[0], last[1], last[2]];
};

const CASES: readonly { label: string; kind: string }[] = [
  ...Object.entries(BOUGHT).map(([label, v]) => ({ label, kind: v.kind })),
  { label: "cigar_box", kind: "cigar_box" },
  { label: "ashtray", kind: "ashtray" },
];

describe("B1428 (3): Sal's take-off palm keeps to the thing from +156 to away", () => {
  it("keeps palm within 10 mm of the thing's hold (+60..+195) and <= 60 mm/tick across all 20 cases", () => {
    expect(CASES.length).toBe(20);
    let worstFrom156Mm = 0;
    let worstTo155Mm = 0;
    let worstStepMm = 0;
    let rocket156Mm = 0;

    for (let i = 0; i < CASES.length; i++) {
      const { label, kind: kindName } = CASES[i]!;
      const k = kindOf(kindName);
      const sideNum: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const rest: Vec3 = [sideNum * 0.16, TABLE.feltY + k.size[1] / 2, -0.26];
      const level = TABLE.feltY + TAKE_WAY.underOverFeltM + k.size[1] / 2;
      const pts = takeWayPoints(k, rest, level, sideNum);
      const off = takeHoldOffset(k, sideNum);

      const tracker = makeTakeOffTracker();
      const thing: Thing = {
        id: `take_${label}`,
        kind: kindName,
        where: "table",
        p: [...rest],
        q: [0, 0, 0, 1],
        v: [0, 0, 0],
        w: [0, 0, 0],
        asleep: true,
        heldBy: null,
        owner: null,
        data: {},
      };

      let prevTarget: Vec3 | null = null;
      for (let age = 0; age < TAKE_OFF_TICKS.rest; age++) {
        if (age >= TAKE_WAY.liftTicks && age < TAKE_WAY.awayTicks) {
          thing.p = takeWayAt(pts, age);
          thing.where = "table";
        } else if (age >= TAKE_WAY.awayTicks) {
          thing.where = "away";
        }

        const plan = tracker.planAt({ thing: thing.id, since: 100 }, [thing], 100 + age, REST_SHOULDER, REST_HOLD, PALM_REACH_M);
        expect(plan, `${label} age=${age}`).not.toBeNull();
        if (!plan) continue;

        if (prevTarget) {
          const stepMm = mm(plan.target, prevTarget);
          worstStepMm = Math.max(worstStepMm, stepMm);
          expect(stepMm, `${label} step at age=${age}`).toBeLessThanOrEqual(60);
        }
        prevTarget = [...plan.target];

        if (age > TAKE_WAY.liftTicks && age < TAKE_WAY.awayTicks && mm(thing.p, rest) > 5) {
          const want: Vec3 = [thing.p[0] + off[0], thing.p[1], thing.p[2] + off[2]];
          const dMm = mm(plan.target, want);
          if (age < TAKE_OFF_TICKS.railOut) {
            worstTo155Mm = Math.max(worstTo155Mm, dMm);
          } else {
            worstFrom156Mm = Math.max(worstFrom156Mm, dMm);
            if (kindName === "bottle_rocket" && age === TAKE_OFF_TICKS.railOut) rocket156Mm = dMm;
          }
          expect(dMm, `${label} hold diff at age=${age}`).toBeLessThanOrEqual(10);
        }
      }
    }

    expect(rocket156Mm).toBeLessThanOrEqual(0.01);
    expect(worstFrom156Mm).toBeLessThanOrEqual(10);
    expect(worstTo155Mm).toBeLessThanOrEqual(10);
    expect(worstStepMm).toBeLessThanOrEqual(60);
  });

  it("follows the table's current take-off even before the first five millimetres of lift", () => {
    const kind = "clippers";
    const rest: Vec3 = [0.21, TABLE.feltY + kindOf(kind).size[1] / 2, 0.13];
    const since = 913;
    const thing: Thing = {
      id: "bought.1", kind, where: "table", p: [...rest], q: [0, 0, 0, 1],
      v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, owner: null,
      data: { takeSince: since, takeX: rest[0], takeY: rest[1], takeZ: rest[2] },
    };
    const tracker = makeTakeOffTracker();
    const planAt = (age: number) => tracker.planAt(
      { thing: thing.id, since }, [thing], since + age, REST_SHOULDER, REST_HOLD, PALM_REACH_M,
    )!;
    const atTouch = planAt(59).target;
    for (const [step, rise] of [0, 0, 0.001, 0.0048, 0.006].entries()) {
      thing.where = rise === 0 ? "table" : "air";
      thing.p = [rest[0], rest[1] + rise, rest[2]];
      const plan = planAt(60 + step);
      expect(plan.grip?.thingCenter).toEqual(thing.p);
      expect(plan.target[1] - atTouch[1]).toBeCloseTo(rise, 10);
    }
  });

  it("preserves standalone fallback places (out, drop, under) when liveThing is null", () => {
    const snap = {
      thingId: "x",
      since: 0,
      kindName: "lighter",
      side: "L" as const,
      restP: [0.2, TABLE.feltY + 0.01, -0.2] as Vec3,
      restQ: [0, 0, 0, 1] as [number, number, number, number],
      lastAge: 0,
    };
    const at = (age: number) => takeOffPlanAtAge(snap, null, age, REST_SHOULDER, REST_HOLD, PALM_REACH_M)!.target;
    const room = (p: Vec3): Vec3 => [p[0], TABLE.feltY + p[1], p[2]];
    expect(mm(at(156), room(TAKE_WAY.out))).toBeLessThan(1e-6);
    expect(mm(at(176), room(TAKE_WAY.drop))).toBeLessThan(1e-6);
    expect(mm(at(195.999999), room(TAKE_WAY.under))).toBeLessThan(1e-3);
  });

  it("rewinds smoothly to rest at <= 60 mm/tick on pre-touch abort", () => {
    const tracker = makeTakeOffTracker();
    const thing: Thing = {
      id: "abort_die",
      kind: "die",
      where: "table",
      p: [0.16, TABLE.feltY + 0.008, -0.26],
      q: [0, 0, 0, 1],
      v: [0, 0, 0],
      w: [0, 0, 0],
      asleep: true,
      heldBy: null,
      owner: null,
      data: {},
    };
    let prev: Vec3 | null = null;
    for (let age = 0; age < 32; age++) {
      const plan = tracker.planAt({ thing: thing.id, since: 10 }, [thing], 10 + age, REST_SHOULDER, REST_HOLD, PALM_REACH_M)!;
      if (prev) expect(mm(plan.target, prev)).toBeLessThanOrEqual(60);
      prev = [...plan.target];
    }
    for (let t = 42; t <= 74; t++) {
      const plan = tracker.planAt(null, [thing], t, REST_SHOULDER, REST_HOLD, PALM_REACH_M);
      if (!plan) break;
      if (prev) expect(mm(plan.target, prev)).toBeLessThanOrEqual(60);
      prev = [...plan.target];
    }
  });
});
