// Every clip of each man's body file: both wrists' own steps (file poses), as JSON. Usage: npx tsx pipeline/look/bench/men_pace/proofs/b698_rest/ownsteps.ts <dir of glbs> <rough|film> <out.json>
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { config } from "../../../../../../src/core/config";
import { parseGlb } from "../../../../../../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
const dir = process.argv[2]!, tier = process.argv[3] ?? "rough";
const v = new THREE.Vector3();
const out: Record<string, Record<string, number[]>> = {};
for (const who of ["vince", "donnie"] as const) {
  const b = await parseGlb(`${dir}/${who}-body.${tier}.glb`);
  const m: any = who === "vince" ? joinVince({ config, body: b.scene, animations: b.animations, tier } as never) : joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never);
  (who === "vince" ? seatVince : seatDonnie)(m, config);
  for (const side of ["R", "L"]) {
    const hand = m.bones.find((o: THREE.Object3D) => o.name === `hand_${side}`)!;
    const rows: Record<string, number[]> = {};
    for (const [clip, c] of m.clips as Map<string, { steps: number }>) {
      // from the rest (step 0 of idle.1) into step 0, then step to step
      m.pose(`${who}.action.idle-at-the-table.1`, 0); m.root.updateMatrixWorld(true); hand.getWorldPosition(v);
      let last = v.clone(); const ds: number[] = [];
      for (let s = 0; s < c.steps; s++) { m.pose(clip, s); m.root.updateMatrixWorld(true); hand.getWorldPosition(v); ds.push(Number((last.distanceTo(v) * 1000).toFixed(1))); last = v.clone(); }
      rows[clip] = ds;
    }
    out[`${who} ${side}`] = rows;
  }
}
writeFileSync(process.argv[4]!, JSON.stringify(out));
