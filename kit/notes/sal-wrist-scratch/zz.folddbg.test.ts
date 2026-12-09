import * as THREE from "three";
import { it } from "vitest";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
it("zz folddbg", async () => {
  const g = globalThis as unknown as { __zzFoldOff?: boolean; __zzFoldRedo?: boolean; __zzFoldLift?: number[] };
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const names = ["upper_arm_L", "forearm_L", "hand_L"];
  const objs = names.map((n) => man.root.getObjectByName(n)!);
  const rd = (): string => { man.root.updateMatrixWorld(true); return objs.map((o) => { const p = o.getWorldPosition(new THREE.Vector3()); return `(${(p.x * 1000).toFixed(1)}, ${(p.y * 1000).toFixed(1)}, ${(p.z * 1000).toFixed(1)}) q[${o.quaternion.toArray().map((v) => v.toFixed(4)).join(",")}]`; }).join(" | "); };
  const out: string[] = [];
  for (let st = 7; st <= 11; st++) {
    g.__zzFoldOff = true; man.pose("sal.action.fold.2", st); out.push(`DBG s${st} off   ${rd()}`);
    g.__zzFoldOff = false; g.__zzFoldLift = [0, 0, 0, 0, 0]; g.__zzFoldRedo = true; man.pose("sal.action.fold.2", st); out.push(`DBG s${st} zeros ${rd()}`);
    man.pose("sal.action.fold.2", st); out.push(`DBG s${st} again ${rd()}`);
  }
  console.log(out.join("\n"));
  man.dispose();
}, 120_000);
