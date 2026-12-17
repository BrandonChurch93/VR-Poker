// B9668, B9747: BOTH WRISTS AT EVERY HANDOFF, WHETHER THE THING IS CARRIED OR GOES BY THE FLOOR.
// (src/scenes/sal/built/serve.ts, the by-floor leg of `servePlanAt` and `sideOut` of `serveLeanAt`; man.ts
// where the arm that reached is eased out). Tests only: nothing here is read by the build.
//
// His reach under the table ends with his left hand up over the rail, where a carried thing starts. Whether
// the thing goes by the floor, and on which side of him, is chosen on the first tick of the slide. Before
// B9668 the hand that shoves was put under the table on the tick after: MEASURED one tick's step of his
// wrist 213.5 mm (clippers), 305.8 mm (boombox), 229 to 232 mm (quarters, his right hand) and 516.3 mm
// (extinguisher), and the arm that had reached let go at once (159 to 165 mm) when the shove was his right
// hand's. Nothing below names a tick of his: the slide and the way of the thing are read from the world as
// they happen. The numbers given are the ticks of the player's own presses.
//
// The bar is the table's own (src/scenes/table/handsteps.ts STEPS: 60 mm a step). A thing he carries must ride
// his hand as before while his other arm is eased: the hold's 1 mm of tests/men.salfine.test.ts.
import { Vector3, type Object3D } from "three";
import { describe, expect, it } from "vitest";
import { startNight, type NightOptions } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { SERVE_ARM_EASE_TICKS } from "../src/scenes/sal/built/serve";
import { servePoseAt, serveSide, serveWayOf } from "../src/scenes/table/bought";
import { STEPS } from "../src/scenes/table/handsteps";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const wp = (o: Object3D): Vec3 => o.getWorldPosition(new Vector3()).toArray() as Vec3;
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (m: number): string => (m * 1000).toFixed(1);
/** A thing in his hand rides it: the hold's bar of tests/men.salfine.test.ts (BARS.holdLeftM, 1 mm). */
const HOLD_RIDES_M = 0.001;
/** A cap, not a pin: the night's serves are over by then or the night is. */
const NIGHT_CAP = 9000;

type Buys = readonly (readonly [number, string])[];
/** The scenarios: the player's presses, each a tick and a thing. */
const SHOP_LIST: Buys = [[200, "boombox"], [201, "camera"], [202, "extinguisher"], [203, "clippers"], [204, "tonic"], [1598, "lighter"]];
const FIVE: Buys = [[200, "ball"], [201, "darts"], [202, "dice"], [203, "clippers"], [204, "quarters"]];

interface Drawn { R: Vec3; L: Vec3; }
interface Slide {
  item: string;
  /** The first and the last tick of the shop's `sliding` phase. */
  first: number;
  last: number;
  /** Read from the thing's own way once it is made: by the floor or carried, and the side its place is on. */
  byFloor: boolean | null;
  side: "L" | "R" | null;
  /** A carried thing: how far his hold on that side is from the thing's own palm point, by tick, to its come-down. */
  gaps: Map<number, number>;
}
interface Walk { slides: Slide[]; drawn: Map<number, Drawn>; }

/** One night with the presses; Sal drawn on every tick of a reach under the table and of a slide. */
const walk = (seats: SeatedMen, opts: NightOptions, buys: Buys): Walk => {
  const night = startNight(opts);
  const world = night.engine.world;
  night.setSource({ name: "keys", at(tick: number) { const i = stillInputs(tick, config); for (const [t, thing] of buys) if (t === tick) i.presses.push("shop.buy:" + thing); return i; } });
  const sal = seats.men.Sal;
  const holds = (sal as BuiltSal).body.holds;
  const out: Walk = { slides: [], drawn: new Map() };
  let now: Slide | null = null;
  let uid = "";
  while (world.tick < NIGHT_CAP && !(world.game.over && !world.shop?.serve)) {
    night.engine.step(1);
    const tick = world.tick;
    const serve = world.shop?.serve;
    if (!serve || (serve.phase !== "reaching_under" && serve.phase !== "sliding")) { now = null; continue; }
    sal.drawAt(world, tick);
    sal.root.updateMatrixWorld(true);
    out.drawn.set(tick, { R: wp(seats.bones.Sal.R), L: wp(seats.bones.Sal.L) });
    if (serve.phase !== "sliding") { now = null; continue; }
    if (!now || uid !== serve.uid) {
      now = { item: serve.item, first: tick, last: tick, byFloor: null, side: null, gaps: new Map() };
      uid = serve.uid;
      out.slides.push(now);
    }
    now.last = tick;
    if (now.byFloor === null) {
      const thing = world.things.list.find((t) => t.data?.bought === serve.uid);
      const way = thing ? serveWayOf(world.things.list, thing) : null;
      if (way) { now.byFloor = way.byFloor; now.side = serveSide(way.rest[0]) === 1 ? "L" : "R"; }
    }
    if (now.byFloor === false) {
      const thing = world.things.list.find((t) => t.data?.bought === serve.uid);
      const way = thing ? serveWayOf(world.things.list, thing) : null;
      if (thing && way && way.palm && tick <= way.downTick) {
        const at = servePoseAt(world.things.list, thing, tick).p;
        now.gaps.set(tick, far(wp(holds[now.side!]), [at[0] + way.palm[0], at[1] + way.palm[1], at[2] + way.palm[2]]));
      }
    }
  }
  return out;
};

