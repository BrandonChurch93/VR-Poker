// B410 (2) / B418 (1): Eyelid rim clearance over the eyeballs across expressions.
// At every 5 % step from rest to laugh, smile, and scowl, and at both ends of a blink,
// no lid-rim vertex may enter the eyeball (least gap >= 0 mm) and the median gap stays < 0.3 mm.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = process.env.LOOK_HEAD_DIR ?? process.env.FACES_HEAD_DIR ?? "out/work/look/ict_facekit";
const SIZES: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

interface GlbData {
  headPos: Float32Array;
  headNorm: Float32Array;
  headIndices: Uint32Array;
  headPart: Float32Array | null;
  skinPartId: number;
  targets: Record<string, Float32Array>;
  eyes: { name: string; center: [number, number, number]; radius: number }[];
}

function readHeadGlb(path: string): GlbData {
  const bytes = readFileSync(path);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("look.lidgap: not a .glb");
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
  if (!json || !bin) throw new Error("look.lidgap: missing JSON or BIN chunk");
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);

  const readFloat = (idx: number): Float32Array => {
    const a = json.accessors[idx];
    const per = SIZES[a.type] ?? 1;
    const out = new Float32Array(a.count * per);
    if (a.bufferView !== undefined) {
      const bv = json.bufferViews[a.bufferView];
      const stride = bv.byteStride ?? 4 * per;
      const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
      for (let i = 0; i < a.count; i++) {
        for (let k = 0; k < per; k++) out[i * per + k] = dv.getFloat32(start + i * stride + k * 4, true);
      }
    }
    if (a.sparse) {
      const sp = a.sparse;
      const ibv = json.bufferViews[sp.indices.bufferView];
      const istart = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const itype = sp.indices.componentType as number;
      const iw = itype === 5125 ? 4 : itype === 5123 ? 2 : 1;
      const vbv = json.bufferViews[sp.values.bufferView];
      const vstart = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      for (let i = 0; i < sp.count; i++) {
        const ip = istart + i * iw;
        const vi = itype === 5125 ? dv.getUint32(ip, true) : itype === 5123 ? dv.getUint16(ip, true) : dv.getUint8(ip);
        for (let k = 0; k < per; k++) out[vi * per + k] = dv.getFloat32(vstart + (i * per + k) * 4, true);
      }
    }
    return out;
  };

  const readUint = (idx: number): Uint32Array => {
    const a = json.accessors[idx];
    const bv = json.bufferViews[a.bufferView];
    const t = a.componentType as number;
    const w = t === 5125 ? 4 : t === 5123 ? 2 : 1;
    const stride = bv.byteStride ?? w;
    const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new Uint32Array(a.count);
    for (let i = 0; i < a.count; i++) {
      const p = start + i * stride;
      out[i] = t === 5125 ? dv.getUint32(p, true) : t === 5123 ? dv.getUint16(p, true) : dv.getUint8(p);
    }
    return out;
  };

  const nodes = json.nodes as any[];
  const meshes = json.meshes as any[];
  const findNode = (name: string) => nodes.find((n) => n.name === name);

  const headNode = findNode("head");
  if (!headNode) throw new Error("look.lidgap: head node missing");
  const headMesh = meshes[headNode.mesh];
  const prim = headMesh.primitives[0];
  const headPos = readFloat(prim.attributes.POSITION);
  const headNorm = readFloat(prim.attributes.NORMAL);
  const headIndices = readUint(prim.indices);
  const headPart = prim.attributes._PART !== undefined ? readFloat(prim.attributes._PART) : null;
  const partNumbers = (headNode.extras?.partNumbers ?? {}) as Record<string, number>;
  const skinPartId = typeof partNumbers.skin === "number" ? partNumbers.skin : 0;

  const targetNames: string[] = headMesh.extras?.targetNames ?? [];
  const targets: Record<string, Float32Array> = {};
  (prim.targets ?? []).forEach((t: any, i: number) => {
    const name = targetNames[i];
    if (name && t.POSITION !== undefined) targets[name] = readFloat(t.POSITION);
  });

  const eyes: GlbData["eyes"] = [];
  for (const ename of ["eyeball_L", "eyeball_R"]) {
    const enode = findNode(ename);
    if (!enode) throw new Error(`look.lidgap: ${ename} node missing`);
    const t = (enode.translation ?? [0, 0, 0]) as [number, number, number];
    const emesh = meshes[enode.mesh];
    const rs: number[] = [];
    for (const ep of emesh.primitives) {
      const p = readFloat(ep.attributes.POSITION);
      for (let i = 0; i < p.length; i += 3) {
        rs.push(Math.hypot(p[i], p[i + 1], p[i + 2]));
      }
    }
    rs.sort((a, b) => a - b);
    const radius = rs[Math.floor(rs.length / 2)];
    eyes.push({ name: ename, center: t, radius });
  }

  return { headPos, headNorm, headIndices, headPart, skinPartId, targets, eyes };
}

