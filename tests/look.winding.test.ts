// WHICH WAY THE CLOSED PARTS OF SAL'S HEAD FACE, WITH NO CAMERA.
// An eyeball or a tooth wound toward its own middle takes no light from the front (round 7 of the
// Look found both eyeballs and all 28 teeth that way). This is pipeline/blender/look/check_winding.py
// as a test: on both head files, every triangle and every stored point normal of each eyeball, and of
// each of the 28 teeth, must point away from the middle of that lump's own box.
// The head files are not in the repo (pipeline/blender/look/rebuild_all.sh --only=ict_facekit makes
// them). With no file the test is skipped, by name, and says so; with a file it is strict.
// It reads the file by itself (no three.js, no other folder's code), by the names of the meshes,
// the `_PART` number of each point and `partNumbers` on the head's node.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// LOOK_HEAD_DIR (or the face player's FACES_HEAD_DIR) names another folder of head files.
const DIR = process.env.LOOK_HEAD_DIR ?? process.env.FACES_HEAD_DIR ?? "out/work/look/ict_facekit";
const TEETH_A_ROW = 14; // pipeline/blender/sal/sal.json, teeth.perJaw

interface Prim {
  P: number[];
  N: number[] | null;
  T: number[];
  part: number[] | null;
}
interface Mesh {
  name: string;
  prims: Prim[];
  extras: Record<string, unknown>;
}

const SIZES: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

const readMeshes = (bytes: Uint8Array): Mesh[] => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("look: not a .glb file");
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
  if (!json || !bin) throw new Error("look: the .glb file has no JSON or no data");
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const accessor = (index: number): number[] => {
    const a = json.accessors[index];
    const bv = json.bufferViews[a.bufferView];
    const per = SIZES[a.type] ?? 1;
    const t = a.componentType as number;
    const width = t === 5126 || t === 5125 ? 4 : t === 5123 || t === 5122 ? 2 : 1;
    const stride = bv.byteStride ?? width * per;
    const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out: number[] = new Array(a.count * per);
    for (let i = 0; i < a.count; i++) {
      for (let k = 0; k < per; k++) {
        const p = start + i * stride + k * width;
        out[i * per + k] = t === 5126 ? dv.getFloat32(p, true) : t === 5125 ? dv.getUint32(p, true) : t === 5123 ? dv.getUint16(p, true) : t === 5122 ? dv.getInt16(p, true) : t === 5121 ? dv.getUint8(p) : dv.getInt8(p);
      }
    }
    return out;
  };
  return (json.meshes as any[]).map((m, mi) => {
    const node = (json.nodes as any[]).find((n) => n.mesh === mi);
    return {
      name: String(m.name ?? ""),
      extras: (node?.extras ?? {}) as Record<string, unknown>,
      prims: (m.primitives as any[]).map((pr) => ({
        P: accessor(pr.attributes.POSITION),
        N: pr.attributes.NORMAL !== undefined ? accessor(pr.attributes.NORMAL) : null,
        T: accessor(pr.indices),
        part: pr.attributes._PART !== undefined ? accessor(pr.attributes._PART) : null,
      })),
    };
  });
};

interface Count {
  trianglesOut: number;
  triangles: number;
  normalsOut: number;
  points: number;
}

// The triangles `tris` (numbers into T, by three) of one primitive against one middle.
const facing = (pr: Prim, tris: number[], mid: [number, number, number]): Count => {
  const { P, N, T } = pr;
  let trianglesOut = 0;
  const used = new Set<number>();
  for (const t of tris) {
    const [a, b, c] = [T[t * 3]!, T[t * 3 + 1]!, T[t * 3 + 2]!];
    used.add(a).add(b).add(c);
    const ax = P[a * 3]!, ay = P[a * 3 + 1]!, az = P[a * 3 + 2]!;
    const ux = P[b * 3]! - ax, uy = P[b * 3 + 1]! - ay, uz = P[b * 3 + 2]! - az;
    const vx = P[c * 3]! - ax, vy = P[c * 3 + 1]! - ay, vz = P[c * 3 + 2]! - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const cx = (ax + P[b * 3]! + P[c * 3]!) / 3 - mid[0];
    const cy = (ay + P[b * 3 + 1]! + P[c * 3 + 1]!) / 3 - mid[1];
    const cz = (az + P[b * 3 + 2]! + P[c * 3 + 2]!) / 3 - mid[2];
    if (nx * cx + ny * cy + nz * cz > 0) trianglesOut++;
  }
  let normalsOut = 0;
  if (N) for (const i of used) if (N[i * 3]! * (P[i * 3]! - mid[0]) + N[i * 3 + 1]! * (P[i * 3 + 1]! - mid[1]) + N[i * 3 + 2]! * (P[i * 3 + 2]! - mid[2]) > 0) normalsOut++;
  return { trianglesOut, triangles: tris.length, normalsOut, points: used.size };
};

const boxMiddle = (P: number[], points: Iterable<number>): [number, number, number] => {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const i of points) for (let k = 0; k < 3; k++) {
    lo[k] = Math.min(lo[k]!, P[i * 3 + k]!);
    hi[k] = Math.max(hi[k]!, P[i * 3 + k]!);
  }
  return [(lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2];
};

