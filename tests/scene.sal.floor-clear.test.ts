// B9776 (the lead, Dec 16, 2026): SAL'S HAND AND FOREARM AND THE TABLE'S OWN SLAB, WHILE HE SHOVES A THING BY THE
// FLOOR. "I saw the finger and forearm slab probes in tests/scene.sal.serve fail on multiple floor shoves even when
// wrists are within bar ... check the return through the rim (1093.5 middle_3_L boombox night 1 and 2708.5
// extinguisher) and right side (thumb_3_R 3707 clippers) ... Seek a clean bend via outside the radius out and
// back, under felt in middle; retain step bar, all order timings and grips. New failing test then fix."
// (src/scenes/sal/built/serve.ts, the by-floor leg of `servePlanAt`.) Tests only: nothing here is read by the build.
//
// THE NIGHTS are the two of tests/talk.servefloor.test.ts (the lead's repro of B9776): live, seed 1, by hands;
// the shop list night (boombox, camera, extinguisher, clippers, tonic at ticks 200 to 204, lighter at 1598) and
// night.first with five buys (ball, darts, dice, clippers, quarters at 200 to 204). Nothing names a tick of his:
// the slide and the thing's way are read from the world as they happen.
//
// THE MEASURE is the lead's probe, on every tick and half tick of the reach's last 20 ticks and of the slide:
// his two holds and, on both sides, the forearm bone (his elbow), the hand bone (his wrist), the second and third
// bones of four fingers and the third of the thumb, each as a POINT (bones, not skin), against THE SLAB: under
// the table's top less 6 mm (the felt; the rail's rise outside the felt's radius), over 80 mm under the felt, and
// 5 mm inside the table's radius. A point is IN THE SLAB by the least of the three (mm).
// And, the same slab, THE FOREARM'S LINE from elbow to wrist in 8 parts: a forearm whose two ends are clear can
// still lie through the rim.
//
// THE ROWS, each tier and night, for every order that goes BY THE FLOOR (the lead's: "own FLOOR SHOVE
// clearances"):
//  1. no probed point in the slab on any draw;
//  2. no point of the forearm's line in the slab on any draw.
// B9802: the two rows also apply to the six carried orders. Check that the intended items did not silently
// turn into shoves, and inspect BOTH arms: even with the grip exact the free forearm can cross the rim.
// B9830: follow the serving elbow at half ticks through the whole slide. A flip of the swivel circle
// can miss the table at both ends and still sweep his forearm straight through the glass between them.
// Printed, no bar here: the wrists' longest step from draw to
// draw (half ticks; the step bar is tests/talk.servefloor.test.ts's, by whole ticks), and on the slide HOW NEAR
// the shoving side's probed points come to the slab (the same least of three, from outside).
// FLOOR_CLEAR_OUT=1 prints every draw of a floor order that has a point in the slab.
import { Vector3, type Object3D } from "three";
import { describe, expect, it } from "vitest";
import { startNight, type NightOptions } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { serveSide, serveWayOf } from "../src/scenes/table/bought";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const mm = (m: number): string => (m * 1000).toFixed(1);
const NIGHT_CAP = 9000;
/** The slab, as the lead's probe has it. */
const TOP_LESS_M = 0.006;
const UNDER_FELT_M = 0.08;
const INSIDE_RADIUS_M = 0.005;
const REACH_TAIL_TICKS = 20;
const LINE_PARTS = 8;
const PROBED = /^(?:forearm|hand|index_[23]|middle_[23]|ring_[23]|little_[23]|thumb_3)_[LR]$/;

type Buys = readonly (readonly [number, string])[];
const SHOP_LIST: Buys = [[200, "boombox"], [201, "camera"], [202, "extinguisher"], [203, "clippers"], [204, "tonic"], [1598, "lighter"]];
const FIVE: Buys = [[200, "ball"], [201, "darts"], [202, "dice"], [203, "clippers"], [204, "quarters"]];
const NIGHTS: readonly { name: string; opts: NightOptions; buys: Buys; carried: readonly string[] }[] = [
  { name: "the shop list night", opts: { mode: "live", seed: 1, byHands: true }, buys: SHOP_LIST, carried: ["camera", "tonic", "lighter"] },
  { name: "night.first, five buys", opts: { preset: "night.first", mode: "live", seed: 1, byHands: true, autoplay: false }, buys: FIVE, carried: ["ball", "darts", "dice"] },
];

