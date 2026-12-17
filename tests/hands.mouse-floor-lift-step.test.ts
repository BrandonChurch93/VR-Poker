// A THING LIFTED FROM THE FLOOR GOES UP WITHOUT A JUMP (the lead's B10081, Dec 17, 2026).
//
// MEASURED on the page (the builds of d9e5e64c51 and 61b5e7bfa3, seed 1987, real pointer, button and E): the
// extinguisher by the floor at (0.352, 0.19, 0.86), taken leaned by the right hand, goes 366.70 mm up in ONE tick,
// 27 ticks after the hand closes on it (height 0.54162 to 0.90813 m); by the left hand 82.74 mm. Inside no drawn
// piece on those ticks. tests/hands.mouse-floor-lift-furniture.test.ts holds the lift out of the furniture and holds
// nothing of the step in a tick.
//
// What is held here: from the tick the hand has the thing to the end of the run (120 ticks of the button down,
// leaned, then sat back with it 340 ticks) the thing's middle goes no farther than STEP_MOST_M in a tick, the bound
// tests/hands.mouse-floor-putback-furniture.test.ts holds the put-back to. The mouse's own state on the ticks of the
// longest steps is printed (its saved state, as text read back): which stage of the hand's line the step is in.
// The hand the source asked for (hands.more.real) and the solid hand that is shown (hands.wrist) are printed too.
//
// RED as committed (this tree, f424871323): 2 failed, 2 passed of 4 (the boombox row makes both of its lifts).
// (The message of e4312914df says "3 passed": that count is wrong, 2 is right.)
//   - right hand: 366.70 mm at tick 1693. The source asked a step of 36.67 mm (its top step); the solid hand was put
//     327.00 mm over the asked one on that tick (blocked false to true, lag 0 to 327.00 mm). The mouse's stage is the
//     carry (carried 8 to 9, no line, lift 0, pastArm false, pastFurniture null), 56 ticks before E goes up: not a
//     release. With src/hands/sources/mouse.ts as it was at 0318dfee81 (before B10013), at a545ef52b4 (P6) and at
//     ea2b4759ec, the rest of this tree unchanged: 523.67 mm at tick 1689, the solid hand put 466.89 mm over.
//   - a second, smaller class, both hands and the camera: on the carry's first tick the thing swings about a wrist
//     that stands nearly still (right 90.82 mm and 24.82 degrees with a wrist step of 1.54 mm; left 82.74 mm and
//     23.63 degrees; the camera 79.30 mm and 38.91 degrees, under the bound).
//   - the boombox, own hand and across: longest 43.72 and 40.77 mm (pass; the control).
// The same lift() as tests/hands.mouse-floor-lift-furniture.test.ts, with the state read added. By ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Quat, Thing, Vec3, World, Inputs } from "../src/core/world";
import type { TablePort } from "../src/hands/port";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { BOUGHT } from "../src/scenes/table/kinds";

type Side = "left" | "right";
type Stage = { p?: number[]; mode?: string; line?: unknown[]; lineTick?: number; carried?: number; lift?: number; turn?: number; pastArm?: boolean; pastFurniture?: unknown; upWaiting?: boolean };
type Held = { tick: number; p: Vec3; q: Quat; wrist: Vec3; real: Vec3; lag: number; blocked: boolean; head: Vec3; st: Stage };
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const STEP_MOST_M = 0.08;

