// headpitch.mts [tier] [tick]: B3916 (2), the head's pitch at the laugh's pose of lipgap.mts (F1.03 on a bare world, line and laugh from tick 120,
// read at tick 160 by default), from the drawn man's own matrix (joinFromDisk + seatSal + drawAt, as tests/scene.sal.b707-sip-look does), and the angle
// over the head's own level from which proof.mjs's front camera (level, at the mouth's height, the seat's distance) and the seat's eye see the mouth.
// Run from a laid tree: cd /tmp/wt231 && node_modules/.bin/tsx /tmp/mi/headpitch.mts rough 160. Reads files only; draws nothing.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
const T = process.cwd();
const THREE = await import(resolve(T, "node_modules/three/build/three.module.js"));
const { config } = await import(resolve(T, "src/core/config.ts"));
const { emptyWorld } = await import(resolve(T, "src/core/world.ts"));
const { seatSal } = await import(resolve(T, "src/scenes/sal/built/man.ts"));
const { joinFromDisk } = await import(resolve(T, "src/scenes/sal/built/testing.ts"));
const tier = (process.argv[2] ?? "rough") as "rough" | "film"; const ticks = (process.argv[3] ?? "160").split(",").map(Number);
const lineId = "F1.03", startTick = 120, endTick = 300;
const man = await joinFromDisk(tier, { lines: [lineId] }); seatSal(man, config);
for (const tick of ticks) {
  const world = emptyWorld(config, 1987); world.tick = tick;
  world.talk.speaking.push({ lineId, speaker: "Sal", what: "cue", startTick, endTick, cutTick: null, momentId: null });
  Object.assign(world.men.Sal, { lineId, lineSince: startTick, lineUntil: endTick, action: "laugh", actionSince: startTick, actionUntil: endTick });
  man.drawAt(world, tick); man.root.updateMatrixWorld(true);
  let mesh: any = null; man.head.root.traverse((o: any) => { if (!mesh && o.isMesh && o.morphTargetInfluences && o.geometry.getAttribute("position").count > 3000) mesh = o; });
  const M = (mesh ?? man.head.root).matrixWorld as any; const q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(); M.decompose(p, q, s);
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const deg = (r: number) => (r * 180 / Math.PI).toFixed(2);
  console.log(`${tier} tick ${tick}: the head's mesh ${mesh ? mesh.name : "(root)"}; its forward in the room (${fwd.x.toFixed(4)}, ${fwd.y.toFixed(4)}, ${fwd.z.toFixed(4)}); pitch ${deg(Math.asin(-fwd.y))} deg (plus = chin down), yaw ${deg(Math.atan2(fwd.x, fwd.z))} deg, roll ${deg(Math.atan2(right.y, up.y))} deg; scale ${s.x.toFixed(4)}`);
  // the mouth: the middle of the mesh's own mouth point (0, -0.080, 0.040 in the file's metres) in the room
  const mouth = new THREE.Vector3(0, -0.080, 0.040).applyMatrix4(M); console.log(`  the mouth's point in the room (${mouth.x.toFixed(3)}, ${mouth.y.toFixed(3)}, ${mouth.z.toFixed(3)})`);
  const inv = q.clone().invert();
  for (const [name, cam] of [["proof.mjs front (0, 1.20, 0.898)", [0, 1.2, 0.898]], ["the seat's eye (0, 1.25, 0.898)", [0, 1.25, 0.898]]] as const) {
    const d = new THREE.Vector3(cam[0], cam[1], cam[2]).sub(mouth); const dist = d.length(); d.applyQuaternion(inv);
    console.log(`  ${name}: ${dist.toFixed(3)} m from the mouth; seen from ${deg(Math.atan2(d.y, Math.hypot(d.x, d.z)))} deg over the head's own level, ${deg(Math.atan2(d.x, d.z))} deg to its left`);
  }
}
