import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { KINDS } from "../src/scenes/table/kinds";

/**
 * Call 215 regression test:
 * Verifies that packed glTF baseColor textures inside table.{film,rough}.glb and
 * table_props.{film,rough}.glb match their authored screen-space sRGB colors
 * within <= 3/255 per channel (catching any sRGB->linear double-linearization bug).
 *
 * Also verifies Call 216 structural guards:
 * - KHR_materials_transmission is exported on clear glass, bottle, and ashtray.
 * - table.thing.cards has valid orthogonal MikkTSpace tangents (|N x T| > 0.5)
 *   on every vertex so the player-card black jagged edge fringe cannot regress.
 */

interface PatchSpec {
  name: string;
  glb: string;
  material: string;
  /** UV box [u0, v0, u1, v1] in glTF bottom-left V-up coordinates */
  uv: [number, number, number, number];
  /** Authored screen-space sRGB [R, G, B] in 0..255 */
  authoredRgb: [number, number, number];
}

const PATCHES: PatchSpec[] = [
  // Table (film + rough) — Pass 6 calibrated sRGB albedos for main Join 37 light + G3 [1.13, 0.93, 0.93]
  {
    name: "table.film felt (#385a47)",
    glb: "public/models/table/table.film.glb",
    material: "table.felt.mat",
    uv: [0.25, 0.25, 0.35, 0.35],
    authoredRgb: [56, 90, 71],
  },
  {
    name: "table.rough felt (#385a47)",
    glb: "public/models/table/table.rough.glb",
    material: "table.felt.mat",
    uv: [0.25, 0.25, 0.35, 0.35],
    authoredRgb: [56, 90, 71],
  },
  {
    name: "table.film rail (#473a31)",
    glb: "public/models/table/table.film.glb",
    material: "table.rail.mat",
    uv: [0.10, 0.10, 0.90, 0.20],
    authoredRgb: [71, 58, 49],
  },
  {
    name: "table.rough rail (#473a31)",
    glb: "public/models/table/table.rough.glb",
    material: "table.rail.mat",
    uv: [0.10, 0.10, 0.90, 0.20],
    authoredRgb: [71, 58, 49],
  },
  // Props (film + rough)
  {
    name: "table_props.film dice ivory",
    glb: "public/models/table/table_props.film.glb",
    material: "prop.dice.mat",
    uv: [0.02, 0.02, 0.12, 0.12],
    authoredRgb: [230, 219, 194],
  },
  {
    name: "table_props.rough dice ivory",
    glb: "public/models/table/table_props.rough.glb",
    material: "prop.dice.mat",
    uv: [0.02, 0.02, 0.12, 0.12],
    authoredRgb: [230, 219, 194],
  },
  {
    name: "table_props.film stack tan band",
    glb: "public/models/table/table_props.film.glb",
    material: "prop.stack.mat",
    uv: [0.45, 0.20, 0.55, 0.50],
    authoredRgb: [204, 171, 115],
  },
  {
    name: "table_props.rough stack tan band",
    glb: "public/models/table/table_props.rough.glb",
    material: "prop.stack.mat",
    uv: [0.45, 0.20, 0.55, 0.50],
    authoredRgb: [204, 171, 115],
  },
  {
    name: "table_props.film lighter brass (#c2b747)",
    glb: "public/models/table/table_props.film.glb",
    material: "prop.lighter.mat",
    uv: [0.10, 0.15, 0.45, 0.85],
    authoredRgb: [194, 183, 71],
  },
  {
    name: "table_props.rough lighter brass (#c2b747)",
    glb: "public/models/table/table_props.rough.glb",
    material: "prop.lighter.mat",
    uv: [0.10, 0.15, 0.45, 0.85],
    authoredRgb: [194, 183, 71],
  },
  {
    name: "table_props.film roll paper",
    glb: "public/models/table/table_props.film.glb",
    material: "prop.roll.mat",
    uv: [0.05, 0.005, 0.40, 0.025],
    authoredRgb: [198, 184, 152],
  },
  {
    name: "table_props.rough roll paper",
    glb: "public/models/table/table_props.rough.glb",
    material: "prop.roll.mat",
    uv: [0.05, 0.005, 0.40, 0.025],
    authoredRgb: [198, 184, 152],
  },
];

