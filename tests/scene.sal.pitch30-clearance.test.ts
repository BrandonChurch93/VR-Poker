// B1810 (4): At Sal's 30.0 deg downward head pitch cap (B1811), measure signed clearance in mm
// on both rough and film tiers through look-at-his-cards (1..3) and laugh (1..3) at that pitch:
//   - jaw & chin -> collar wings (>= 0 mm)
//   - jaw & chin -> tie (>= 0 mm)
//   - cigar -> lapel (>= 0 mm)
//   - cigar -> chest (>= 0 mm)
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { headOf } from "../src/faces/head";
import type { Performance } from "../src/faces/types";
import { joinSal, seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, builtPaths, parseGlb } from "../src/scenes/sal/built/testing";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { VIEW_FROM_SEAT } from "../src/scenes/table/layout";
import { resolve } from "node:path";

// What `npm run sal:roughcloth` (tools/sal_rough_cloth.mjs) wrote down of the rough body file: the one UV all
// corners but the tie's share, and the count of the tie's triangles.
const ROUGH_CLOTH_PATH = resolve(process.cwd(), "src/scenes/sal/built/rough.cloth.json");
let roughClothRead: { tie: { sharedUv: [number, number]; triangles: number } } | null = null;
const roughCloth = (): { tie: { sharedUv: [number, number]; triangles: number } } => {
  if (!existsSync(ROUGH_CLOTH_PATH)) throw new Error("src/scenes/sal/built/rough.cloth.json is not on the disk: run `npm run sal:roughcloth` and commit the file");
  roughClothRead ??= JSON.parse(readFileSync(ROUGH_CLOTH_PATH, "utf8")) as { tie: { sharedUv: [number, number]; triangles: number } };
  return roughClothRead;
};

interface Tri {
  ax: number; ay: number; az: number;
  bx: number; by: number; bz: number;
  cx: number; cy: number; cz: number;
  nx: number; ny: number; nz: number;
  minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number;
}

const PEAK_LAUGH_JAW_OPEN = 0.55;
const CARDS_LOOK_POINT: [number, number, number] = [0, 0.74, -0.30];

function segIntersectsTri(
  p0x: number, p0y: number, p0z: number,
  p1x: number, p1y: number, p1z: number,
  t: Tri,
): boolean {
  const dx = p1x - p0x, dy = p1y - p0y, dz = p1z - p0z;
  const e1x = t.bx - t.ax, e1y = t.by - t.ay, e1z = t.bz - t.az;
  const e2x = t.cx - t.ax, e2y = t.cy - t.ay, e2z = t.cz - t.az;
  const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
  const det = e1x * px + e1y * py + e1z * pz;
  if (det > -1e-10 && det < 1e-10) return false;
  const inv = 1 / det;
  const tx = p0x - t.ax, ty = p0y - t.ay, tz = p0z - t.az;
  const u = (tx * px + ty * py + tz * pz) * inv;
  if (u < 0 || u > 1) return false;
  const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
  const v = (dx * qx + dy * qy + dz * qz) * inv;
  if (v < 0 || u + v > 1) return false;
  const s = (e2x * qx + e2y * qy + e2z * qz) * inv;
  return s >= 0 && s <= 1;
}

function trisIntersect(a: Tri, b: Tri): boolean {
  if (a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY || a.maxZ < b.minZ || a.minZ > b.maxZ) return false;
  return (
    segIntersectsTri(a.ax, a.ay, a.az, a.bx, a.by, a.bz, b) ||
    segIntersectsTri(a.bx, a.by, a.bz, a.cx, a.cy, a.cz, b) ||
    segIntersectsTri(a.cx, a.cy, a.cz, a.ax, a.ay, a.az, b) ||
    segIntersectsTri(b.ax, b.ay, b.az, b.bx, b.by, b.bz, a) ||
    segIntersectsTri(b.bx, b.by, b.bz, b.cx, b.cy, b.cz, a) ||
    segIntersectsTri(b.cx, b.cy, b.cz, b.ax, b.ay, b.az, a)
  );
}

function closestPointOnTri(px: number, py: number, pz: number, t: Tri): [number, number, number] {
  const abx = t.bx - t.ax, aby = t.by - t.ay, abz = t.bz - t.az;
  const acx = t.cx - t.ax, acy = t.cy - t.ay, acz = t.cz - t.az;
  const apx = px - t.ax, apy = py - t.ay, apz = pz - t.az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return [t.ax, t.ay, t.az];
  const bpx = px - t.bx, bpy = py - t.by, bpz = pz - t.bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return [t.bx, t.by, t.bz];
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    return [t.ax + v * abx, t.ay + v * aby, t.az + v * abz];
  }
  const cpx = px - t.cx, cpy = py - t.cy, cpz = pz - t.cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return [t.cx, t.cy, t.cz];
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    return [t.ax + w * acx, t.ay + w * acy, t.az + w * acz];
  }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / (d4 - d3 + (d5 - d6));
    return [t.bx + w * (t.cx - t.bx), t.by + w * (t.cy - t.by), t.bz + w * (t.cz - t.bz)];
  }
  const denom = 1 / (va + vb + vc);
  const v = vb * denom;
  const w = vc * denom;
  return [t.ax + abx * v + acx * w, t.ay + aby * v + acy * w, t.az + abz * v + acz * w];
}

function bakeWorldVerts(m: THREE.Mesh): Float32Array {
  const pos = m.geometry.getAttribute("position");
  const n = pos.count;
  const out = new Float32Array(n * 3);
  const skinned = (m as THREE.SkinnedMesh).isSkinnedMesh && (m as THREE.SkinnedMesh).skeleton;
  if (skinned) (m as THREE.SkinnedMesh).skeleton.update();
  const morphPos = m.geometry.morphAttributes.position;
  const infl = m.morphTargetInfluences;
  const activeMorphs: Array<{ attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute; w: number }> = [];
  if (morphPos && infl) {
    for (let k = 0; k < morphPos.length; k++) {
      const w = infl[k] ?? 0;
      if (Math.abs(w) > 1e-6) activeMorphs.push({ attr: morphPos[k]!, w });
    }
  }
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    for (let k = 0; k < activeMorphs.length; k++) {
      const am = activeMorphs[k]!;
      v.x += am.attr.getX(i) * am.w;
      v.y += am.attr.getY(i) * am.w;
      v.z += am.attr.getZ(i) * am.w;
    }
    if (skinned) (m as THREE.SkinnedMesh).applyBoneTransform(i, v);
    v.applyMatrix4(m.matrixWorld);
    out[i * 3] = v.x;
    out[i * 3 + 1] = v.y;
    out[i * 3 + 2] = v.z;
  }
  return out;
}

function buildTris(
  verts: Float32Array,
  m: THREE.Mesh,
  filter?: (a: number, b: number, c: number, mx: number, my: number, mz: number) => boolean,
): Tri[] {
  const idx = m.geometry.index;
  const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(verts.length / 9);
  const out: Tri[] = [];
  for (let t = 0; t < nTris; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const ax = verts[a * 3]!, ay = verts[a * 3 + 1]!, az = verts[a * 3 + 2]!;
    const bx = verts[b * 3]!, by = verts[b * 3 + 1]!, bz = verts[b * 3 + 2]!;
    const cx = verts[c * 3]!, cy = verts[c * 3 + 1]!, cz = verts[c * 3 + 2]!;
    const mx = (ax + bx + cx) / 3, my = (ay + by + cy) / 3, mz = (az + bz + cz) / 3;
    if (filter && !filter(a, b, c, mx, my, mz)) continue;
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-10) continue;
    nx /= len; ny /= len; nz /= len;
    out.push({
      ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz,
      minX: Math.min(ax, bx, cx), maxX: Math.max(ax, bx, cx),
      minY: Math.min(ay, by, cy), maxY: Math.max(ay, by, cy),
      minZ: Math.min(az, bz, cz), maxZ: Math.max(az, bz, cz),
    });
  }
  return out;
}

