import * as THREE from "three";
import { config } from "../../../../../../src/core/config";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
const p = new THREE.Vector3();
for (const who of ["Vince", "Donnie"] as const) {
  const b = await parseGlb(repoPath("public", "assets", "men", `${who.toLowerCase()}-body.rough.glb`));
  const man: any = who === "Vince" ? joinVince({ config, body: b.scene, animations: b.animations, tier: "rough" } as never) : joinDonnie({ config, body: b.scene, animations: b.animations } as never);
  (who === "Vince" ? seatVince : seatDonnie)(man, config);
  for (const [name, clip] of man.clips as Map<string, { steps: number }>) {
    if (!/push-a-bet|call|raise|ante|match/.test(name)) continue;
    let least = 9, at = 0;
    for (let s = 0; s < clip.steps; s++) { man.pose(name, s); man.root.updateMatrixWorld(true); man.body.holds.R.getWorldPosition(p); const d = Math.hypot(p.x, p.z); if (d < least) { least = d; at = s; } }
    console.log(`MEASURED ${name}: ${clip.steps} steps; the right hold comes nearest the table's middle at step ${at}: ${least.toFixed(4)} m`);
  }
}