const lift = (buys: string[], nth: number, which: "own" | "across", port: TablePort = tablePort, press: "top" | "middle" = "top") => {
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, port, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  const n = startNight({ preset: "night.later", seed: config.seed });
  const world = n.engine.world;
  let ticks = 0;
  n.setSource({
    name: mouse.name,
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = mouse.at(tick, w);
      const k = (ticks - 30) / 10;
      if (ticks >= 30 && Number.isInteger(k) && k < buys.length) i.presses.push(`shop.buy:${buys[k]}`);
      ticks++;
      return i;
    },
  } as Parameters<typeof n.setSource>[0]);
  const want = buys.reduce((sum, id) => sum + BOUGHT[id]!.count, 0);
  const mine = (): Thing[] => world.things.list.filter((t) => typeof t.data?.bought === "string");
  const held: Held[] = [];
  let watched: Thing | null = null;
  let hand: Side = "right";
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      n.engine.step(1);
      if (watched && world.hands[hand].holds === watched.id) held.push({ tick: world.tick, p: [...watched.p] as Vec3, q: [...watched.q] as Quat, wrist: [...world.hands[hand].wrist.p] as Vec3, real: [...world.hands.more[hand].real.p] as Vec3, lag: world.hands.more[hand].lag, blocked: world.hands.more[hand].blocked, head: [...world.hands.head.p] as Vec3, st: (JSON.parse(JSON.stringify(mouse.save())) as { s: Record<Side, Stage> }).s[hand] });
    }
  };
  const most = 2400 * buys.length;
  const ready = () => mine().length === want && !world.shop.serve && mine().every((t) => t.asleep);
  while (world.tick < most && !ready()) step(1);
  if (!ready()) throw new Error(`${buys.join(", ")} not at rest by tick ${most}`);
  step(60);
  const lies = mine().map((t) => ({ kind: t.kind, where: t.where, p: [...t.p] as Vec3 }));
  const thing = mine()[nth]!;
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  const where = thing.where;
  const own: Side = lay[0] < 0 ? "left" : "right";
  hand = which === "own" ? own : own === "left" ? "right" : "left";
  const half = tablePort.shape(world, thing.id)?.halfHeight ?? 0;
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, k: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= k; i++) {
      x = x0 + ((tx - x0) * i) / k;
      y = y0 + ((ty - y0) * i) / k;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  // the look to its side and the one press, as tests/hands.mouse-boombox-legs.test.ts makes them
  if (where === "floor") {
    const side = lay[0] < 0 ? -1 : 1;
    go(-0.9 * side, 0.95, 5);
    mouse.push(world.tick, { type: "down" });
    step(2);
    go(0.9 * side, -0.95, 20);
    mouse.push(world.tick, { type: "up" });
    step(5);
  }
  const pressAt: Vec3 = [lay[0], lay[1] + (press === "top" ? half : 0), lay[2]];
  watched = thing;
  let s = mouse.screenOf(pressAt);
  if (s) {
    go(s[0], s[1], 20);
    step(10);
    key("lean", true);
    step(60);
    s = mouse.screenOf(pressAt);
    if (s) go(s[0], s[1], 6);
    step(20);
    mouse.push(world.tick, { type: "down" });
    step(120);
  }
  const took: Side | null = world.hands.right.holds === thing.id ? "right" : world.hands.left.holds === thing.id ? "left" : null;
  const leanUpTick = world.tick;
  key("lean", false);
  go(0, 1 - (520 / 720) * 2, 20);
  step(320);
  return { lies, lay, where, kind: thing.kind, hand, own, took, holds: world.hands[hand].holds, thing: thing.id, held, leanUpTick, end: { p: [...thing.p] as Vec3, q: [...thing.q] as Quat } };
};


const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turnDeg = (a: Quat, b: Quat) => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;
const stageOf = (st: Stage) => `the source's own wrist (${(st.p ?? []).map((v) => v.toFixed(4)).join(", ")}), mode ${st.mode}, line of ${st.line?.length ?? "?"} at its tick ${st.lineTick ?? "?"}, carried ${st.carried ?? "?"}, lift ${typeof st.lift === "number" ? st.lift.toFixed(3) : "?"}, pastArm ${st.pastArm ?? "?"}, pastFurniture ${JSON.stringify(st.pastFurniture ?? null)}`;

