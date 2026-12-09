// SCRATCH B4379 (2): why sal.action.fold.1's left hold differs between the tiers. Reads only; writes nothing.
import * as THREE from "three";
import { config } from "/home/user/workspace/vr/src/core/config.ts";
import { seatSal } from "/home/user/workspace/vr/src/scenes/sal/built/man.ts";
import { joinFromDisk } from "/home/user/workspace/vr/src/scenes/sal/built/testing.ts";
const CLIP = "sal.action.fold.1";
const GLASS_CX = 0.219, GLASS_CZ = -0.38, FELT_Y = config.seat.tableHeightM, GLASS_Y_MIN = FELT_Y, GLASS_Y_MAX = FELT_Y + 0.115, GLASS_R = 0.036;
const wall = (v: THREE.Vector3) => {
  const dr = Math.hypot(v.x - GLASS_CX, v.z - GLASS_CZ) - GLASS_R;
  const dy = v.y < GLASS_Y_MIN ? GLASS_Y_MIN - v.y : v.y > GLASS_Y_MAX ? v.y - GLASS_Y_MAX : 0;
  if (dr > 0 && dy > 0) return Math.hypot(dr, dy);
  if (dr > 0) return dr;
  if (dy > 0) return dy;
  return Math.max(dr, -Math.min(v.y - GLASS_Y_MIN, GLASS_Y_MAX - v.y));
};
const leftMeshes = (man: any) => {
  const items: any[] = [];
  man.body.root.traverse((o: any) => {
    if (!o.isSkinnedMesh) return;
    const lb = new Set<number>();
    o.skeleton.bones.forEach((b: any, i: number) => { if (/_L$/.test(b.name) && /^(hand|thumb|index|middle|ring|little)/.test(b.name)) lb.add(i); });
    if (lb.size === 0) return;
    const pos = o.geometry.getAttribute("position"), si = o.geometry.getAttribute("skinIndex"), sw = o.geometry.getAttribute("skinWeight");
    if (!pos || !si || !sw) return;
    const verts: number[] = [];
    for (let i = 0; i < pos.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (lb.has(si.getComponent(i, k))) w += sw.getComponent(i, k); if (w >= 0.25) verts.push(i); }
    if (verts.length) items.push({ sm: o, verts });
  });
  return items;
};
const minWall = (man: any, lm: any[]) => {
  man.root.updateMatrixWorld(true);
  let best = Infinity; const v = new THREE.Vector3();
  for (const { sm, verts } of lm) { sm.skeleton.update(); for (const i of verts) { v.fromBufferAttribute(sm.geometry.getAttribute("position"), i); sm.applyBoneTransform(i, v); v.applyMatrix4(sm.matrixWorld); const d = wall(v); if (d < best) best = d; } }
  return best;
};
const men: any = {};
for (const tier of ["film", "rough"] as const) {
  const man: any = await joinFromDisk(tier); seatSal(man, config); man.root.updateMatrixWorld(true);
  const lm = leftMeshes(man);
  men[tier] = { man, lm, U: man.root.getObjectByName("upper_arm_L"), F: man.root.getObjectByName("forearm_L"), H: man.root.getObjectByName("hand_L"), hold: man.body.holds.L };
  console.log(`[${tier}] left-hand meshes: ${lm.map((x: any) => `${x.sm.name} ${x.verts.length} of ${x.sm.geometry.getAttribute("position").count} points`).join("; ")}`);
}
const clip = men.film.man.clips.get(CLIP);
const tr = clip.tracks.find((t: any) => t.node?.name === "upper_arm_L" && t.values.length === t.times.length * 4);
console.log(`track of upper_arm_L: to ${String(tr.to)}, clip steps ${clip.steps}`);
const steps = Array.from(tr.times as Float32Array, (t: number) => Math.round(t * 15));
console.log(`keys at steps [${steps.join(", ")}]`);
const mm = (x: number) => (x * 1000).toFixed(2);
console.log("key step | hold film-rough mm | film mesh to glass, own track | rough mesh, own track | film mesh with rough's arm | rough mesh with film's arm");
for (let k = 0; k < steps.length; k++) {
  const s = steps[k]; const q: any = {}; const p: any = {}; const own: any = {};
  for (const tier of ["film", "rough"]) { const m = men[tier]; m.man.pose(CLIP, s); m.man.root.updateMatrixWorld(true); p[tier] = m.hold.getWorldPosition(new THREE.Vector3()); own[tier] = minWall(m.man, m.lm); q[tier] = [m.U.quaternion.clone(), m.F.quaternion.clone(), m.H.quaternion.clone()]; }
  const cross: any = {};
  for (const [tier, other] of [["film", "rough"], ["rough", "film"]]) { const m = men[tier]; m.man.pose(CLIP, s); m.U.quaternion.copy(q[other][0]); m.F.quaternion.copy(q[other][1]); m.H.quaternion.copy(q[other][2]); cross[tier] = minWall(m.man, m.lm); }
  console.log(`${k} s${s} | ${mm(p.film.distanceTo(p.rough))} | ${mm(own.film)} | ${mm(own.rough)} | ${mm(cross.film)} | ${mm(cross.rough)}`);
}
// every puppet step: the hold's distance between the tiers and each tier's least distance to the glass
let worst = 0, at = -1, n = 0; const least: any = { film: [Infinity, -1], rough: [Infinity, -1] };
for (let s = 0; s <= steps[steps.length - 1]; s++) {
  const p: any = {};
  for (const tier of ["film", "rough"]) { const m = men[tier]; m.man.pose(CLIP, s); m.man.root.updateMatrixWorld(true); p[tier] = m.hold.getWorldPosition(new THREE.Vector3()); const c = minWall(m.man, m.lm); if (c < least[tier][0]) least[tier] = [c, s]; }
  const d = p.film.distanceTo(p.rough); if (d > 1e-7) n++; if (d > worst) { worst = d; at = s; }
}
console.log(`all steps 0..${steps[steps.length - 1]}: the hold differs at ${n} steps, most ${mm(worst)} mm at step ${at}; least mesh to glass film ${mm(least.film[0])} mm at s${least.film[1]}, rough ${mm(least.rough[0])} mm at s${least.rough[1]}`);