/** How far a point is in the slab (over 0: in it), m. */
const inSlab = (p: Vector3): number => {
  const r = Math.hypot(p.x, p.z);
  const top = TABLE.feltY + (r < TABLE.feltRadius ? 0 : TABLE.railRise) - TOP_LESS_M;
  return Math.min(top - p.y, p.y - (TABLE.feltY - UNDER_FELT_M), TABLE.radius - INSIDE_RADIUS_M - r);
};

/** One draw with a point in the slab: the deepest probe and the deepest point of a forearm's line. */
interface Draw {
  at: number;
  phase: string;
  /** Ticks from the slide's first tick (under 0: the reach's last ticks). */
  fromSlide: number | null;
  point: { name: string; m: number; p: string } | null;
  line: { side: string; m: number; share: number; p: string } | null;
}
interface Order {
  item: string;
  uid: string;
  byFloor: boolean | null;
  side: "L" | "R" | null;
  slideFirst: number;
  slideLast: number;
  draws: number;
  bad: Draw[];
  step: { m: number; side: string; at: number };
  elbowStep: { m: number; at: number };
  lastElbow: Vector3 | null;
  /** On the slide, the shoving side's probed point nearest the slab from outside (m clear), and where. */
  near: { m: number; name: string; at: number; p: string } | null;
}

const walk = (seats: SeatedMen, opts: NightOptions, buys: Buys): Order[] => {
  const night = startNight(opts);
  const world = night.engine.world;
  night.setSource({ name: "keys", at(tick: number) { const i = stillInputs(tick, config); for (const [t, thing] of buys) if (t === tick) i.presses.push("shop.buy:" + thing); return i; } });
  const sal = seats.men.Sal as BuiltSal;
  const reach = Math.round(config.shop.reachUnderSeconds * clockNumbers().tickHz);
  const bones = (sal as unknown as { bones: Object3D[] }).bones;
  const probes: Object3D[] = [sal.body.holds.L, sal.body.holds.R, ...bones.filter((b) => PROBED.test(b.name))];
  const arms = (["L", "R"] as const).map((s) => ({ s, elbow: bones.find((b) => b.name === `forearm_${s}`)!, wrist: bones.find((b) => b.name === `hand_${s}`)! }));
  const orders = new Map<string, Order>();
  const p = new Vector3(), a = new Vector3(), b = new Vector3();
  const f = (v: Vector3): string => `[${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}]`;
  let before: Record<"L" | "R", Vector3> | null = null;
  while (world.tick < NIGHT_CAP && !(world.game.over && !world.shop?.serve)) {
    night.engine.step(1);
    const serve = world.shop?.serve, tick = world.tick;
    if (!serve || (serve.phase !== "reaching_under" && serve.phase !== "sliding") || (serve.phase === "reaching_under" && tick - serve.since < reach - REACH_TAIL_TICKS)) {
      before = null;
      if (orders.size === buys.length && !serve) break;
      continue;
    }
    let o = orders.get(serve.uid);
    if (!o) orders.set(serve.uid, (o = { item: serve.item, uid: serve.uid, byFloor: null, side: null, slideFirst: -1, slideLast: -1, draws: 0, bad: [], step: { m: 0, side: "", at: 0 }, elbowStep: { m: 0, at: 0 }, lastElbow: null, near: null }));
    if (serve.phase === "sliding") {
      if (o.slideFirst < 0) o.slideFirst = tick;
      o.slideLast = tick;
      if (o.byFloor === null) {
        const thing = world.things.list.find((t) => t.data?.bought === serve.uid);
        const way = thing ? serveWayOf(world.things.list, thing) : null;
        if (way) { o.byFloor = way.byFloor; o.side = serveSide(way.rest[0]) === 1 ? "L" : "R"; }
      }
    }
    for (const dt of [0, 0.5]) {
      const at = tick + dt;
      sal.drawAt(world as never, at);
      sal.root.updateMatrixWorld(true);
      o.draws++;
      const hand = { L: new Vector3().setFromMatrixPosition(seats.bones.Sal.L.matrixWorld), R: new Vector3().setFromMatrixPosition(seats.bones.Sal.R.matrixWorld) };
      if (before) for (const s of ["L", "R"] as const) { const d = hand[s].distanceTo(before[s]); if (d > o.step.m) o.step = { m: d, side: s, at }; }
      before = hand;
      let point: Draw["point"] = null, line: Draw["line"] = null;
      for (const bone of probes) {
        p.setFromMatrixPosition(bone.matrixWorld);
        const d = inSlab(p);
        if (d > 0 && (!point || d > point.m)) point = { name: bone.name, m: d, p: f(p) };
        if (d <= 0 && serve.phase === "sliding" && o.side && bone.name.endsWith(`_${o.side}`) && (!o.near || -d < o.near.m)) o.near = { m: -d, name: bone.name, at, p: f(p) };
      }
      for (const arm of arms) {
        a.setFromMatrixPosition(arm.elbow.matrixWorld);
        b.setFromMatrixPosition(arm.wrist.matrixWorld);
        if (serve.phase === "sliding" && arm.s === o.side) {
          if (!o.lastElbow) o.lastElbow = a.clone();
          const step = a.distanceTo(o.lastElbow);
          if (step > o.elbowStep.m) o.elbowStep = { m: step, at };
          o.lastElbow.copy(a);
        }
        for (let k = 0; k <= LINE_PARTS; k++) {
          p.lerpVectors(a, b, k / LINE_PARTS);
          const d = inSlab(p);
          if (d > 0 && (!line || d > line.m)) line = { side: arm.s, m: d, share: k / LINE_PARTS, p: f(p) };
        }
      }
      if (point || line) o.bad.push({ at, phase: serve.phase, fromSlide: o.slideFirst < 0 ? null : at - o.slideFirst, point, line });
    }
  }
  return [...orders.values()];
};

