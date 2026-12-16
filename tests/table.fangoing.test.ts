// VINCE'S HOLD ON THE STEPS OF A GOING-OVER IS TOLD WHERE HIS HAND IS DRAWN (the lead's B9077, Dec 16, 2026:
// "Stay on the actual mismatch, prioritize correcting Vince and Sal hold sampling without weakening
// identity/pose bars").
//
// THE FAULT. After a change of performance his drawer lays what is left of the gap on every bone
// (src/scenes/men/mix.ts, `makePoser`), so his left hold goes an arc. The port (src/scenes/table/fanhold.ts,
// `lay`) laid the same gap straight between two places of the hold. MEASURED before, night.first, seed 2, "show
// his cards" out of his idle, ticks 8188 to 8207: the port's fan 0.9, 7.7, 9.9, 7.7 and 3.7 mm from the fan as
// drawn on the five steps; his cards on their way down 4.3 mm off and the card under the palm named on 176 of
// 192 closings (tests/table.fanlay.test.ts, his original bars 1 mm and every closing).
//
// WHAT IT SHOWS
//   1. Vince's arm's file (fanhold.vincearm.json, made by fanhold.tool.ts; tests/table.fanholdmade.test.ts holds
//      it to the letter against the tool) lays his hold and its turn on every step of every performance where
//      his table of places and turns (fanhold.vince.json) has them.
//   2. The file stays small.
//   3. Real nights (night.first, the sound list read, seeds 2 and 5), his body built and drawn on every tick:
//      on EVERY tick of a going-over (what is drawn of him has a gap left, or his left arm stands in another
//      step) the port's hold of his fan is within his ORIGINAL bar of a fan in his hand (1 mm: tests/
//      table.fanaim.test.ts, BARS.Vince.p99, held here on every such tick and not on 99 in 100) of the hold of
//      the fan as drawn, and its turn within 1 degree. The straight lay on the same ticks is printed and is over
//      that bar (the fault is in these nights). On every other tick the port is the table's row as before: the
//      lay with the arm's file is, number for number, the lay without it.
//
// WHAT IT DOES NOT SHOW: Donnie (his going-over is laid straight still: MEASURED and printed in 3, no bar of
// his is changed and none is added); Sal (his drawer mixes by his plan: tests/table.fancarry.test.ts); a page
// whose body file did not load (the port's place stands: UNKNOWN how far from a stand-in). Ticks are asserted,
// nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { ownDrawnAt as donnieDrawnAt } from "../src/scenes/donnie/built/played";
import { DONNIE } from "../src/scenes/donnie/character";
import type { Drawn } from "../src/scenes/men/drawn";
import { fanHoldOf } from "../src/scenes/men/holds";
import { parseGlb } from "../src/scenes/sal/built/testing";
import { holdLAt, manFanHold, VINCE_ARM, vinceArmHoldOn } from "../src/scenes/table/fanhold";
import vinceArm from "../src/scenes/table/fanhold.vincearm.json";
import vinceTable from "../src/scenes/table/fanhold.vince.json";
import { builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { ownDrawnAt as vinceDrawnAt } from "../src/scenes/vince/built/played";
import { VINCE } from "../src/scenes/vince/character";
import { readTheList } from "../src/sound/testing/listread";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
/** tests/table.fancarry.test.ts, SAME_MM and SAME_DEG: how near the arm's file must lay a step to the tables. */
const SAME_MM = 0.15;
const SAME_DEG = 0.05;
/** The arm's file in bytes, MEASURED Dec 16, 2026: 46,904. */
const ARM_BYTES_MOST = 50_000;
/** tests/table.fanaim.test.ts, BARS.Vince.p99, metres, unchanged: held here on every tick of a going-over. */
const BAR_M = 0.001;
/** The most the port's turn of his fan may be from the drawn one on a tick of a going-over, degrees. */
const TURN_DEG = 1;
const TICKS = 30000;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const turnDeg = (a: readonly number[], b: readonly number[]): number => {
  const d = Math.min(1, Math.abs(a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!) / (Math.hypot(a[0]!, a[1]!, a[2]!, a[3]!) * Math.hypot(b[0]!, b[1]!, b[2]!, b[3]!)));
  return (2 * Math.acos(d) * 180) / Math.PI;
};
const mm = (v: number): string => (v * 1000).toFixed(1);
/** What is drawn of him has a gap left, or his left arm stands in another performance's step. */
const goingOver = (d: Readonly<Drawn>): boolean => (!!d.from && d.mix !== undefined && d.mix < 1) || d.arm?.side === "L";

describe("Vince's arm's file against his table of places and turns", () => {
  const places = vinceTable as unknown as { home: number[]; clips: Record<string, number[][]> };
  const arm = vinceArm as unknown as { moving: number; rows: number; turns: string; home: number; clips: Record<string, number[]> };

  it("1. on every step of every performance the arm's file lays the hold and its turn where his table has them", () => {
    expect(VINCE_ARM, "the arm's file is read").not.toBeNull();
    expect(Object.keys(arm.clips), "the same performances in the same order").toEqual(Object.keys(places.clips));
    let steps = 0;
    let mostHold = 0;
    let mostTurn = 0;
    const off: string[] = [];
    for (const [name, rows] of Object.entries(places.clips)) {
      expect(arm.clips[name]!.length, `${name}: the same count of steps`).toBe(rows.length);
      for (const [step, row] of rows.entries()) {
        const laid = vinceArmHoldOn(name, step);
        expect(laid, `${name} step ${step}: a row`).not.toBeNull();
        const hold = far(laid!.hold, [row[0]! / 1000, row[1]! / 1000, row[2]! / 1000]) * 1000;
        const turn = turnDeg(laid!.turn, row.slice(3, 7));
        steps += 1;
        mostHold = Math.max(mostHold, hold);
        mostTurn = Math.max(mostTurn, turn);
        if (hold > SAME_MM || turn > SAME_DEG) off.push(`${name} step ${step}: hold ${hold.toFixed(2)} mm, turn ${turn.toFixed(3)} degrees`);
      }
    }
    console.log(`MEASURED Vince's arm's file against his table on ${steps} steps of ${Object.keys(places.clips).length} performances: the hold ${mostHold.toFixed(3)} mm off at the most, its turn ${mostTurn.toFixed(4)} degrees`);
    expect(steps).toBeGreaterThan(1000);
    expect(off.slice(0, 12), `steps off the table (${off.length})`).toEqual([]);
  });

  it("2. the arm's file stays small: every distinct row of turns once, 16 bits a number", () => {
    const bytes = readFileSync(new URL("../src/scenes/table/fanhold.vincearm.json", import.meta.url)).length;
    const steps = Object.values(arm.clips).reduce((n, rows) => n + rows.length, 0);
    const named = new Set(Object.values(arm.clips).flat());
    console.log(`MEASURED fanhold.vincearm.json: ${bytes} bytes; ${arm.rows} distinct rows of ${arm.moving} turns for ${steps} steps`);
    expect(bytes).toBeLessThanOrEqual(ARM_BYTES_MOST);
    expect(named.size, "every row is some step's, and none is written twice").toBe(arm.rows);
    expect(Math.max(...named), "no step names a row that is not there").toBe(arm.rows - 1);
    expect(arm.turns.length, "rows of 16-bit turns, base64").toBe(Math.ceil((arm.rows * arm.moving * 8) / 3) * 4);
  });
});

type Drawer = { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
let men: Drawer[] = [];
let root: THREE.Group;
beforeAll(async () => {
  await readTheList();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
  root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, obj: THREE.Object3D) => markStandIn(id, obj) } as Stage;
  stage.scene.add(root);
  const no = (): never => {
    throw new Error("a stand-in was asked for: the body's file was not read");
  };
  const body = (man: string) => parseGlb(join(repo, "public", "assets", "men", `${man}-body.rough.glb`));
  const vince = await builtVince({ standIn: no, load: async () => { const b = await body("vince"); return joinVince({ config, body: b.scene, animations: b.animations, tier: "rough" }); } })(VINCE, stage, ctx);
  const donnie = await builtDonnie({ standIn: no, load: async () => { const b = await body("donnie"); return joinDonnie({ config, body: b.scene, animations: b.animations }); } })(DONNIE, stage, ctx);
  men = [vince, donnie] as never;
}, 300_000);
afterAll(() => men.forEach((m) => m.dispose?.()));