// The closed lumps of a set of triangles: points at the same place count as one point.
const lumps = (pr: Prim, tris: number[]): number[][] => {
  const key = new Map<string, number>();
  const same = (i: number): number => {
    const k = `${pr.P[i * 3]!.toFixed(6)},${pr.P[i * 3 + 1]!.toFixed(6)},${pr.P[i * 3 + 2]!.toFixed(6)}`;
    let v = key.get(k);
    if (v === undefined) key.set(k, (v = key.size));
    return v;
  };
  const root: number[] = [];
  const find = (a: number): number => {
    while (root[a] !== a) {
      root[a] = root[root[a]!]!;
      a = root[a]!;
    }
    return a;
  };
  const ids = tris.map((t) => [same(pr.T[t * 3]!), same(pr.T[t * 3 + 1]!), same(pr.T[t * 3 + 2]!)] as const);
  for (let i = 0; i < key.size; i++) root[i] = i;
  for (const [a, b, c] of ids) {
    const ra = find(a);
    root[find(b)] = ra;
    root[find(c)] = ra;
  }
  const by = new Map<number, number[]>();
  ids.forEach(([a], n) => {
    const r = find(a);
    if (!by.has(r)) by.set(r, []);
    by.get(r)!.push(tris[n]!);
  });
  return [...by.values()];
};

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/sal-head.${tier}.glb`;
  describe(`look: which way the eyeballs and the teeth of Sal's ${tier} head face (${file})`, () => {
    const there = existsSync(file);
    if (!there) console.log(`look.winding: SKIPPED on the ${tier} head: ${file} is not there (no head is built on this machine). Build it with pipeline/blender/look/rebuild_all.sh --only=ict_facekit`);

    it.skipIf(!there)("each eyeball: every triangle and every point normal faces away from its middle", () => {
      const meshes = readMeshes(new Uint8Array(readFileSync(file)));
      const eyes = meshes.filter((m) => m.name.startsWith("eyeball"));
      expect(eyes.length, "eyeballs in the file").toBe(2);
      for (const m of eyes) {
        const all = { P: m.prims.flatMap((p) => p.P) };
        const mid = boxMiddle(all.P, Array.from({ length: all.P.length / 3 }, (_, i) => i));
        const c: Count = { trianglesOut: 0, triangles: 0, normalsOut: 0, points: 0 };
        for (const pr of m.prims) {
          const r = facing(pr, Array.from({ length: pr.T.length / 3 }, (_, i) => i), mid);
          c.trianglesOut += r.trianglesOut;
          c.triangles += r.triangles;
          c.normalsOut += r.normalsOut;
          c.points += r.points;
          expect(pr.N, `${m.name} carries point normals`).not.toBeNull();
        }
        console.log(`look.winding: ${tier} ${m.name}: triangles facing out ${c.trianglesOut} of ${c.triangles}; point normals facing out ${c.normalsOut} of ${c.points}`);
        expect(c.triangles).toBeGreaterThan(0);
        expect(c.trianglesOut, `${m.name}: triangles facing out`).toBe(c.triangles);
        expect(c.normalsOut, `${m.name}: point normals facing out`).toBe(c.points);
      }
    });

    it.skipIf(!there)(`each of the ${TEETH_A_ROW * 2} teeth: every triangle and every point normal faces away from the tooth's middle`, () => {
      const meshes = readMeshes(new Uint8Array(readFileSync(file)));
      const head = meshes.find((m) => m.name === "head");
      expect(head, "a mesh named head").toBeDefined();
      const numbers = (head!.extras.partNumbers ?? {}) as Record<string, number>;
      const pr = head!.prims.find((p) => p.part !== null);
      expect(pr, "the head carries _PART").toBeDefined();
      expect(pr!.N, "the head carries point normals").not.toBeNull();
      for (const row of ["teeth_upper", "teeth_lower"] as const) {
        expect(numbers[row], `partNumbers.${row} on the head's node`).toBeTypeOf("number");
        const tris: number[] = [];
        for (let t = 0; t < pr!.T.length / 3; t++) {
          if (pr!.part![pr!.T[t * 3]!] === numbers[row] && pr!.part![pr!.T[t * 3 + 1]!] === numbers[row] && pr!.part![pr!.T[t * 3 + 2]!] === numbers[row]) tris.push(t);
        }
        const teeth = lumps(pr!, tris);
        const c: Count = { trianglesOut: 0, triangles: 0, normalsOut: 0, points: 0 };
        let insideOut = 0;
        for (const tooth of teeth) {
          const used = new Set<number>();
          for (const t of tooth) used.add(pr!.T[t * 3]!).add(pr!.T[t * 3 + 1]!).add(pr!.T[t * 3 + 2]!);
          const r = facing(pr!, tooth, boxMiddle(pr!.P, used));
          c.trianglesOut += r.trianglesOut;
          c.triangles += r.triangles;
          c.normalsOut += r.normalsOut;
          c.points += r.points;
          if (r.trianglesOut < r.triangles) insideOut++;
        }
        console.log(`look.winding: ${tier} ${row}: ${teeth.length} teeth; triangles facing out ${c.trianglesOut} of ${c.triangles}; point normals facing out ${c.normalsOut} of ${c.points}`);
        expect(teeth.length, `${row}: teeth in the row`).toBe(TEETH_A_ROW);
        expect(insideOut, `${row}: teeth with a triangle that faces the tooth's middle`).toBe(0);
        expect(c.trianglesOut, `${row}: triangles facing out`).toBe(c.triangles);
        expect(c.normalsOut, `${row}: point normals facing out`).toBe(c.points);
      }
    });
  });
}
