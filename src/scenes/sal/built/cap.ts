// THE MADE CAP OF SAL'S ROUGH SHIRT'S TOP (B2779 (3), B2819 (3), B2895 (2), B2909 (1)).
//
// The rough shirt's top is closed by a made thing: a level piece beside the neck, every point of it at one
// height in the file (1.045 m as the body's build left it). At the lean of tick 124 of night.later (seed
// 1987, line D2.10) the collar's camera looks onto it beside the jaw at his left. How much of it is seen
// there hangs on the head: with Merge 30's rough head 1 ray of the 2,952 through the box beside the jaw
// found the cap 20 mm down; with the next head pair 65 did. So the cap's depth is not a number set by hand:
// it is found from the rough head the tree binds (cap.tool.ts) and written, with that head's sha256, to
// rough.cap.json; the body is written to that depth (scripts/lower-sal-shirt-cap.mts), and the row
// (tests/scene.sal.collar-cap.test.ts) is red when the head is not the one the depth was found for.
//
// Here: what the tool, the lowering script and the row share. Never part of the site (nothing the page
// loads imports it).
//
// WHICH POINTS ARE THE CAP. In mesh "sal_body", the points of the collar's cream (vertex colour 0.71 / 0.60
// / 0.37) at x > 0.085 m (his left, the side the lean opens) that lie on one whole-mm level under 1.045 m:
// 182 of them before z = -0.13 m, the ones that are moved. The 5 behind z = -0.13 m are the strip's end at
// the back of the neck under the jacket's collar; they stay at 1.045 m (lowered, one of them lies before a
// face of the jacket and tests/scene.sal.rough-cull.test.ts counts it).
// The cap's level is told by its count: the one level that holds exactly 182 such points. Another 29 cream
// points of the shirt lie level at 1.041 m (4 mm under) and are no part of the cap; with the cap at 4 mm
// the two could not be told apart, so a level that holds other points is never a depth (`taken`).
import { createHash } from "node:crypto";
import * as THREE from "three";
import { config } from "../../../core/config";
import { makeWorldTake, worldAt } from "../../../capture/worldtake";
import { seatSal } from "./man";
import { joinFromDisk, repoPath } from "./testing";

export const CAP_MESH = "sal_body";
const CREAM = [0.71, 0.6, 0.37] as const;
const LEFT_OF_M = 0.085;
const BACK_FROM_M = -0.13;
/** The cap's height as the body's build left it. */
export const CAP_STOOD_M = 1.045;
export const CAP_POINTS = 182;
export const CAP_POINTS_AT_THE_BACK = 5;
/** Levels looked at when the cap is sought in a file: 0 to this many whole mm under where it stood. */
const LEVELS_MM = 100;

/** The rays of the box that may land first on a level face of the shirt's top: none of its 2,952 (B5101 (1); the bar was 2, fewer than 1 in 1,000). */
export const CAP_RAYS_MOST = 0;
/** The made file: the depth and the head it was found for. */
export const CAP_FILE = repoPath("src", "scenes", "sal", "built", "rough.cap.json");

export interface CapStep {
  mm: number;
  /** Rays on a level face of the shirt's top at rest and at ticks 58 and 124. */
  rays: [number, number, number];
  /** Points of the body through the jacket (tests/scene.sal.rough-cull.test.ts's sum). */
  throughJacket: number;
}
export interface CapMade {
  about: string;
  head: { file: string; sha256: string; blob: string };
  /** The rough body with the cap put back where it stood: a change of the body other than the cap's depth changes this. */
  body: { file: string; sha256CapAsItStood: string; points: number; pointsAtTheBack: number; stoodM: number };
  bar: { raysMost: number; ticks: number[]; deepestMm: number; deepestSaid: string };
  /** The least whole mm at which every tick's rays are within the bar and no point is through the jacket. */
  depthMm: number;
  /** Levels that hold other points of the shirt and are never a depth. */
  taken: number[];
  steps: CapStep[];
}

