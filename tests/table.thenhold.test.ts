// SCRATCH, NOT OFFERED (the lead's B6840 (1), Dec 11, 2026): FORM A OF A ROW THAT GOES RED WITHOUT `lookBefore`.
// It is a scratch row on the scratch trial of road W (B6589); it is no test of record, and none is changed by it.
//
// THE READING. The night of seed 2 (night.first, capture, the player played by the game, the list read), rough,
// stepped with nothing drawn to 64 ticks before a hold's tick and then drawn at every tick (the manner of
// tests/table.cutalone.test.ts). Two holds of Sal's that a card asks for after the tick has gone by: the hold of
// 53836 (asked to 53848) and the hold of 57225 (asked to 57237); a look of his begins inside each.
// On every tick a card of his asks for the hold, Sal is posed for the hold's tick by the reader's own slice
// (`sliceThen`, src/scenes/table/draw.ts) through his built body's `drawAt`, and his left hold is set against
// his left hold AS DRAWN on the hold's tick. Then he is posed again as he is on the tick.
// The farthest apart is held to 0.01 mm at each hold, and each hold is asked on 12 ticks.
//
// MEASURED Dec 11, 2026 by the probes this file is made from (zz_waysw2 on cc4f98b7 and its top form on
// 0743e0b4, the whole night drawn): with the field 0.000 mm at both holds; with the action set back alone (the
// top's own lines, no `lookBefore`) 4.936 mm on 1 tick at 53836 and 3.088 mm on 10 ticks at 57225.
//
// WHAT IT DOES NOT HOLD: that the drawer's `holdLThen` calls `sliceThen` (it is inside `buildTable`, not
// exported); a card's place or step; any other hold of the night (Sal's hold of 28399 stands 0.576 mm off with
// the field too: a line of his begins inside it).
// The head of this file (the imports to `sceneOf`) is that of tests/table.cutalone.test.ts, copied whole.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { FACE_AWAY_DEGREES, FACE_BACK_DEGREES, SEAT_HEAD_PLACES, faceToSeat } from "../src/scenes/men/holds";
import { readTheList } from "../src/sound/testing/listread";
import { FAN_WAY_TICKS, SHOW_TURN_TICKS, rowCardPose, showTurnPose, wayFromOf, wayShareOf } from "../src/scenes/table/cards";
import { kindOf, qTurn } from "../src/scenes/table/kinds";
import { eyesOf } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const SEED = 2;
/** B528: no thing goes further than this in a tick, metres. */
const STEP_MOST_M = 0.06;
/**
 * A card's way between row and hand takes no step of its own on a tick his hold goes further than this,
 * metres (cards.ts, `stepFanWays`: the way stands on the tick his body steps). MEASURED Dec 5, 2026, the
 * list-read night of seed 2: 9,198 ticks of a card on such a way, the way stood on 2,475, and on the ticks
 * it went on his hold went 0.0 mm at the most.
 */
const HOLD_STILL_M = 0.005;
/** No step of the table's own is this long, metres (the lead's bar for the largest step of all is 0.1: B785, 4). */
const TABLE_LARGEST_UNDER_M = 0.08;
/**
 * What is asked (the lead's B832 (3), Dec 5, 2026): 0 steps over 60 mm. It stood at 1 as a holding line for
 * Sal's 60.2 mm at tick 46164 (card.51, "dealer draws") until the cards on their way down kept their place in
 * the fan they were laid from; MEASURED after that: 0, the largest 57.6 mm.
 */
const TABLE_OVER_MOST = 0;
/** The lead's B1037 (2), Dec 5, 2026: no card on a way to or from a man's hand turns more than this in one tick, degrees. */
const TURN_MOST_DEGREES = 30;
/** A card that stands has its middle this near the man's left hold, at the most (tests/join.oneglass.walk.ts). */
const IN_HAND_M = 0.15;
/** The same for a card on its way between row and hand (the lead's B1066 (2): a changed claim, see the head of this file). */
const ON_WAY_M = 0.25;
/** The men whose turn on a way is held: every man since the show's commit (see the head of this file). */
const TURN_HELD: readonly Man[] = MEN;
/** Steps of a card that left a hand on a path, read in the night at the least, by man (MEASURED seed 2: 873, 818, 738). */
const RIDE_STEPS_LEAST = 300;

