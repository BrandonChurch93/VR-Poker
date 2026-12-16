// SAL'S FAN IS WHERE HIS LIVE HAND CARRIES IT (the lead's B8820: "no free cards where the live hand is carrying,
// including that first handoff").
//
// Read from a night as it is drawn (his built body and the table's cards): the port's place of a card of his fan
// against the card as drawn.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Vec3, World } from "../src/core/world";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { showSinceOf, spotOf } from "../src/scenes/table/cards";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { readTheList } from "../src/sound/testing/listread";

/** tests/table.fanaim.test.ts, BARS.Sal.p99: metres. Held here on EVERY card tick read, not on 99 in 100. */
const BAR_M = 0.028;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => (m * 1000).toFixed(1);

/** night.first, seed 2: his own exchange is on tick 6595, and he turns to a man from tick 7444 with his fan up. */
const SEED = 2;
const FROM = 6590;
const TO = 7480;

describe("Sal's fan in a night as drawn: the port is where his hand carries it", () => {
  let sal: { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
  let root: THREE.Group;
  let mesh: THREE.InstancedMesh;
  type Read = { n: number; most: number; at: string; over: string[] };
  const read = { mix: { n: 0, most: 0, at: "", over: [] } as Read, givenUp: { n: 0, most: 0, at: "", over: [] } as Read, all: { n: 0, most: 0, at: "", over: [] } as Read, moved: 0 };

  beforeAll(async () => {
    await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    sal = (await builtSal({
      standIn: (): never => {
        throw new Error("a stand-in was asked for: the built files did not load");
      },
      load: () => joinSalFromDisk("rough"),
    })(SAL, stage, ctx)) as never;
    expect(builtSalState().drawn, "Sal is built").toBe("built");
    await tableSystem.build!(stage, ctx);
    root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
    });
    expect(mesh, "the table's one mesh of cards").toBeTruthy();

    const drawnAt = (id: string): Vec3 => {
      const rows = mesh.userData.rows as string[];
      const place = (mesh.userData.place as (row: number) => number[])(rows.indexOf(id));
      return [place[12]!, place[13]!, place[14]!];
    };
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const node = new THREE.Vector3();
    let was: Vec3 | null = null;
    const add = (r: Read, off: number, at: string): void => {
      r.n += 1;
      if (off > r.most) {
        r.most = off;
        r.at = at;
      }
      if (off > BAR_M) r.over.push(`${at}: ${mm(off)} mm`);
    };
    while (world.tick < TO && !world.game.over) {
      n.engine.step(1);
      const tick = world.tick;
      if (tick < FROM) continue;
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      // (his built left hold as drawn: a tick on which it has gone over 5 mm since the tick before is a tick of a mix or of a step)
      root.getObjectByName("sal_hold_L")!.getWorldPosition(node);
      const now: Vec3 = [node.x, node.y, node.z];
      const going = was !== null && far(now, was) > 0.005;
      was = now;
      const aim = fanAimIn(world, tick);
      const s = world.men.Sal;
      for (const t of world.things.list) {
        if (t.kind !== "card" || t.data.seat !== "Sal" || spotOf(t) !== "fan" || t.data.path || showSinceOf(t) !== null) continue;
        const port = aim(t);
        if (!port) continue;
        const off = far(port, drawnAt(t.id));
        const at = `tick ${tick} ${t.id}, he: ${s.action} ${s.variant ?? ""} +${tick - s.actionSince}`;
        add(read.all, off, at);
        if (going) add(read.mix, off, at);
        if (typeof t.data.swapFrom === "number") add(read.givenUp, off, at);
      }
      if (going) read.moved += 1;
    }
  }, 600_000);
  afterAll(() => sal?.dispose?.());

  it("1. the first handoff: a card he gives up in his own exchange is at the port where his hand still holds it, from the first tick", () => {
    console.log(`MEASURED the cards he gives up, waiting in his hand: ${read.givenUp.n} card ticks, the most ${mm(read.givenUp.most)} mm (${read.givenUp.at})`);
    expect(read.givenUp.n, "card ticks of a card he gives up, still in his fan").toBeGreaterThanOrEqual(3);
    expect(read.givenUp.over.slice(0, 12), `card ticks over 28 mm (${read.givenUp.over.length})`).toEqual([]);
  });
});
