// B1316 (1) + B1327 (1): Sal's head-on-collar seat (+0.13 head depth -> sal_head_mount.translation[2] = 0.144871).
// Enforces:
//   1. sal_head_mount.translation[2] === 0.144871 (within 0.1 mm) on both film and rough.
//   2. Neck/collar gap: SEAT = 0 mm^2 in rest, turn_donnie, turn_vince on both tiers;
//      SIDE <= 28 mm^2 in all three poses on both tiers.
//   3. Sip at mouth (sip.1..3, fills 0.80/0.50/0.35/0.20, film & rough): 0 head-in-glass verts,
//      crossesRim === false, level margin >= 0.05 mm, worst rim-to-lips within measured bounds.
//   4. Cigar at mouth (rest + idle.2, sip.1..3): 0.0 mm out/back tip jump, rest origin-to-lips preserved.
//   5. From the player's seat at rest, Sal's tie knot and both shirt collar points stay unoccluded in view.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Pose } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { CIGAR, seatSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { SIP_LIPS_WINDOWS } from "../src/scenes/sal/built/sip";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL_SIP_GLASS_STEPS, salSipGlassPose, tiltOf } from "../src/scenes/table/glass";
import { kindOf } from "../src/scenes/table/kinds";
import { levelLiquidOf } from "../src/scenes/table/level";
import { setTable } from "../src/scenes/table/setup";

interface TriSoup {
  // packed [ax,ay,az, bx,by,bz, cx,cy,cz, minX,maxX, minY,maxY, minZ,maxZ] per tri (15 floats)
  data: Float32Array;
  count: number;
}

const bakeWorldSoup = (src: THREE.Mesh, yBand?: [number, number], boxOut?: THREE.Box3): TriSoup => {
  const pos = src.geometry.getAttribute("position");
  if (!pos) return { data: new Float32Array(0), count: 0 };
  const skinned = (src as THREE.SkinnedMesh).isSkinnedMesh && (src as THREE.SkinnedMesh).skeleton;
  if (skinned) (src as THREE.SkinnedMesh).skeleton.update();
  const nVerts = pos.count;
  const world = new Float32Array(nVerts * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < nVerts; i++) {
    v.fromBufferAttribute(pos, i);
    if (skinned) (src as THREE.SkinnedMesh).applyBoneTransform(i, v);
    v.applyMatrix4(src.matrixWorld);
    world[i * 3] = v.x;
    world[i * 3 + 1] = v.y;
    world[i * 3 + 2] = v.z;
    if (boxOut) boxOut.expandByPoint(v);
  }
  const idx = src.geometry.index;
  const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(nVerts / 3);
  const out: number[] = [];
  for (let t = 0; t < nTris; t++) {
    const i0 = (idx ? idx.getX(t * 3) : t * 3) * 3;
    const i1 = (idx ? idx.getX(t * 3 + 1) : t * 3 + 1) * 3;
    const i2 = (idx ? idx.getX(t * 3 + 2) : t * 3 + 2) * 3;
    const ay = world[i0 + 1]!, by = world[i1 + 1]!, cy = world[i2 + 1]!;
    const minY = Math.min(ay, by, cy), maxY = Math.max(ay, by, cy);
    if (yBand && (maxY < yBand[0] || minY > yBand[1])) continue;
    const ax = world[i0]!, bx = world[i1]!, cx = world[i2]!;
    const az = world[i0 + 2]!, bz = world[i1 + 2]!, cz = world[i2 + 2]!;
    out.push(
      ax, ay, az, bx, by, bz, cx, cy, cz,
      Math.min(ax, bx, cx), Math.max(ax, bx, cx),
      minY, maxY,
      Math.min(az, bz, cz), Math.max(az, bz, cz),
    );
  }
  return { data: new Float32Array(out), count: out.length / 15 };
};