/** The three built men and the table of the rough tier, built into one root as the page builds them. */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  const cards = every! as THREE.InstancedMesh;
  return {
    cards,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};
import { fanUpOf, spotOf } from "../src/scenes/table/cards";
import { sliceThen } from "../src/scenes/table/draw";

/** Sal's holds the row reads: the hold's tick, and the last tick a card of his asks for it. */
const HOLDS = [
  { at: 53836, last: 53848 },
  { at: 57225, last: 57237 },
] as const;
/** How many ticks before a hold's tick the night begins to be drawn. */
const LEAD = 64;
/** His left hold as posed for the hold's tick and as drawn on it: equal within this, mm. */
const APART_MOST_MM = 0.01;

describe("Sal's hold of a tick gone by is posed where it was drawn (B6840 1, scratch)", () => {
  it(
    "rough, the night of seed 2, Sal's holds of 53836 and 57225: on every tick a card asks, his left hold as posed is within 0.01 mm of it as drawn",
    async () => {
      const read = await readTheList();
      const scene = await sceneOf();
      try {
        type Body = { drawAt(world: unknown, tick: number): unknown; body: { holds: { L: THREE.Object3D } } };
        const sal = builtSalState().man as unknown as Body;
        const v = new THREE.Vector3();
        const holdL = (): [number, number, number] => {
          const o = sal.body.holds.L;
          o.updateWorldMatrix(true, false);
          o.getWorldPosition(v);
          return [v.x, v.y, v.z];
        };
        const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
        const world = night.engine.world;
        const asksFor = (T: number, at: number): number => {
          let n = 0;
          for (const t of world.things.list) {
            if (!t || t.kind !== "card" || t.where === "away") continue;
            const from = wayFromOf(t);
            if (from && from.seat === "Sal" && from.at === at && from.at < T && !drawnOnMove(world, t, T)?.hidden) n += 1;
            else if (t.data?.seat === "Sal" && spotOf(t) === "row" && !t.data.path && t.heldBy === null) {
              const up = fanUpOf(t);
              if (up > 0 && up < 1 && typeof t.data.fanI === "number" && typeof t.data.fanN === "number" && t.data.fanN >= 1 && t.data.fanAt === at && at < T) n += 1;
            }
          }
          return n;
        };
        const said: string[] = [];
        const got: { at: number; last: number; asked: number; most: number }[] = [];
        for (const { at, last } of HOLDS) {
          while (world.tick < at - LEAD) night.engine.step(1);
          let was: [number, number, number] | null = null;
          let most = 0;
          let mostAt = 0;
          let over = 0;
          let asked = 0;
          while (world.tick < last) {
            night.engine.step(1);
            const T = world.tick;
            scene.draw(world, SEED);
            if (T === at) was = holdL();
            if (T <= at || asksFor(T, at) === 0) continue;
            asked += 1;
            sal.drawAt({ ...world, men: { ...world.men, Sal: sliceThen((world.men as unknown as Record<string, unknown>).Sal, at) } }, at);
            const now = holdL();
            sal.drawAt(world, T);
            const d = Math.hypot(now[0] - was![0], now[1] - was![1], now[2] - was![2]) * 1000;
            if (d > APART_MOST_MM) over += 1;
            if (d > most) {
              most = d;
              mostAt = T;
            }
          }
          got.push({ at, last, asked, most });
          said.push(`the hold of ${at}: asked on ${asked} ticks to ${last}, the farthest apart ${most.toFixed(3)} mm${mostAt ? ` (tick ${mostAt})` : ""}, over ${APART_MOST_MM} mm on ${over} ticks`);
        }
        console.log(`MEASURED rough, seed ${SEED}, ${read.timed}: Sal's left hold as posed for a tick gone by against as drawn on it: ${said.join("; ")}`);
        for (const g of got) expect(g.asked, `the hold of ${g.at} is asked on every tick to ${g.last}`).toBe(g.last - g.at);
        for (const g of got) expect(g.most, `the hold of ${g.at}: his left hold as posed stands ${g.most.toFixed(3)} mm from where it was drawn`).toBeLessThanOrEqual(APART_MOST_MM);
      } finally {
        scene.dispose();
      }
    },
    120000,
  );
});