const seated = async (tier: "rough" | "film"): Promise<{ seats: SeatedMen; leave(): void }> => {
  await readTheList();
  const seats = await seatThree(tier, true);
  const off = registerSalHandSteps(seats.men.Sal as BuiltSal, config);
  return { seats, leave: () => { off(); seats.leave(); } };
};

const walked = new Map<string, Promise<Order[]>>();
const ordersOf = (tier: "rough" | "film", n: (typeof NIGHTS)[number]): Promise<Order[]> => {
  const key = `${tier} ${n.name}`;
  let got = walked.get(key);
  if (!got) {
    got = (async () => {
      const { seats, leave } = await seated(tier);
      try { return walk(seats, n.opts, n.buys); } finally { leave(); }
    })();
    walked.set(key, got);
  }
  return got;
};

/** The deepest of a kind over an order's draws, said. */
const deepest = (o: Order, kind: "point" | "line"): string => {
  const of = o.bad.filter((d) => d[kind]);
  if (!of.length) return "none";
  const d = of.reduce((x, y) => (y[kind]!.m > x[kind]!.m ? y : x));
  const what = kind === "point" ? `${d.point!.name} at ${d.point!.p}` : `forearm_${d.line!.side} ${Math.round(d.line!.share * 100)}% of the way to the wrist at ${d.line!.p}`;
  return `${of.length} draws (${of[0]!.at} to ${of[of.length - 1]!.at}), deepest ${mm(d[kind]!.m)} mm, ${what}, draw ${d.at}, ${d.phase}${d.fromSlide === null ? "" : `, ${d.fromSlide} from the slide's first tick (the slide ${o.slideFirst} to ${o.slideLast})`}`;
};