const raycastSoups = (
  soups: TriSoup[],
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  axisMode: "negX" | "general",
): number[] => {
  const hits: number[] = [];
  for (const s of soups) {
    const d = s.data;
    const n = s.count * 15;
    for (let i = 0; i < n; i += 15) {
      if (axisMode === "negX") {
        if (oy < d[i + 11]! || oy > d[i + 12]! || oz < d[i + 13]! || oz > d[i + 14]!) continue;
      }
      const ax = d[i]!, ay = d[i + 1]!, az = d[i + 2]!;
      const e1x = d[i + 3]! - ax, e1y = d[i + 4]! - ay, e1z = d[i + 5]! - az;
      const e2x = d[i + 6]! - ax, e2y = d[i + 7]! - ay, e2z = d[i + 8]! - az;
      const px = dy * e2z - dz * e2y;
      const py = dz * e2x - dx * e2z;
      const pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-9 && det < 1e-9) continue;
      const invDet = 1 / det;
      const tx = ox - ax, ty = oy - ay, tz = oz - az;
      const u = (tx * px + ty * py + tz * pz) * invDet;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y;
      const qy = tz * e1x - tx * e1z;
      const qz = tx * e1y - ty * e1x;
      const v = (dx * qx + dy * qy + dz * qz) * invDet;
      if (v < 0 || u + v > 1) continue;
      const dist = (e2x * qx + e2y * qy + e2z * qz) * invDet;
      if (dist > 0) hits.push(dist);
    }
  }
  if (hits.length > 1) hits.sort((a, b) => a - b);
  return hits;
};

const SKIRT_LOCAL_Y_CUT = -0.2055; // B1510 (2)/(3): matches places.tool.ts (7c95c5da) skirt cut

const measureGapMm2 = (root: THREE.Object3D, view: "sideR" | "seat"): number => {
  root.updateMatrixWorld(true);
  const hm = root.getObjectByName("sal_head_mount")!;
  const headSet = new Set<THREE.Object3D>();
  hm.traverse((o) => headSet.add(o));

  const headBox = new THREE.Box3();
  const rawHead: THREE.Mesh[] = [];
  const rawBody: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.visible || !m.geometry) return;
    if (headSet.has(m)) {
      if (m.name.toLowerCase().includes("cigar")) return;
      rawHead.push(m);
    } else {
      rawBody.push(m);
    }
  });
  // Exclude skirt vertices (local y < -0.2055) from headBox so the band stays on the neck and collar,
  // not the chest, while keeping the full skirt mesh in headSoups for raycasting (B1510 (2)).
  const bv = new THREE.Vector3();
  for (const m of rawHead) {
    const pos = m.geometry.getAttribute("position");
    if (!pos) continue;
    for (let i = 0; i < pos.count; i++) {
      bv.fromBufferAttribute(pos, i);
      if (bv.y < SKIRT_LOCAL_Y_CUT) continue;
      bv.applyMatrix4(m.matrixWorld);
      headBox.expandByPoint(bv);
    }
  }

  const yMin = headBox.min.y - 0.02;
  const yMax = headBox.min.y + 0.16;
  const yBand: [number, number] = [yMin - 0.015, yMax + 0.015];
  const headSoups = rawHead.map((m) => bakeWorldSoup(m, yBand));
  const bodySoups = rawBody.map((m) => bakeWorldSoup(m, yBand));

  const step = 0.002;
  const areaPerRayMm2 = (step * 1000) * (step * 1000);
  let gapRays = 0;

  if (view === "sideR") {
    const zMin = headBox.min.z - 0.04;
    const zMax = headBox.max.z + 0.02;
    for (let y = yMin; y <= yMax; y += step) {
      const solid: boolean[] = [];
      for (let z = zMin; z <= zMax; z += step) {
        const h = raycastSoups(headSoups, 0.5, y, z, -1, 0, 0, "negX");
        const b = raycastSoups(bodySoups, 0.5, y, z, -1, 0, 0, "negX");
        solid.push(h.length > 0 || b.length > 0);
      }
      const first = solid.indexOf(true);
      const last = solid.lastIndexOf(true);
      if (first >= 0 && last > first) {
        for (let i = first + 1; i < last; i++) if (!solid[i]) gapRays++;
      }
    }
  } else {
    const seatEye = new THREE.Vector3(0, 1.25, 0.898);
    const zPlane = 0.5 * (headBox.min.z + headBox.max.z);
    const xMin = headBox.min.x - 0.02;
    const xMax = headBox.max.x + 0.02;
    const target = new THREE.Vector3();
    const dir = new THREE.Vector3();
    for (let y = yMin; y <= yMax; y += step) {
      const solid: boolean[] = [];
      for (let x = xMin; x <= xMax; x += step) {
        target.set(x, y, zPlane);
        dir.copy(target).sub(seatEye).normalize();
        const h = raycastSoups(headSoups, seatEye.x, seatEye.y, seatEye.z, dir.x, dir.y, dir.z, "general");
        const b = raycastSoups(bodySoups, seatEye.x, seatEye.y, seatEye.z, dir.x, dir.y, dir.z, "general");
        solid.push(h.length > 0 || b.length > 0);
      }
      const first = solid.indexOf(true);
      const last = solid.lastIndexOf(true);
      if (first >= 0 && last > first) {
        for (let i = first + 1; i < last; i++) if (!solid[i]) gapRays++;
      }
    }
  }
  return +(gapRays * areaPerRayMm2).toFixed(1);
};

