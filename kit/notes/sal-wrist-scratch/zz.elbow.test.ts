import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { moneyTopInSalsPlace, seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.ZZ_SEED ?? 2);
const K = config.clock.tickHz / config.clock.puppetStepHz;
interface E { ticks: number; over: number; over1: number; over5: number; most: number; where: string; holdOver: number; holdMost: number }
const blank = (): E => ({ ticks: 0, over: 0, over1: 0, over5: 0, most: 0, where: "", holdOver: 0, holdMost: 0 });
describe("scratch: his right elbow on the off-step ticks, by what the money does", () => {
  it(`seed ${SEED}`, async () => {
    await readTheList();
    const man = await joinFromDisk("rough", { stepped: false });
    seatSal(man, config);
    const right = man.body.holds.R as THREE.Object3D;
    const elbow = man.root.getObjectByName("forearm_R")!;
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const at = new THREE.Vector3(), wasR = new THREE.Vector3(), atE = new THREE.Vector3(), wasE = new THREE.Vector3();
    const his = (id: string): boolean => id === "roll.Sal.0" || id.startsWith("stack.Sal.");
    const setOf = (): string => world.things.list.filter((t) => t && t.where === "table" && his(t.id)).map((t) => `${t.id}:${t.p.join(",")}:${t.q.join(",")}`).join(";");
    const wayOf = (): number => world.things.list.filter((t) => t && his(t.id) && t.data?.path === true).length;
    const by = { "the top or the clear's standing set changed on the tick": blank(), "a stack of his or his roll is on a path in the world, this tick or the one before (set and top unchanged)": blank(), "every other": blank() };
    let has = false, topWas = 0, setWas = "", wayWas = 0;
    while (!world.game.over) {
      night.engine.step(1);
      const s = world.men.Sal;
      const offStep = sinceBodyStep(world.tick, s.actionSince, K) > 0;
      const top = moneyTopInSalsPlace(world);
      const set = setOf();
      const way = wayOf();
      man.drawAt(world, world.tick);
      right.getWorldPosition(at);
      elbow.getWorldPosition(atE);
      if (has && offStep) {
        const e = top !== topWas || set !== setWas ? by["the top or the clear's standing set changed on the tick"] : way > 0 || wayWas > 0 ? by["a stack of his or his roll is on a path in the world, this tick or the one before (set and top unchanged)"] : by["every other"];
        const mm = atE.distanceTo(wasE) * 1000;
        const hold = at.distanceTo(wasR) * 1000;
        e.ticks++;
        if (hold > 0.01) e.holdOver++;
        if (hold > e.holdMost) e.holdMost = hold;
        if (mm > 0.01) {
          e.over++;
          if (mm > 5) e.over5++;
          else if (mm >= 1) e.over1++;
        }
        if (mm > e.most) {
          e.most = mm;
          e.where = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, his hold ${hold.toFixed(2)} mm on it`;
        }
      }
      wasR.copy(at);
      wasE.copy(atE);
      topWas = top; setWas = set; wayWas = way;
      has = true;
    }
    man.dispose();
    for (const [name, e] of Object.entries(by)) console.log(`ELBOW seed ${SEED}, off-step ticks on which ${name}: ${e.ticks}; his elbow over 0.01 mm on ${e.over} (over 5 mm ${e.over5}, 1 to 5 mm ${e.over1}); the largest ${e.most.toFixed(2)} mm${e.where ? ` at ${e.where}` : ""}; his right hold over 0.01 mm on ${e.holdOver}, its largest ${e.holdMost.toFixed(2)} mm`);
    expect(has).toBe(true);
  }, 900_000);
});