describe("B9776: Sal's hands and forearms at the table during delivery", () => {
  for (const tier of ["rough", "film"] as const) {
    for (const n of NIGHTS) {
      const read = async (): Promise<{ floor: Order[]; carried: Order[] }> => {
        const orders = await ordersOf(tier, n);
        expect(orders.map((o) => o.item), "all orders, in order").toEqual(n.buys.map(([, item]) => item));
        expect(orders.every((o) => o.byFloor !== null), "every order's thing was made and its way read").toBe(true);
        return { floor: orders.filter((o) => o.byFloor), carried: orders.filter((o) => !o.byFloor) };
      };
      it(`${tier}: ${n.name}: row 1: no probed point of his hands or forearms in the slab on a shove by the floor`, async () => {
        const { floor, carried } = await read();
        expect(floor.filter((o) => o.side === "L").length, "by the floor, on his left").toBeGreaterThan(0);
        expect(floor.filter((o) => o.side === "R").length, "by the floor, on his right").toBeGreaterThan(0);
        console.log(
          `B9776 ${tier}, ${n.name}. BY THE FLOOR: ${floor.map((o) => `${o.item} (${o.side}, ${o.draws} draws): POINTS ${deepest(o, "point")}; FOREARM'S LINE ${deepest(o, "line")}; nearest from outside ${o.near ? `${mm(o.near.m)} mm (${o.near.name} at ${o.near.p}, draw ${o.near.at}, ${o.near.at - o.slideFirst} from the slide's first tick)` : "not read"}; wrist's longest step ${mm(o.step.m)} mm (${o.step.side}, draw ${o.step.at})`).join(" | ")}. CARRIED (B9802): ${carried.map((o) => `${o.item} (${o.side}): POINTS ${deepest(o, "point")}; FOREARM'S LINE ${deepest(o, "line")}; wrist's longest step ${mm(o.step.m)} mm (${o.step.side}, draw ${o.step.at})`).join(" | ")}`,
        );
        if (process.env.FLOOR_CLEAR_OUT === "1") {
          for (const o of floor) console.log(`B9776 ${tier}, ${n.name}, ${o.item} (${o.side}), slide ${o.slideFirst} to ${o.slideLast}, BY DRAW: ${o.bad.map((d) => `${d.at} ${d.phase === "sliding" ? "s" : "r"} ${d.point ? `${d.point.name} ${mm(d.point.m)}` : "-"} / ${d.line ? `${d.line.side} ${mm(d.line.m)}` : "-"}`).join("; ")}`);
        }
        const bad = floor.filter((o) => o.bad.some((d) => d.point)).map((o) => `${o.item} (${o.side}): ${deepest(o, "point")}`);
        expect(bad, `${tier}, ${n.name}: orders by the floor with a probed point in the slab`).toEqual([]);
      }, 600_000);
      it(`${tier}: ${n.name}: row 2: no point of a forearm's line in the slab on a shove by the floor`, async () => {
        const { floor } = await read();
        const bad = floor.filter((o) => o.bad.some((d) => d.line)).map((o) => `${o.item} (${o.side}): ${deepest(o, "line")}`);
        expect(bad, `${tier}, ${n.name}: orders by the floor with a point of a forearm's line in the slab`).toEqual([]);
      }, 600_000);
      it(`B9830 ${tier}: ${n.name}: no elbow flip during a carried delivery`, async () => {
        const { carried } = await read();
        expect(carried.map((o) => o.item)).toEqual(n.carried);
        const steps = carried.map((o) => `${o.item} (${o.side}) ${mm(o.elbowStep.m)} mm at ${o.elbowStep.at}`);
        console.log(`B9830 ${tier} largest half-tick elbow step: ${steps.join("; ")}`);
        for (const o of carried) {
          expect(o.elbowStep.m, o.item).toBeGreaterThan(0);
          expect(o.elbowStep.m, steps.join("; ")).toBeLessThanOrEqual(0.060);
        }
      }, 600_000);
      for (const kind of ["point", "line"] as const) {
        it(`B9802 ${tier}: ${n.name}: neither arm enters the table on a carried order (${kind})`, async () => {
          const { carried } = await read();
          expect(carried.map((o) => o.item)).toEqual(n.carried);
          for (const o of carried) {
            expect(o.slideLast, o.item).toBeGreaterThan(o.slideFirst);
            expect(o.draws, o.item).toBeGreaterThanOrEqual(2 * (o.slideLast - o.slideFirst + 1));
          }
          const bad = carried.filter((o) => o.bad.some((d) => d[kind])).map((o) => `${o.item} (${o.side}): ${deepest(o, kind)}`);
          expect(bad).toEqual([]);
        }, 600_000);
      }
    }
  }
});