function findRimIndices(g: GlbData, center: [number, number, number], radius: number): number[] {
  const n = g.headPos.length / 3;
  const inZone = new Uint8Array(n);
  const inward = new Uint8Array(n);
  const outward = new Uint8Array(n);
  const [cx, cy, cz] = center;
  for (let i = 0; i < n; i++) {
    if (g.headPart && Math.round(g.headPart[i]) !== g.skinPartId) continue;
    const vx = g.headPos[i * 3] - cx;
    const vy = g.headPos[i * 3 + 1] - cy;
    const vz = g.headPos[i * 3 + 2] - cz;
    const d = Math.hypot(vx, vy, vz);
    // Front hemisphere in glTF Y-up is +Z (corresponding to Blender -Y)
    if (d < radius + 0.0068 && vz > 0.0005) {
      inZone[i] = 1;
      const dot = (g.headNorm[i * 3] * vx + g.headNorm[i * 3 + 1] * vy + g.headNorm[i * 3 + 2] * vz) / Math.max(d, 1e-8);
      if (dot < 0) inward[i] = 1;
      else outward[i] = 1;
    }
  }
  const rim = new Set<number>();
  for (let t = 0; t < g.headIndices.length; t += 3) {
    const a = g.headIndices[t], b = g.headIndices[t + 1], c = g.headIndices[t + 2];
    const hasIn = inward[a] || inward[b] || inward[c];
    const hasOut = outward[a] || outward[b] || outward[c];
    if (hasIn && hasOut) {
      if (inZone[a]) rim.add(a);
      if (inZone[b]) rim.add(b);
      if (inZone[c]) rim.add(c);
    }
  }
  return Array.from(rim).sort((a, b) => a - b);
}

const POSES: { name: string; mix: Record<string, number>; steps: number[] }[] = [
  {
    name: "laugh",
    mix: {
      jawOpen: 0.72, mouthSmileLeft: 0.9, mouthSmileRight: 0.9,
      cheekSquintLeft: 0.8, cheekSquintRight: 0.8,
      eyeSquintLeft: 0.65, eyeSquintRight: 0.65,
      browInnerUp: 0.3, mouthUpperUpLeft: 0.3, mouthUpperUpRight: 0.3,
    },
    steps: Array.from({ length: 21 }, (_, i) => i * 0.05),
  },
  {
    name: "smile",
    mix: { mouthSmileLeft: 0.7, mouthSmileRight: 0.7, cheekSquintLeft: 0.4, cheekSquintRight: 0.4 },
    steps: Array.from({ length: 21 }, (_, i) => i * 0.05),
  },
  {
    name: "scowl",
    mix: {
      browDownLeft: 0.6, browDownRight: 0.6,
      eyeSquintLeft: 0.3, eyeSquintRight: 0.3,
      noseSneerLeft: 0.25, noseSneerRight: 0.25,
      mouthFrownLeft: 0.3, mouthFrownRight: 0.3,
      mouthPressLeft: 0.25, mouthPressRight: 0.25,
    },
    steps: Array.from({ length: 21 }, (_, i) => i * 0.05),
  },
  {
    name: "blink",
    mix: { eyeBlinkLeft: 1.0, eyeBlinkRight: 1.0 },
    steps: [0.0, 1.0],
  },
];

describe("Sal eyelid rim clearance over eyeballs (B410 (2))", () => {
  const filmPath = join(DIR, "sal-head.film.glb");
  const run = existsSync(filmPath) ? it : it.skip;

  run("keeps every lid-rim point >= 0 mm and median < 0.3 mm across laugh, smile, scowl (5% steps) and blink ends", () => {
    const g = readHeadGlb(filmPath);
    for (const eye of g.eyes) {
      const rim = findRimIndices(g, eye.center, eye.radius);
      expect(rim.length, `${eye.name} rim vertex count`).toBeGreaterThan(30);
      const [cx, cy, cz] = eye.center;

      for (const pose of POSES) {
        const active = Object.entries(pose.mix)
          .filter(([k]) => g.targets[k] !== undefined)
          .map(([k, w]) => ({ d: g.targets[k], w }));

        for (const t of pose.steps) {
          const gapsMm: number[] = [];
          for (const vi of rim) {
            let x = g.headPos[vi * 3];
            let y = g.headPos[vi * 3 + 1];
            let z = g.headPos[vi * 3 + 2];
            for (const { d, w } of active) {
              const s = w * t;
              x += s * d[vi * 3];
              y += s * d[vi * 3 + 1];
              z += s * d[vi * 3 + 2];
            }
            gapsMm.push((Math.hypot(x - cx, y - cy, z - cz) - eye.radius) * 1000);
          }
          gapsMm.sort((a, b) => a - b);
          const minGap = gapsMm[0];
          const medGap = gapsMm[Math.floor(gapsMm.length / 2)];
          expect(
            minGap,
            `${eye.name} ${pose.name} @ ${Math.round(t * 100)}%: min gap ${minGap.toFixed(3)} mm`
          ).toBeGreaterThanOrEqual(0.0);
          expect(
            medGap,
            `${eye.name} ${pose.name} @ ${Math.round(t * 100)}%: median gap ${medGap.toFixed(3)} mm`
          ).toBeLessThan(0.3);
        }
      }
    }
  });
});
