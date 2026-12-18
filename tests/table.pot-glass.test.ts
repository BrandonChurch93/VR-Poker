// A bought glass can stand between Donnie's piles and the middle, including
// during the second payout of night.later 1987. Exercise the actual table
// paths, not Sal's separate drawn carry or the planner's collision test.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Vec3 } from "../src/core/world";
import { pathEnd, startPath, stepPaths } from "../src/scenes/table/cards";
import { STEPS } from "../src/scenes/table/handsteps";
import { qLying } from "../src/scenes/table/kinds";
import { potTo, toPot } from "../src/scenes/table/money";
import { makeThing } from "../src/scenes/table/things";

type Route = "payout" | "bet" | "ante";
type Sample = { p: Vec3; angle: number };
const clock = clockNumbers();
const first = 12;
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// A signed separation for a flat 134 x 6 x 63 mm stack against an upright
// 78 x 85 mm glass. Sample both ends and the interior of each step. Subtract
// a bound on how far any corner can travel between samples, including yaw.
const separation = (path: Sample[], glass: Vec3) => {
  let least = Infinity;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const delta = b.angle - a.angle, turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const bound = (distance(a.p, b.p) + 0.075 * Math.abs(turn)) / 128;
    for (let j = 0; j <= 128; j++) {
      const u = j / 128, angle = a.angle + u * turn;
      const [x, y, z] = glass.map((component, k) => component - (a.p[k] + u * (b.p[k] - a.p[k])));
      const c = Math.cos(angle), s = Math.sin(angle);
      const dx = Math.max(0, Math.abs(x * c - z * s) - 0.067);
      const dz = Math.max(0, Math.abs(x * s + z * c) - 0.0315);
      least = Math.min(least, Math.max(Math.hypot(dx, dz) - 0.039, Math.abs(y) - 0.0455) - bound);
    }
  }
  return least;
};

const run = (route: Route, at?: Vec3, lift = false) => {
  const things = emptyWorld(config, 1987).things;
  const pay = route === "payout", ante = route === "ante";
  const glass = at && makeThing(things, "glass", at, {
    id: "bought.1", owner: "You", data: { item: "glass", bought: "bought.1", fill: 0.5 },
  });
  const cash = makeThing(things, "stack",
    pay ? [-0.0560255, 0.743, 0.0662634] : ante ? [0.03, 0.743, 0.391] : [0.409, 0.743, 0.085],
    { q: qLying(pay ? -2.8719187 : ante ? 0 : 1.643), owner: pay ? null : ante ? "You" : "Donnie",
      data: { spot: pay ? "pot" : "pile", pile: pay ? -1 : 0 } });
  if (pay) expect(potTo(things, "Donnie", 1, first, clock, { seat: "Sal", kind: "pot", to: "Donnie" })).toBe(1);
  else toPot(things, cash, first, clock, 3);
  const start = Number(cash.data.pathT0), end = pathEnd(cash);
  const path: Sample[] = [];
  for (let tick = first; tick <= end; tick++) {
    if (glass && lift && tick === Math.floor((start + end) / 2)) {
      glass.where = "hand";
      glass.heldBy = "right";
      glass.p = [0.22, 1.06, 0.39];
    }
    stepPaths(things, tick);
    if (tick < end) expect(cash.data.path).toBe(true);
    path.push({ p: [...cash.p], angle: 2 * Math.atan2(cash.q[1], cash.q[3]) });
    if (path.length > 1) expect(distance(path.at(-2)!.p, cash.p)).toBeLessThanOrEqual(STEPS.stepMostM);
  }
  if (glass && !lift) expect(glass.p).toEqual(at);
  expect(cash.where).toBe("table");
  expect(cash.owner).toBe(pay ? "Donnie" : null);
  expect(cash.data.spot).toBe(pay ? "pile" : "pot");
  expect(things.happened.filter(e => e.what === "landed")).toHaveLength(1);
  return { start, end, path, cash };
};

describe("money passing an upright glass", () => {
  const cases: [Route, Vec3][] = [
    ["payout", [0.22, 0.7825, 0.13]],
    ["payout", [0.215, 0.7825, 0.125]],
    ["payout", [0.22, 0.7825, 0.025]],
    ["bet", [0.22, 0.7825, 0.068]],
    ["ante", [-0.035, 0.7825, 0.22]],
  ];
  it.each(cases)("%s clears %j without changing the landing, timing or turn", (route, glass) => {
    const direct = run(route), around = run(route, glass);
    expect(separation(direct.path, glass)).toBeLessThan(0);
    expect(separation(around.path, glass)).toBeGreaterThan(0);
    expect([around.start, around.end]).toEqual([direct.start, direct.end]);
    expect(around.path[0]).toEqual(direct.path[0]);
    expect(around.path.at(-1)).toEqual(direct.path.at(-1));
    expect(around.path.map(s => [s.p[1], s.angle])).toEqual(direct.path.map(s => [s.p[1], s.angle]));
    expect(run(route, glass, true).path).toEqual(around.path);
  });
  it("leaves an open throw alone and forgets the previous bend on reuse", () => {
    const direct = run("payout");
    expect(run("payout", [0.22, 0.7825, 0.28]).path).toEqual(direct.path);
    const { cash } = run("payout", [0.22, 0.7825, 0.13]);
    startPath(cash, [0.05, 0.02], qLying(0), 100, clock);
    for (const key of ["bendAxis", "bendM", "bendIn", "bendOut"]) expect(cash.data).not.toHaveProperty(key);
    startPath(direct.cash, [0.05, 0.02], qLying(0), 100, clock);
    expect(cash.data).toEqual(direct.cash.data);
  });
});
