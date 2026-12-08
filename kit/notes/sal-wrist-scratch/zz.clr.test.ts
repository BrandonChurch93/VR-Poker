import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
const WIN: [number, number][] = [[104170, 104207]];
describe("scratch clear dbg", () => {
  it("seed 1987", async () => {
    await readTheList();
    const man = await joinFromDisk("rough", { stepped: false });
    seatSal(man, config);
    const right = man.body.holds.R as THREE.Object3D;
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const at = new THREE.Vector3(), was = new THREE.Vector3(), eat = new THREE.Vector3(), ewas = new THREE.Vector3();
    let top: THREE.Object3D = man.body.holds.R as THREE.Object3D;
    while (top.parent) top = top.parent;
    const el = top.getObjectByName("forearm_R")!;
    const last = Math.max(...WIN.map((w) => w[1]));
    while (!world.game.over && world.tick < last) {
      night.engine.step(1);
      const near = WIN.find((w) => world.tick >= w[0] - 300 && world.tick <= w[1]);
      if (!near) continue;
      const say = world.tick >= near[0];
      const dbg: any[] = [];
      (globalThis as any).__clearDbg = say ? dbg : undefined;
      const probe: string[] = [];
      (globalThis as any).__clearProbe = say && world.tick >= 104194 && world.tick <= 104198 ? probe : undefined;
      man.drawAt(world, world.tick);
      if (probe.length) console.log(`PROBE ${world.tick} ${probe.join(" // ")}`);
      right.getWorldPosition(at);
      el.getWorldPosition(eat);
      if (say) console.log(`CLR ${world.tick} (${(world.tick - world.men.Sal.actionSince) % 4}) hold y ${(at.y * 1000).toFixed(2)} moved ${(at.distanceTo(was) * 1000).toFixed(2)} elbow moved ${(eat.distanceTo(ewas) * 1000).toFixed(2)} :: ${dbg.map((d) => `mix ${d.mix.map((x: number) => x.toFixed(3)).join(" ")} t ${d.pen.toFixed(3)} [${d.log.join(" | ")}]`).join(" / ")}`);
      ewas.copy(eat);
      was.copy(at);
    }
    (globalThis as any).__clearDbg = undefined;
    expect(true).toBe(true);
  }, 600_000);
});