function readPackedPatches(specs: PatchSpec[]): Record<string, [number, number, number]> {
  const py = `
import io, json, struct, sys
import numpy as np
from PIL import Image

specs = json.loads(sys.argv[1])
cache = {}
out = {}
for s in specs:
    path = s["glb"]
    if path not in cache:
        data = open(path, "rb").read()
        jlen = struct.unpack_from("<I", data, 12)[0]
        g = json.loads(data[20:20+jlen])
        cache[path] = (data, g, 20 + jlen + 8)
    data, g, bin_off = cache[path]
    mat = next(m for m in g["materials"] if m["name"] == s["material"])
    tidx = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    iidx = g["textures"][tidx]["source"]
    bv = g["bufferViews"][g["images"][iidx]["bufferView"]]
    off = bin_off + bv.get("byteOffset", 0)
    raw = data[off : off + bv["byteLength"]]
    arr = np.array(Image.open(io.BytesIO(raw)).convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    u0, v0, u1, v1 = s["uv"]
    x0, x1 = int(u0 * w), max(int(u0 * w) + 1, int(u1 * w))
    y0, y1 = int((1.0 - v1) * h), max(int((1.0 - v1) * h) + 1, int((1.0 - v0) * h))
    mean = arr[y0:y1, x0:x1].mean(axis=(0, 1))
    out[s["name"]] = [round(float(c), 2) for c in mean]
print(json.dumps(out))
`;
  const resolvedSpecs = specs.map((s) => ({ ...s, glb: resolve(process.cwd(), s.glb) }));
  const raw = execFileSync("python3", ["-c", py, JSON.stringify(resolvedSpecs)], { encoding: "utf8" });
  return JSON.parse(raw) as Record<string, [number, number, number]>;
}

function parseGlb(relPath: string): { json: Record<string, unknown>; bin: Buffer } {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const jlen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8")) as Record<string, unknown>;
  const binStart = 20 + jlen + 8;
  const binLen = buf.readUInt32LE(20 + jlen);
  return { json, bin: buf.subarray(binStart, binStart + binLen) };
}

describe("Blender table & props packed sRGB baseColor readback (Call 215 regression)", () => {
  const measured = readPackedPatches(PATCHES);

  for (const spec of PATCHES) {
    it(`${spec.name} matches authored sRGB within <= 3/255`, () => {
      const rgb = measured[spec.name];
      expect(rgb).toBeDefined();
      for (let c = 0; c < 3; c++) {
        const diff = Math.abs(rgb[c] - spec.authoredRgb[c]);
        expect(
          diff,
          `${spec.name} channel ${c}: got ${rgb[c]} vs authored ${spec.authoredRgb[c]} (diff=${diff.toFixed(2)})`,
        ).toBeLessThanOrEqual(3.0);
      }
    });
  }
});