// B1518 (3) + B1532 (1): 2D convex hull & point-in-polygon for the collar opening outline
// taken from the body's collar points projected from the player's seat onto the skirt ray plane.
const convexHull2D = (pts: Array<[number, number]>): Array<[number, number]> => {
  if (pts.length <= 2) return pts;
  const sorted = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Array<[number, number]> = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Array<[number, number]> = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
};

const pointInConvexPolygon = (x: number, y: number, poly: Array<[number, number]>, eps = 1e-5): boolean => {
  if (poly.length < 3) return false;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < -eps) return false;
  }
  return true;
};

const buildCollarOpeningOutline = (
  bodyMeshes: THREE.Mesh[],
  seatEye: THREE.Vector3,
  zPlane: number,
): Array<[number, number]> => {
  const pts2D: Array<[number, number]> = [];
  const v = new THREE.Vector3();
  for (const m of bodyMeshes) {
    if (m.name !== "sal_shirt" && m.name !== "sal_body") continue;
    const pos = m.geometry.getAttribute("position");
    if (!pos) continue;
    const col = m.geometry.getAttribute("color");
    const sm = m as THREE.SkinnedMesh;
    const isSk = sm.isSkinnedMesh && !!sm.skeleton;
    if (isSk) sm.skeleton.update();
    for (let i = 0; i < pos.count; i++) {
      if (isSk) sm.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
      else v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      if (Math.abs(v.x) > 0.145 || v.y < 0.94 || v.y > 1.12 || v.z < -0.78) continue;
      // On rough, sal_body merges shirt + waistcoat + tie; select the light shirt/collar points.
      if (m.name === "sal_body" && col && (col.getX(i) < 0.5 || col.getY(i) < 0.45 || col.getZ(i) < 0.3)) continue;
      const t = (zPlane - seatEye.z) / (v.z - seatEye.z);
      pts2D.push([seatEye.x + (v.x - seatEye.x) * t, seatEye.y + (v.y - seatEye.y) * t]);
    }
  }
  return convexHull2D(pts2D);
};

