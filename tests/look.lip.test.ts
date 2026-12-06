// THE LIP'S MEND (6f1b3722, call 194 M105 (d)): at the laugh's biggest pulse (row LP, mouthUpperUp 0.51)
// and at mouthUpperUp 0.6 with the laugh's other weights, the upper lip must not be met from its back
// from the player's eye or from the front (where unmended B counts 445 / 311 px at 0.51 and 585 / 252 px
// at 0.6 in pipeline/blender/look/trials/lip_back.py).
// Reads the built .glb files directly (no Blender, no three.js), using pose_stills.py / lip_back.py's
// exact camera geometry and cigar ride. Skipped by name if the head files are not built on this machine.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DIR = process.env.LOOK_HEAD_DIR ?? process.env.FACES_HEAD_DIR ?? "out/work/look/ict_facekit";
const SIZES: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

// CarryFloor spec of 6f1b3722 (kept on branch as pipeline/blender/look/trials/letters/lip_mend_6f1b3722.sal.patch
// while sal.json is at base B per M110 pt 3).
const LIP_MEND_CARRY_FLOOR = {
  shapes: ["mouthUpperUpLeft", "mouthUpperUpRight"],
  share: 0.6,
  band: { zFrom: -0.065, zTo: -0.052, halfWidthM: 0.022, frontUntilY: -0.02, fadeM: 0.003 },
};

const salHasCarryFloor = (): boolean => {
  try {
    const sal = JSON.parse(readFileSync("pipeline/blender/sal/sal.json", "utf8"));
    return Array.isArray(sal?.sculpt?.carryFloor?.shapes) && sal.sculpt.carryFloor.shapes.length > 0;
  } catch {
    return false;
  }
};

const hasBlenderAndTemplates =
  existsSync(".tools/blender/blender") && existsSync(".tools/templates/ICT-FaceKit");

// Row LP (the laugh's biggest pulse) and u0.6 from pipeline/blender/look/trials/lip_mixes.txt
const LAUGH_BASE: Record<string, number> = {
  mouthSmileLeft: 0.847,
  mouthSmileRight: 0.847,
  jawOpen: 0.714,
  cheekSquintLeft: 0.988,
  cheekSquintRight: 0.988,
  sal_cigarClench: 1,
  mouthFrownLeft: 0.063,
  mouthFrownRight: 0.063,
  mouthShrugLower: 0.09,
};

const MIXES: Array<{ tag: string; weights: Record<string, number> }> = [
  { tag: "LP (u0.51)", weights: { ...LAUGH_BASE, mouthUpperUpLeft: 0.51, mouthUpperUpRight: 0.51 } },
  { tag: "u0.6", weights: { ...LAUGH_BASE, mouthUpperUpLeft: 0.6, mouthUpperUpRight: 0.6 } },
];

type Vec3 = [number, number, number];

interface GlbHead {
  headP: Float64Array; // Blender Z-up world coordinates: (gx, -gz, gy)
  headT: Int32Array;
  headPart: Int32Array;
  skinPart: number;
  targetNames: string[];
  targetDeltas: Float64Array[]; // Blender Z-up
  cigarP: Float64Array; // local Blender Z-up
  cigarT: Int32Array;
  cigarHome: Vec3; // Blender Z-up
  cigarRide: Record<string, Vec3>; // glTF Y-up [mx, my, mz]
}