function nearestSurfaceDist(px: number, py: number, pz: number, bTris: Tri[]): { d: number; dotN: number } {
  let minD2 = Infinity;
  let dotN = 1;
  for (const b of bTris) {
    const dx = px < b.minX ? b.minX - px : px > b.maxX ? px - b.maxX : 0;
    const dy = py < b.minY ? b.minY - py : py > b.maxY ? py - b.maxY : 0;
    const dz = pz < b.minZ ? b.minZ - pz : pz > b.maxZ ? pz - b.maxZ : 0;
    if (dx * dx + dy * dy + dz * dz >= minD2) continue;
    const [qx, qy, qz] = closestPointOnTri(px, py, pz, b);
    const vx = px - qx, vy = py - qy, vz = pz - qz;
    const d2 = vx * vx + vy * vy + vz * vz;
    if (d2 < minD2) {
      minD2 = d2;
      dotN = vx * b.nx + vy * b.ny + vz * b.nz;
    }
  }
  return { d: Math.sqrt(minD2), dotN };
}

function exactSignedDistMm(aTris: Tri[], bTris: Tri[]): { signedMm: number; hitTris: number } {
  if (aTris.length === 0 || bTris.length === 0) return { signedMm: 999, hitTris: 0 };
  let bMinX = Infinity, bMaxX = -Infinity, bMinY = Infinity, bMaxY = -Infinity, bMinZ = Infinity, bMaxZ = -Infinity;
  for (const t of bTris) {
    if (t.minX < bMinX) bMinX = t.minX;
    if (t.maxX > bMaxX) bMaxX = t.maxX;
    if (t.minY < bMinY) bMinY = t.minY;
    if (t.maxY > bMaxY) bMaxY = t.maxY;
    if (t.minZ < bMinZ) bMinZ = t.minZ;
    if (t.maxZ > bMaxZ) bMaxZ = t.maxZ;
  }

  let hitTris = 0;
  let maxDepth = 0;
  const penVerts: Array<[number, number, number]> = [];
  for (const a of aTris) {
    if (a.maxX < bMinX || a.minX > bMaxX || a.maxY < bMinY || a.minY > bMaxY || a.maxZ < bMinZ || a.minZ > bMaxZ) continue;
    let aHit = false;
    for (const b of bTris) {
      if (trisIntersect(a, b)) {
        hitTris++;
        aHit = true;
      }
    }
    if (aHit) penVerts.push([a.ax, a.ay, a.az], [a.bx, a.by, a.bz], [a.cx, a.cy, a.cz]);
  }
  if (hitTris > 0) {
    for (const [px, py, pz] of penVerts) {
      const { d, dotN } = nearestSurfaceDist(px, py, pz, bTris);
      if (dotN < 0 && d > maxDepth) maxDepth = d;
    }
    return { signedMm: -Math.max(0.1, maxDepth * 1000), hitTris };
  }

  let minD = Infinity;
  for (const a of aTris) {
    for (const [px, py, pz] of [
      [a.ax, a.ay, a.az],
      [a.bx, a.by, a.bz],
      [a.cx, a.cy, a.cz],
    ] as const) {
      const dxB = px < bMinX ? bMinX - px : px > bMaxX ? px - bMaxX : 0;
      const dyB = py < bMinY ? bMinY - py : py > bMaxY ? py - bMaxY : 0;
      const dzB = pz < bMinZ ? bMinZ - pz : pz > bMaxZ ? pz - bMaxZ : 0;
      if (dxB * dxB + dyB * dyB + dzB * dzB >= minD * minD) continue;
      const { d } = nearestSurfaceDist(px, py, pz, bTris);
      if (d < minD) minD = d;
    }
  }
  return { signedMm: minD * 1000, hitTris: 0 };
}

describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B1810 (4): Sal 30.0 deg downward head pitch clearance (jaw/chin vs collar/tie, cigar vs lapel/chest >= 0 mm)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: jaw/chin to collar wings & tie and cigar to lapel & chest stay >= 0 mm through look-at-cards and laugh at 30.0 deg pitch`, async () => {
        const laughPerf: Performance = {
          v: 1,
          id: "TEST.LAUGH",
          man: "Sal",
          kind: "laugh",
          silent: true,
          seconds: 10,
          hz: 60,
          frames: 600,
          timing: { from: "test", checked: true },
          curves: { jawOpen: Math.round(PEAK_LAUGH_JAW_OPEN * 255) },
          marks: [],
          accents: [],
          mood: [],
          words: [],
          looks: [],
          steps: { hz: 15, per: 4, picks: [] },
        };
        const paths = builtPaths(tier);
        const [bodyGlb, headGlb] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
        const man = joinSal({
          config,
          body: bodyGlb.scene,
          animations: bodyGlb.animations,
          head: headOf("Sal", tier, headGlb.scene),
          lines: { get: (id) => (id === "TEST.LAUGH" ? laughPerf : null) },
        });
        seatSal(man, config);
        const hm = man.root.getObjectByName("sal_head_mount")!;
        let headMesh: THREE.Mesh | null = null;
        const cigarMeshes: THREE.Mesh[] = [];
        hm.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh || !m.geometry) return;
          if (m.name === "head") headMesh = m;
          else if (m.name.startsWith("cigar")) cigarMeshes.push(m);
        });
        expect(headMesh).not.toBeNull();
        const hPos = headMesh!.geometry.getAttribute("position");
        const jawIdx = headMesh!.morphTargetDictionary!["jawOpen"]!;
        const jawAttr = headMesh!.geometry.morphAttributes.position![jawIdx]!;
        const isJawVert = new Uint8Array(hPos.count);
        for (let i = 0; i < hPos.count; i++) {
          const y = hPos.getY(i), z = hPos.getZ(i);
          const d = Math.hypot(jawAttr.getX(i), jawAttr.getY(i), jawAttr.getZ(i));
          if (d > 0.008 && y >= -0.145 && y <= -0.055 && z >= -0.035) isJawVert[i] = 1;
        }
        const bodyMeshes: Record<string, THREE.Mesh> = {};
        man.root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh || !m.geometry) return;
          if (m.name.startsWith("sal_")) bodyMeshes[m.name] = m;
        });

        const groups = [
          {
            kind: "look-cards",
            action: "look at his cards" as const,
            names: ["sal.action.look-at-his-cards.1", "sal.action.look-at-his-cards.2", "sal.action.look-at-his-cards.3"],
            jaw: 0,
          },
          {
            kind: "laugh",
            action: "laugh" as const,
            names: ["sal.action.laugh.1", "sal.action.laugh.2", "sal.action.laugh.3"],
            jaw: PEAK_LAUGH_JAW_OPEN,
          },
        ];

        for (const group of groups) {
          let minJC = Infinity, minJT = Infinity, minCL = Infinity, minCC = Infinity;
          let wJC = "", wJT = "", wCL = "", wCC = "";
          for (let vIdx = 0; vIdx < group.names.length; vIdx++) {
            const clipName = group.names[vIdx]!;
            const clip = man.clips.get(clipName)!;
            const world = emptyWorld(config, 1988);
            world.men.Sal.action = group.action;
            world.men.Sal.variant = vIdx;
            world.men.Sal.actionSince = 0;
            world.men.Sal.actionUntil = clip.steps * 4 + 10;
            world.men.Sal.lookPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromEyes = CARDS_LOOK_POINT;
            world.men.Sal.lookFromShoulders = CARDS_LOOK_POINT;
            world.men.Sal.lookFromStand = CARDS_LOOK_POINT;
            world.men.Sal.lookSince = -120;

            if (group.jaw > 0) {
              world.men.Sal.lineId = "TEST.LAUGH";
              world.men.Sal.lineSince = 0;
              world.men.Sal.lineUntil = clip.steps * 4 + 10;
            }

            const stepInc = Math.max(1, Math.floor(clip.steps / 8));
            for (let s = 0; s < clip.steps; s += stepInc) {
              man.drawAt(world, s * 4, { play: { name: clipName, step: s } });
              if (group.jaw > 0 && headMesh!.morphTargetInfluences) {
                headMesh!.morphTargetInfluences[jawIdx] = Math.max(headMesh!.morphTargetInfluences[jawIdx] ?? 0, group.jaw);
              }
              man.root.updateMatrixWorld(true);
              const q = new THREE.Quaternion();
              hm.getWorldQuaternion(q);
              const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
              const pitchDeg = (Math.atan2(-fwd.y, Math.hypot(fwd.x, fwd.z)) * 180) / Math.PI;

              const jawTris = buildTris(bakeWorldVerts(headMesh!), headMesh!, (a, b, c) => !!(isJawVert[a] && isJawVert[b] && isJawVert[c]));
              const cigarTris: Tri[] = [];
              for (const cm of cigarMeshes) cigarTris.push(...buildTris(bakeWorldVerts(cm), cm));
              const jMesh = bodyMeshes["sal_jacket"]!;
              const lapelTris = buildTris(bakeWorldVerts(jMesh), jMesh, (_a, _b, _c, _mx, my, mz) => my >= 0.78 && mz >= -0.78);

              let collarTris: Tri[], tieTris: Tri[], chestTris: Tri[];
              if (tier === "film") {
                const sMesh = bodyMeshes["sal_shirt"]!;
                collarTris = buildTris(bakeWorldVerts(sMesh), sMesh, (_a, _b, _c, _mx, my, mz) => my >= 0.90 && mz >= -0.68);
                const tMesh = bodyMeshes["sal_tie"]!;
                tieTris = buildTris(bakeWorldVerts(tMesh), tMesh);
                const vMesh = bodyMeshes["sal_waistcoat"]!;
                chestTris = buildTris(bakeWorldVerts(vMesh), vMesh, (_a, _b, _c, _mx, my) => my >= 0.75);
              } else {
                const bMesh = bodyMeshes["sal_body"]!;
                const bVerts = bakeWorldVerts(bMesh);
                const colAttr = bMesh.geometry.getAttribute("color");
                collarTris = buildTris(bVerts, bMesh, (a, b, c, _mx, my, mz) => {
                  if (my < 0.90 || mz < -0.68) return false;
                  const r = (colAttr.getX(a) + colAttr.getX(b) + colAttr.getX(c)) / 3;
                  const g = (colAttr.getY(a) + colAttr.getY(b) + colAttr.getY(c)) / 3;
                  return r >= 0.30 && g >= 0.22;
                });
                // The rough tie's triangles, told without a colour (B2053 (3)): a corner off the one UV every other
                // corner of sal_body shares, since only the tie is laid on its picture; the UV is read from
                // src/scenes/sal/built/rough.cloth.json, which `npm run sal:roughcloth` makes from the file. The
                // colour band this row had ("r > g + 0.04 && r < 0.65") took 525 triangles on aa358037's colours,
                // the collar's wings among them, and 213 on b13717c7's, pieces of the vest among them.
                const uvAttr = bMesh.geometry.getAttribute("uv");
                const [su, sv] = roughCloth().tie.sharedUv;
                const offShared = (i: number): boolean => Math.abs(uvAttr.getX(i) - su) > 1e-6 || Math.abs(uvAttr.getY(i) - sv) > 1e-6;
                tieTris = buildTris(bVerts, bMesh, (a, b, c) => offShared(a) || offShared(b) || offShared(c));
                expect(tieTris.length, "the rough tie's triangles by UV against rough.cloth.json's count").toBe(roughCloth().tie.triangles);
                chestTris = buildTris(bVerts, bMesh, (a, b, c, mx, my, mz) => {
                  if (my < 0.75 || my > 1.05 || mz < -0.75 || Math.abs(mx) > 0.30) return false;
                  const r = (colAttr.getX(a) + colAttr.getX(b) + colAttr.getX(c)) / 3;
                  const g = (colAttr.getY(a) + colAttr.getY(b) + colAttr.getY(c)) / 3;
                  return r < 0.30 && g < 0.22;
                });
              }

              const rJC = exactSignedDistMm(jawTris, collarTris);
              const rJT = exactSignedDistMm(jawTris, tieTris);
              const rCL = exactSignedDistMm(cigarTris, lapelTris);
              const rCC = exactSignedDistMm(cigarTris, chestTris);
              const tag = `${clipName}@s${s}(p=${pitchDeg.toFixed(1)}°)`;
              if (rJC.signedMm < minJC) { minJC = rJC.signedMm; wJC = `${tag} hits=${rJC.hitTris}`; }
              if (rJT.signedMm < minJT) { minJT = rJT.signedMm; wJT = `${tag} hits=${rJT.hitTris}`; }
              if (rCL.signedMm < minCL) { minCL = rCL.signedMm; wCL = `${tag} hits=${rCL.hitTris}`; }
              if (rCC.signedMm < minCC) { minCC = rCC.signedMm; wCC = `${tag} hits=${rCC.hitTris}`; }
            }
          }
          console.log(
            `MEASURED B1810 ${tier} [${group.kind}]: jaw->collar=${minJC.toFixed(2)}mm (${wJC}), jaw->tie=${minJT.toFixed(2)}mm (${wJT}), cigar->lapel=${minCL.toFixed(2)}mm (${wCL}), cigar->chest=${minCC.toFixed(2)}mm (${wCC})`,
          );
          expect(minJC, `${tier} ${group.kind} jaw/chin -> collar wings (${wJC})`).toBeGreaterThanOrEqual(0);
          expect(minJT, `${tier} ${group.kind} jaw/chin -> tie (${wJT})`).toBeGreaterThanOrEqual(0);
          expect(minCL, `${tier} ${group.kind} cigar -> lapel (${wCL})`).toBeGreaterThanOrEqual(0);
          expect(minCC, `${tier} ${group.kind} cigar -> chest (${wCC})`).toBeGreaterThanOrEqual(0);
        }
      }, 90_000);
    }
  },
);

// B2086 (3): the jaw against the vest. The row above holds the jaw off the collar and the tie and the cigar off the
// lapel and the chest; nothing held the jaw and chin off the vest's own cloth, and at his cards they stand in it
// (older than the collar's yield). Read the same way as the row above: the same jaw and chin triangles (the head's
// points the jawOpen shape moves by more than 8 mm, in the same box), the same look at his cards (the look point
// held for long), the same performances and the same steps (every floor(steps / 8)th), the same signed distance
// (a crossing of triangles reads minus the deepest crossing corner's depth, at least -0.1 mm; none reads the
// nearest distance). The vest's triangles: on film the mesh sal_waistcoat from y 0.75 up, as the row above takes
// the chest; on rough the triangles of sal_body from y 0.75 up whose three corners all carry the vest's colour of
// b13717c7 (red under 0.2, blue over red and over 0.1; the jacket's, the tie's and the shirt's colours are out).
// Bar: 0 mm or more on both tiers through his cards and the laugh.
describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B2086 (3): Sal's jaw and chin stay out of the vest's cloth (>= 0 mm) through look-at-cards and laugh",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: jaw/chin to the vest stays >= 0 mm through look-at-cards and laugh`, async () => {
        const laughPerf: Performance = {
          v: 1, id: "TEST.LAUGH", man: "Sal", kind: "laugh", silent: true, seconds: 10, hz: 60, frames: 600,
          timing: { from: "test", checked: true },
          curves: { jawOpen: Math.round(PEAK_LAUGH_JAW_OPEN * 255) },
          marks: [], accents: [], mood: [], words: [], looks: [],
          steps: { hz: 15, per: 4, picks: [] },
        };
        const paths = builtPaths(tier);
        const [bodyGlb, headGlb] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
        const man = joinSal({
          config,
          body: bodyGlb.scene,
          animations: bodyGlb.animations,
          head: headOf("Sal", tier, headGlb.scene),
          lines: { get: (id) => (id === "TEST.LAUGH" ? laughPerf : null) },
        });
        seatSal(man, config);
        const hm = man.root.getObjectByName("sal_head_mount")!;
        let headMesh: THREE.Mesh | null = null;
        hm.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.geometry && m.name === "head") headMesh = m;
        });
        expect(headMesh).not.toBeNull();
        const hPos = headMesh!.geometry.getAttribute("position");
        const jawIdx = headMesh!.morphTargetDictionary!["jawOpen"]!;
        const jawAttr = headMesh!.geometry.morphAttributes.position![jawIdx]!;
        const isJawVert = new Uint8Array(hPos.count);
        for (let i = 0; i < hPos.count; i++) {
          const y = hPos.getY(i), z = hPos.getZ(i);
          const d = Math.hypot(jawAttr.getX(i), jawAttr.getY(i), jawAttr.getZ(i));
          if (d > 0.008 && y >= -0.145 && y <= -0.055 && z >= -0.035) isJawVert[i] = 1;
        }
        let vestMesh: THREE.Mesh | null = null;
        man.root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.geometry && m.name === (tier === "film" ? "sal_waistcoat" : "sal_body")) vestMesh = m;
        });
        expect(vestMesh, `${tier}: the mesh that holds the vest`).not.toBeNull();
        const vMesh = vestMesh!;
        const col = tier === "rough" ? vMesh.geometry.getAttribute("color") : null;
        const vestColoured = (i: number): boolean => col!.getX(i) < 0.2 && col!.getZ(i) > col!.getX(i) && col!.getZ(i) > 0.1;

        const groups = [
          { kind: "look-cards", action: "look at his cards" as const, names: ["sal.action.look-at-his-cards.1", "sal.action.look-at-his-cards.2", "sal.action.look-at-his-cards.3"], jaw: 0 },
          { kind: "laugh", action: "laugh" as const, names: ["sal.action.laugh.1", "sal.action.laugh.2", "sal.action.laugh.3"], jaw: PEAK_LAUGH_JAW_OPEN },
        ];
        const said: string[] = [];
        const worst: Record<string, { mm: number; at: string }> = {};
        for (const group of groups) {
          let min = Infinity, at = "", poses = 0, crossing = 0, vestCount = 0;
          for (let vIdx = 0; vIdx < group.names.length; vIdx++) {
            const clipName = group.names[vIdx]!;
            const clip = man.clips.get(clipName)!;
            const world = emptyWorld(config, 1988);
            world.men.Sal.action = group.action;
            world.men.Sal.variant = vIdx;
            world.men.Sal.actionSince = 0;
            world.men.Sal.actionUntil = clip.steps * 4 + 10;
            world.men.Sal.lookPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromEyes = CARDS_LOOK_POINT;
            world.men.Sal.lookFromShoulders = CARDS_LOOK_POINT;
            world.men.Sal.lookFromStand = CARDS_LOOK_POINT;
            world.men.Sal.lookSince = -120;
            if (group.jaw > 0) {
              world.men.Sal.lineId = "TEST.LAUGH";
              world.men.Sal.lineSince = 0;
              world.men.Sal.lineUntil = clip.steps * 4 + 10;
            }
            const stepInc = Math.max(1, Math.floor(clip.steps / 8));
            for (let s = 0; s < clip.steps; s += stepInc) {
              man.drawAt(world, s * 4, { play: { name: clipName, step: s } });
              if (group.jaw > 0 && headMesh!.morphTargetInfluences) {
                headMesh!.morphTargetInfluences[jawIdx] = Math.max(headMesh!.morphTargetInfluences[jawIdx] ?? 0, group.jaw);
              }
              man.root.updateMatrixWorld(true);
              const q = new THREE.Quaternion();
              hm.getWorldQuaternion(q);
              const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
              const pitchDeg = (Math.atan2(-fwd.y, Math.hypot(fwd.x, fwd.z)) * 180) / Math.PI;
              const jawTris = buildTris(bakeWorldVerts(headMesh!), headMesh!, (a, b, c) => !!(isJawVert[a] && isJawVert[b] && isJawVert[c]));
              const vestTris = buildTris(bakeWorldVerts(vMesh), vMesh, (a, b, c, _mx, my) => my >= 0.75 && (tier === "film" || (vestColoured(a) && vestColoured(b) && vestColoured(c))));
              vestCount = vestTris.length;
              const r = exactSignedDistMm(jawTris, vestTris);
              poses++;
              if (r.hitTris > 0) crossing++;
              if (r.signedMm < min) { min = r.signedMm; at = `${clipName}@s${s}(p=${pitchDeg.toFixed(1)}°) hits=${r.hitTris}`; }
            }
          }
          expect(vestCount, `${tier}: the vest's triangles read`).toBeGreaterThan(100);
          worst[group.kind] = { mm: min, at };
          said.push(`[${group.kind}] jaw->vest=${min.toFixed(2)}mm (${at}); poses read ${poses}, with a crossing ${crossing}; vest triangles ${vestCount}`);
        }
        console.log(`MEASURED B2086(3) ${tier}: ${said.join("; ")}`);
        for (const group of groups) {
          expect(worst[group.kind]!.mm, `${tier} ${group.kind} jaw/chin -> vest (${worst[group.kind]!.at})`).toBeGreaterThanOrEqual(0);
        }
      }, 90_000);
    }
  },
);

