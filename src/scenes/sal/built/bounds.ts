// EACH MESH'S BOUNDS OVER ALL HIS PERFORMANCES (the look's builder's request through the lead, Dec 2, 2026).
// three.js culls a skinned mesh by the ball of its REST pose, which the bones move it out of, so load.ts turned
// culling off for every skinned mesh: then every shadow's picture draws all of them, the shoes and the trousers
// too. Here every mesh is measured in every step of every performance of the body's file (each point, skinned as
// three.js skins it), and a mesh gets a ball that holds all of it when no bone of it is the chest or under the
// chest: the scene lays the shoulders' turn, the breath and the head's turn on those bones on top of the
// performance (man.ts, step 5; src/faces/body.ts), so their meshes can stand outside what the performances alone
// reach, and they stay never culled as before. No name of a mesh is read anywhere: the bones decide.
// `npm run sal:places` writes bounds.json; load.ts reads it; tests/scene.sal.bounds.test.ts holds both.
import * as THREE from "three";
import type { ShowcaseConfig } from "../../../core/config";
import { CHEST, seatSal, type BuiltSal } from "./man";

type P3 = [number, number, number];
export interface MeshBounds {
  /** How many points the mesh has: load.ts gives the ball only to a mesh with this many. */
  points: number;
  skinned: boolean;
  /** True when a point of it is weighted to the chest or a bone under it, or the mesh hangs under it. */
  underChest: boolean;
  /** The lowest and the highest any point of it stands above the floor, seated, over all the steps, metres. */
  yMinM: number;
  yMaxM: number;
  /** The performance and step of the highest point. */
  highestAt: string;
  /** The ball that holds every point in every step, in the mesh's own space, with MARGIN_M on top; null when it stays never culled. */
  ball: { centre: P3; radiusM: number } | null;
}
export interface Bounds {
  about: string;
  /** The sha256 of the body's film file the numbers were read from. */
  from: { body: string };
  /** What load.ts checks before it uses a ball: how many performances the file has and all their steps together. */
  performances: number;
  steps: number;
  marginM: number;
  /** The film file's meshes. */
  meshes: Record<string, MeshBounds>;
  /** The rough file's meshes (other counts of points, the same performances), when it was on the machine. */
  rough?: Record<string, MeshBounds>;
}
/** Added to every ball's radius, metres. */
export const MARGIN_M = 0.01;
const round = (n: number): number => Math.round(n * 1e4) / 1e4;

/** The performances and all their steps together: the body's file as load.ts can count it. */
export const stepsOf = (man: Pick<BuiltSal, "clips">): { performances: number; steps: number } => {
  let steps = 0;
  for (const clip of man.clips.values()) steps += clip.steps;
  return { performances: man.clips.size, steps };
};