const parseGlbHead = (bytes: Uint8Array): GlbHead => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("look.lip: not a .glb file");
  let at = 12;
  let json: any = null;
  let bin: Uint8Array | null = null;
  while (at < bytes.byteLength) {
    const length = view.getUint32(at, true);
    const kind = view.getUint32(at + 4, true);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (kind === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(body));
    else if (kind === 0x004e4942) bin = body;
    at += 8 + length;
  }
  if (!json || !bin) throw new Error("look.lip: missing JSON or BIN chunk");
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);

  const readScalar = (p: number, t: number): number =>
    t === 5126
      ? dv.getFloat32(p, true)
      : t === 5125
        ? dv.getUint32(p, true)
        : t === 5123
          ? dv.getUint16(p, true)
          : t === 5122
            ? dv.getInt16(p, true)
            : t === 5121
              ? dv.getUint8(p)
              : dv.getInt8(p);

  const typeWidth = (t: number): number => (t === 5126 || t === 5125 ? 4 : t === 5123 || t === 5122 ? 2 : 1);

  const accessor = (index: number): Float64Array => {
    const a = json.accessors[index];
    const per = SIZES[a.type] ?? 1;
    const t = a.componentType as number;
    const width = typeWidth(t);
    const out = new Float64Array(a.count * per);
    if (a.bufferView !== undefined) {
      const bv = json.bufferViews[a.bufferView];
      const stride = bv.byteStride ?? width * per;
      const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
      for (let i = 0; i < a.count; i++) {
        for (let k = 0; k < per; k++) {
          out[i * per + k] = readScalar(start + i * stride + k * width, t);
        }
      }
    }
    if (a.sparse) {
      const sp = a.sparse;
      const ibv = json.bufferViews[sp.indices.bufferView];
      const it = sp.indices.componentType as number;
      const iw = typeWidth(it);
      const iStart = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const vbv = json.bufferViews[sp.values.bufferView];
      const vStart = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      for (let s = 0; s < sp.count; s++) {
        const idx = readScalar(iStart + s * iw, it);
        for (let k = 0; k < per; k++) {
          out[idx * per + k] = readScalar(vStart + (s * per + k) * width, t);
        }
      }
    }
    return out;
  };

  // Convert glTF Y-up (gx, gy, gz) to Blender Z-up (gx, -gz, gy)
  const toBlender = (src: Float64Array): Float64Array => {
    const out = new Float64Array(src.length);
    for (let i = 0; i < src.length; i += 3) {
      out[i] = src[i]!;
      out[i + 1] = -src[i + 2]!;
      out[i + 2] = src[i + 1]!;
    }
    return out;
  };

  const headMi = (json.meshes as any[]).findIndex((m) => m.name === "head");
  const cigarMi = (json.meshes as any[]).findIndex((m) => m.name === "cigar");
  if (headMi < 0 || cigarMi < 0) throw new Error("look.lip: missing head or cigar mesh");

  const headNode = (json.nodes as any[]).find((n) => n.mesh === headMi);
  const cigarNode = (json.nodes as any[]).find((n) => n.mesh === cigarMi);
  const skinPart = headNode?.extras?.partNumbers?.skin;
  if (typeof skinPart !== "number") throw new Error("look.lip: missing partNumbers.skin");

  const headMesh = json.meshes[headMi];
  const targetNames: string[] = headMesh.extras?.targetNames ?? [];

  // Merge head primitives
  let totalV = 0;
  let totalI = 0;
  for (const pr of headMesh.primitives as any[]) {
    totalV += json.accessors[pr.attributes.POSITION].count;
    totalI += json.accessors[pr.indices].count;
  }
  const headP = new Float64Array(totalV * 3);
  const headPart = new Int32Array(totalV);
  const headT = new Int32Array(totalI);
  const targetDeltas = targetNames.map(() => new Float64Array(totalV * 3));

  let vOff = 0;
  let iOff = 0;
  for (const pr of headMesh.primitives as any[]) {
    const P = toBlender(accessor(pr.attributes.POSITION));
    const nV = P.length / 3;
    headP.set(P, vOff * 3);
    const part = accessor(pr.attributes._PART);
    for (let i = 0; i < nV; i++) headPart[vOff + i] = Math.round(part[i]!);
    const idx = accessor(pr.indices);
    for (let i = 0; i < idx.length; i++) headT[iOff + i] = idx[i]! + vOff;
    const targets: any[] = pr.targets ?? [];
    for (let ti = 0; ti < targets.length; ti++) {
      if (targets[ti]?.POSITION !== undefined) {
        targetDeltas[ti]!.set(toBlender(accessor(targets[ti].POSITION)), vOff * 3);
      }
    }
    vOff += nV;
    iOff += idx.length;
  }

  // Merge cigar primitives
  const cigarMesh = json.meshes[cigarMi];
  let cV = 0;
  let cI = 0;
  for (const pr of cigarMesh.primitives as any[]) {
    cV += json.accessors[pr.attributes.POSITION].count;
    cI += json.accessors[pr.indices].count;
  }
  const cigarP = new Float64Array(cV * 3);
  const cigarT = new Int32Array(cI);
  let cvOff = 0;
  let ciOff = 0;
  for (const pr of cigarMesh.primitives as any[]) {
    const P = toBlender(accessor(pr.attributes.POSITION));
    cigarP.set(P, cvOff * 3);
    const idx = accessor(pr.indices);
    for (let i = 0; i < idx.length; i++) cigarT[ciOff + i] = idx[i]! + cvOff;
    cvOff += P.length / 3;
    ciOff += idx.length;
  }

  const ct: number[] = cigarNode?.translation ?? [0, 0, 0];
  const cigarHome: Vec3 = [ct[0]!, -ct[2]!, ct[1]!];
  const cigarRide: Record<string, Vec3> = cigarNode?.extras?.rideM ?? {};

  return { headP, headT, headPart, skinPart, targetNames, targetDeltas, cigarP, cigarT, cigarHome, cigarRide };
};