// B2116 (1): the jaw against the jacket's collar, read beside the vest. The first row holds the cigar off the lapel
// and nothing held the jaw and chin off the jacket; at his cards and in the laugh they stand in the jacket's collar
// beside the neck. Read as the two rows above: the same jaw and chin triangles, the same look at his cards, the same
// performances, the same steps, the same signed distance. The jacket's triangles: on both tiers the mesh sal_jacket,
// the triangles whose middle stands at y 0.95 or over and z -0.78 or over (the first row's lapel, taken from 0.95 up
// in place of 0.78: from 0.78 the film row read 7,232 triangles and took 37.9 s alone with the same two numbers).
// The laugh is read with the jaw at 0, 0.15, 0.30, 0.45 and 0.55, as the vest's wider row reads it.
// Bars: 0 mm or more on both tiers through his cards and the laugh; and, each side read by itself, 0 poses in which
// that side's own shapes (`jacketYieldL` and film's `jacketYieldEdgeL`; `jacketYieldR`) have moved its collar 1 mm
// or more while the jaw stood 15 mm clear or more of that side of the jacket with no shape on it; and a side's
// shapes together never give more than one whole move (12 mm).
describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B2116 (1): Sal's jaw and chin stay out of the jacket's collar (>= 0 mm) through look-at-cards and laugh",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: jaw/chin to the jacket stays >= 0 mm through look-at-cards and laugh`, async () => {
        const laughPerf: Performance = {
          v: 1, id: "TEST.LAUGH", man: "Sal", kind: "laugh", silent: true, seconds: 10, hz: 60, frames: 600,
          timing: { from: "test", checked: true },
          curves: { jawOpen: Math.round(PEAK_LAUGH_JAW_OPEN * 255) },
          marks: [], accents: [], mood: [], words: [], looks: [],
          steps: { hz: 15, per: 4, picks: [] },
        };
        const paths = builtPaths(tier);
        const [bodyGlb, headGlb] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
        const man = joinSal({
          config,
          body: bodyGlb.scene,
          animations: bodyGlb.animations,
          head: headOf("Sal", tier, headGlb.scene),
          lines: { get: (id) => (id === "TEST.LAUGH" ? laughPerf : null) },
        });
        seatSal(man, config);
        const hm = man.root.getObjectByName("sal_head_mount")!;
        let headMesh: THREE.Mesh | null = null;
        hm.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.geometry && m.name === "head") headMesh = m;
        });
        expect(headMesh).not.toBeNull();
        const hPos = headMesh!.geometry.getAttribute("position");
        const jawIdx = headMesh!.morphTargetDictionary!["jawOpen"]!;
        const jawAttr = headMesh!.geometry.morphAttributes.position![jawIdx]!;
        const isJawVert = new Uint8Array(hPos.count);
        for (let i = 0; i < hPos.count; i++) {
          const y = hPos.getY(i), z = hPos.getZ(i);
          const d = Math.hypot(jawAttr.getX(i), jawAttr.getY(i), jawAttr.getZ(i));
          if (d > 0.008 && y >= -0.145 && y <= -0.055 && z >= -0.035) isJawVert[i] = 1;
        }
        let jacketMesh: THREE.Mesh | null = null;
        man.root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.geometry && m.name === "sal_jacket") jacketMesh = m;
        });
        expect(jacketMesh, `${tier}: the mesh sal_jacket`).not.toBeNull();
        const jMesh = jacketMesh!;

        const groups = [
          { kind: "look-cards", action: "look at his cards" as const, names: ["sal.action.look-at-his-cards.1", "sal.action.look-at-his-cards.2", "sal.action.look-at-his-cards.3"], jaw: 0 },
          ...[0, 0.15, 0.3, 0.45].map((jaw) => ({ kind: `laugh jaw ${jaw.toFixed(2)}`, action: "laugh" as const, names: ["sal.action.laugh.1", "sal.action.laugh.2", "sal.action.laugh.3"], jaw })),
          { kind: "laugh", action: "laugh" as const, names: ["sal.action.laugh.1", "sal.action.laugh.2", "sal.action.laugh.3"], jaw: PEAK_LAUGH_JAW_OPEN },
        ];
        const jShapes = vestShapesOf(man.root, "jacketYield");
        const jRestX = jMesh.geometry.getAttribute("position");
        let movedPoses = 0, noNeed = 0, clearestMoved = -Infinity, clearestAt = "", greatestMove = 0;
        const said: string[] = [];
        const worst: Record<string, { mm: number; at: string }> = {};
        for (const group of groups) {
          let min = Infinity, at = "", poses = 0, crossing = 0, jacketCount = 0;
          const crossed: string[] = [];
          if (group.jaw > 0) laughPerf.curves = { jawOpen: Math.round(group.jaw * 255) };
          for (let vIdx = 0; vIdx < group.names.length; vIdx++) {
            const clipName = group.names[vIdx]!;
            const clip = man.clips.get(clipName)!;
            const world = emptyWorld(config, 1988);
            world.men.Sal.action = group.action;
            world.men.Sal.variant = vIdx;
            world.men.Sal.actionSince = 0;
            world.men.Sal.actionUntil = clip.steps * 4 + 10;
            world.men.Sal.lookPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromEyes = CARDS_LOOK_POINT;
            world.men.Sal.lookFromShoulders = CARDS_LOOK_POINT;
            world.men.Sal.lookFromStand = CARDS_LOOK_POINT;
            world.men.Sal.lookSince = -120;
            if (group.jaw > 0) {
              world.men.Sal.lineId = "TEST.LAUGH";
              world.men.Sal.lineSince = 0;
              world.men.Sal.lineUntil = clip.steps * 4 + 10;
            }
            const stepInc = Math.max(1, Math.floor(clip.steps / 8));
            for (let s = 0; s < clip.steps; s += stepInc) {
              man.drawAt(world, s * 4, { play: { name: clipName, step: s } });
              if (group.jaw > 0 && headMesh!.morphTargetInfluences) {
                headMesh!.morphTargetInfluences[jawIdx] = Math.max(headMesh!.morphTargetInfluences[jawIdx] ?? 0, group.jaw);
              }
              man.root.updateMatrixWorld(true);
              const q = new THREE.Quaternion();
              hm.getWorldQuaternion(q);
              const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
              const pitchDeg = (Math.atan2(-fwd.y, Math.hypot(fwd.x, fwd.z)) * 180) / Math.PI;
              const jawTris = buildTris(bakeWorldVerts(headMesh!), headMesh!, (a, b, c) => !!(isJawVert[a] && isJawVert[b] && isJawVert[c]));
              const jacketTris = buildTris(bakeWorldVerts(jMesh), jMesh, (_a, _b, _c, _mx, my, mz) => my >= 0.95 && mz >= -0.78);
              jacketCount = jacketTris.length;
              const r = exactSignedDistMm(jawTris, jacketTris);
              poses++;
              // Each side by itself (the left collar stands 2.6 to 9.6 mm from the jaw in every pose read, so the two
              // sides read as one would count nothing): where a side's shape has moved its collar 1 mm or more, how
              // clear the jaw stood of that side of the jacket with no shape on it.
              for (const sgn of [1, -1]) {
                // A side's move: its shapes' moves together (film's left has two, `jacketYieldL` and
                // `jacketYieldEdgeL`, the same move twice).
                const letter = sgn === 1 ? "L" : "R";
                let moveMm = 0;
                for (const sh of jShapes) if (sh.name.endsWith(letter)) moveMm += (sh.mesh.morphTargetInfluences![sh.index] ?? 0) * sh.longestMm;
                greatestMove = Math.max(greatestMove, moveMm);
                if (moveMm < 1) continue;
                movedPoses++;
                const kept = jShapes.map((o) => o.mesh.morphTargetInfluences![o.index] ?? 0);
                for (const o of jShapes) o.mesh.morphTargetInfluences![o.index] = 0;
                const bare = exactSignedDistMm(jawTris, buildTris(bakeWorldVerts(jMesh), jMesh, (va, _b, _c, _mx, my, mz) => my >= 0.95 && mz >= -0.78 && jRestX.getX(va) * sgn > 0));
                jShapes.forEach((o, k) => { o.mesh.morphTargetInfluences![o.index] = kept[k]!; });
                if (bare.signedMm >= 15) noNeed++;
                if (bare.signedMm > clearestMoved) { clearestMoved = bare.signedMm; clearestAt = `${letter}|${clipName.replace("sal.action.", "")}|jaw${group.jaw.toFixed(2)}|s${s} moved ${moveMm.toFixed(2)}mm`; }
              }
              if (r.hitTris > 0) {
                crossing++;
                // The pose, its depth and the weights the draw gave the jacket's two shapes there (L, R; "none" on a
                // file whose jacket has no shape).
                const dict = jMesh.morphTargetDictionary, infl = jMesh.morphTargetInfluences;
                const wOf = (name: string): string => (dict && infl && typeof dict[name] === "number" ? (infl[dict[name]!] ?? 0).toFixed(2) : "none");
                crossed.push(`${clipName.replace("sal.action.", "")}@s${s} ${r.signedMm.toFixed(2)}mm w ${wOf("jacketYieldL")}/${wOf("jacketYieldR")}`);
              }
              if (r.signedMm < min) { min = r.signedMm; at = `${clipName}@s${s}(p=${pitchDeg.toFixed(1)}°) hits=${r.hitTris}`; }
            }
          }
          if (crossed.length > 0) said.push(`[${group.kind}] crossing poses: ${crossed.join(", ")}`);
          expect(jacketCount, `${tier}: the jacket's triangles read`).toBeGreaterThan(100);
          worst[group.kind] = { mm: min, at };
          said.push(`[${group.kind}] jaw->jacket=${min.toFixed(2)}mm (${at}); poses read ${poses}, with a crossing ${crossing}; jacket triangles ${jacketCount}`);
        }
        console.log(`MEASURED B2116(1) ${tier}: ${said.join("; ")}`);
        console.log(`MEASURED B2116(1) ${tier}: shapes that start jacketYield ${jShapes.length}; sides (a pose's left and right counted apart) whose shape moved the collar 1 mm or more ${movedPoses}; of those, with the jaw 15 mm clear or more of that side unmoved ${noNeed}; a side's greatest move ${greatestMove.toFixed(2)}mm; the clearest side that moved ${movedPoses ? `${clearestMoved.toFixed(2)}mm (${clearestAt})` : "none"}`);
        for (const group of groups) {
          expect(worst[group.kind]!.mm, `${tier} ${group.kind} jaw/chin -> jacket (${worst[group.kind]!.at})`).toBeGreaterThanOrEqual(0);
        }
        expect(noNeed, `${tier}: sides whose collar moved 1 mm or more with the jaw 15 mm clear of that side unmoved`).toBe(0);
        expect(greatestMove, `${tier}: a side's shapes together, the greatest move in mm`).toBeLessThanOrEqual(12.01);
      }, 240_000);
    }
  },
);