/** Every mesh of the built man over every step of every performance. Seats him (the heights are the room's). */
export const boundsOf = (man: BuiltSal, config: ShowcaseConfig, body: string): Bounds => {
  seatSal(man, config);
  const chest = man.root.getObjectByName(CHEST)!;
  const under = (o: THREE.Object3D | null): boolean => {
    for (let x = o; x; x = x.parent) if (x === chest) return true;
    return false;
  };
  interface Row { mesh: THREE.Mesh; skinned: THREE.SkinnedMesh | null; n: number; p: Float64Array; index: Uint16Array | null; weight: Float32Array | null; underChest: boolean; lo: P3; hi: P3; yMin: number; yMax: number; at: string }
  const rows: Row[] = [];
  const v = new THREE.Vector3();
  man.root.updateMatrixWorld(true);
  man.root.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    const skinned = (mesh as THREE.SkinnedMesh).isSkinnedMesh ? (mesh as THREE.SkinnedMesh) : null;
    const pos = mesh.geometry.attributes.position!;
    const n = pos.count;
    const p = new Float64Array(n * 3);
    let underChest = under(mesh);
    let index: Uint16Array | null = null;
    let weight: Float32Array | null = null;
    if (skinned) {
      index = new Uint16Array(n * 4);
      weight = new Float32Array(n * 4);
      const si = mesh.geometry.attributes.skinIndex!;
      const sw = mesh.geometry.attributes.skinWeight!;
      const chestBones = skinned.skeleton.bones.map((b) => under(b));
      for (let i = 0; i < n; i++) {
        // the point in the space the bones are bound in, as three.js does it (SkinnedMesh.applyBoneTransform)
        v.fromBufferAttribute(pos, i).applyMatrix4(skinned.bindMatrix);
        p.set([v.x, v.y, v.z], i * 3);
        const w = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)];
        const b = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)];
        for (let k = 0; k < 4; k++) {
          index[i * 4 + k] = b[k]!;
          weight[i * 4 + k] = w[k]!;
          if (w[k]! !== 0 && chestBones[b[k]!]) underChest = true;
        }
      }
    } else for (let i = 0; i < n; i++) p.set([pos.getX(i), pos.getY(i), pos.getZ(i)], i * 3);
    rows.push({ mesh, skinned, n, p, index, weight, underChest, lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity], yMin: Infinity, yMax: -Infinity, at: "" });
  });
  const m = new THREE.Matrix4();
  const toLocal = new THREE.Matrix4();
  const toRoom = new THREE.Matrix4();
  let count = 0;
  for (const [name, clip] of man.clips) {
    for (let step = 0; step < clip.steps; step++) {
      man.pose(name, step);
      man.root.updateMatrixWorld(true);
      count += 1;
      for (const r of rows) {
        let yHi = -Infinity;
        if (!r.skinned) {
          // a mesh that is not skinned: only how high it stands is kept
          const e = r.mesh.matrixWorld.elements;
          for (let i = 0; i < r.n; i++) {
            const y = e[1]! * r.p[i * 3]! + e[5]! * r.p[i * 3 + 1]! + e[9]! * r.p[i * 3 + 2]! + e[13]!;
            if (y < r.yMin) r.yMin = y;
            if (y > yHi) yHi = y;
          }
        } else {
          const bones = r.skinned.skeleton.bones;
          const inv = r.skinned.skeleton.boneInverses;
          const mats = new Float64Array(bones.length * 12);
          for (let b = 0; b < bones.length; b++) {
            const e = m.multiplyMatrices(bones[b]!.matrixWorld, inv[b]!).elements;
            mats.set([e[0]!, e[4]!, e[8]!, e[12]!, e[1]!, e[5]!, e[9]!, e[13]!, e[2]!, e[6]!, e[10]!, e[14]!], b * 12);
          }
          // three.js: local = bindMatrixInverse x (the weighted sum); the room's = matrixWorld x local
          const a = toLocal.copy(r.skinned.bindMatrixInverse).elements;
          const w = toRoom.multiplyMatrices(r.mesh.matrixWorld, toLocal).elements;
          for (let i = 0; i < r.n; i++) {
            const x0 = r.p[i * 3]!, y0 = r.p[i * 3 + 1]!, z0 = r.p[i * 3 + 2]!;
            let sx = 0, sy = 0, sz = 0;
            for (let k = 0; k < 4; k++) {
              const wt = r.weight![i * 4 + k]!;
              if (wt === 0) continue;
              const o = r.index![i * 4 + k]! * 12;
              sx += wt * (mats[o]! * x0 + mats[o + 1]! * y0 + mats[o + 2]! * z0 + mats[o + 3]!);
              sy += wt * (mats[o + 4]! * x0 + mats[o + 5]! * y0 + mats[o + 6]! * z0 + mats[o + 7]!);
              sz += wt * (mats[o + 8]! * x0 + mats[o + 9]! * y0 + mats[o + 10]! * z0 + mats[o + 11]!);
            }
            const y = w[1]! * sx + w[5]! * sy + w[9]! * sz + w[13]!;
            if (y < r.yMin) r.yMin = y;
            if (y > yHi) yHi = y;
            if (r.underChest) continue;
            const lx = a[0]! * sx + a[4]! * sy + a[8]! * sz + a[12]!;
            const ly = a[1]! * sx + a[5]! * sy + a[9]! * sz + a[13]!;
            const lz = a[2]! * sx + a[6]! * sy + a[10]! * sz + a[14]!;
            if (lx < r.lo[0]) r.lo[0] = lx;
            if (ly < r.lo[1]) r.lo[1] = ly;
            if (lz < r.lo[2]) r.lo[2] = lz;
            if (lx > r.hi[0]) r.hi[0] = lx;
            if (ly > r.hi[1]) r.hi[1] = ly;
            if (lz > r.hi[2]) r.hi[2] = lz;
          }
        }
        if (yHi > r.yMax) [r.yMax, r.at] = [yHi, `${name} step ${step}`];
      }
    }
  }
  const meshes: Record<string, MeshBounds> = {};
  for (const r of rows) {
    const ball = r.skinned && !r.underChest
      ? {
          centre: [round((r.lo[0] + r.hi[0]) / 2), round((r.lo[1] + r.hi[1]) / 2), round((r.lo[2] + r.hi[2]) / 2)] as P3,
          // half the box's own diagonal: every point is in the box, so every point is in this ball
          radiusM: round(Math.hypot(r.hi[0] - r.lo[0], r.hi[1] - r.lo[1], r.hi[2] - r.lo[2]) / 2 + MARGIN_M + 1e-4),
        }
      : null;
    meshes[r.mesh.name] = { points: r.n, skinned: r.skinned !== null, underChest: r.underChest, yMinM: round(r.yMin), yMaxM: round(r.yMax), highestAt: r.at, ball };
  }
  const total = stepsOf(man);
  if (total.steps !== count) throw new Error(`bounds: ${count} steps were posed, the file counts ${total.steps}`);
  return {
    about:
      "Made by `npm run sal:places` from the body's and the head's film files (src/scenes/sal/built/bounds.ts). Do not edit by hand. Each mesh of the built Sal over every step of every performance, seated: how low and how high any point of it stands above the floor (metres), and, for a skinned mesh with no bone at or under the chest, a ball in the mesh's own space that holds every point in every step with marginM on top. load.ts leaves three.js's culling on for a mesh with a ball when the file it loads has the same count of points (the film's under `meshes`, the rough's under `rough`), performances and steps; every other skinned mesh is never culled, as before. A height here is of the performances alone: the look's turn of the shoulders and the head and the breath come on top for the meshes under the chest.",
    from: { body },
    performances: total.performances,
    steps: total.steps,
    marginM: MARGIN_M,
    meshes,
  };
};