describe("Vince's hold on the steps of a going-over, the port against his hand as drawn (B9077)", () => {
  for (const seed of [2, 5]) {
    it(`3. a real night, his body drawn, seed ${seed}: on every tick of a going-over the port's hold is within his original bar of the drawn one`, () => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world: World = night.engine.world;
      const v = new THREE.Vector3();
      const q = new THREE.Quaternion();
      const drawnFan = (man: "Vince" | "Donnie") => {
        const node = root.getObjectByName(`${man.toLowerCase()}_hold_L`)!;
        node.getWorldPosition(v);
        node.getWorldQuaternion(q);
        return fanHoldOf(man, { p: [v.x, v.y, v.z], q: [q.x, q.y, q.z, q.w] });
      };
      let going = 0;
      let other = 0;
      let most = 0;
      let mostAt = "";
      let mostTurn = 0;
      let mostStraight = 0;
      let mostStraightAt = "";
      let overBarStraight = 0;
      let notTold = 0;
      let notRow = 0;
      const changes = new Set<string>();
      const off: string[] = [];
      // (Donnie, measured only: his going-over is laid straight still)
      let donnieGoing = 0;
      let donnieMost = 0;
      let donnieAt = "";
      while (world.tick < TICKS) {
        night.engine.step(1);
        const tick = world.tick;
        const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
        for (const m of men) m.draw(world, f);
        root.updateMatrixWorld(true);
        const d = vinceDrawnAt(world.men.Vince as never, tick, 4) as Readonly<Drawn>;
        const straight = holdLAt(vinceTable as never, d);
        const laid = holdLAt(vinceTable as never, d, VINCE_ARM);
        if (!goingOver(d)) {
          other += 1;
          if (!straight.p.every((n, i) => n === laid.p[i]) || !straight.q.every((n, i) => n === laid.q[i])) notRow += 1;
        } else {
          going += 1;
          changes.add(`${d.from?.name ?? "?"} > ${d.name}`);
          const pic = drawnFan("Vince");
          const port = manFanHold("Vince", world.men.Vince, tick, 4, world, null);
          if (!port) {
            notTold += 1;
          } else {
            const gap = far(port.p, pic.p);
            const turn = turnDeg(port.q, pic.q);
            if (gap > most) {
              most = gap;
              mostAt = `tick ${tick}, ${d.name} step ${d.step}`;
            }
            mostTurn = Math.max(mostTurn, turn);
            if (gap > BAR_M || turn > TURN_DEG) off.push(`tick ${tick}, ${d.name} step ${d.step}: ${mm(gap)} mm, ${turn.toFixed(2)} degrees`);
            // (the straight lay of the same tick, turned by his trunk as the port's is: the port's place less what the bones' lay added)
            const was = far([port.p[0] + straight.p[0] - laid.p[0], port.p[1] + straight.p[1] - laid.p[1], port.p[2] + straight.p[2] - laid.p[2]], pic.p);
            if (was > BAR_M) overBarStraight += 1;
            if (was > mostStraight) {
              mostStraight = was;
              mostStraightAt = `tick ${tick}, ${d.name} step ${d.step}`;
            }
          }
        }
        const dd = donnieDrawnAt(world.men.Donnie as never, tick, 4) as Readonly<Drawn>;
        if (goingOver(dd)) {
          const port = manFanHold("Donnie", world.men.Donnie, tick, 4, world, null);
          if (port) {
            donnieGoing += 1;
            const gap = far(port.p, drawnFan("Donnie").p);
            if (gap > donnieMost) {
              donnieMost = gap;
              donnieAt = `tick ${tick}, ${dd.name} step ${dd.step}`;
            }
          }
        }
      }
      console.log(
        `MEASURED seed ${seed}, Vince: ${going} ticks of a going-over (${changes.size} kinds of change), ${other} other ticks; the port's hold from the drawn one most ${mm(most)} mm (${mostAt}), its turn most ${mostTurn.toFixed(2)} degrees; no place told ${notTold}; ` +
          `the straight lay on the same ticks most ${mm(mostStraight)} mm (${mostStraightAt}), over his bar on ${overBarStraight}; other ticks where the lay is not the straight one ${notRow}. ` +
          `Donnie (laid straight still, no bar here): ${donnieGoing} ticks of a going-over, most ${mm(donnieMost)} mm (${donnieAt})`,
      );
      expect(going, "ticks of a going-over in the night").toBeGreaterThan(1000);
      expect(changes.size, "kinds of change of performance").toBeGreaterThan(5);
      expect(notTold, "ticks of a going-over with no place of the port").toBe(0);
      expect(off.slice(0, 12), `ticks of a going-over where the port is not at the drawn hold (${off.length})`).toEqual([]);
      expect(notRow, "other ticks where the lay with the arm's file is not the lay without it").toBe(0);
      // (the fault is in this night: without the bones' lay his bar is not met)
      expect(overBarStraight, "ticks where the straight lay is over his bar").toBeGreaterThan(0);
    }, 600_000);
  }
});
