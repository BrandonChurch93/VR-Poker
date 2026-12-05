// ONE GLASS AT EACH PLACE, THE TABLE'S (the lead's rulings B510 and B621, Dec 5, 2026). Three whole nights
// (seeds 2, 5 and 9, `night.first`, the made-up player playing the player's moves) are stepped tick by tick;
// at every tick the three built men and the table are drawn into a scene of each tier (`rough`, the headset
// tier; `film`), and the glasses drawn at each of the four places (Sal, Vince, Donnie, the player) are
// counted BY MESH NAME:
//   - the table's: the rows of its one instanced mesh `every glass` whose thing is `glass.<place>`;
//   - a man's own: every shown mesh under `<man>.built` that is named, or hangs under a node named, with
//     "glass" or "whiskey" in the name (Vince's `vince.prop.whiskeyGlass`, Donnie's `donnie_prop_glass`): one
//     glass for a named group, however many meshes make it.
// Exactly one at each place at every tick. Before B510's change two were drawn at Vince's place and at
// Donnie's (MEASURED on the join 74500a2d by this test: it fails there).
// No browser and nothing rendered: the scene's own objects are read. Each man is built by his scene's own
// builder (`builtSal`, `builtVince`, `builtDonnie`: his props are attached and switched as in the game) from
// his body file in public/assets/men/ of this tier, read from this machine's disk through the builder's
// `load` (a GLB's loader does not fetch in Node); no head is joined (no head file carries a glass).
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
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string, tier: Tier): string => join(repo, "public", "assets", "men", `${man}-body.${tier}.glb`);
const PLACES = ["Sal", "Vince", "Donnie", "You"] as const;
type Place = (typeof PLACES)[number];
const MEN = ["Sal", "Vince", "Donnie"] as const;
const OWN_GLASS = /glass|whiskey/i;
export const SEEDS = [2, 5, 9] as const;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];

interface Scene {
  tier: Tier;
  root: THREE.Group;
  draw(world: Readonly<World>, tick: number, seed: number): void;
  dispose(): void;
}

/** The three built men and the table, built into one root as the page builds them on this tier. */
const sceneOf = async (tier: Tier): Promise<Scene> => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince", tier));
      return joinVince({ config, body: body.scene, animations: body.animations, tier });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie", tier));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], `${tier}: the three men are built`).toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  const frame = (tick: number, seed: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false });
  return {
    tier,
    root,
    draw(world, tick, seed) {
      const f = frame(tick, seed);
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world as World, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

interface Count {
  table: number;
  own: number;
  /** The names of the man's own glass groups that are shown. */
  ownNames: string[];
}

/** The glasses drawn at each place now, by mesh name. A node that is not shown hides all under it and is passed over. */
const glassesDrawn = (root: THREE.Object3D): Record<Place, Count> => {
  const out = { Sal: { table: 0, own: 0, ownNames: [] }, Vince: { table: 0, own: 0, ownNames: [] }, Donnie: { table: 0, own: 0, ownNames: [] }, You: { table: 0, own: 0, ownNames: [] } } as Record<Place, Count>;
  const walk = (o: THREE.Object3D, man: (typeof MEN)[number] | null, named: string | null): void => {
    if (!o.visible) return;
    if (man === null) {
      for (const m of MEN) if (o.name === `${m.toLowerCase()}.built`) man = m;
    } else if (named === null && OWN_GLASS.test(o.name)) named = o.name;
    if ((o as THREE.Mesh).isMesh) {
      const every = o as THREE.InstancedMesh;
      if (every.isInstancedMesh && every.name === "every glass") {
        const rows = every.userData.rows as string[];
        for (let i = 0; i < every.count; i++) for (const p of PLACES) if (rows[i] === `glass.${p}`) out[p].table += 1;
      } else if (man !== null && named !== null && !out[man].ownNames.includes(named)) out[man].ownNames.push(named);
    }
    for (const c of o.children) walk(c, man, named);
  };
  for (let top: THREE.Object3D | null = root; top; top = top.parent) if (!top.visible) return out;
  walk(root, null, null);
  for (const m of MEN) out[m].own = out[m].ownNames.length;
  return out;
};

interface NightCount {
  ticks: number;
  /** For each place: the ticks at which the glasses drawn were not exactly one, the first of them, and the most and the fewest drawn. */
  places: Record<Place, { wrong: number; first: number | null; most: number; fewest: number; ownNames: string[] }>;
  /** Ticks at which each man was in his sip. */
  sips: Record<(typeof MEN)[number], number>;
}

const countNight = (scene: Scene, seed: number): NightCount => {
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const out: NightCount = {
    ticks: 0,
    places: Object.fromEntries(PLACES.map((p) => [p, { wrong: 0, first: null, most: 0, fewest: Infinity, ownNames: [] }])) as unknown as NightCount["places"],
    sips: { Sal: 0, Vince: 0, Donnie: 0 },
  };
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    n.engine.step(1);
    scene.draw(world, world.tick, seed);
    const now = glassesDrawn(scene.root);
    out.ticks += 1;
    for (const m of MEN) if (world.men[m].action === "sip") out.sips[m] += 1;
    for (const p of PLACES) {
      const drawn = now[p].table + now[p].own;
      const row = out.places[p];
      row.most = Math.max(row.most, drawn);
      row.fewest = Math.min(row.fewest, drawn);
      for (const name of now[p].ownNames) if (!row.ownNames.includes(name)) row.ownNames.push(name);
      if (drawn !== 1) {
        row.wrong += 1;
        row.first ??= world.tick;
      }
    }
  }
  expect(world.game.over, `night ${seed}: played to its end`).toBe(true);
  return out;
};

describe("one glass is drawn at each of the four places, the table's (B510)", () => {
  for (const tier of TIERS) {
    it(`${tier}: at every tick of the whole nights of seeds ${SEEDS.join(", ")}, exactly one glass at Sal's, Vince's, Donnie's and the player's place`, async () => {
      const scene = await sceneOf(tier);
      try {
        const wrong: string[] = [];
        for (const seed of SEEDS) {
          const night = countNight(scene, seed);
          console.log(
            `MEASURED ${tier}, night.first seed ${seed}: ${night.ticks} ticks (sips: ${MEN.map((m) => `${m} ${night.sips[m]}`).join(", ")}); ` +
              PLACES.map((p) => `${p} ${night.places[p].fewest} to ${night.places[p].most} drawn, not one at ${night.places[p].wrong} ticks${night.places[p].first === null ? "" : ` (first ${night.places[p].first})`}${night.places[p].ownNames.length ? `, own ${night.places[p].ownNames.join(" ")}` : ""}`).join("; "),
          );
          for (const m of MEN) expect(night.sips[m], `${tier} seed ${seed}: ${m} sips in the night`).toBeGreaterThan(0);
          for (const p of PLACES) {
            const row = night.places[p];
            if (row.wrong > 0) wrong.push(`${tier} seed ${seed}, ${p}: ${row.fewest} to ${row.most} glasses drawn; not one at ${row.wrong} of ${night.ticks} ticks, first at tick ${row.first}${row.ownNames.length ? `; his own: ${row.ownNames.join(", ")}` : ""}`);
          }
        }
        expect(wrong, "places where the glasses drawn were not exactly one").toEqual([]);
      } finally {
        scene.dispose();
      }
    }, 900000);
  }
});