const norm3 = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross3 = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot3 = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Matches pipeline/blender/look/trials/lip_back.py camera and ray test (SIZE=1740, HEIGHT=0.40, mouth box).
const countBackfaceSkinPx = (
  head: GlbHead,
  weights: Record<string, number>,
  viewName: "player" | "front"
): number => {
  const SIZE = 1740;
  const HEIGHT = 0.4;
  const BOX: [number, number, number, number] = [-0.045, 0.045, -0.03, 0.03];
  const px = HEIGHT / SIZE;
  const x0 = Math.trunc(SIZE / 2 + BOX[0] / px);
  const x1 = Math.trunc(SIZE / 2 + BOX[1] / px);
  const y0 = Math.trunc(SIZE / 2 - BOX[3] / px);
  const y1 = Math.trunc(SIZE / 2 - BOX[2] / px);
  const w = x1 - x0;
  const h = y1 - y0;

  // Apply morph target weights to head vertices and cigar ride
  const P = new Float64Array(head.headP);
  const mv: Vec3 = [0, 0, 0];
  for (const [k, wt] of Object.entries(weights)) {
    const ti = head.targetNames.indexOf(k);
    if (ti >= 0) {
      const d = head.targetDeltas[ti]!;
      for (let i = 0; i < P.length; i++) P[i] = P[i]! + wt * d[i]!;
    }
    const r = head.cigarRide[k];
    if (r) {
      mv[0] += wt * r[0];
      mv[1] += wt * -r[2];
      mv[2] += wt * r[1];
    }
  }
  const cOff: Vec3 = [head.cigarHome[0] + mv[0], head.cigarHome[1] + mv[1], head.cigarHome[2] + mv[2]];

  const centre: Vec3 = [0.012, head.cigarHome[1] + 0.02, head.cigarHome[2] - 0.02];
  const rad8 = (8 * Math.PI) / 180;
  const d: Vec3 = viewName === "front" ? [0, -1, 0] : norm3([0, -Math.cos(rad8), Math.sin(rad8)]);
  const dist = viewName === "front" ? null : 1.2;
  const lens = dist === null ? 90 : (dist * 24) / HEIGHT;
  const far = (HEIGHT * lens) / 24;
  const eye: Vec3 = [centre[0] + d[0] * far, centre[1] + d[1] * far, centre[2] + d[2] * far];
  const fwd: Vec3 = [-d[0], -d[1], -d[2]];
  const right = norm3(cross3(fwd, [0, 0, 1]));
  const up = cross3(right, fwd);

  const bestT = new Float64Array(w * h);
  bestT.fill(Infinity);
  const bestBackSkin = new Uint8Array(w * h);

  const rasterTris = (verts: Float64Array, tris: Int32Array, offset: Vec3, isHead: boolean): void => {
    const nT = tris.length / 3;
    for (let t = 0; t < nT; t++) {
      const ia = tris[t * 3]!;
      const ib = tris[t * 3 + 1]!;
      const ic = tris[t * 3 + 2]!;
      const ax = verts[ia * 3]! + offset[0], ay = verts[ia * 3 + 1]! + offset[1], az = verts[ia * 3 + 2]! + offset[2];
      const bx = verts[ib * 3]! + offset[0], by = verts[ib * 3 + 1]! + offset[1], bz = verts[ib * 3 + 2]! + offset[2];
      const cx = verts[ic * 3]! + offset[0], cy = verts[ic * 3 + 1]! + offset[1], cz = verts[ic * 3 + 2]! + offset[2];

      // Project the 3 vertices into camera pixel space to get a tight 2D bounding box
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const pts: Vec3[] = [[ax, ay, az], [bx, by, bz], [cx, cy, cz]];
      let behind = false;
      for (const p of pts) {
        const rx = p[0] - eye[0], ry = p[1] - eye[1], rz = p[2] - eye[2];
        const z = rx * fwd[0] + ry * fwd[1] + rz * fwd[2];
        if (z <= 1e-6) { behind = true; break; }
        const u = ((rx * right[0] + ry * right[1] + rz * right[2]) * far) / z;
        const v = ((rx * up[0] + ry * up[1] + rz * up[2]) * far) / z;
        const sx = u / px + SIZE / 2;
        const sy = SIZE / 2 - v / px;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
      }
      if (behind) continue;
      const px0 = Math.max(x0, Math.floor(minX) - 1);
      const px1 = Math.min(x1 - 1, Math.ceil(maxX) + 1);
      const py0 = Math.max(y0, Math.floor(minY) - 1);
      const py1 = Math.min(y1 - 1, Math.ceil(maxY) + 1);
      if (px0 > px1 || py0 > py1) continue;

      const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
      const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const isSkin = isHead && head.headPart[ia] === head.skinPart;

      const tx0 = eye[0] - ax, ty0 = eye[1] - ay, tz0 = eye[2] - az;
      const qx = ty0 * e1z - tz0 * e1y;
      const qy = tz0 * e1x - tx0 * e1z;
      const qz = tx0 * e1y - ty0 * e1x;
      const tNum = e2x * qx + e2y * qy + e2z * qz;

      for (let py = py0; py <= py1; py++) {
        const sy = (SIZE / 2 - py - 0.5) * px;
        for (let pxCol = px0; pxCol <= px1; pxCol++) {
          const sx = (pxCol + 0.5 - SIZE / 2) * px;
          const dx = fwd[0] * far + right[0] * sx + up[0] * sy;
          const dy = fwd[1] * far + right[1] * sx + up[1] * sy;
          const dz = fwd[2] * far + right[2] * sx + up[2] * sy;
          const hx = dy * e2z - dz * e2y;
          const hy = dz * e2x - dx * e2z;
          const hz = dx * e2y - dy * e2x;
          const det = e1x * hx + e1y * hy + e1z * hz;
          if (Math.abs(det) < 1e-12) continue;
          const invDet = 1 / det;
          const uB = (tx0 * hx + ty0 * hy + tz0 * hz) * invDet;
          if (uB < -1e-7 || uB > 1 + 1e-7) continue;
          const vB = (dx * qx + dy * qy + dz * qz) * invDet;
          if (vB < -1e-7 || uB + vB > 1 + 1e-7) continue;
          const tHit = tNum * invDet;
          if (tHit <= 0) continue;
          const idx = (py - y0) * w + (pxCol - x0);
          if (tHit < bestT[idx]!) {
            bestT[idx] = tHit;
            bestBackSkin[idx] = isSkin && nx * dx + ny * dy + nz * dz > 0 ? 1 : 0;
          }
        }
      }
    }
  };

  rasterTris(P, head.headT, [0, 0, 0], true);
  rasterTris(head.cigarP, head.cigarT, cOff, false);

  let count = 0;
  for (let i = 0; i < bestBackSkin.length; i++) if (bestBackSkin[i]) count++;
  return count;
};

