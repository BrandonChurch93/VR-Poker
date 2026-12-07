/**
 * Table & Props Pass 10 automated audit:
 * 1. GLB zero-emissive, vertex/normal/UV finiteness, bounding-box validity, index/winding
 *    consistency, and bounded mesh/primitive/draw-call/triangle budgets across all 4 shipped GLBs
 *    (`table.{film,rough}.glb`, `table_props.{film,rough}.glb`).
 * 2. Loose-prop vertical seating and felt/rail/side-table/side-crate clearance & overlap audit
 *    across both `setTable` and `setPictureT` using actual GLB mesh bounds.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { emptyWorld, type Thing } from "../src/core/world";
import {
  TABLE,
  groundAt,
  kindOf,
  qTurn,
  setPictureT,
  setTable,
  supportOf,
  undersideOf,
} from "../src/scenes/table";
import { TAPE_LIFT_M, liftedAlongNormals } from "../src/scenes/table/draw";

interface GltfMaterial {
  name?: string;
  emissiveFactor?: [number, number, number];
  emissiveTexture?: unknown;
  extensions?: {
    KHR_materials_emissive_strength?: { emissiveStrength?: number };
    [k: string]: unknown;
  };
}

interface GltfAccessor {
  bufferView: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: "SCALAR" | "VEC2" | "VEC3" | "VEC4" | "MAT4";
  min?: number[];
  max?: number[];
}

interface GltfBufferView {
  byteOffset?: number;
  byteLength: number;
  byteStride?: number;
}

interface GltfPrimitive {
  attributes: Record<string, number>;
  indices?: number;
  material?: number;
}

interface GltfMesh {
  name?: string;
  primitives: GltfPrimitive[];
}

interface GltfJson {
  materials?: GltfMaterial[];
  meshes?: GltfMesh[];
  accessors?: GltfAccessor[];
  bufferViews?: GltfBufferView[];
}

const COMP_BYTE_SIZE: Record<number, number> = {
  5120: 1, // BYTE
  5121: 1, // UNSIGNED_BYTE
  5122: 2, // SHORT
  5123: 2, // UNSIGNED_SHORT
  5125: 4, // UNSIGNED_INT
  5126: 4, // FLOAT
};

const TYPE_COMPONENTS: Record<GltfAccessor["type"], number> = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT4: 16,
};

const ALL_GLBS = [
  "public/models/table/table.film.glb",
  "public/models/table/table.rough.glb",
  "public/models/table/table_props.film.glb",
  "public/models/table/table_props.rough.glb",
] as const;

const PROP_GLB_NAME: Readonly<Record<string, string>> = {
  card: "table.thing.cards",
  stack: "table.thing.banded-stack",
  roll: "table.thing.roll",
  glass: "table.thing.whiskey-glass",
  liquid: "table.thing.liquid",
  whiskey_bottle: "table.thing.whiskey-bottle",
  beer_bottle: "table.thing.beer-bottle",
  beer_case: "table.thing.beer-case",
  ashtray: "table.thing.ashtray",
  lighter: "table.thing.lighter",
  die: "table.thing.dice",
  keys: "table.thing.car-keys",
  peanut_bowl: "table.thing.peanut-bowl",
  peanut: "table.thing.peanut",
  cigar: "table.thing.cigars",
  cigar_box: "table.thing.cigar-box",
  cigar_cutter: "table.thing.cigar-cutter",
  matchbook: "table.thing.matchbook",
  bottle_opener: "table.thing.bottle-opener",
  cap: "table.thing.bottle-caps",
};

function parseGlb(relPath: string): { json: GltfJson; bin: Buffer } {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  expect(buf.readUInt32LE(0), `${relPath} glTF magic`).toBe(0x46546c67);
  expect(buf.readUInt32LE(4), `${relPath} glTF version`).toBe(2);
  const jlen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8")) as GltfJson;
  const binStart = 20 + jlen + 8;
  const binLen = buf.readUInt32LE(20 + jlen);
  return { json, bin: buf.subarray(binStart, binStart + binLen) };
}

function readFloatAccessor(json: GltfJson, bin: Buffer, accIdx: number): Float32Array {
  const acc = json.accessors![accIdx];
  const bv = json.bufferViews![acc.bufferView];
  const comps = TYPE_COMPONENTS[acc.type];
  const compSize = COMP_BYTE_SIZE[acc.componentType];
  const stride = bv.byteStride ?? comps * compSize;
  const base = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out = new Float32Array(acc.count * comps);
  for (let i = 0; i < acc.count; i++) {
    const off = base + i * stride;
    for (let c = 0; c < comps; c++) {
      out[i * comps + c] = bin.readFloatLE(off + c * 4);
    }
  }
  return out;
}

function readIndexAccessor(json: GltfJson, bin: Buffer, accIdx: number): Uint32Array {
  const acc = json.accessors![accIdx];
  const bv = json.bufferViews![acc.bufferView];
  const compSize = COMP_BYTE_SIZE[acc.componentType];
  const stride = bv.byteStride ?? compSize;
  const base = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out = new Uint32Array(acc.count);
  for (let i = 0; i < acc.count; i++) {
    const off = base + i * stride;
    if (acc.componentType === 5121) out[i] = bin.readUInt8(off);
    else if (acc.componentType === 5123) out[i] = bin.readUInt16LE(off);
    else if (acc.componentType === 5125) out[i] = bin.readUInt32LE(off);
    else throw new Error(`Unsupported index componentType ${acc.componentType}`);
  }
  return out;
}

function totalTriangles(json: GltfJson): number {
  let tris = 0;
  for (const m of json.meshes ?? []) {
    for (const p of m.primitives) {
      if (p.indices !== undefined) tris += json.accessors![p.indices].count / 3;
      else tris += json.accessors![p.attributes.POSITION].count / 3;
    }
  }
  return tris;
}

function meshBoundsMap(json: GltfJson): Map<string, { min: [number, number, number]; max: [number, number, number] }> {
  const out = new Map<string, { min: [number, number, number]; max: [number, number, number] }>();
  for (const m of json.meshes ?? []) {
    const min: [number, number, number] = [Infinity, Infinity, Infinity];
    const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    for (const p of m.primitives) {
      const acc = json.accessors![p.attributes.POSITION];
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], acc.min![i]);
        max[i] = Math.max(max[i], acc.max![i]);
      }
    }
    if (m.name) out.set(m.name, { min, max });
  }
  return out;
}

describe("GLB zero-emissive, vertex/winding integrity & draw-call audit", () => {
  const parsed = new Map(ALL_GLBS.map((p) => [p, parseGlb(p)]));

  for (const glbPath of ALL_GLBS) {
    it(`${glbPath} has zero non-black emissiveFactor materials (lamp-out gate)`, () => {
      const { json } = parsed.get(glbPath)!;
      const mats = json.materials ?? [];
      expect(mats.length).toBeGreaterThan(0);
      for (const mat of mats) {
        const ef = mat.emissiveFactor ?? [0, 0, 0];
        expect(
          Math.max(...ef),
          `${glbPath} material ${mat.name ?? "<unnamed>"} has non-zero emissiveFactor=${JSON.stringify(ef)}`,
        ).toBe(0);
        expect(
          mat.emissiveTexture,
          `${glbPath} material ${mat.name ?? "<unnamed>"} must not have an emissiveTexture`,
        ).toBeUndefined();
        const emStrength = mat.extensions?.KHR_materials_emissive_strength?.emissiveStrength;
        if (emStrength !== undefined) {
          expect(emStrength, `${glbPath} material ${mat.name ?? "<unnamed>"} emissiveStrength`).toBe(0);
        }
      }
    });

    it(`${glbPath} has finite non-NaN positions, unit normals, UVs, and non-degenerate bounding boxes`, () => {
      const { json, bin } = parsed.get(glbPath)!;
      const meshes = json.meshes ?? [];
      expect(meshes.length).toBeGreaterThan(0);

      for (const mesh of meshes) {
        const meshMin = [Infinity, Infinity, Infinity];
        const meshMax = [-Infinity, -Infinity, -Infinity];

        for (let pi = 0; pi < mesh.primitives.length; pi++) {
          const prim = mesh.primitives[pi];
          const label = `${glbPath} :: ${mesh.name ?? "<unnamed>"}[prim ${pi}]`;

          const posIdx = prim.attributes.POSITION;
          expect(posIdx, `${label} missing POSITION`).toBeDefined();
          const posAcc = json.accessors![posIdx];
          expect(posAcc.min?.length, `${label} POSITION min`).toBe(3);
          expect(posAcc.max?.length, `${label} POSITION max`).toBe(3);

          const pos = readFloatAccessor(json, bin, posIdx);
          const pMin = [Infinity, Infinity, Infinity];
          const pMax = [-Infinity, -Infinity, -Infinity];
          for (let i = 0; i < pos.length; i += 3) {
            const x = pos[i];
            const y = pos[i + 1];
            const z = pos[i + 2];
            expect(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `${label} non-finite POSITION`).toBe(true);
            if (x < pMin[0]) pMin[0] = x;
            if (y < pMin[1]) pMin[1] = y;
            if (z < pMin[2]) pMin[2] = z;
            if (x > pMax[0]) pMax[0] = x;
            if (y > pMax[1]) pMax[1] = y;
            if (z > pMax[2]) pMax[2] = z;
          }
          for (let a = 0; a < 3; a++) {
            expect(Math.abs(pMin[a] - posAcc.min![a]), `${label} min[${a}] mismatch`).toBeLessThan(1e-4);
            expect(Math.abs(pMax[a] - posAcc.max![a]), `${label} max[${a}] mismatch`).toBeLessThan(1e-4);
            meshMin[a] = Math.min(meshMin[a], pMin[a]);
            meshMax[a] = Math.max(meshMax[a], pMax[a]);
          }

          if (prim.attributes.NORMAL !== undefined) {
            const nrm = readFloatAccessor(json, bin, prim.attributes.NORMAL);
            for (let i = 0; i < nrm.length; i += 3) {
              const nx = nrm[i];
              const ny = nrm[i + 1];
              const nz = nrm[i + 2];
              expect(Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz), `${label} non-finite NORMAL`).toBe(true);
              const len = Math.hypot(nx, ny, nz);
              expect(len, `${label} normal length at v=${i / 3}`).toBeGreaterThan(0.9);
              expect(len, `${label} normal length at v=${i / 3}`).toBeLessThan(1.1);
            }
          }

          if (prim.attributes.TEXCOORD_0 !== undefined) {
            const uv = readFloatAccessor(json, bin, prim.attributes.TEXCOORD_0);
            for (let i = 0; i < uv.length; i++) {
              expect(Number.isFinite(uv[i]), `${label} non-finite TEXCOORD_0`).toBe(true);
            }
          }
        }

        for (let a = 0; a < 3; a++) {
          expect(meshMax[a] - meshMin[a], `${glbPath} :: ${mesh.name} axis ${a} degenerate bbox`).toBeGreaterThan(1e-4);
        }
      }
    });

    it(`${glbPath} has valid index ranges and consistent outward CCW winding (>99% surface area)`, () => {
      const { json, bin } = parsed.get(glbPath)!;
      for (const mesh of json.meshes ?? []) {
        let totalArea = 0;
        let alignedArea = 0;

        for (const prim of mesh.primitives) {
          const pos = readFloatAccessor(json, bin, prim.attributes.POSITION);
          const vCount = pos.length / 3;
          const nrm = prim.attributes.NORMAL !== undefined ? readFloatAccessor(json, bin, prim.attributes.NORMAL) : null;
          if (prim.indices === undefined) continue;
          const idx = readIndexAccessor(json, bin, prim.indices);
          expect(idx.length % 3, `${glbPath} :: ${mesh.name} index count divisible by 3`).toBe(0);

          for (let t = 0; t < idx.length; t += 3) {
            const i0 = idx[t];
            const i1 = idx[t + 1];
            const i2 = idx[t + 2];
            expect(i0 < vCount && i1 < vCount && i2 < vCount, `${glbPath} :: ${mesh.name} index out of bounds`).toBe(true);

            const ax = pos[i1 * 3] - pos[i0 * 3];
            const ay = pos[i1 * 3 + 1] - pos[i0 * 3 + 1];
            const az = pos[i1 * 3 + 2] - pos[i0 * 3 + 2];
            const bx = pos[i2 * 3] - pos[i0 * 3];
            const by = pos[i2 * 3 + 1] - pos[i0 * 3 + 1];
            const bz = pos[i2 * 3 + 2] - pos[i0 * 3 + 2];
            const cx = ay * bz - az * by;
            const cy = az * bx - ax * bz;
            const cz = ax * by - ay * bx;
            const area = 0.5 * Math.hypot(cx, cy, cz);
            if (area < 1e-10) continue;

            totalArea += area;
            if (nrm) {
              const nx = nrm[i0 * 3] + nrm[i1 * 3] + nrm[i2 * 3];
              const ny = nrm[i0 * 3 + 1] + nrm[i1 * 3 + 1] + nrm[i2 * 3 + 1];
              const nz = nrm[i0 * 3 + 2] + nrm[i1 * 3 + 2] + nrm[i2 * 3 + 2];
              if (cx * nx + cy * ny + cz * nz > 0) alignedArea += area;
            } else {
              alignedArea += area;
            }
          }
        }

        expect(totalArea, `${glbPath} :: ${mesh.name} total surface area`).toBeGreaterThan(0);
        expect(
          alignedArea / totalArea,
          `${glbPath} :: ${mesh.name} CCW outward winding ratio`,
        ).toBeGreaterThan(0.99);
      }
    });
  }

  it("bounds total mesh, primitive/draw-call, and triangle counts on both film and rough tiers", () => {
    const tableFilm = parsed.get("public/models/table/table.film.glb")!.json;
    const tableRough = parsed.get("public/models/table/table.rough.glb")!.json;
    const propsFilm = parsed.get("public/models/table/table_props.film.glb")!.json;
    const propsRough = parsed.get("public/models/table/table_props.rough.glb")!.json;

    const primCount = (g: GltfJson) => (g.meshes ?? []).reduce((s, m) => s + m.primitives.length, 0);

    // Table structure budgets (8 meshes / 8 draw calls)
    for (const [label, g] of [
      ["table.film", tableFilm],
      ["table.rough", tableRough],
    ] as const) {
      expect(g.meshes!.length, `${label} mesh count`).toBeLessThanOrEqual(10);
      expect(primCount(g), `${label} primitive/draw-call count`).toBeLessThanOrEqual(10);
    }
    expect(totalTriangles(tableFilm), "table.film triangle budget").toBeLessThanOrEqual(30000);
    expect(totalTriangles(tableRough), "table.rough triangle budget").toBeLessThanOrEqual(12000);
    expect(totalTriangles(tableRough), "table.rough strictly lighter than table.film").toBeLessThan(
      totalTriangles(tableFilm),
    );

    // Loose props budgets (20 meshes / 22 primitives; every PROP_GLB_NAME present)
    for (const [label, g] of [
      ["table_props.film", propsFilm],
      ["table_props.rough", propsRough],
    ] as const) {
      expect(g.meshes!.length, `${label} mesh count`).toBeLessThanOrEqual(24);
      expect(primCount(g), `${label} primitive/draw-call count`).toBeLessThanOrEqual(26);
      const names = new Set(g.meshes!.map((m) => m.name));
      for (const expectedName of Object.values(PROP_GLB_NAME)) {
        expect(names.has(expectedName), `${label} missing ${expectedName}`).toBe(true);
      }
    }
    expect(totalTriangles(propsFilm), "table_props.film triangle budget").toBeLessThanOrEqual(25000);
    expect(totalTriangles(propsRough), "table_props.rough triangle budget").toBeLessThanOrEqual(15000);
    expect(totalTriangles(propsRough), "table_props.rough strictly lighter than table_props.film").toBeLessThan(
      totalTriangles(propsFilm),
    );
  });
});

// ---- 2D exact OBB / circle helpers for clearance & overlap audit ----
type Pt2 = [number, number];

function worldFootprintCorners(
  t: Thing,
  localMin: [number, number, number],
  localMax: [number, number, number],
): Pt2[] {
  const c: Pt2[] = [
    [localMin[0], localMin[2]],
    [localMax[0], localMin[2]],
    [localMax[0], localMax[2]],
    [localMin[0], localMax[2]],
  ];
  return c.map(([x, z]) => {
    const r = qTurn(t.q, [x, 0, z]);
    return [t.p[0] + r[0], t.p[2] + r[2]];
  });
}

function worldVerticalBounds(
  t: Thing,
  localMin: [number, number, number],
  localMax: [number, number, number],
): { minY: number; maxY: number } {
  let minY = Infinity;
  let maxY = -Infinity;
  for (const x of [localMin[0], localMax[0]]) {
    for (const y of [localMin[1], localMax[1]]) {
      for (const z of [localMin[2], localMax[2]]) {
        const wy = t.p[1] + qTurn(t.q, [x, y, z])[1];
        if (wy < minY) minY = wy;
        if (wy > maxY) maxY = wy;
      }
    }
  }
  return { minY, maxY };
}

function satOverlap2d(polyA: readonly Pt2[], polyB: readonly Pt2[]): number {
  let minPen = Infinity;
  for (const poly of [polyA, polyB]) {
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      let ax = -(p2[1] - p1[1]);
      let az = p2[0] - p1[0];
      const len = Math.hypot(ax, az);
      if (len < 1e-12) continue;
      ax /= len;
      az /= len;
      let minA = Infinity;
      let maxA = -Infinity;
      for (const p of polyA) {
        const d = p[0] * ax + p[1] * az;
        if (d < minA) minA = d;
        if (d > maxA) maxA = d;
      }
      let minB = Infinity;
      let maxB = -Infinity;
      for (const p of polyB) {
        const d = p[0] * ax + p[1] * az;
        if (d < minB) minB = d;
        if (d > maxB) maxB = d;
      }
      const ov = Math.min(maxA, maxB) - Math.max(minA, minB);
      if (ov <= 0) return 0;
      if (ov < minPen) minPen = ov;
    }
  }
  return minPen;
}

function pointToSegmentDist(p: Pt2, a: Pt2, b: Pt2): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  if (len2 < 1e-12) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const s = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2));
  return Math.hypot(p[0] - (a[0] + dx * s), p[1] - (a[1] + dz * s));
}

function pointInConvexPoly(p: Pt2, poly: readonly Pt2[]): boolean {
  let pos = 0;
  let neg = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (cross > 1e-12) pos++;
    else if (cross < -1e-12) neg++;
  }
  return pos === 0 || neg === 0;
}

function circlePolyOverlap(center: Pt2, radius: number, poly: readonly Pt2[]): number {
  if (pointInConvexPoly(center, poly)) return radius;
  let minDist = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const d = pointToSegmentDist(center, poly[i], poly[(i + 1) % poly.length]);
    if (d < minDist) minDist = d;
  }
  return Math.max(0, radius - minDist);
}

describe("Loose-prop vertical seating & felt/rail/furniture clearance audit", () => {
  const tableBounds = meshBoundsMap(parseGlb("public/models/table/table.film.glb").json);
  const propBounds = meshBoundsMap(parseGlb("public/models/table/table_props.film.glb").json);

  const localBoundsOf = (kindName: string): { min: [number, number, number]; max: [number, number, number] } => {
    const glbName = PROP_GLB_NAME[kindName];
    const b = glbName ? propBounds.get(glbName) : undefined;
    if (b) return b;
    const k = kindOf(kindName);
    const halfY = Math.max(k.size[1], 0.001) / 2;
    return {
      min: [-k.size[0] / 2, -halfY, -k.size[2] / 2],
      max: [k.size[0] / 2, halfY, k.size[2] / 2],
    };
  };

  for (const [label, init] of [
    ["setTable (start of night)", setTable],
    ["setPictureT (Picture T layout)", setPictureT],
  ] as const) {
    it(`${label}: every loose prop seats flush on its supporting GLB surface with zero floating or sinking`, () => {
      const world = emptyWorld(config, config.seed);
      init(world.things);
      const onTable = world.things.list.filter((t) => t.where === "table");
      expect(onTable.length).toBeGreaterThan(0);

      for (const t of onTable) {
        const sup = supportOf(world.things.list, t);
        // Logical underside matches solver support within 1e-6 m
        expect(Math.abs(undersideOf(t) - sup), `${t.id} logical seating`).toBeLessThan(1e-6);

        // Actual GLB mesh underside sits flush on supporting surface within <= 0.6 mm
        // (cards are 1.2mm thick in GLB vs 0.3mm nominal -> 0.45mm offset; all other props <= 0.2mm).
        const { min, max } = localBoundsOf(t.kind);
        const { minY } = worldVerticalBounds(t, min, max);
        expect(
          Math.abs(minY - sup),
          `${t.id} (${t.kind}) GLB underside ${minY.toFixed(4)} vs support ${sup.toFixed(4)}`,
        ).toBeLessThanOrEqual(0.0006);
      }
    });

    it(`${label}: every felt, side-table, and side-crate prop clears rails, edges, and raised crate cleats`, () => {
      const world = emptyWorld(config, config.seed);
      init(world.things);
      const onTable = world.things.list.filter((t) => t.where === "table");
      const sideTable = tableBounds.get("table.side-table")!;
      // Flat top deck of table.side-crate between the two y=0.462 raised cleats:
      const CRATE_DECK_X0 = -0.936;
      const CRATE_DECK_X1 = -0.462;
      const CRATE_DECK_Z0 = 0.62;
      const CRATE_DECK_Z1 = 1.011;

      for (const t of onTable) {
        const g = groundAt(t.p[0], t.p[2]);
        const k = kindOf(t.kind);
        const { min, max } = localBoundsOf(t.kind);
        const corners = worldFootprintCorners(t, min, max);

        if (g.name === "felt") {
          const maxR =
            k.shape === "disc" && t.kind !== "roll" && t.kind !== "keys"
              ? Math.hypot(t.p[0], t.p[2]) + Math.max(Math.abs(min[0]), Math.abs(max[0]), Math.abs(min[2]), Math.abs(max[2]))
              : Math.max(...corners.map(([x, z]) => Math.hypot(x, z)));
          expect(
            maxR,
            `${t.id} (${t.kind}) max radius ${maxR.toFixed(4)} clips padded rail (feltRadius=${TABLE.feltRadius})`,
          ).toBeLessThanOrEqual(TABLE.feltRadius);
        } else if (g.name === "side table") {
          for (const [x, z] of corners) {
            expect(x, `${t.id} overhangs side-table -X`).toBeGreaterThanOrEqual(sideTable.min[0]);
            expect(x, `${t.id} overhangs side-table +X`).toBeLessThanOrEqual(sideTable.max[0]);
            expect(z, `${t.id} overhangs side-table -Z`).toBeGreaterThanOrEqual(sideTable.min[2]);
            expect(z, `${t.id} overhangs side-table +Z`).toBeLessThanOrEqual(sideTable.max[2]);
          }
        } else if (g.name === "crate") {
          for (const [x, z] of corners) {
            expect(x, `${t.id} clips crate -X cleat`).toBeGreaterThanOrEqual(CRATE_DECK_X0);
            expect(x, `${t.id} clips crate +X cleat`).toBeLessThanOrEqual(CRATE_DECK_X1);
            expect(z, `${t.id} overhangs crate -Z`).toBeGreaterThanOrEqual(CRATE_DECK_Z0);
            expect(z, `${t.id} overhangs crate +Z`).toBeLessThanOrEqual(CRATE_DECK_Z1);
          }
        } else {
          expect.fail(`${t.id} (${t.kind}) landed on unexpected surface "${g.name}"`);
        }
      }
    });

    it(`${label}: zero unintended 3D prop-to-prop overlaps`, () => {
      const world = emptyWorld(config, config.seed);
      init(world.things);
      const onTable = world.things.list.filter((t) => t.where === "table");

      const entries = onTable.map((t) => {
        const k = kindOf(t.kind);
        const { min, max } = localBoundsOf(t.kind);
        const isCircle = k.shape === "disc" && t.kind !== "roll" && t.kind !== "keys";
        const radius = Math.max(Math.abs(min[0]), Math.abs(max[0]), Math.abs(min[2]), Math.abs(max[2]));
        return {
          t,
          isCircle,
          radius,
          poly: worldFootprintCorners(t, min, max),
          vert: worldVerticalBounds(t, min, max),
        };
      });

      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          const a = entries[i];
          const b = entries[j];
          // Skip cards in deck/discards/rows and paired money stacks belonging to the same seat
          // (Picture T intentionally draws each seat's two banded-stack piles touching/fanned together).
          if (a.t.kind === "card" && b.t.kind === "card") continue;
          if (a.t.kind === "stack" && b.t.kind === "stack" && a.t.owner === b.t.owner) continue;

          // Vertical separation check (1mm tolerance for flat items sitting flush)
          const oy = Math.min(a.vert.maxY, b.vert.maxY) - Math.max(a.vert.minY, b.vert.minY);
          if (oy <= 0.001) continue;

          let ov2d = 0;
          if (a.isCircle && b.isCircle) {
            const dist = Math.hypot(a.t.p[0] - b.t.p[0], a.t.p[2] - b.t.p[2]);
            ov2d = Math.max(0, a.radius + b.radius - dist);
          } else if (a.isCircle) {
            ov2d = circlePolyOverlap([a.t.p[0], a.t.p[2]], a.radius, b.poly);
          } else if (b.isCircle) {
            ov2d = circlePolyOverlap([b.t.p[0], b.t.p[2]], b.radius, a.poly);
          } else {
            ov2d = satOverlap2d(a.poly, b.poly);
          }

          expect(
            ov2d,
            `${a.t.id} (${a.t.kind}) overlaps ${b.t.id} (${b.t.kind}) by ${(ov2d * 1000).toFixed(1)}mm (oy=${(oy * 1000).toFixed(1)}mm)`,
          ).toBeLessThanOrEqual(0.001);
        }
      }
    });
  }
});

/**
 * THE TAPE STANDS CLEAR OF THE RAIL (the lead's B1538, Dec 6, 2026). Read from the two files as the page loads
 * them: the tape's corners lifted along their normals by TAPE_LIFT_M (draw.ts), the rail as it is in the file.
 * Every face of the rail is sampled (17 points a side); from each sample a line along the face's own normal
 * meets the tape, or not, within 20 mm: where it meets it, how far the tape is over the rail there. The bar:
 * 0 samples with the rail over the tape, and the tape 0.2 mm or more over the rail everywhere, on both files.
 */
