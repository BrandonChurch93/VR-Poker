import { afterAll, beforeAll, describe, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { writeFileSync } from "node:fs";

describe("zz b798 trace", () => {
  let sal: BuiltSal;
  beforeAll(async () => {
    await readTheList();
    sal = await joinFromDisk("rough");
  });
  afterAll(() => sal?.dispose());
  it("trace", () => {
    const seed = Number(process.env.SEED ?? 9);
    const from = Number(process.env.FROM ?? 5020);
    const to = Number(process.env.TO ?? 5100);
    const n = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const pL = new THREE.Vector3(), pR = new THREE.Vector3(), qL = new THREE.Vector3(), qR = new THREE.Vector3();
    const out: string[] = [];
    let has = false;
    for (let t = 0; t < 5400; t++) {
      n.engine.step(1);
      const s = world.men.Sal as any;
      sal.drawAt(world, world.tick);
      sal.root.updateMatrixWorld(true);
      sal.body.holds.L.getWorldPosition(pL);
      sal.body.holds.R.getWorldPosition(pR);
      if (has && world.tick >= from && world.tick <= to) {
        const dL = pL.distanceTo(qL) * 1000, dR = pR.distanceTo(qR) * 1000;
        if (dL > 0.05 || dR > 0.05)
          out.push(`tick ${world.tick} L ${dL.toFixed(1)} R ${dR.toFixed(1)} ${s.action}#${s.variant} since ${s.actionSince} cut=${s.cut} befores=${(s.befores ?? []).map((b: any) => `${b.action}#${b.variant}@${b.since}`).join(",")} homing=${s.homing ? `${s.homing.since}/${s.homing.cutAt}` : "-"}`);
      }
      qL.copy(pL); qR.copy(pR); has = true;
    }
    writeFileSync(`/tmp/b798_${process.env.LABEL ?? "x"}.txt`, out.join("\n") + "\n");
  });
});