export const sha256Of = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");
/** The name git gives the file's bytes. */
export const blobOf = (bytes: Uint8Array): string => createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
const levelOf = (mm: number): number => Math.fround(Math.fround(CAP_STOOD_M) - mm / 1000);

/** The points of a mesh as the cap's finder wants them: from a file's bytes or from a loaded geometry. */
interface Points {
  count: number;
  x(i: number): number;
  y(i: number): number;
  z(i: number): number;
  colour(i: number): [number, number, number];
  setY(i: number, y: number): void;
}
export interface CapFound {
  /** Whole mm under 1.045 m where the 182 points lie now. */
  depthMm: number;
  front: number[];
  back: number[];
  taken: number[];
}

const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.02;
const findCap = (points: Points, what: string): CapFound => {
  const levels = new Map<number, number>();
  for (let mm = 0; mm <= LEVELS_MM; mm++) levels.set(levelOf(mm), mm);
  const front = new Map<number, number[]>();
  const back: number[] = [];
  for (let i = 0; i < points.count; i++) {
    if (points.x(i) <= LEFT_OF_M) continue;
    const c = points.colour(i);
    if (!near(c[0], CREAM[0]) || !near(c[1], CREAM[1]) || !near(c[2], CREAM[2])) continue;
    const mm = levels.get(points.y(i));
    if (mm === undefined) continue;
    if (points.z(i) < BACK_FROM_M) {
      if (mm === 0) back.push(i);
      continue;
    }
    front.set(mm, [...(front.get(mm) ?? []), i]);
  }
  const caps = [...front.entries()].filter(([, at]) => at.length === CAP_POINTS);
  const said = [...front.entries()].sort((p, q) => p[0] - q[0]).map(([mm, at]) => `${at.length} at ${mm} mm`).join(", ");
  if (caps.length !== 1) throw new Error(`${what}: the cap is not told: one level with ${CAP_POINTS} cream points wanted (${said || "none"})`);
  if (back.length !== CAP_POINTS_AT_THE_BACK) throw new Error(`${what}: ${back.length} points of the cap behind z = ${BACK_FROM_M} m at ${CAP_STOOD_M} m; ${CAP_POINTS_AT_THE_BACK} wanted`);
  const [depthMm, at] = caps[0]!;
  return { depthMm, front: at, back, taken: [...front.keys()].filter((mm) => mm !== depthMm).sort((p, q) => p - q) };
};
const putCap = (points: Points, found: CapFound, mm: number, what: string): number => {
  if (!Number.isInteger(mm) || mm < 0 || mm > LEVELS_MM) throw new Error(`${what}: a depth of ${mm} mm is not a whole mm from 0 to ${LEVELS_MM}`);
  if (found.taken.includes(mm)) throw new Error(`${what}: other points of the shirt lie level ${mm} mm under the cap; the cap is never put there`);
  const y = levelOf(mm);
  let written = 0;
  for (const i of found.front) {
    if (points.y(i) !== y) {
      points.setY(i, y);
      written++;
    }
  }
  return written;
};