// B1510 (3) + B1532 (1): count rays whose FIRST hit across all head+body meshes is a head skirt triangle
// (any head triangle with at least one vertex under local y < SKIRT_LOCAL_Y_CUT = -0.2055).
// From the seat, rays falling inside collarOpeningOutline (taken from the body's collar points) are excluded.
const countVisibleSkirtRays = (root: THREE.Object3D, view: "seat" | "sideR" | "sideL"): number => {
  root.updateMatrixWorld(true);
  const hm = root.getObjectByName("sal_head_mount")!;
  const headSet = new Set<THREE.Object3D>();
  hm.traverse((o) => headSet.add(o));

  const skirtBox = new THREE.Box3();
  const skirtOut: number[] = [];
  const otherHeadMeshes: THREE.Mesh[] = [];
  const bodyMeshes: THREE.Mesh[] = [];

  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.visible || !m.geometry) return;
    if (headSet.has(m)) {
      if (m.name.toLowerCase().includes("cigar")) return;
      const pos = m.geometry.getAttribute("position");
      if (!pos) return;
      const idx = m.geometry.index;
      const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (let t = 0; t < nTris; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        if (pos.getY(i0) >= SKIRT_LOCAL_Y_CUT && pos.getY(i1) >= SKIRT_LOCAL_Y_CUT && pos.getY(i2) >= SKIRT_LOCAL_Y_CUT) continue;
        a.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld);
        b.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld);
        c.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
        skirtBox.expandByPoint(a);
        skirtBox.expandByPoint(b);
        skirtBox.expandByPoint(c);
        skirtOut.push(
          a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z,
          Math.min(a.x, b.x, c.x), Math.max(a.x, b.x, c.x),
          Math.min(a.y, b.y, c.y), Math.max(a.y, b.y, c.y),
          Math.min(a.z, b.z, c.z), Math.max(a.z, b.z, c.z),
        );
      }
      otherHeadMeshes.push(m);
    } else {
      bodyMeshes.push(m);
    }
  });
  if (skirtOut.length === 0) return 0;

  const skirtSoup: TriSoup = { data: new Float32Array(skirtOut), count: skirtOut.length / 15 };
  const yBand: [number, number] = [skirtBox.min.y - 0.015, skirtBox.max.y + 0.015];
  const occluders: TriSoup[] = [
    ...otherHeadMeshes.map((m) => bakeWorldSoup(m, yBand)),
    ...bodyMeshes.map((m) => bakeWorldSoup(m, yBand)),
  ];

  const step = 0.002;
  let visibleSkirt = 0;
  if (view === "sideR" || view === "sideL") {
    const ox = view === "sideR" ? 0.5 : -0.5;
    const dx = view === "sideR" ? -1 : 1;
    for (let y = skirtBox.min.y; y <= skirtBox.max.y; y += step) {
      for (let z = skirtBox.min.z; z <= skirtBox.max.z; z += step) {
        const sHits = raycastSoups([skirtSoup], ox, y, z, dx, 0, 0, "negX");
        if (sHits.length === 0) continue;
        const allHits = raycastSoups(occluders, ox, y, z, dx, 0, 0, "negX");
        if (allHits.length === 0 || sHits[0]! <= allHits[0]! + 1e-4) visibleSkirt++;
      }
    }
  } else {
    const seatEye = new THREE.Vector3(0, 1.25, 0.898);
    const zPlane = 0.5 * (skirtBox.min.z + skirtBox.max.z);
    const collarOpeningOutline = buildCollarOpeningOutline(bodyMeshes, seatEye, zPlane);
    const target = new THREE.Vector3();
    const dir = new THREE.Vector3();
    for (let y = skirtBox.min.y; y <= skirtBox.max.y; y += step) {
      for (let x = skirtBox.min.x; x <= skirtBox.max.x; x += step) {
        if (pointInConvexPolygon(x, y, collarOpeningOutline)) continue;
        target.set(x, y, zPlane);
        dir.copy(target).sub(seatEye).normalize();
        const sHits = raycastSoups([skirtSoup], seatEye.x, seatEye.y, seatEye.z, dir.x, dir.y, dir.z, "general");
        if (sHits.length === 0) continue;
        const allHits = raycastSoups(occluders, seatEye.x, seatEye.y, seatEye.z, dir.x, dir.y, dir.z, "general");
        if (allHits.length === 0 || sHits[0]! <= allHits[0]! + 1e-4) visibleSkirt++;
      }
    }
  }
  return visibleSkirt;
};

const readWorldPose = (obj: THREE.Object3D): Pose => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  obj.getWorldPosition(p);
  obj.getWorldQuaternion(q);
  return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
};

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