const useLiveDir = Boolean(process.env.LOOK_HEAD_DIR) || salHasCarryFloor();
let fixtureWork: string | null = null;
let fixtureOutDir: string | null = null;

beforeAll(() => {
  if (useLiveDir || !hasBlenderAndTemplates) return;
  const root = resolve(process.cwd());
  fixtureWork = mkdtempSync(join(tmpdir(), "look-lip-6f1b3722-"));
  const tree = join(fixtureWork, "tree");
  fixtureOutDir = join(fixtureWork, "out");
  mkdirSync(join(tree, "pipeline/blender/look"), { recursive: true });
  mkdirSync(join(tree, "pipeline/blender/sal"), { recursive: true });
  mkdirSync(join(tree, "config"), { recursive: true });
  for (const f of ["build_head.py", "sculpt.py", "templates.py", "measure_face.py", "look.json", "speech_from_units.json"]) {
    cpSync(join(root, "pipeline/blender/look", f), join(tree, "pipeline/blender/look", f));
  }
  const sal = JSON.parse(readFileSync(join(root, "pipeline/blender/sal/sal.json"), "utf8"));
  sal.sculpt.carryFloor = LIP_MEND_CARRY_FLOOR;
  writeFileSync(join(tree, "pipeline/blender/sal/sal.json"), JSON.stringify(sal, null, 2), "utf8");
  cpSync(join(root, "config/look.json"), join(tree, "config/look.json"));
  symlinkSync(join(root, ".tools"), join(tree, ".tools"));
  execFileSync(
    join(root, ".tools/blender/blender"),
    [
      "--background",
      "--factory-startup",
      "--python",
      join(tree, "pipeline/blender/look/build_head.py"),
      "--",
      join(root, "config/showcase.json"),
      "Sal",
      "ict_facekit",
      fixtureOutDir,
      "--stills=none",
      "--export",
    ],
    { cwd: root, stdio: "pipe" }
  );
}, 120_000);