describe("the tape on the rail stands clear of the rail (B1538)", () => {
  const overRail = (file: string, lift: number): { samples: number; least: number; under: number } => {
    const { json, bin } = parseGlb(file);
    const prims = (name: string) => json.meshes!.filter((m) => m.name === name).flatMap((m) => m.primitives);
    const tapeP = prims("table.rail.tape");
    expect(tapeP.length, `${file}: the tape's draws`).toBe(1);
    const tp = liftedAlongNormals(readFloatAccessor(json, bin, tapeP[0]!.attributes.POSITION!), readFloatAccessor(json, bin, tapeP[0]!.attributes.NORMAL!), lift);
    const ti = readIndexAccessor(json, bin, tapeP[0]!.indices!);
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < tp.length; i++) { lo[i % 3] = Math.min(lo[i % 3]!, tp[i]! - 0.01); hi[i % 3] = Math.max(hi[i % 3]!, tp[i]! + 0.01); }
    const ts: number[][] = [];
    for (let f = 0; f < ti.length; f += 3) {
      const a = ti[f]! * 3, b = ti[f + 1]! * 3, c = ti[f + 2]! * 3;
      ts.push([tp[a]!, tp[a + 1]!, tp[a + 2]!, tp[b]! - tp[a]!, tp[b + 1]! - tp[a + 1]!, tp[b + 2]! - tp[a + 2]!, tp[c]! - tp[a]!, tp[c + 1]! - tp[a + 1]!, tp[c + 2]! - tp[a + 2]!]);
    }
    const found: number[] = [];
    for (const prim of prims("table.rail")) {
      const rp = readFloatAccessor(json, bin, prim.attributes.POSITION!);
      const ri = readIndexAccessor(json, bin, prim.indices!);
      for (let f = 0; f < ri.length; f += 3) {
        const A = [0, 1, 2].map((k) => rp[ri[f]! * 3 + k]!);
        const B = [0, 1, 2].map((k) => rp[ri[f + 1]! * 3 + k]!);
        const C = [0, 1, 2].map((k) => rp[ri[f + 2]! * 3 + k]!);
        if ([0, 1, 2].some((k) => Math.max(A[k]!, B[k]!, C[k]!) < lo[k]! || Math.min(A[k]!, B[k]!, C[k]!) > hi[k]!)) continue;
        const e1 = [B[0]! - A[0]!, B[1]! - A[1]!, B[2]! - A[2]!];
        const e2 = [C[0]! - A[0]!, C[1]! - A[1]!, C[2]! - A[2]!];
        let n = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
        const len = Math.hypot(n[0]!, n[1]!, n[2]!);
        if (len < 1e-12) continue;
        n = n.map((v) => v / len);
        const K = 16;
        for (let i = 0; i <= K; i++) for (let k = 0; k <= K - i; k++) {
          const u = i / K, v = k / K;
          const P = [0, 1, 2].map((d) => A[d]! + e1[d]! * u + e2[d]! * v);
          let best = NaN;
          for (const t of ts) {
            // The line P + s n against the tape's face (t[0..2]; sides t[3..5], t[6..8]).
            const hx = n[1]! * t[8]! - n[2]! * t[7]!, hy = n[2]! * t[6]! - n[0]! * t[8]!, hz = n[0]! * t[7]! - n[1]! * t[6]!;
            const det = t[3]! * hx + t[4]! * hy + t[5]! * hz;
            if (Math.abs(det) < 1e-12) continue;
            const sx = P[0]! - t[0]!, sy = P[1]! - t[1]!, sz = P[2]! - t[2]!;
            const uu = (sx * hx + sy * hy + sz * hz) / det;
            if (uu < -1e-9 || uu > 1 + 1e-9) continue;
            const qx = sy * t[5]! - sz * t[4]!, qy = sz * t[3]! - sx * t[5]!, qz = sx * t[4]! - sy * t[3]!;
            const vv = (n[0]! * qx + n[1]! * qy + n[2]! * qz) / det;
            if (vv < -1e-9 || uu + vv > 1 + 1e-9) continue;
            const s = (t[6]! * qx + t[7]! * qy + t[8]! * qz) / det;
            if (Math.abs(s) < 0.02 && (Number.isNaN(best) || Math.abs(s) < Math.abs(best))) best = s;
          }
          if (!Number.isNaN(best)) found.push(best);
        }
      }
    }
    // The rail's faces are wound so that their normals point out of the rail: most samples have the tape on that side.
    const sorted = [...found].sort((a, b) => a - b);
    const sign = sorted[Math.floor(sorted.length / 2)]! < 0 ? -1 : 1;
    const over = found.map((s) => s * sign);
    return { samples: over.length, least: Math.min(...over), under: over.filter((s) => s < 0).length };
  };
  for (const set of ["rough", "film"] as const) {
    it(`table.${set}.glb, the tape lifted ${(TAPE_LIFT_M[set] * 1000).toFixed(1)} mm as the page lifts it: 0 samples of the rail over the tape, the tape 0.2 mm or more over the rail`, () => {
      const file = `public/models/table/table.${set}.glb`;
      const asFiled = overRail(file, 0);
      const r = overRail(file, TAPE_LIFT_M[set]);
      console.log(`MEASURED ${file}: as the file has it, ${asFiled.samples} samples of the rail under the tape, the rail over the tape in ${asFiled.under}, the tape over the rail by ${(asFiled.least * 1000).toFixed(3)} mm at the least; lifted ${(TAPE_LIFT_M[set] * 1000).toFixed(1)} mm: ${r.samples} samples, the rail over the tape in ${r.under}, the tape over the rail by ${(r.least * 1000).toFixed(3)} mm at the least`);
      expect(r.samples, "samples of the rail under the tape").toBeGreaterThan(5000);
      expect(r.under, "samples with the rail over the tape").toBe(0);
      expect(r.least * 1000, "the tape over the rail at the least, mm").toBeGreaterThanOrEqual(0.2);
    });
  }
});