// B2171 (2): the wider row of the jaw against the vest. The row of B2086 (3) reads the laugh with the jaw at 0.55 and
// his cards with the look held on them for long; it does not read the jaw between (his own laugh sounds, F1.02 and
// F1.03, peak at 0.451) nor the head on its way down. This row reads, with the same jaw and vest triangles and the
// same depth of a crossing as that row:
//   - the three laugh performances, every floor(steps / 8)th step, with the jaw at 0, 0.15, 0.30, 0.45 and 0.55
//     (at 0 no line is spoken; else a line whose jawOpen curve is that number throughout, as that row's);
//   - the three looks at his cards, the same steps, with the look held for long on a point of the line from the
//     player's eye (VIEW_FROM_SEAT.from) to the cards' point, at 0.40, 0.45 ... 0.95 of the way; a pose is read when
//     the head's world pitch stands from 12 to 24 deg.
// Bars: 0 poses with a crossing on both tiers; no pose deeper than on 08a9b498 (a pose crossing here and not there
// is deeper); and (B2184 (2)) 0 poses in which the rim has moved 1 mm or more while the jaw stood 15 mm clear or more
// of the vest with no shape on it. The table JAW_VEST_08A9B498 holds the poses that crossed on 08a9b498's two body files and their depth,
// written by this row itself run on those files with SAL_JAW_VEST_TABLE=<file> (it then writes and does not judge).
const JAW_VEST_08A9B498: Record<string, Record<string, number>> = JSON.parse(
  readFileSync(resolve(process.cwd(), "tests/scene.sal.jaw-vest.08a9b498.json"), "utf8"),
) as Record<string, Record<string, number>>;
const anyCrossing = (aTris: Tri[], bTris: Tri[]): boolean => {
  for (const a of aTris) for (const b of bTris) if (trisIntersect(a, b)) return true;
  return false;
};
describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B2171 (2): Sal's jaw and chin stay out of the vest through the laugh at every jaw opening and on the look's way down to his cards",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: 0 poses with a crossing of jaw and vest, and no pose deeper than on 08a9b498`, async () => {
        const JAWS = [0, 0.15, 0.3, 0.45, 0.55];
        const perfOf = (jaw: number): Performance => ({
          v: 1, id: `TEST.JAW.${Math.round(jaw * 100)}`, man: "Sal", kind: "laugh", silent: true, seconds: 10, hz: 60, frames: 600,
          timing: { from: "test", checked: true },
          curves: { jawOpen: Math.round(jaw * 255) },
          marks: [], accents: [], mood: [], words: [], looks: [],
          steps: { hz: 15, per: 4, picks: [] },
        });
        const perfs = new Map(JAWS.filter((j) => j > 0).map((j) => [`TEST.JAW.${Math.round(j * 100)}`, perfOf(j)]));
        const paths = builtPaths(tier);
        const [bodyGlb, headGlb] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
        const man = joinSal({
          config,
          body: bodyGlb.scene,
          animations: bodyGlb.animations,
          head: headOf("Sal", tier, headGlb.scene),
          lines: { get: (id) => (id ? perfs.get(id) ?? null : null) },
        });
        seatSal(man, config);
        const hm = man.root.getObjectByName("sal_head_mount")!;
        let headMesh: THREE.Mesh | null = null;
        hm.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.geometry && m.name === "head") headMesh = m;
        });
        expect(headMesh).not.toBeNull();
        const hPos = headMesh!.geometry.getAttribute("position");
        const jawIdx = headMesh!.morphTargetDictionary!["jawOpen"]!;
        const jawAttr = headMesh!.geometry.morphAttributes.position![jawIdx]!;
        const isJawVert = new Uint8Array(hPos.count);
        for (let i = 0; i < hPos.count; i++) {
          const y = hPos.getY(i), z = hPos.getZ(i);
          const d = Math.hypot(jawAttr.getX(i), jawAttr.getY(i), jawAttr.getZ(i));
          if (d > 0.008 && y >= -0.145 && y <= -0.055 && z >= -0.035) isJawVert[i] = 1;
        }
        let vestMesh: THREE.Mesh | null = null;
        man.root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.geometry && m.name === (tier === "film" ? "sal_waistcoat" : "sal_body")) vestMesh = m;
        });
        expect(vestMesh, `${tier}: the mesh that holds the vest`).not.toBeNull();
        const vMesh = vestMesh!;
        const col = tier === "rough" ? vMesh.geometry.getAttribute("color") : null;
        const vestColoured = (i: number): boolean => col!.getX(i) < 0.2 && col!.getZ(i) > col!.getX(i) && col!.getZ(i) > 0.1;
        const EYE = VIEW_FROM_SEAT.from;
        const q = new THREE.Quaternion();
        const fwd = new THREE.Vector3();

        const table: Record<string, number> = {};
        const old = JAW_VEST_08A9B498[tier] ?? {};
        const said: string[] = [];
        let crossingAll = 0, deeperAll = 0;
        const firstBad: string[] = [];
        const shapes = vestShapesOf(man.root);
        let moved = 0, noNeed = 0, movedClearest = -Infinity, movedClearestAt = "";
        const firstNoNeed: string[] = [];
        const readPose = (key: string, pitchDeg: number, bucket: { poses: number; crossing: number; deeper: number; worst: number; at: string }): void => {
          const jawTris = buildTris(bakeWorldVerts(headMesh!), headMesh!, (a, b, c) => !!(isJawVert[a] && isJawVert[b] && isJawVert[c]));
          const ofVest = (a: number, b: number, c: number, _mx: number, my: number): boolean => my >= 0.75 && (tier === "film" || (vestColoured(a) && vestColoured(b) && vestColoured(c)));
          const vestTris = buildTris(bakeWorldVerts(vMesh), vMesh, ofVest);
          expect(vestTris.length, `${tier}: the vest's triangles read`).toBeGreaterThan(100);
          bucket.poses++;
          // B2184 (2): where the rim has moved 1 mm or more, how clear the jaw stood of the vest with no shape at all.
          const moveMm = vestMoveMm(shapes);
          if (moveMm >= 1) {
            const kept = shapes.map((s) => s.mesh.morphTargetInfluences![s.index] ?? 0);
            for (const s of shapes) s.mesh.morphTargetInfluences![s.index] = 0;
            const bare = buildTris(bakeWorldVerts(vMesh), vMesh, ofVest);
            shapes.forEach((s, i) => { s.mesh.morphTargetInfluences![s.index] = kept[i]!; });
            const clearMm = anyCrossing(jawTris, bare) ? -1 : exactSignedDistMm(jawTris, bare).signedMm;
            moved++;
            if (clearMm > movedClearest) { movedClearest = clearMm; movedClearestAt = `${key} moved ${moveMm.toFixed(2)}mm`; }
            if (clearMm >= 15) {
              noNeed++;
              if (firstNoNeed.length < 6) firstNoNeed.push(`${key} clear ${clearMm.toFixed(2)}mm moved ${moveMm.toFixed(2)}mm`);
            }
          }
          if (!anyCrossing(jawTris, vestTris)) return;
          const r = exactSignedDistMm(jawTris, vestTris);
          table[key] = Math.round(r.signedMm * 100) / 100;
          bucket.crossing++;
          const was = old[key];
          const deeper = was === undefined || r.signedMm < was - 0.005;
          if (deeper) bucket.deeper++;
          if (firstBad.length < 6) firstBad.push(`${key} p=${pitchDeg.toFixed(1)}° ${r.signedMm.toFixed(2)}mm (08a9b498: ${was === undefined ? "no crossing" : `${was.toFixed(2)}mm`})`);
          if (r.signedMm < bucket.worst) { bucket.worst = r.signedMm; bucket.at = key; }
        };
        const pitchNow = (): number => {
          hm.getWorldQuaternion(q);
          fwd.set(0, 0, 1).applyQuaternion(q);
          return (Math.atan2(-fwd.y, Math.hypot(fwd.x, fwd.z)) * 180) / Math.PI;
        };

        // The laugh at each jaw opening.
        for (const jaw of JAWS) {
          const bucket = { poses: 0, crossing: 0, deeper: 0, worst: Infinity, at: "" };
          for (let vIdx = 0; vIdx < 3; vIdx++) {
            const clipName = `sal.action.laugh.${vIdx + 1}`;
            const clip = man.clips.get(clipName)!;
            const world = emptyWorld(config, 1988);
            world.men.Sal.action = "laugh";
            world.men.Sal.variant = vIdx;
            world.men.Sal.actionSince = 0;
            world.men.Sal.actionUntil = clip.steps * 4 + 10;
            world.men.Sal.lookPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromPoint = CARDS_LOOK_POINT;
            world.men.Sal.lookFromEyes = CARDS_LOOK_POINT;
            world.men.Sal.lookFromShoulders = CARDS_LOOK_POINT;
            world.men.Sal.lookFromStand = CARDS_LOOK_POINT;
            world.men.Sal.lookSince = -120;
            if (jaw > 0) {
              world.men.Sal.lineId = `TEST.JAW.${Math.round(jaw * 100)}`;
              world.men.Sal.lineSince = 0;
              world.men.Sal.lineUntil = clip.steps * 4 + 10;
            }
            const stepInc = Math.max(1, Math.floor(clip.steps / 8));
            for (let s = 0; s < clip.steps; s += stepInc) {
              man.drawAt(world, s * 4, { play: { name: clipName, step: s } });
              if (jaw > 0 && headMesh!.morphTargetInfluences) {
                headMesh!.morphTargetInfluences[jawIdx] = Math.max(headMesh!.morphTargetInfluences[jawIdx] ?? 0, jaw);
              }
              man.root.updateMatrixWorld(true);
              readPose(`laugh.${vIdx + 1}|jaw${jaw.toFixed(2)}|s${s}`, pitchNow(), bucket);
            }
          }
          crossingAll += bucket.crossing; deeperAll += bucket.deeper;
          said.push(`laugh jaw ${jaw.toFixed(2)}: poses ${bucket.poses}, crossing ${bucket.crossing}, deeper than 08a9b498 ${bucket.deeper}${bucket.crossing ? `, worst ${bucket.worst.toFixed(2)}mm at ${bucket.at}` : ""}`);
        }

        // The look's way down to his cards: world pitch from 12 to 24 deg.
        {
          const bucket = { poses: 0, crossing: 0, deeper: 0, worst: Infinity, at: "" };
          let pMin = Infinity, pMax = -Infinity;
          for (let k = 0; k < 12; k++) {
            const way = 0.4 + 0.05 * k;
            const at: [number, number, number] = [
              EYE[0] + (CARDS_LOOK_POINT[0] - EYE[0]) * way,
              EYE[1] + (CARDS_LOOK_POINT[1] - EYE[1]) * way,
              EYE[2] + (CARDS_LOOK_POINT[2] - EYE[2]) * way,
            ];
            for (let vIdx = 0; vIdx < 3; vIdx++) {
              const clipName = `sal.action.look-at-his-cards.${vIdx + 1}`;
              const clip = man.clips.get(clipName)!;
              const world = emptyWorld(config, 1988);
              world.men.Sal.action = "look at his cards";
              world.men.Sal.variant = vIdx;
              world.men.Sal.actionSince = 0;
              world.men.Sal.actionUntil = clip.steps * 4 + 10;
              world.men.Sal.lookPoint = at;
              world.men.Sal.lookFromPoint = at;
              world.men.Sal.lookFromEyes = at;
              world.men.Sal.lookFromShoulders = at;
              world.men.Sal.lookFromStand = at;
              world.men.Sal.lookSince = -120;
              const stepInc = Math.max(1, Math.floor(clip.steps / 8));
              for (let s = 0; s < clip.steps; s += stepInc) {
                man.drawAt(world, s * 4, { play: { name: clipName, step: s } });
                man.root.updateMatrixWorld(true);
                const pitchDeg = pitchNow();
                if (pitchDeg < 12 || pitchDeg > 24) continue;
                pMin = Math.min(pMin, pitchDeg); pMax = Math.max(pMax, pitchDeg);
                readPose(`cards.${vIdx + 1}|way${way.toFixed(2)}|s${s}`, pitchDeg, bucket);
              }
            }
          }
          expect(bucket.poses, `${tier}: poses read on the look's way down (world pitch 12 to 24 deg)`).toBeGreaterThanOrEqual(40);
          crossingAll += bucket.crossing; deeperAll += bucket.deeper;
          said.push(`way down (pitch ${pMin.toFixed(1)} to ${pMax.toFixed(1)}°): poses ${bucket.poses}, crossing ${bucket.crossing}, deeper than 08a9b498 ${bucket.deeper}${bucket.crossing ? `, worst ${bucket.worst.toFixed(2)}mm at ${bucket.at}` : ""}`);
        }
        console.log(`MEASURED B2171(2) ${tier}: ${said.join("; ")}`);
        console.log(`MEASURED B2184(2) ${tier}: poses where the rim moved 1 mm or more ${moved}; of those, with the jaw 15 mm clear or more of the vest unmoved ${noNeed}; the clearest pose in which it moved ${moved ? `${movedClearest.toFixed(2)}mm (${movedClearestAt})` : "none"}`);
        const tableFile = process.env.SAL_JAW_VEST_TABLE;
        if (tableFile) {
          const all = existsSync(tableFile) ? (JSON.parse(readFileSync(tableFile, "utf8")) as Record<string, Record<string, number>>) : {};
          all[tier] = table;
          writeFileSync(tableFile, `${JSON.stringify(all, null, 1)}\n`);
          return;
        }
        expect(noNeed, `${tier}: poses where the rim moved 1 mm or more with the jaw 15 mm clear or more (first: ${firstNoNeed.join("; ")})`).toBe(0);
        expect(deeperAll, `${tier}: poses deeper than on 08a9b498 (first: ${firstBad.join("; ")})`).toBe(0);
        expect(crossingAll, `${tier}: poses with a crossing of jaw and vest (first: ${firstBad.join("; ")})`).toBe(0);
      }, 120_000);
    }
  },
);