afterAll(() => {
  if (fixtureWork) rmSync(fixtureWork, { recursive: true, force: true });
});

for (const tier of ["film", "rough"] as const) {
  const liveFile = `${DIR}/sal-head.${tier}.glb`;
  const canRun = useLiveDir ? existsSync(liveFile) : hasBlenderAndTemplates;
  describe(`look: the upper lip of Sal's ${tier} head is not met from its back (${useLiveDir ? liveFile : "6f1b3722 fixture on base B"})`, () => {
    if (!canRun) {
      console.log(
        `look.lip: SKIPPED on the ${tier} head: ${useLiveDir ? `${liveFile} is not there` : "Blender/templates not installed for 6f1b3722 fixture"}.`
      );
    }

    for (const mix of MIXES) {
      it.skipIf(!canRun)(`${mix.tag}: 0 skin back-face pixels from player's eye and front`, () => {
        const file = useLiveDir ? liveFile : join(fixtureOutDir!, `sal-head.${tier}.glb`);
        const head = parseGlbHead(new Uint8Array(readFileSync(file)));
        const playerPx = countBackfaceSkinPx(head, mix.weights, "player");
        const frontPx = countBackfaceSkinPx(head, mix.weights, "front");
        console.log(`look.lip: ${tier} ${mix.tag}: player ${playerPx} px, front ${frontPx} px`);
        expect(playerPx, `${tier} ${mix.tag} player's eye skin back-face px`).toBe(0);
        expect(frontPx, `${tier} ${mix.tag} front skin back-face px`).toBe(0);
      });
    }
  });
}