const pointsOfGlb = (glb: Buffer, what: string): Points => {
  if (glb.readUInt32LE(0) !== 0x46546c67 || glb.readUInt32LE(4) !== 2) throw new Error(`${what}: not a glTF 2.0 binary`);
  const jsonLength = glb.readUInt32LE(12);
  if (glb.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${what}: the first chunk is not JSON`);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8")) as {
    meshes: { name?: string; primitives: { attributes: Record<string, number> }[] }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
  };
  if (glb.readUInt32LE(20 + jsonLength + 4) !== 0x004e4942) throw new Error(`${what}: the second chunk is not BIN`);
  const bin = 20 + jsonLength + 8;
  const meshes = json.meshes.filter((m) => m.name === CAP_MESH);
  if (meshes.length !== 1 || meshes[0]!.primitives.length !== 1) throw new Error(`${what}: one mesh named ${CAP_MESH} with one primitive wanted`);
  const attributes = meshes[0]!.primitives[0]!.attributes;
  const view = (name: string): { at: number; stride: number; count: number } => {
    const index = attributes[name];
    if (index === undefined) throw new Error(`${what}: ${CAP_MESH} has no ${name}`);
    const accessor = json.accessors[index]!;
    if (accessor.componentType !== 5126) throw new Error(`${what}: ${CAP_MESH} ${name} is not of floats`);
    const bufferView = json.bufferViews[accessor.bufferView]!;
    return {
      at: bin + (bufferView.byteOffset ?? 0) + (accessor.byteOffset ?? 0),
      stride: bufferView.byteStride ?? (accessor.type === "VEC4" ? 16 : 12),
      count: accessor.count,
    };
  };
  const position = view("POSITION");
  const colour = view("COLOR_0");
  const p = (i: number): number => position.at + i * position.stride;
  const c = (i: number): number => colour.at + i * colour.stride;
  return {
    count: position.count,
    x: (i) => glb.readFloatLE(p(i)),
    y: (i) => glb.readFloatLE(p(i) + 4),
    z: (i) => glb.readFloatLE(p(i) + 8),
    colour: (i) => [glb.readFloatLE(c(i)), glb.readFloatLE(c(i) + 4), glb.readFloatLE(c(i) + 8)],
    setY: (i, y) => void glb.writeFloatLE(y, p(i) + 4),
  };
};

/** Where the cap lies in a rough body's bytes. */
export const capOfGlb = (glb: Buffer, what: string): CapFound => findCap(pointsOfGlb(glb, what), what);
/**
 * The cap's 182 points put `mm` under where they stood, in the bytes given; nothing else is written (no other
 * point, no normal, no index, no word of the JSON chunk). Gives the count of points written: 0 when they lay there.
 */
export const putCapInGlb = (glb: Buffer, mm: number, what: string): number => {
  const points = pointsOfGlb(glb, what);
  return putCap(points, findCap(points, what), mm, what);
};

// ---------------------------------------------------------------------------------------------------------
// THE RAYS. With the list read as the page reads it, the man is posed in Node at rest and at ticks 58 and
// 124; through every px of the box beside the jaw (x=[0.60..0.68], y=[0.25..0.44] of the 512x384 still of
// tests/scene.sal.collar.browser.test.ts, the same camera, moved with the jaw's drawn place as B2779 (2)
// has it) a ray is cast, and the rays whose first surface is a level face of the shirt's top are counted.
// A level face: a triangle of the body's cloth mesh (rough: "sal_body"; film: "sal_shirt") whose three
// points lie within 0.5 mm of one height in the file, between 1.00 m and 1.07 m less the cap's depth. (The
// collar's rim has level faces of its own, its upper edge, at 1.085 m to 1.099 m in both files; they are
// the collar and not the cap, and 6 rays land on them at rest on film.)
const W = 512;
const H = 384;
const EYE = [0, 1.25, 0.9] as const;
const AIM = [0.04, 1.01, -0.58] as const;
const FOV = 18;
const BOX = { x0: Math.floor(W * 0.6), x1: Math.floor(W * 0.68), y0: Math.floor(H * 0.25), y1: Math.floor(H * 0.44) };
export const CAP_TICKS = [0, 58, 124] as const;
/** Three points within this of one height in the file make a level face. */
const LEVEL_M = 0.0005;
/** Level faces below this height in the file are not the shirt's top: 1.00 m, and the cap's deepest level less 5 mm when that is lower. */
const TOP_FROM_M = 1.0;
/** Level faces from this height up are the upper edge of the collar's rim, not the cap. */
const TOP_TO_M = 1.07;
const CLOTH: Record<"rough" | "film", string> = { rough: CAP_MESH, film: "sal_shirt" };

export interface CapRead {
  tick: number;
  shift: [number, number];
  rays: number;
  level: number;
  levelHeights: string;
  first: string;
}
export interface CapReader {
  /** The rays at rest and at ticks 58 and 124, of the man as he stands now. */
  read(): CapRead[];
  /** Rough alone: where the cap lies in the loaded body. */
  cap(): CapFound;
  /** Rough alone: the cap's 182 points put `mm` under where they stood, in the loaded body (no file is written). */
  put(mm: number): void;
  dispose(): void;
}

/** The built man of a tier, seated, with the take of the row; `readTheList()` is called by the caller first. */
export const capReader = async (tier: "rough" | "film"): Promise<CapReader> => {
  const take = makeWorldTake({ preset: "night.later", seed: 1987, line: "D2.10", captions: false });
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 30);
  cam.position.set(EYE[0], EYE[1], EYE[2]);
  cam.lookAt(AIM[0], AIM[1], AIM[2]);
  cam.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  man.root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && o.visible) meshes.push(o as THREE.Mesh);
  });
  const head = meshes.find((m) => m.name === "head");
  if (!head) throw new Error(`${tier}: no mesh named "head" on the built man`);
  const cloth = meshes.find((m) => m.name === CLOTH[tier]);
  if (!cloth) throw new Error(`${tier}: no mesh named "${CLOTH[tier]}" on the built man`);
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const toPx = (p: THREE.Vector3): [number, number] => {
    const q = p.clone().project(cam);
    return [(q.x * 0.5 + 0.5) * W, (1 - (q.y * 0.5 + 0.5)) * H];
  };
  const pose = (tick: number): void => {
    man.drawAt(worldAt(take, tick), tick);
    man.root.updateMatrixWorld(true);
  };
  // The jaw's drawn place (B2779 (2)): of the head's points that face the camera at rest, the one drawn nearest
  // the middle of the box at rest.
  pose(0);
  const cx = (BOX.x0 + BOX.x1) / 2;
  const cy = (BOX.y0 + BOX.y1) / 2;
  const normals = head.geometry.getAttribute("normal");
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(head.matrixWorld);
  let jaw = -1;
  let nearest = Infinity;
  for (let i = 0; i < normals.count; i++) {
    head.getVertexPosition(i, v).applyMatrix4(head.matrixWorld);
    n.fromBufferAttribute(normals, i).applyMatrix3(normalMatrix);
    if (n.dot(v.clone().sub(cam.position)) >= 0) continue;
    const [x, y] = toPx(v);
    const d = Math.hypot(x - cx, y - cy);
    if (d < nearest) {
      nearest = d;
      jaw = i;
    }
  }
  if (jaw < 0) throw new Error(`${tier}: no point of the head faces the camera at rest`);
  const jawPx = (): [number, number] => toPx(head.getVertexPosition(jaw, v).applyMatrix4(head.matrixWorld));
  const restPx = jawPx();

  const clothPoints = (): Points => {
    const position = cloth.geometry.getAttribute("position");
    const colour = cloth.geometry.getAttribute("color");
    if (!colour) throw new Error(`${tier}: ${cloth.name} has no colours on its points`);
    return {
      count: position.count,
      x: (i) => position.getX(i),
      y: (i) => position.getY(i),
      z: (i) => position.getZ(i),
      colour: (i) => [colour.getX(i), colour.getY(i), colour.getZ(i)],
      setY: (i, y) => void position.setY(i, y),
    };
  };
  const what = `the loaded ${tier} body`;
  const cap = (): CapFound => {
    if (tier !== "rough") throw new Error("the made cap is the rough body's alone");
    return findCap(clothPoints(), what);
  };
  const put = (mm: number): void => {
    if (tier !== "rough") throw new Error("the made cap is the rough body's alone");
    const points = clothPoints();
    putCap(points, findCap(points, what), mm, what);
  };

  const ray = new THREE.Raycaster();
  const read = (): CapRead[] => {
    // On rough the cap's own level may lie under 1.00 m; a level face is the shirt's top down to 5 mm under it.
    const topFrom = tier === "rough" ? Math.min(TOP_FROM_M, CAP_STOOD_M - cap().depthMm / 1000 - 0.005) : TOP_FROM_M;
    const reads: CapRead[] = [];
    for (const tick of CAP_TICKS) {
      pose(tick);
      const at = jawPx();
      const shift: [number, number] = [Math.round(at[0] - restPx[0]), Math.round(at[1] - restPx[1])];
      const x0 = BOX.x0 + shift[0];
      const x1 = BOX.x1 + shift[0];
      const y0 = BOX.y0 + shift[1];
      const y1 = BOX.y1 + shift[1];
      // Each mesh as it is drawn at the tick, cut down to the triangles whose drawn place touches the box.
      const drawn: { name: string; mesh: THREE.Mesh; level: boolean[]; height: number[] }[] = [];
      for (const m of meshes) {
        const g = m.geometry;
        const file = g.getAttribute("position");
        const count = file.count;
        const world = new Float32Array(count * 3);
        const sx = new Float32Array(count);
        const sy = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
          world.set([v.x, v.y, v.z], i * 3);
          const [x, y] = toPx(v);
          sx[i] = x;
          sy[i] = y;
        }
        const index = g.index;
        const faces = index ? index.count / 3 : count / 3;
        const kept: number[] = [];
        const level: boolean[] = [];
        const height: number[] = [];
        for (let f = 0; f < faces; f++) {
          const a = index ? index.getX(f * 3) : f * 3;
          const b = index ? index.getX(f * 3 + 1) : f * 3 + 1;
          const c = index ? index.getX(f * 3 + 2) : f * 3 + 2;
          if (Math.max(sx[a]!, sx[b]!, sx[c]!) < x0 - 1 || Math.min(sx[a]!, sx[b]!, sx[c]!) > x1 + 1) continue;
          if (Math.max(sy[a]!, sy[b]!, sy[c]!) < y0 - 1 || Math.min(sy[a]!, sy[b]!, sy[c]!) > y1 + 1) continue;
          kept.push(a, b, c);
          const ya = file.getY(a);
          const yb = file.getY(b);
          const yc = file.getY(c);
          const low = Math.min(ya, yb, yc);
          level.push(m === cloth && Math.max(ya, yb, yc) - low <= LEVEL_M && low >= topFrom && low < TOP_TO_M);
          height.push(low);
        }
        if (kept.length === 0) continue;
        const cut = new THREE.BufferGeometry();
        cut.setAttribute("position", new THREE.BufferAttribute(world, 3));
        cut.setIndex(kept);
        drawn.push({ name: m.name, mesh: new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), level, height });
      }
      let rays = 0;
      let levelHits = 0;
      const heights = new Map<string, number>();
      const first = new Map<string, number>();
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          rays++;
          ray.setFromCamera(new THREE.Vector2(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2), cam);
          let best: THREE.Intersection | null = null;
          let from: (typeof drawn)[number] | null = null;
          for (const d of drawn) {
            const hit = ray.intersectObject(d.mesh, false)[0];
            if (hit && (!best || hit.distance < best.distance)) {
              best = hit;
              from = d;
            }
          }
          const name = from ? from.name : "nothing";
          first.set(name, (first.get(name) ?? 0) + 1);
          if (best && from && from.level[best.faceIndex!]) {
            levelHits++;
            const h = from.height[best.faceIndex!]!.toFixed(3);
            heights.set(h, (heights.get(h) ?? 0) + 1);
          }
        }
      }
      for (const d of drawn) {
        d.mesh.geometry.dispose();
        (d.mesh.material as THREE.Material).dispose();
      }
      reads.push({
        tick,
        shift,
        rays,
        level: levelHits,
        levelHeights: [...heights.entries()].map(([h, k]) => `${k} at ${h} m`).join(", ") || "none",
        first: [...first.entries()].sort((p, q) => q[1] - p[1]).map(([k, c]) => `${k} ${c}`).join(", "),
      });
    }
    return reads;
  };
  return { read, cap, put, dispose: () => man.dispose() };
};

/** The least depth of the steps that is within the bar: every tick's rays at most `raysMost` and no point through the jacket; null when none is. */
export const leastDepth = (steps: readonly CapStep[], raysMost: number): number | null => {
  const ok = steps.filter((s) => s.rays.every((r) => r <= raysMost) && s.throughJacket === 0).map((s) => s.mm);
  return ok.length > 0 ? Math.min(...ok) : null;
};
