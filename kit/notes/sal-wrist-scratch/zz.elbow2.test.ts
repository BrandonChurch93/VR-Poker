import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.ZZ_SEED ?? 2);
const TICKS = String(process.env.ZZ_TICKS ?? "57795").split(",").map(Number).sort((a, b) => a - b);
describe("scratch: the elbow's move by parts", () => {
  it(`seed ${SEED}`, async () => {
    await readTheList();
    const man = await joinFromDisk("rough", { stepped: false });
    seatSal(man, config);
    const right = man.body.holds.R as THREE.Object3D;
    const elbow = man.root.getObjectByName("forearm_R")!;
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const dbg: any = {};
    (globalThis as any).__salClearDbg = dbg;
    const read = (): { e: THREE.Vector3; h: THREE.Vector3; mix: number[] | null; whole: number[] | null; top: number[]; t: number; way: string[] } => {
      man.drawAt(world, world.tick);
      return { e: elbow.getWorldPosition(new THREE.Vector3()), h: right.getWorldPosition(new THREE.Vector3()), mix: dbg.mixOut ? [...dbg.mixOut] : null, whole: dbg.wholeOut ? [...dbg.wholeOut] : null, top: [...dbg.topOut], t: dbg.t, way: dbg.mixOut ? [...dbg.way] : [] };
    };
    const f = (v: number[] | null): string => (v ? v.map((x) => x.toFixed(4)).join(", ") : "no mix (nothing of his on a way)");
    for (const T of TICKS) {
      while (world.tick < T - 1) night.engine.step(1);
      dbg.mix = undefined; dbg.top = undefined;
      const a = read();
      night.engine.step(1);
      const b = read();
      const mm = (x: { e: THREE.Vector3; h: THREE.Vector3 }): string => `elbow ${(x.e.distanceTo(a.e) * 1000).toFixed(2)} mm, hold ${(x.h.distanceTo(a.h) * 1000).toFixed(2)} mm`;
      const s = world.men.Sal;
      console.log(`ELBOW2 seed ${SEED} tick ${T}, "${s.action}" since ${s.actionSince}: as drawn: ${mm(b)}. The clear's six numbers [have, swivel, lift] twice, the tick before: ${f(a.mix)} (guard ${a.t}); on the tick: ${f(b.mix)} (guard ${b.t}); things on a way: ${b.way.join(", ")}; the lift's top and share before ${a.top.map((x) => x.toFixed(4)).join(", ")}, on the tick ${b.top.map((x) => x.toFixed(4)).join(", ")}`);
      if (a.mix && b.mix) {
        const withMix = (m: (number | null)[]): string => { dbg.mix = m; dbg.top = undefined; const r = read(); dbg.mix = undefined; return `${mm(r)} (guard ${r.t})`; };
        console.log(`ELBOW2 seed ${SEED} tick ${T}: the swivels held at the tick before's: ${withMix([null, a.mix[1]!, null, null, a.mix[4]!, null])}; the lifts held: ${withMix([null, null, a.mix[2]!, null, null, a.mix[5]!])}; the haves held: ${withMix([a.mix[0]!, null, null, a.mix[3]!, null, null])}; all six held: ${withMix(a.mix)}`);
        dbg.top = a.top;
        const r = read();
        dbg.top = undefined;
        console.log(`ELBOW2 seed ${SEED} tick ${T}: the lift's top and share held at the tick before's: ${mm(r)}; with all six held too: ${(() => { dbg.mix = a.mix; dbg.top = a.top; const q = read(); dbg.mix = undefined; dbg.top = undefined; return mm(q); })()}`);
      }
    }
    man.dispose();
    (globalThis as any).__salClearDbg = undefined;
    expect(true).toBe(true);
  }, 900_000);
});