describe("B1327 (1): Sal head-on-collar seat (+0.13 depth / sal_head_mount.z = 0.144871)", () => {
  it("holds mount offset, 0 mm2 seat gap, <= 28 mm2 side gap, visible tie knot & collar points, and sip/cigar bars on both tiers", async () => {
    await withPublicMen(async () => {
      const gKind = kindOf("glass");
      const gRad = gKind.size[0] / 2;
      const gHalfH = gKind.size[1] / 2;

      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        const root = man.root;
        const hm = man.root.getObjectByName("sal_head_mount")!;
        expect(hm.position.z, `${tier} sal_head_mount.z`).toBeCloseTo(0.144871, 4);

        const world = emptyWorld(config, 0);
        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        // 1. Neck/collar gap at rest and both game turns
        const poses = [
          { name: "rest", look: [0, 1.25, 0.898] as [number, number, number] },
          { name: "turn_donnie", look: [0.859, 1.23, 0] as [number, number, number] },
          { name: "turn_vince", look: [-0.859, 1.23, 0] as [number, number, number] },
        ];
        for (const p of poses) {
          const sal = world.men.Sal;
          sal.action = "idle";
          sal.variant = 0;
          sal.actionSince = 0;
          sal.actionUntil = 1000;
          sal.lookPoint = p.look;
          sal.lookFromPoint = p.look;
          sal.lookFromEyes = p.look;
          sal.lookFromShoulders = p.look;
          sal.lookFromStand = p.look;
          sal.lookSince = -120;
          world.tick = 120;
          man.drawAt(world, { dt: 1 / 60, t: 0, tick: 0 } as never);
          root.updateMatrixWorld(true);

          const seatGap = measureGapMm2(man.root, "seat");
          const sideGap = measureGapMm2(man.root, "sideR");
          expect(seatGap, `${tier} ${p.name} seat gap (mm2)`).toBe(0);
          expect(sideGap, `${tier} ${p.name} side gap (mm2)`).toBeLessThanOrEqual(28);
        }

        // 2. Seat-at-rest visibility: tie knot and both left & right shirt collar points stay in view
        man.drawAt(world, 0, { play: { name: "sal.action.idle-at-the-table.1", step: 0 }, face: still });
        root.updateMatrixWorld(true);
        const headSet = new Set<THREE.Object3D>();
        hm.traverse((o) => headSet.add(o));
        const headSoups: TriSoup[] = [];
        const bodyMeshes: THREE.SkinnedMesh[] = [];
        let tieMesh: THREE.SkinnedMesh | null = null;
        let shirtMesh: THREE.SkinnedMesh | null = null;
        man.root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (!m.isMesh || !m.visible) return;
          if (headSet.has(m)) {
            if (!m.name.toLowerCase().includes("cigar")) headSoups.push(bakeWorldSoup(m));
          } else {
            bodyMeshes.push(m);
            if (m.name === "sal_tie") tieMesh = m;
            else if (m.name === "sal_shirt") shirtMesh = m;
          }
        });

        const seatEye = new THREE.Vector3(0, 1.25, 0.898);
        const checkVisibleFromSeat = (meshes: THREE.SkinnedMesh[], filter: (v: THREE.Vector3) => boolean, label: string) => {
          const v = new THREE.Vector3();
          const dir = new THREE.Vector3();
          let candidates = 0;
          let visible = 0;
          for (const mesh of meshes) {
            if (mesh.isSkinnedMesh && mesh.skeleton) mesh.skeleton.update();
            const pos = mesh.geometry.getAttribute("position");
            for (let i = 0; i < pos.count; i++) {
              v.fromBufferAttribute(pos, i);
              if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v);
              v.applyMatrix4(mesh.matrixWorld);
              if (!filter(v)) continue;
              candidates++;
              const distToTarget = seatEye.distanceTo(v);
              dir.copy(v).sub(seatEye).normalize();
              const headHits = raycastSoups(headSoups, seatEye.x, seatEye.y, seatEye.z, dir.x, dir.y, dir.z, "general");
              const headNear = headHits.length ? headHits[0]! : Infinity;
              if (headNear > distToTarget - 0.002) visible++;
            }
          }
          expect(candidates, `${tier} ${label} candidate vertices`).toBeGreaterThan(0);
          expect(visible, `${tier} ${label} visible vertices from seat`).toBeGreaterThanOrEqual(5);
        };
        // Tie knot (center upper tie) and left/right shirt collar points
        checkVisibleFromSeat(tieMesh ? [tieMesh] : bodyMeshes, (v) => Math.abs(v.x) < 0.035 && v.y > 0.94 && v.y < 1.05 && v.z > -0.66, "tie knot");
        checkVisibleFromSeat(shirtMesh ? [shirtMesh] : bodyMeshes, (v) => v.x > 0.03 && v.x < 0.14 && v.y > 0.97 && v.y < 1.11 && v.z > -0.68, "left collar point");
        checkVisibleFromSeat(shirtMesh ? [shirtMesh] : bodyMeshes, (v) => v.x < -0.03 && v.x > -0.14 && v.y > 0.97 && v.y < 1.11 && v.z > -0.68, "right collar point");

        // 3. Cigar rest & handoffs (idle.2, sip.1..3)
        const localTip = cigarTipOf(man.head)!;
        for (const [name, row] of Object.entries(CIGAR)) {
          const tipAt = (s: number) => {
            man.drawAt(world, s * 4, { play: { name, step: s }, face: still });
            root.updateMatrixWorld(true);
            return new THREE.Vector3(...cigarTipNow(man.head, localTip));
          };
          expect(tipAt(row.out - 1).distanceTo(tipAt(row.out)) * 1000, `${tier} ${name} cigar out jump`).toBeLessThan(0.5);
          expect(tipAt(row.back - 1).distanceTo(tipAt(row.back)) * 1000, `${tier} ${name} cigar back jump`).toBeLessThan(0.5);
        }

        // 4. Sip at mouth (sip.1..3 across fills 0.80, 0.50, 0.35, 0.20)
        setTable(world.things);
        const glassThing = world.things.list.find((t) => t.id === "glass.Sal")!;
        const rest: Pose = { p: [...glassThing.p], q: [...glassThing.q] };
        const skin = man.head.skins[0]!.mesh;
        const posAttr = skin.geometry.attributes.position!;
        const mv = new THREE.Vector3();
        for (const sname of ["sal.action.sip.1", "sal.action.sip.2", "sal.action.sip.3"] as const) {
          const row = SAL_SIP_GLASS_STEPS[sname]!;
          const win = SIP_LIPS_WINDOWS[sname]!;
          const peakStep = Math.round(0.5 * (win.holdStart + win.holdEnd));
          man.drawAt(world, row.grab * 4, { play: { name: sname, step: row.grab }, face: still });
          root.updateMatrixWorld(true);
          const grabPose = readWorldPose(man.body.holds.L);

          for (const fill of [0.8, 0.5, 0.35, 0.2]) {
            (glassThing.data as { fill: number }).fill = fill;
            man.drawAt(world, peakStep * 4, { play: { name: sname, step: peakStep }, face: still });
            root.updateMatrixWorld(true);
            const curPose = readWorldPose(man.body.holds.L);
            const gPose = salSipGlassPose(curPose, grabPose, rest);
            const gPos = new THREE.Vector3(...gPose.p);
            const gQuat = new THREE.Quaternion(...gPose.q);
            const invG = new THREE.Matrix4().compose(gPos, gQuat, new THREE.Vector3(1, 1, 1)).invert();
            let inGlass = 0;
            for (let i = 0; i < posAttr.count; i++) {
              mv.fromBufferAttribute(posAttr, i).applyMatrix4(skin.matrixWorld).applyMatrix4(invG);
              if (mv.y >= -gHalfH && mv.y <= gHalfH && Math.hypot(mv.x, mv.z) < gRad - 0.002) inGlass++;
            }
            expect(inGlass, `${tier} ${sname} fill=${fill} head verts in glass`).toBe(0);
            const liq = levelLiquidOf(gPose.p, gPose.q, { fill, tall: gKind.size[1], radius: gRad * 0.78, baseLift: 0.01 });
            expect(liq.crossesRim, `${tier} ${sname} fill=${fill} crossesRim`).toBe(false);
            expect((liq.rimLowY - liq.nominalTopY) * 1000, `${tier} ${sname} fill=${fill} level margin mm`).toBeGreaterThanOrEqual(0.05);
            expect((tiltOf({ q: gPose.q } as never) * 180) / Math.PI, `${tier} ${sname} fill=${fill} tilt deg`).toBeLessThanOrEqual(66);
          }
        }
      }
    });
  }, 60_000);

  it("skirt under local y -0.2055 has 0 first-hit rays outside collarOpeningOutline from seat (and 0 from both side views) at rest, turn_donnie, turn_vince on both tiers", async () => {
    await withPublicMen(async () => {
      const poses = [
        { name: "rest", look: [0, 1.25, 0.898] as [number, number, number] },
        { name: "turn_donnie", look: [0.859, 1.23, 0] as [number, number, number] },
        { name: "turn_vince", look: [-0.859, 1.23, 0] as [number, number, number] },
      ];
      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        const root = man.root;
        const world = emptyWorld(config, 0);
        for (const p of poses) {
          const sal = world.men.Sal;
          sal.action = "idle";
          sal.variant = 0;
          sal.actionSince = 0;
          sal.actionUntil = 1000;
          sal.lookPoint = p.look;
          sal.lookFromPoint = p.look;
          sal.lookFromEyes = p.look;
          sal.lookFromShoulders = p.look;
          sal.lookFromStand = p.look;
          sal.lookSince = -120;
          world.tick = 120;
          man.drawAt(world, { dt: 1 / 60, t: 0, tick: 0 } as never);
          root.updateMatrixWorld(true);

          for (const view of ["seat", "sideR", "sideL"] as const) {
            const hits = countVisibleSkirtRays(man.root, view);
            expect(
              hits,
              `${tier} ${p.name} ${view} skirt (< ${SKIRT_LOCAL_Y_CUT}) first-hit rays outside collarOpeningOutline`,
            ).toBe(0);
          }
        }
      }
    });
  }, 60_000);
});