// The vest's shapes on a man: every shape whose name begins `vestYield` (one on 5c05c3b7, one a side since), with
// the longest move it gives any point. The rim's move in a pose is the shape's weight times that.
function vestShapesOf(root: THREE.Object3D, prefix = "vestYield"): { mesh: THREE.Mesh; index: number; name: string; longestMm: number }[] {
  const shapes: { mesh: THREE.Mesh; index: number; name: string; longestMm: number }[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.morphTargetDictionary) return;
    for (const [name, at] of Object.entries(m.morphTargetDictionary)) {
      if (!name.startsWith(prefix) || !m.geometry.morphAttributes.position?.[at]) continue;
      const d = m.geometry.morphAttributes.position[at]!;
      let longest = 0;
      for (let i = 0; i < d.count; i++) longest = Math.max(longest, Math.hypot(d.getX(i), d.getY(i), d.getZ(i)));
      shapes.push({ mesh: m, index: at, name, longestMm: longest * 1000 });
    }
  });
  return shapes;
}
const vestMoveMm = (shapes: { mesh: THREE.Mesh; index: number; longestMm: number }[]): number => {
  let mm = 0;
  for (const s of shapes) mm = Math.max(mm, (s.mesh.morphTargetInfluences![s.index] ?? 0) * s.longestMm);
  return mm;
};