/**
 * What load.ts does with bounds.json: a skinned mesh with a ball there keeps three.js's culling, by that ball,
 * when the loaded file has the count of performances, steps and points the numbers were read from; every other
 * skinned mesh is never culled (the bones move it out of its rest ball). Gives the names that are culled by a ball.
 */
export const cullByBounds = (man: Pick<BuiltSal, "root" | "clips">, bounds: Pick<Bounds, "performances" | "steps" | "meshes" | "rough">): string[] => {
  const counted = stepsOf(man);
  const same = counted.performances === bounds.performances && counted.steps === bounds.steps;
  const culled: string[] = [];
  man.root.traverse((x) => {
    const mesh = x as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    // the film's numbers or the rough's: the one whose count of points is this mesh's
    const points = mesh.geometry.attributes.position!.count;
    const held = same ? [bounds.meshes[mesh.name], bounds.rough?.[mesh.name]].find((b) => b?.points === points) : undefined;
    if (held?.ball && held.skinned && !held.underChest && held.points === mesh.geometry.attributes.position!.count) {
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(held.ball.centre[0], held.ball.centre[1], held.ball.centre[2]), held.ball.radiusM);
      mesh.frustumCulled = true;
      culled.push(mesh.name);
    } else mesh.frustumCulled = false;
  });
  return culled;
};
