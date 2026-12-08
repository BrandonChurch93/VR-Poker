import { describe, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
describe("dbg", () => {
  it("one file", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const hr = man.root.getObjectByName("hand_R")!, hl = man.root.getObjectByName("hand_L")!;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
    for (const name of (process.env.NAMES ?? "sal.action.deal.1").split(",")) {
      const clip = man.clips.get(name)!;
      man.pose(name, 0);
      const w = (globalThis as any).__spreadWarps?.get(name);
      const rows: string[] = [];
      for (let j = 0; j < clip.steps; j++) {
        man.pose(name, j); man.root.updateMatrixWorld(true); hr.getWorldPosition(c); hl.getWorldPosition(d);
        if (j > 0) rows.push(`${j}:${w ? w.w[j].toFixed(2) : j} R${(c.distanceTo(a) * 1000).toFixed(0)} L${(d.distanceTo(b) * 1000).toFixed(0)}`);
        a.copy(c); b.copy(d);
      }
      console.log(`DBG ${name} cap ${w ? (w.cap * 1000).toFixed(1) : "-"}: ${rows.join(" | ")}`);
    }
    man.dispose();
  });
});