// B2171 (3): the move without need. With him at rest and looking at the player the vest stands 18 mm or more clear
// of the jaw at every jaw opening with no shape at all (MEASURED, the lab of B2171's mail), so the vest's rim has no
// cause to move while he speaks. Read: no action, the look held for long on the player's eye (VIEW_FROM_SEAT.from);
//   - a line whose jawOpen curve is one number throughout, 0 to 1 in steps of 0.05, at ticks 0, 150, 300, 450;
//   - each line of his in public/faces whose jawOpen curve peaks at 0.6 or over (10 lines, 0.60 to 0.75, on this
//     branch's tree; 6 lines, 0.64 to 0.75, on the join's 013c84c5), the file itself given to the man, at the tick
//     of its peak frame.
// What is read: on each mesh, for each shape whose name begins `vestYield`, the shape's weight times the longest move the shape gives any
// of its points. Bar: under 1 mm in every pose, on both tiers.
describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B2171 (3): the vest's rim moves under 1 mm while Sal speaks at rest, looking at the player",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: vestYield moves no point 1 mm or more at any jaw opening, nor at the peaks of his widest lines`, async () => {
        const facesDir = resolve(process.cwd(), "public/faces");
        const index = JSON.parse(readFileSync(resolve(facesDir, "index.json"), "utf8")) as { rows: Record<string, { man: string }> };
        const wide: { id: string; perf: Performance; frame: number; peak: number }[] = [];
        for (const id of Object.keys(index.rows)) {
          if (index.rows[id]!.man !== "Sal") continue;
          const file = resolve(facesDir, `${id}.json`);
          if (!existsSync(file)) continue;
          const perf = JSON.parse(readFileSync(file, "utf8")) as Performance;
          const curve = (perf.curves as Record<string, string | number>).jawOpen;
          if (typeof curve !== "string") continue;
          const bytes = Buffer.from(curve, "base64");
          let peak = 0, frame = 0;
          for (let f = 0; f < bytes.length; f++) if (bytes[f]! > peak) { peak = bytes[f]!; frame = f; }
          if (peak / 255 >= 0.6) wide.push({ id, perf, frame, peak: peak / 255 });
        }
        expect(wide.length, "his lines whose jaw peaks at 0.6 or over").toBeGreaterThanOrEqual(6);
        const perfs = new Map<string, Performance>(wide.map((w) => [w.id, w.perf]));
        const flat: number[] = [];
        for (let k = 0; k <= 20; k++) {
          const jaw = k * 0.05;
          flat.push(jaw);
          perfs.set(`TEST.FLAT.${k}`, {
            v: 1, id: `TEST.FLAT.${k}`, man: "Sal", kind: "line", silent: true, seconds: 10, hz: 60, frames: 600,
            timing: { from: "test", checked: true },
            curves: { jawOpen: Math.round(jaw * 255) },
            marks: [], accents: [], mood: [], words: [], looks: [],
            steps: { hz: 15, per: 4, picks: [] },
          });
        }
        const paths = builtPaths(tier);
        const [bodyGlb, headGlb] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
        const man = joinSal({
          config,
          body: bodyGlb.scene,
          animations: bodyGlb.animations,
          head: headOf("Sal", tier, headGlb.scene),
          lines: { get: (id) => (id ? perfs.get(id) ?? null : null) },
        });
        seatSal(man, config);
        const shapes = vestShapesOf(man.root);
        expect(shapes.length, `${tier}: meshes that carry vestYield`).toBeGreaterThan(0);
        // B2116 (1): and the jacket's own shapes, by the same bar.
        const jShapes = vestShapesOf(man.root, "jacketYield");
        let worstJ = 0, worstJAt = "", overJ = 0;
        const EYE = VIEW_FROM_SEAT.from;
        let worst = 0, worstAt = "", poses = 0, over = 0, widestJaw = 0;
        const read = (id: string | null, tick: number, lineSince: number, tag: string): void => {
          const world = emptyWorld(config, 1988);
          world.tick = tick;
          world.men.Sal.lookPoint = [EYE[0], EYE[1], EYE[2]];
          world.men.Sal.lookFromPoint = [EYE[0], EYE[1], EYE[2]];
          world.men.Sal.lookSince = -120;
          if (id) {
            world.men.Sal.lineId = id;
            world.men.Sal.lineSince = lineSince;
            world.men.Sal.lineUntil = lineSince + 4000;
          }
          const got = man.drawAt(world, tick, {}) as unknown as { face: { shapes: Record<string, number> } };
          const jawOpen = got.face.shapes.jawOpen ?? 0;
          widestJaw = Math.max(widestJaw, jawOpen);
          const mm = vestMoveMm(shapes);
          poses++;
          if (mm >= 1) over++;
          if (mm > worst) { worst = mm; worstAt = `${tag} (jawOpen drawn ${jawOpen.toFixed(3)})`; }
          const jmm = vestMoveMm(jShapes);
          if (jmm >= 1) overJ++;
          if (jmm > worstJ) { worstJ = jmm; worstJAt = `${tag} (jawOpen drawn ${jawOpen.toFixed(3)})`; }
        };
        for (let k = 0; k < flat.length; k++) for (const tick of [0, 150, 300, 450]) read(flat[k]! > 0 ? `TEST.FLAT.${k}` : null, tick, 0, `flat jaw ${flat[k]!.toFixed(2)} tick ${tick}`);
        for (const w of wide) {
          const tick = Math.round((w.frame * config.clock.tickHz) / w.perf.hz);
          read(w.id, tick, 0, `${w.id} frame ${w.frame} (peak ${w.peak.toFixed(3)})`);
        }
        console.log(`MEASURED B2171(3) ${tier}: poses ${poses} (flat ${flat.length * 4}, lines ${wide.length}: ${wide.map((w) => `${w.id}@${w.frame}=${w.peak.toFixed(3)}`).join(" ")}); widest jawOpen drawn ${widestJaw.toFixed(3)}; poses with the rim moved 1 mm or more ${over}; greatest move ${worst.toFixed(2)}mm at ${worstAt}; the shape's longest move ${shapes.map((s) => `${s.mesh.name} ${s.name} ${s.longestMm.toFixed(2)}mm`).join(", ")}`);
        expect(widestJaw, `${tier}: the jaw did open in the poses read`).toBeGreaterThan(0.6);
        console.log(`MEASURED B2116(1) ${tier} at rest: shapes that start jacketYield ${jShapes.length} (${jShapes.map((sh) => `${sh.mesh.name} ${sh.name} ${sh.longestMm.toFixed(2)}mm`).join(", ")}); poses with the jacket moved 1 mm or more ${overJ} of ${poses}; greatest move ${worstJ.toFixed(2)}mm at ${worstJAt}`);
        expect(worst, `${tier}: the rim's greatest move at rest (${worstAt})`).toBeLessThan(1);
        expect(jShapes.length, `${tier}: shapes that start jacketYield`).toBeGreaterThan(0);
        expect(worstJ, `${tier}: the jacket's greatest move at rest (${worstJAt})`).toBeLessThan(1);
      }, 60_000);
    }
  },
);
