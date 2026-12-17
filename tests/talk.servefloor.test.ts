// B9668: A THING THAT GOES BY THE FLOOR: HIS HAND GOES UNDER THE TABLE, IT DOES NOT STEP THERE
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
/** The last two steps of his body in the reach, before the slide: did the reach itself end within the bar? */
const reachEndedClean = (w: Walk, s: Slide): boolean =>
  most(w, s.first - 2 * K, s.first - 1, "L").m <= STEPS.stepMostM && most(w, s.first - 2 * K, s.first - 1, "R").m <= STEPS.stepMostM;

/**
 * The checks of one by-floor slide: no wrist steps over the table's bar from the slide's first tick to its
 * last, and the shove is still a shove under the table (at the middle of the slide the hand on the thing's
 * side is below the felt: a hand kept up over the rail would pass the bar and fail this).
 */
const checkSlide = (w: Walk, s: Slide, where: string): string => {
  const R = most(w, s.first, s.last, "R"), L = most(w, s.first, s.last, "L");
  expect(R.m, `${where}: right wrist, ${s.item} by the floor, largest step (tick ${R.at}, ${R.at - s.first} into the slide)`).toBeLessThanOrEqual(STEPS.stepMostM);
  expect(L.m, `${where}: left wrist, ${s.item} by the floor, largest step (tick ${L.at}, ${L.at - s.first} into the slide)`).toBeLessThanOrEqual(STEPS.stepMostM);
  const mid = s.first + Math.floor((s.last - s.first) / 2);
  const hand = w.drawn.get(mid)![s.side!];
  expect(hand[1], `${where}: ${s.item}: his ${s.side} wrist at the middle of the slide (tick ${mid}) is under the felt`).toBeLessThan(TABLE.feltY);
  return `${s.item} (${s.side}) R ${mm(R.m)} at +${R.at - s.first}, L ${mm(L.m)} at +${L.at - s.first}, wrist at the middle ${mm(TABLE.feltY - hand[1])} mm under the felt`;
};

const NIGHTS: readonly { name: string; opts: NightOptions; buys: Buys }[] = [
  { name: "the shop list night", opts: { mode: "live", seed: 1, byHands: true }, buys: SHOP_LIST },
  { name: "night.first, five buys", opts: { preset: "night.first", mode: "live", seed: 1, byHands: true, autoplay: false }, buys: FIVE },
];

describe("B9668: a thing that goes by the floor: his hand goes under the table within the table's bar", () => {
  for (const tier of ["rough", "film"] as const) {
    for (const n of NIGHTS) {
      it(`${tier}: ${n.name}: every slide by the floor whose reach ended within the bar: no wrist over the bar through the slide, on his left and on his right, and the shove is under the felt`, async () => {
        const { seats, leave } = await seated(tier);
        try {
          const w = walk(seats, n.opts, n.buys);
          expect(w.slides.length, "slides").toBe(n.buys.length);
          expect(w.slides.every((s) => s.byFloor !== null), "every slide's thing was made and its way read").toBe(true);
          const floor = w.slides.filter((s) => s.byFloor && reachEndedClean(w, s));
          // Witnessed: by the floor on his left and on his right (the arm that reached is not the arm that shoves).
          expect(floor.filter((s) => s.side === "L").length, "by the floor, on his left").toBeGreaterThan(0);
          expect(floor.filter((s) => s.side === "R").length, "by the floor, on his right").toBeGreaterThan(0);
          const said = floor.map((s) => checkSlide(w, s, `${tier}, ${n.name}`));
          // The hand that carries keeps its hold: a thing carried on his right while the arm that reached goes
          // home, and a thing carried on his left, ride his hand as rigidly as ever on the slide's first ticks.
          const carried = w.slides.filter((x) => x.byFloor === false);
          expect(carried.filter((x) => x.side === "R").length, "carried on his right").toBeGreaterThan(0);
          const rode = carried.map((x) => {
            const g = [...x.gaps.entries()].filter(([t]) => t <= x.first + SERVE_ARM_EASE_TICKS).map(([, v]) => v);
            expect(g.length, `${x.item}: ticks of the carry read`).toBeGreaterThanOrEqual(SERVE_ARM_EASE_TICKS - 1);
            const play = Math.max(...g) - Math.min(...g);
            expect(play, `${tier}, ${n.name}: ${x.item} carried on his ${x.side}: his hold against the thing over the slide's first ${SERVE_ARM_EASE_TICKS} ticks`).toBeLessThanOrEqual(HOLD_RIDES_M);
            return `${x.item} (${x.side}) ${mm(play)}`;
          });
          console.log(`MEASURED ${tier}, ${n.name}: slides ${w.slides.map((s) => `${s.item} ${s.byFloor ? "floor" : "carried"}/${s.side}`).join(", ")}. By the floor: ${said.join("; ")}. Carried, the play of his hold against the thing over the first ${SERVE_ARM_EASE_TICKS} ticks, mm: ${rode.join(", ")}`);
        } finally { leave(); }
      }, 300_000);
    }

    // OPEN, NOT SOLVED BY B9668 (reported to the lead). The extinguisher's start over the rail is beside his
    // left shoulder: his elbow turns over on the way up there in the reach (MEASURED his left wrist 166.1 mm on
    // the reach's last tick, before and after B9668) and again on the way back out (516.3 mm before B9668,
    // 105.6 mm after). `it.fails` holds while the fault stands and goes red on the day it is mended, so this
    // marker cannot outlive the fault. The slides are chosen by what the pose does (the reach itself ended
    // over the bar), not by name.
    it.fails(`${tier}: OPEN: a slide by the floor whose reach itself ended over the bar (the extinguisher) is within the bar too`, async () => {
      const { seats, leave } = await seated(tier);
      try {
        const n = NIGHTS[0];
        const w = walk(seats, n.opts, n.buys);
        const open = w.slides.filter((s) => s.byFloor && !reachEndedClean(w, s));
        console.log(`MEASURED ${tier}, ${n.name}, OPEN: ${open.map((s) => `${s.item}: reach's last steps L ${mm(most(w, s.first - 2 * K, s.first - 1, "L").m)} mm, slide L ${mm(most(w, s.first, s.last, "L").m)} mm at +${most(w, s.first, s.last, "L").at - s.first}`).join("; ") || "none"}`);
        for (const s of w.slides.filter((x) => x.byFloor)) {
          expect(reachEndedClean(w, s), `${s.item}: the reach ended within the bar`).toBe(true);
          checkSlide(w, s, `${tier}, ${n.name}`);
        }
      } finally { leave(); }
    }, 300_000);
  }
});
