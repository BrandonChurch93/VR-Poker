import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.PL_SEED ?? 3);
const tier = (process.env.PL_TIER ?? "rough") as "rough" | "film";
// B6220 (3), scratch read, printed only: the arm's skin against the table's DRAWN rail, slab and felt (the meshes of
// public/models/table/table.<tier>.glb), by whole-step age, and what the seat's eye meets first on the line to each
// inside point. No pose is changed, man.ts carries no hook, nothing is drawn, no row.
type Body = { name: string; group: "table" | "man"; side: number; tri: Float64Array; n: number; bone?: Uint16Array; mesh?: THREE.Mesh; pos?: Float64Array; index?: ArrayLike<number> | null };
const rayTri = (o: number[], d: number[], t: Float64Array, k: number, side: number): number => {
  // Moller-Trumbore. side 2: both; 0: front alone (det > 0); 1: back alone. Returns t or -1.
  const ax = t[k]!, ay = t[k + 1]!, az = t[k + 2]!;
  const e1x = t[k + 3]! - ax, e1y = t[k + 4]! - ay, e1z = t[k + 5]! - az, e2x = t[k + 6]! - ax, e2y = t[k + 7]! - ay, e2z = t[k + 8]! - az;
  const px = d[1]! * e2z - d[2]! * e2y, py = d[2]! * e2x - d[0]! * e2z, pz = d[0]! * e2y - d[1]! * e2x;
  const det = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(det) < 1e-14) return -1;
  if (side === 0 && det < 0) return -1;
  if (side === 1 && det > 0) return -1;
  const inv = 1 / det, tx = o[0]! - ax, ty = o[1]! - ay, tz = o[2]! - az;
  const u = (tx * px + ty * py + tz * pz) * inv;
  if (u < 0 || u > 1) return -1;
  const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
  const w = (d[0]! * qx + d[1]! * qy + d[2]! * qz) * inv;
  if (w < 0 || u + w > 1) return -1;
  const tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
  return tt > 1e-7 ? tt : -1;
};
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Pp = new THREE.Vector3(), Q = new THREE.Vector3(), TR = new THREE.Triangle();
const distTri = (p: number[], t: Float64Array, k: number): number => {
  TR.a.set(t[k]!, t[k + 1]!, t[k + 2]!); TR.b.set(t[k + 3]!, t[k + 4]!, t[k + 5]!); TR.c.set(t[k + 6]!, t[k + 7]!, t[k + 8]!);
  Pp.set(p[0]!, p[1]!, p[2]!); TR.closestPointToPoint(Pp, Q);
  return Q.distanceTo(Pp);
};
it.skipIf(!builtOnDisk(tier))(`arm skin in the drawn table, ${tier}, seed ${seed}`, async () => {
  const T = `S ${tier} seed ${seed}`;
  await readTheList();
  const table = await parseGlb(`public/models/table/table.${tier}.glb`);
  table.scene.updateMatrixWorld(true);
  const tableBodies: Body[] = [];
  table.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry, pos = g.getAttribute("position"), ix = g.getIndex();
    const n = ix ? ix.count / 3 : pos.count / 3, tri = new Float64Array(n * 9);
    for (let i = 0; i < n * 3; i++) { const vi = ix ? ix.getX(i) : i; A.fromBufferAttribute(pos, vi).applyMatrix4(m.matrixWorld); tri[i * 3] = A.x; tri[i * 3 + 1] = A.y; tri[i * 3 + 2] = A.z; }
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
    tableBodies.push({ name: m.name, group: "table", side: mat.side, tri, n });
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n * 3; i++) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c]!, tri[i * 3 + c]!); hi[c] = Math.max(hi[c]!, tri[i * 3 + c]!); }
    console.log(`${T}: tablemesh "${m.name}" tris ${n} side ${mat.side} visible ${m.visible} min ${lo.map((x) => (x * 1000).toFixed(1)).join(",")} max ${hi.map((x) => (x * 1000).toFixed(1)).join(",")}`);
  });
  const three = tableBodies.filter((b) => b.name === "tablerail" || b.name === "tabletable" || b.name === "tablefelt");
  if (three.length !== 3) throw new Error(`the three meshes were not found: ${tableBodies.map((b) => b.name).join(" ")}`);
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) break; }
  const armNames = new Set(["upper_arm_R", "forearm_R"]);
  const skins: { mesh: THREE.SkinnedMesh; points: number[] }[] = [];
  const manBodies: Body[] = [];
  const boneNames: string[] = ["(none)"];
  const visibleAll = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  man.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!(m as THREE.Mesh).isMesh) return;
    const g = m.geometry, pos = g.getAttribute("position"), ix = g.getIndex();
    const n = ix ? ix.count / 3 : pos.count / 3;
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
    const bone = new Uint16Array(pos.count);
    if (m.isSkinnedMesh) {
      const si = g.getAttribute("skinIndex"), sw = g.getAttribute("skinWeight");
      const points: number[] = [];
      for (let i = 0; i < si.count; i++) {
        let w = 0, best = -1, bw = 0;
        for (let k = 0; k < 4; k++) { const b = m.skeleton.bones[si.getComponent(i, k)]; const x = sw.getComponent(i, k); if (b && armNames.has(b.name)) w += x; if (b && x > bw) { bw = x; best = si.getComponent(i, k); } }
        if (w > 0.5) points.push(i);
        if (best >= 0) { const nm = m.skeleton.bones[best]!.name; let id = boneNames.indexOf(nm); if (id < 0) { id = boneNames.length; boneNames.push(nm); } bone[i] = id; }
      }
      if (points.length) skins.push({ mesh: m, points });
    }
    manBodies.push({ name: m.name, group: "man", side: mat.side, tri: new Float64Array(n * 9), n, bone, mesh: m, pos: new Float64Array(pos.count * 3), index: ix ? (ix.array as ArrayLike<number>) : null });
  });
  console.log(`${T}: manmeshes ${manBodies.map((b) => `"${b.name}" tris ${b.n} side ${b.side} vis ${visibleAll(b.mesh!)}`).join(" | ")}`);
  console.log(`${T}: armskin ${skins.map((s) => `"${s.mesh.name}" ${s.points.length}`).join(" | ")}`);
  const eye = seatEyes(config) as unknown as number[];
  console.log(`${T}: eye ${eye.map((x) => (x * 1000).toFixed(1)).join(",")} felt ${TABLE.feltY} rail ${TABLE.feltY + TABLE.railRise}`);
  const poseMan = () => {
    for (const b of manBodies) {
      const m = b.mesh!, pos = b.pos!, cnt = pos.length / 3;
      for (let i = 0; i < cnt; i++) { m.getVertexPosition(i, A).applyMatrix4(m.matrixWorld); pos[i * 3] = A.x; pos[i * 3 + 1] = A.y; pos[i * 3 + 2] = A.z; }
      for (let i = 0; i < b.n * 3; i++) { const vi = b.index ? b.index[i]! : i; b.tri[i * 3] = pos[vi * 3]!; b.tri[i * 3 + 1] = pos[vi * 3 + 1]!; b.tri[i * 3 + 2] = pos[vi * 3 + 2]!; }
    }
  };
  const anyHit = (o: number[], d: number[]): number => { let best = Infinity; for (const b of three) for (let k = 0; k < b.n; k++) { const t = rayTri(o, d, b.tri, k * 9, 2); if (t > 0 && t < best) best = t; } return best; };
  const nearest = (p: number[]): { d: number; name: string } => { let best = Infinity, name = ""; for (const b of three) for (let k = 0; k < b.n; k++) { const d = distTri(p, b.tri, k * 9); if (d < best) { best = d; name = b.name; } } return { d: best, name }; };
  const mm = (x: number) => (x * 1000).toFixed(1);
  let since = -1;
  const v = new THREE.Vector3();
  for (let i = 0; i < 400 && !world.game.over; i++) {
    const sal = world.men.Sal!;
    if (since < 0 && sal.action === "take the keys") since = sal.actionSince;
    man.drawAt(world, world.tick);
    man.root.updateMatrixWorld(true);
    if (since >= 0) {
      const age = world.tick - since;
      if (age % 4 === 0 && age >= 0) {
        type In = { p: number[]; mesh: string; ix: number; near: number; nearName: string; up: number };
        const ins: In[] = [];
        let nUnderFelt = 0, nNearOut = 0;
        const edge: number[][] = [];
        for (const sk of skins) for (const ix of sk.points) {
          sk.mesh.getVertexPosition(ix, v).applyMatrix4(sk.mesh.matrixWorld);
          const r = Math.hypot(v.x, v.z);
          if (r < TABLE.radius && v.y < TABLE.feltY) nUnderFelt++;
          if (r > 0.64 || v.y > 0.78) continue;
          const p = [v.x, v.y, v.z];
          const up = v.y > 0.7535 ? Infinity : anyHit(p, [0, 1, 0]);
          const out = up === Infinity ? Infinity : anyHit(p, [v.x / r, 0, v.z / r]);
          if (up !== Infinity && out !== Infinity) { const nr = nearest(p); ins.push({ p, mesh: sk.mesh.name, ix, near: nr.d, nearName: nr.name, up }); }
          else { const nr = nearest(p); if (nr.d < 0.005) { nNearOut++; edge.push(p); } }
        }
        let deep: In | null = null;
        for (const x of ins) if (!deep || x.near > deep.near) deep = x;
        let upMax = 0; for (const x of ins) if (x.up > upMax) upMax = x.up;
        const byMesh = new Map<string, number>(); for (const x of ins) byMesh.set(x.mesh, (byMesh.get(x.mesh) ?? 0) + 1);
        let line = `${T}: age ${age} "${sal.action}" inside ${ins.length} underfelt600 ${nUnderFelt} | deepest ${deep ? `${mm(deep.near)} mm from "${deep.nearName}" at ${deep.p.map(mm).join(",")} out ${mm(Math.hypot(deep.p[0]!, deep.p[2]!))} in "${deep.mesh}" v${deep.ix}` : "none"} | most under the face above ${mm(upMax)} | by mesh ${[...byMesh].map(([k, n]) => `${k} ${n}`).join(" ") || "none"}`;
        if (ins.length > 0 || edge.length > 0) {
          poseMan();
          const first = (p: number[]) => {
            const d = [p[0]! - eye[0]!, p[1]! - eye[1]!, p[2]! - eye[2]!]; const L = Math.hypot(d[0]!, d[1]!, d[2]!); d[0]! /= L; d[1]! /= L; d[2]! /= L;
            const lo = [Math.min(eye[0]!, p[0]!) - 0.001, Math.min(eye[1]!, p[1]!) - 0.001, Math.min(eye[2]!, p[2]!) - 0.001], hi = [Math.max(eye[0]!, p[0]!) + 0.001, Math.max(eye[1]!, p[1]!) + 0.001, Math.max(eye[2]!, p[2]!) + 0.001];
            let best = L - 0.001, who = "the point itself", grp = "self", bone = "";
            for (const b of [...tableBodies, ...manBodies]) {
              if (b.mesh && !visibleAll(b.mesh)) continue;
              const t = b.tri;
              for (let k = 0; k < b.n; k++) {
                const j = k * 9;
                let skip = false;
                for (let c = 0; c < 3; c++) { const a = t[j + c]!, bb = t[j + 3 + c]!, cc = t[j + 6 + c]!; if ((a < lo[c]! && bb < lo[c]! && cc < lo[c]!) || (a > hi[c]! && bb > hi[c]! && cc > hi[c]!)) { skip = true; break; } }
                if (skip) continue;
                const tt = rayTri(eye, d, t, j, b.side);
                if (tt > 0 && tt < best) { best = tt; who = b.name; grp = b.group; bone = b.bone ? boneNames[b.bone[b.index ? b.index[k * 3]! : k * 3]!]! : ""; }
              }
            }
            return { who, grp, bone, gap: L - best };
          };
          const tally = (pts: number[][]) => { const m = new Map<string, number>(); let gapMin = Infinity, gapMax = 0; for (const p of pts) { const f = first(p); const key = f.grp === "self" ? "the point itself" : f.grp === "table" ? `table:${f.who}` : `man:${f.who}/${f.bone}`; m.set(key, (m.get(key) ?? 0) + 1); if (f.grp !== "self") { gapMin = Math.min(gapMin, f.gap); gapMax = Math.max(gapMax, f.gap); } } return `${[...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join("; ") || "none"}${gapMax > 0 ? ` (first thing ${mm(gapMin)} to ${mm(gapMax)} mm before the point)` : ""}`; };
          line += ` || EYE inside: ${tally(ins.map((x) => x.p))} || EDGE (not inside, within 5 mm of a face) ${edge.length}: ${tally(edge)}`;
        }
        console.log(line);
      }
      if (age >= 68) break;
    }
    night.engine.step(1);
  }
  off();
}, 600_000);