/** The steps of the thing's middle from one held tick to the next, longest first; the run's ticks are consecutive. */
const steps = (label: string, r: ReturnType<typeof lift>) => {
  const rows = r.held.slice(1).map((h, i) => ({ h, was: r.held[i]!, mm: dist(h.p, r.held[i]!.p) * 1000, deg: turnDeg(h.q, r.held[i]!.q), wristMm: dist(h.wrist, r.held[i]!.wrist) * 1000, headMm: dist(h.head, r.held[i]!.head) * 1000 })).filter((x) => x.h.tick === x.was.tick + 1);
  const by = [...rows].sort((a, b) => b.mm - a.mm);
  const first = r.held[0]!;
  console.log(`B10081 ${label}: lay ${r.where} at (${r.lay.map((v) => v.toFixed(4)).join(", ")}); taken by ${r.took ?? "NO HAND"}; in the hand from tick ${first.tick}, ${r.held.length} ticks; E up at tick ${r.leanUpTick}; over the limit of ${STEP_MOST_M * 1000} mm: ${by.filter((x) => x.mm > STEP_MOST_M * 1000).length} ticks; widest turn in a tick ${Math.max(...rows.map((x) => x.deg)).toFixed(2)} deg`);
  for (const x of by.slice(0, 4)) {
    console.log(`  tick ${x.h.tick} (${x.h.tick - first.tick} after the hand has it): the thing ${x.mm.toFixed(2)} mm, ${x.deg.toFixed(2)} deg, (${x.was.p.map((v) => v.toFixed(4)).join(", ")}) to (${x.h.p.map((v) => v.toFixed(4)).join(", ")}); the wrist ${x.wristMm.toFixed(2)} mm; the eyes ${x.headMm.toFixed(2)} mm`);
    const at = (v: Vec3) => `(${v.map((n) => n.toFixed(4)).join(", ")})`;
    console.log(`    the hand asked for (hands.more.real) ${at(x.was.real)} to ${at(x.h.real)}, ${(dist(x.was.real, x.h.real) * 1000).toFixed(2)} mm; the solid hand shown (hands.wrist) ${at(x.was.wrist)} to ${at(x.h.wrist)}; shown over asked ${((x.was.wrist[1] - x.was.real[1]) * 1000).toFixed(2)} to ${((x.h.wrist[1] - x.h.real[1]) * 1000).toFixed(2)} mm; lag ${(x.was.lag * 1000).toFixed(2)} to ${(x.h.lag * 1000).toFixed(2)} mm; blocked ${x.was.blocked} to ${x.h.blocked}; the thing's middle from the table's axis ${(Math.hypot(x.was.p[0], x.was.p[2]) * 1000).toFixed(1)} to ${(Math.hypot(x.h.p[0], x.h.p[2]) * 1000).toFixed(1)} mm`);
    console.log(`    before: ${stageOf(x.was.st)}`);
    console.log(`    after:  ${stageOf(x.h.st)}`);
  }
  return by;
};

describe("a thing lifted from the floor goes up without a jump (B10081)", () => {
  it("the extinguisher by the floor on the right, lifted by the right hand: no step in a tick past the bound", () => {
    const r = lift(["whiskey_bottle", "extinguisher"], 1, "own", tablePort, "middle");
    expect(r.took, "the right hand took it").toBe("right");
    const by = steps("extinguisher right floor, right hand", r);
    expect(by[0]!.mm / 1000, "the longest step of its middle in a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
  }, 600_000);
  it("the extinguisher by the floor on the right, lifted by the left hand: no step in a tick past the bound", () => {
    const r = lift(["whiskey_bottle", "extinguisher"], 1, "across", tablePort, "middle");
    expect(r.took, "the left hand took it").toBe("left");
    const by = steps("extinguisher right floor, left hand", r);
    expect(by[0]!.mm / 1000, "the longest step of its middle in a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
  }, 600_000);
  it("the camera by the floor on the right, lifted by the right hand: no step in a tick past the bound", () => {
    const r = lift(["whiskey_bottle", "camera"], 1, "own");
    expect(r.took, "the right hand took it").toBe("right");
    const by = steps("camera right floor, right hand", r);
    expect(by[0]!.mm / 1000, "the longest step of its middle in a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
  }, 600_000);
  it("the boombox by the floor, lifted by the right hand and by the left: no step in a tick past the bound", () => {
    for (const which of ["own", "across"] as const) {
      const r = lift(["boombox"], 0, which, tablePort, "middle");
      expect(r.took, "a hand took it").not.toBeNull();
      const by = steps(`boombox floor, ${which} hand`, r);
      expect(by[0]!.mm / 1000, "the longest step of its middle in a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
    }
  }, 600_000);
});