const seated = async (tier: "rough" | "film"): Promise<{ seats: SeatedMen; leave(): void }> => {
  await readTheList();
  const seats = await seatThree(tier, true);
  // seatThree constructs Sal with joinFromDisk, then exposes only the three seats' common interface.
  const off = registerSalHandSteps(seats.men.Sal as BuiltSal, config);
  return { seats, leave: () => { off(); seats.leave(); } };
};

const step = (w: Walk, tick: number, hand: "R" | "L"): number => {
  const a = w.drawn.get(tick), b = w.drawn.get(tick - 1);
  if (!a || !b) throw new Error("No pose drawn on tick " + tick + " or the tick before");
  return far(a[hand], b[hand]);
};
/** The largest one-tick step of a wrist over a stretch of ticks, and where. */
const most = (w: Walk, from: number, to: number, hand: "R" | "L"): { m: number; at: number } => {
  let m = 0, at = from;
  for (let t = from; t <= to; t++) { const d = step(w, t, hand); if (d > m) [m, at] = [d, t]; }
  return { m, at };
};
/**
 * Both hands on every order, including a change of side and an order whose reach itself
 * ended over the bar before B9747. Start a whole arm ease before the slide, not at creation.
 * Include the release as well as the trip out. Never filter the orders by how the pose did.
 */
const checkSlide = (w: Walk, s: Slide, where: string): string => {
  const steps = (["L", "R"] as const).map((hand) => {
    const reach = most(w, s.first - Math.max(SERVE_ARM_EASE_TICKS, 2 * K), s.first - 1, hand);
    const slide = most(w, s.first, s.last, hand);
    for (const { m, at } of [reach, slide]) {
      expect(m, `${where}: ${s.item}, wrist ${hand}, tick ${at}, ${at - s.first} from slide start`).toBeLessThanOrEqual(STEPS.stepMostM);
    }
    return `${hand} ${mm(reach.m)}/${mm(slide.m)}`;
  });
  const summary = `${s.item} (${s.side}) ${steps.join(", ")}`;
  if (!s.byFloor) return summary;
  // A hand kept up over the rail would pass the step bar but would never make the shove.
  const mid = s.first + Math.floor((s.last - s.first) / 2);
  const hand = w.drawn.get(mid)![s.side!];
  expect(hand[1], `${where}: ${s.item}: his ${s.side} wrist at the middle of the slide (tick ${mid}) is under the felt`).toBeLessThan(TABLE.feltY);
  return `${summary}, ${mm(TABLE.feltY - hand[1])} mm under the felt`;
};

const NIGHTS: readonly { name: string; opts: NightOptions; buys: Buys }[] = [
  { name: "the shop list night", opts: { mode: "live", seed: 1, byHands: true }, buys: SHOP_LIST },
  { name: "night.first, five buys", opts: { preset: "night.first", mode: "live", seed: 1, byHands: true, autoplay: false }, buys: FIVE },
];

describe("B9668, B9747: both wrists through the reach, carry or shove, and release", () => {
  for (const tier of ["rough", "film"] as const) {
    for (const n of NIGHTS) {
      it(`${tier}: ${n.name}: neither wrist steps over the bar; every floor shove goes below the felt; every carry rides the hand`, async () => {
        const { seats, leave } = await seated(tier);
        try {
          const w = walk(seats, n.opts, n.buys);
          expect(w.slides.map((s) => s.item), "all orders, in order").toEqual(n.buys.map(([, item]) => item));
          expect(w.slides.every((s) => s.byFloor !== null), "every slide's thing was made and its way read").toBe(true);
          const floor = w.slides.filter((s) => s.byFloor);
          // Witnessed: by the floor on his left and on his right (the arm that reached is not the arm that shoves).
          expect(floor.filter((s) => s.side === "L").length, "by the floor, on his left").toBeGreaterThan(0);
          expect(floor.filter((s) => s.side === "R").length, "by the floor, on his right").toBeGreaterThan(0);
          const said = w.slides.map((s) => checkSlide(w, s, `${tier}, ${n.name}`));
          // The hand that carries keeps its hold: a thing carried on his right while the arm that reached goes
          // home, and a thing carried on his left, ride his hand as rigidly as ever on the slide's first ticks.
          const carried = w.slides.filter((x) => x.byFloor === false);
          expect(carried.filter((x) => x.side === "L").length, "carried on his left").toBeGreaterThan(0);
          expect(carried.filter((x) => x.side === "R").length, "carried on his right").toBeGreaterThan(0);
          const rode = carried.map((x) => {
            const g = [...x.gaps.entries()].filter(([t]) => t <= x.first + SERVE_ARM_EASE_TICKS).map(([, v]) => v);
            expect(g.length, `${x.item}: ticks of the carry read`).toBeGreaterThanOrEqual(SERVE_ARM_EASE_TICKS - 1);
            const play = Math.max(...g) - Math.min(...g);
            expect(play, `${tier}, ${n.name}: ${x.item} carried on his ${x.side}: his hold against the thing over the slide's first ${SERVE_ARM_EASE_TICKS} ticks`).toBeLessThanOrEqual(HOLD_RIDES_M);
            return `${x.item} (${x.side}) ${mm(play)}`;
          });
          console.log(`MEASURED ${tier}, ${n.name}: reach/slide wrist maxima (mm): ${said.join("; ")}. Carry play over the first ${SERVE_ARM_EASE_TICKS} ticks (mm): ${rode.join(", ")}`);
        } finally { leave(); }
      }, 300_000);
    }
  }
});