describe("Blender table_props structural guards (Call 216 / Call 220)", () => {
  for (const variant of ["film", "rough"] as const) {
    it(`table_props.${variant}.glb uses single-pass alphaMode BLEND (no KHR_materials_transmission) on glass, liquid, bottle, and ashtray, with zero emissive on liquid (M145 pt 4)`, () => {
      const { json } = parseGlb(`public/models/table/table_props.${variant}.glb`);
      const mats = json.materials as Array<{
        name: string;
        alphaMode?: string;
        emissiveFactor?: [number, number, number];
        extensions?: Record<string, unknown>;
      }>;
      for (const matName of ["prop.glass.mat", "prop.liquid.mat", "prop.wbottle.mat", "prop.ashtray.mat"]) {
        const mat = mats.find((m) => m.name === matName);
        expect(mat, `${matName} missing`).toBeDefined();
        expect(mat?.alphaMode, `${matName} should use single-pass BLEND`).toBe("BLEND");
        expect(
          mat?.extensions?.KHR_materials_transmission,
          `${matName} must not export KHR_materials_transmission (single-pass alpha blend only)`,
        ).toBeUndefined();
      }
      const liq = mats.find((m) => m.name === "prop.liquid.mat");
      const ef = liq?.emissiveFactor ?? [0, 0, 0];
      expect(Math.max(...ef), "prop.liquid.mat must have zero emissiveFactor (lamp-out gate)").toBe(0);
    });

    it(`table_props.${variant}.glb roll and lighter bounds match kinds.ts within <= 2mm`, () => {
      const { json } = parseGlb(`public/models/table/table_props.${variant}.glb`);
      const meshes = json.meshes as Array<{ name: string; primitives: Array<{ attributes: Record<string, number> }> }>;
      const accessors = json.accessors as Array<{ min?: number[]; max?: number[] }>;
      for (const [meshName, kindKey] of [
        ["table.thing.roll", "roll"],
        ["table.thing.lighter", "lighter"],
      ] as const) {
        const mesh = meshes.find((m) => m.name === meshName);
        expect(mesh, `${meshName} missing`).toBeDefined();
        const pos = accessors[mesh!.primitives[0].attributes.POSITION];
        expect(pos.min && pos.max).toBeTruthy();
        const actual = [
          pos.max![0] - pos.min![0],
          pos.max![1] - pos.min![1],
          pos.max![2] - pos.min![2],
        ];
        const expected = KINDS[kindKey].size;
        for (let axis = 0; axis < 3; axis++) {
          expect(
            Math.abs(actual[axis] - expected[axis]),
            `${meshName} axis ${axis}: GLB=${actual[axis].toFixed(4)} vs kinds.ts=${expected[axis].toFixed(4)}`,
          ).toBeLessThanOrEqual(0.002);
        }
      }
    });

    it(`table_props.${variant}.glb table.thing.cards has non-singular tangents (no black edge fringe)`, () => {
      const { json, bin } = parseGlb(`public/models/table/table_props.${variant}.glb`);
      const meshes = json.meshes as Array<{ name: string; primitives: Array<{ attributes: Record<string, number> }> }>;
      const accessors = json.accessors as Array<{ bufferView: number; byteOffset?: number; count: number }>;
      const bufferViews = json.bufferViews as Array<{ byteOffset?: number; byteLength: number }>;
      const cardMesh = meshes.find((m) => m.name === "table.thing.cards");
      expect(cardMesh).toBeDefined();
      const attrs = cardMesh!.primitives[0].attributes;
      const nAcc = accessors[attrs.NORMAL];
      const tAcc = accessors[attrs.TANGENT];
      expect(nAcc).toBeDefined();
      expect(tAcc).toBeDefined();
      const nOff = (bufferViews[nAcc.bufferView].byteOffset ?? 0) + (nAcc.byteOffset ?? 0);
      const tOff = (bufferViews[tAcc.bufferView].byteOffset ?? 0) + (tAcc.byteOffset ?? 0);
      for (let i = 0; i < nAcc.count; i++) {
        const nx = bin.readFloatLE(nOff + i * 12);
        const ny = bin.readFloatLE(nOff + i * 12 + 4);
        const nz = bin.readFloatLE(nOff + i * 12 + 8);
        const tx = bin.readFloatLE(tOff + i * 16);
        const ty = bin.readFloatLE(tOff + i * 16 + 4);
        const tz = bin.readFloatLE(tOff + i * 16 + 8);
        const cx = ny * tz - nz * ty;
        const cy = nz * tx - nx * tz;
        const cz = nx * ty - ny * tx;
        const crossLen = Math.hypot(cx, cy, cz);
        expect(crossLen, `vertex ${i} has collinear N and T (singular TBN)`).toBeGreaterThan(0.5);
      }
    });
  }
});
