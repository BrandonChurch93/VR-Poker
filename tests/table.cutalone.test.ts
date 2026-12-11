// SCRATCH, NOT OFFERED (the lead's B6548 (3), B6556 (4) and B6561 (4), Dec 11, 2026): THE CONTROL, THE GATE OF
// ANY FORM OF A CARD'S STEP ON A CUT'S TICK.
//
// "The same tick must draw the same whether the night is played to it or it is drawn alone after a reload or a
// jump ... three cuts, 31056 among them, read once played and once drawn alone, the card's place equal within
// 0.01 mm or the difference named in mm."
//
// THE READING. The night of seed 2 (night.first, capture, the player played by the game, the list read), rough.
// Three ticks on which Sal's action changes with his fan in his hand: 31056, 37280, 50964.
//   PLAYED: the night stepped with nothing drawn to 64 ticks before the cut, then drawn at every tick to the cut.
//   DRAWN ALONE: the same night stepped anew, nothing drawn but the cut's tick (the tick drawn last before it
//   is the cut before, thousands of ticks back; for the first, the last tick of the played night).
// Every card's drawn place is read from the cards' mesh both ways; the farthest apart is held to 0.01 mm.
//
// WHY THESE THREE. MEASURED Dec 11, 2026 by the probe this file is made from (zz_alone, five cuts): on the second
// scratch b504a118 (a card's place in his hand taken from his left hold AS IT WAS DRAWN the tick before, kept) a
// card of Sal's drawn alone stood 14.43 mm from its played place at 31056, 2.71 mm at 37280 and 5.44 mm at 50964,
// and 0.00 mm at 53836 and 55152; on the first scratch c2e36d6c and on the line ab14c7dc 0.00 mm at all. These
// are the three cuts on which a form that keeps what it drew is seen.
//
// It reads no time and holds no bar of a step: tests/table.loosesteps and tests/table.fansteps hold those.
// The head of this file (the imports to `sceneOf`) is that of tests/table.fansteps.test.ts, copied whole.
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

const CUTS = [31056, 37280, 50964] as const;
/** How many ticks before a cut the played night begins to be drawn. */
const LEAD = 64;
/** A card's place played and drawn alone: equal within this, mm (the lead's B6548 (3)). */
const APART_MOST_MM = 0.01;

describe("a cut's tick draws the same played to and drawn alone (B6548 3, B6556 4)", () => {
  it(
    "rough, the night of seed 2, cuts 31056, 37280 and 50964: every card's place drawn alone is within 0.01 mm of its place played",
    async () => {
      const read = await readTheList();
      const scene = await sceneOf();
      try {
        const rowsAt = (world: World): Map<string, number[]> => {
          scene.draw(world, SEED);
          const o = new Map<string, number[]>();
          const rows = scene.cards.userData.rows as string[];
          const m = new THREE.Matrix4();
          for (let r = 0; r < scene.cards.count; r++) {
            scene.cards.getMatrixAt(r, m);
            o.set(rows[r]!, [...m.elements]);
          }
          return o;
        };
        const far = (p: number[], q: number[]) => Math.hypot(p[12]! - q[12]!, p[13]! - q[13]!, p[14]! - q[14]!) * 1000;
        const played = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
        const got = new Map<number, { rows: Map<string, number[]>; before: Map<string, number[]> | null; doing: string }>();
        for (const cut of CUTS) {
          while (played.engine.world.tick < cut - LEAD) played.engine.step(1);
          let before: Map<string, number[]> | null = null;
          let rows: Map<string, number[]> | null = null;
          while (played.engine.world.tick < cut) {
            played.engine.step(1);
            before = rows;
            rows = rowsAt(played.engine.world);
          }
          const sal = (played.engine.world.men as unknown as Record<string, { action: string; variant: number; actionSince: number }>).Sal!;
          expect(sal.actionSince, `tick ${cut} is a tick Sal's action begins on`).toBe(cut);
          got.set(cut, { rows: rows!, before, doing: `${sal.action}.${sal.variant}` });
        }
        const alone = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
        const said: string[] = [];
        const apart: number[] = [];
        for (const cut of CUTS) {
          while (alone.engine.world.tick < cut) alone.engine.step(1);
          const rows = rowsAt(alone.engine.world);
          const was = got.get(cut)!;
          let most = 0;
          let mostId = "";
          let step = 0;
          expect(rows.size, `tick ${cut}: as many cards drawn alone as played`).toBe(was.rows.size);
          for (const [id, m] of rows) {
            const p = was.rows.get(id);
            expect(p, `tick ${cut}: ${id} is drawn both ways`).toBeDefined();
            const d = far(m, p!);
            if (d > most) {
              most = d;
              mostId = id;
            }
            const b = was.before?.get(id);
            if (b && alone.engine.world.things.list.some((t) => t && t.id === id && t.kind === "card" && t.data?.seat === "Sal")) step = Math.max(step, far(p!, b));
          }
          apart.push(most);
          said.push(`tick ${cut} (Sal begins "${was.doing}"; his cards' largest step on it, played, ${step.toFixed(2)} mm): ${rows.size} cards, the farthest apart ${most.toFixed(2)} mm${mostId ? ` (${mostId})` : ""}`);
        }
        console.log(`MEASURED rough, seed ${SEED}, ${read.timed}: a card's place drawn alone against played to: ${said.join("; ")}`);
        CUTS.forEach((cut, i) => expect(apart[i]!, `tick ${cut}: a card drawn alone stands ${apart[i]!.toFixed(2)} mm from where it is drawn when the night is played to the tick`).toBeLessThanOrEqual(APART_MOST_MM));
      } finally {
        scene.dispose();
      }
    },
    120000,
  );
});
