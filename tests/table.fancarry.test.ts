// SAL'S FAN IS WHERE HIS LIVE HAND CARRIES IT (the lead's B8820: "no free cards where the live hand is carrying,
// including that first handoff").
//
// 1 and 2 need no body: the arm's file (src/scenes/table/fanhold.salarm.json, the turns of the bones from his
//   body down to his left hold) lays the hold where the place and turn tables have it on every step of every
//   performance, and it stays small.
// 3 and 4 are read from a night as it is drawn (his built body and the table's cards): the port's place of every
//   card of his fan against the card as drawn, on the ticks his drawer mixes two poses bone by bone and on the
//   first ticks of his own exchange.
import { readFileSync } from "node:fs";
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
import { fanAimIn, salArmHoldOn } from "../src/scenes/table/fanhold";
import salArm from "../src/scenes/table/fanhold.salarm.json";
import salPlaces from "../src/scenes/table/fanhold.sal.json";
import salTurns from "../src/scenes/table/fanhold.salturn.json";
import { readTheList } from "../src/sound/testing/listread";

/** tests/table.fanaim.test.ts, BARS.Sal.p99: metres. Held here on EVERY card tick read, not on 99 in 100. */
const BAR_M = 0.028;
/** The arm's file against the tables: the tables are written to 0.1 mm and to 5 places of a turn. */
const SAME_MM = 0.15;
const SAME_DEG = 0.05;
/** The arm's file in bytes, MEASURED Dec 16, 2026: 104,942 (the same turns as plain numbers a step: 1,227,680). */
const ARM_BYTES_MOST = 112_000;

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => (m * 1000).toFixed(1);

describe("Sal's arm file: his left hold from the turns of his bones", () => {
  const places = salPlaces as unknown as { home: number[]; clips: Record<string, number[][]> };
  const turns = salTurns as unknown as { home: number[]; clips: Record<string, number[][]> };
  const arm = salArm as unknown as { moving: number; rows: number; turns: string; home: number; clips: Record<string, number[]> };

  it("1. on every step of every performance the arm's file lays the hold, its turn and his wrist where the place and turn tables have them", () => {
    expect(Object.keys(arm.clips), "the same performances in the same order").toEqual(Object.keys(places.clips));
    let steps = 0;
    let mostHold = 0;
    let mostWrist = 0;
    let mostTurn = 0;
    const off: string[] = [];
    for (const [name, rows] of Object.entries(places.clips)) {
      expect(arm.clips[name]!.length, `${name}: the same count of steps`).toBe(rows.length);
      for (const [step, row] of rows.entries()) {
        const laid = salArmHoldOn(name, step);
        expect(laid, `${name} step ${step}: a row`).not.toBeNull();
        const q = turns.clips[name]![step]!;
        const hold = far(laid!.hold, [row[0]! / 1000, row[1]! / 1000, row[2]! / 1000]) * 1000;
        const wrist = far(laid!.wrist, [row[3]! / 1000, row[4]! / 1000, row[5]! / 1000]) * 1000;
        const dot = Math.min(1, Math.abs(laid!.turn[0] * q[0]! + laid!.turn[1] * q[1]! + laid!.turn[2] * q[2]! + laid!.turn[3] * q[3]!) / Math.hypot(q[0]!, q[1]!, q[2]!, q[3]!));
        const turn = (2 * Math.acos(dot) * 180) / Math.PI;
        steps += 1;
        mostHold = Math.max(mostHold, hold);
        mostWrist = Math.max(mostWrist, wrist);
        mostTurn = Math.max(mostTurn, turn);
        if (hold > SAME_MM || wrist > SAME_MM || turn > SAME_DEG) off.push(`${name} step ${step}: hold ${hold.toFixed(2)} mm, wrist ${wrist.toFixed(2)} mm, turn ${turn.toFixed(3)} degrees`);
      }
    }
    console.log(`MEASURED the arm's file against the place and turn tables on ${steps} steps of ${Object.keys(places.clips).length} performances: the hold ${mostHold.toFixed(3)} mm off at the most, his wrist ${mostWrist.toFixed(3)} mm, the hold's turn ${mostTurn.toFixed(4)} degrees`);
    expect(steps).toBeGreaterThan(5000);
    expect(off.slice(0, 12), `steps off the tables (${off.length})`).toEqual([]);
  });

  it("2. the arm's file stays small: every distinct row of turns once, 16 bits a number", () => {
    const bytes = readFileSync(new URL("../src/scenes/table/fanhold.salarm.json", import.meta.url)).length;
    const steps = Object.values(arm.clips).reduce((n, rows) => n + rows.length, 0);
    const named = new Set(Object.values(arm.clips).flat());
    console.log(`MEASURED fanhold.salarm.json: ${bytes} bytes; ${arm.rows} distinct rows of ${arm.moving} turns for ${steps} steps`);
    expect(bytes).toBeLessThanOrEqual(ARM_BYTES_MOST);
    expect(named.size, "every row is some step's, and none is written twice").toBe(arm.rows);
    expect(Math.max(...named), "no step names a row that is not there").toBe(arm.rows - 1);
    expect(arm.turns.length, "rows of 16-bit turns, base64").toBe(Math.ceil((arm.rows * arm.moving * 8) / 3) * 4);
  });
});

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

  it(`3. night.first, seed ${SEED}, ticks ${FROM} to ${TO}: on every tick his left hold has gone over 5 mm, every card of his upright fan is within 28 mm of the port's place of it`, () => {
    console.log(`MEASURED his upright fan, the port against the card as drawn: ${read.all.n} card ticks in all, the most ${mm(read.all.most)} mm (${read.all.at}); on the ${read.moved} ticks his hold has gone over 5 mm: ${read.mix.n} card ticks, the most ${mm(read.mix.most)} mm (${read.mix.at})`);
    expect(read.moved, "ticks on which his hold goes with his fan up").toBeGreaterThanOrEqual(40);
    expect(read.mix.over.slice(0, 12), `card ticks over 28 mm while his hand goes (${read.mix.over.length})`).toEqual([]);
    expect(read.all.over.slice(0, 12), `card ticks over 28 mm (${read.all.over.length})`).toEqual([]);
  });

  it("4. the first handoff: a card he gives up in his own exchange is at the port where his hand still holds it, from the first tick", () => {
    console.log(`MEASURED the cards he gives up, waiting in his hand: ${read.givenUp.n} card ticks, the most ${mm(read.givenUp.most)} mm (${read.givenUp.at})`);
    expect(read.givenUp.n, "card ticks of a card he gives up, still in his fan").toBeGreaterThanOrEqual(3);
    expect(read.givenUp.over.slice(0, 12), `card ticks over 28 mm (${read.givenUp.over.length})`).toEqual([]);
  });
});
