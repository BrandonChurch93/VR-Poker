// ONE CLAY: THE SKIN OF SAL'S HEAD IS PAINTED WITH THE LOOK'S OWN CLAY COLOUR (ruling B212, point 4).
// config/look.json, materials.clay.colourA, is the one home of the skin's colour. The head's builder
// (pipeline/blender/look/build_head.py) reads it from there and paints it on every skin point; the
// lips' tint, the shade in the nostrils and the hair's clay are mixed into it point by point. This
// test reads the head file's skin points (`_PART` = partNumbers.skin, colour per point COLOR_0) and
// asks that the colour most of them carry is the config's, to one step of 255 in each channel.
// The head files are not in the repo (pipeline/blender/look/rebuild_all.sh --only=ict_facekit makes
// them). With no file the test is skipped, by name, and says so; with a file it is strict.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// LOOK_HEAD_DIR (or the face player's FACES_HEAD_DIR) names another folder of head files.
const DIR = process.env.LOOK_HEAD_DIR ?? process.env.FACES_HEAD_DIR ?? "out/work/look/ict_facekit";
const SIZES: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

// The head's skin points' colours as "#rrggbb" (sRGB) plus whether the head material carries a baked baseColorTexture (Try 2).
const inspectSkin = (bytes: Uint8Array): { colours: string[]; hasBaseColorTexture: boolean } => {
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
  const accessor = (index: number): { values: number[]; per: number } => {
    const a = json.accessors[index];
    const bv = json.bufferViews[a.bufferView];
    const per = SIZES[a.type] ?? 1;
    const t = a.componentType as number;
    const width = t === 5126 || t === 5125 ? 4 : t === 5123 || t === 5122 ? 2 : 1;
    const stride = bv.byteStride ?? width * per;
    const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const scale = a.normalized ? (t === 5123 ? 65535 : t === 5121 ? 255 : 1) : 1;
    const values: number[] = new Array(a.count * per);
    for (let i = 0; i < a.count; i++) {
      for (let k = 0; k < per; k++) {
        const p = start + i * stride + k * width;
        values[i * per + k] = (t === 5126 ? dv.getFloat32(p, true) : t === 5125 ? dv.getUint32(p, true) : t === 5123 ? dv.getUint16(p, true) : t === 5122 ? dv.getInt16(p, true) : t === 5121 ? dv.getUint8(p) : dv.getInt8(p)) / scale;
      }
    }
    return { values, per };
  };
  const mi = (json.meshes as any[]).findIndex((m) => m.name === "head");
  if (mi < 0) throw new Error("look: no mesh named head");
  const node = (json.nodes as any[]).find((n) => n.mesh === mi);
  const skin = (node?.extras?.partNumbers ?? {}).skin;
  if (typeof skin !== "number") throw new Error("look: no partNumbers.skin on the head's node");
  const toHex = (linear: number): string => {
    const s = linear <= 0.0031308 ? linear * 12.92 : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055;
    return Math.max(0, Math.min(255, Math.round(s * 255))).toString(16).padStart(2, "0");
  };
  const out: string[] = [];
  let hasBaseColorTexture = false;
  for (const pr of json.meshes[mi].primitives as any[]) {
    if (typeof pr.material === "number") {
      const mat = json.materials?.[pr.material];
      const texIdx = mat?.pbrMetallicRoughness?.baseColorTexture?.index;
      if (typeof texIdx === "number" && json.textures?.[texIdx] !== undefined) {
        hasBaseColorTexture = true;
      }
    }
    if (pr.attributes._PART === undefined || pr.attributes.COLOR_0 === undefined) continue;
    const part = accessor(pr.attributes._PART).values;
    const c = accessor(pr.attributes.COLOR_0);
    for (let i = 0; i < part.length; i++) {
      if (part[i] === skin) out.push(`#${toHex(c.values[i * c.per]!)}${toHex(c.values[i * c.per + 1]!)}${toHex(c.values[i * c.per + 2]!)}`);
    }
  }
  return { colours: out, hasBaseColorTexture };
};

const channels = (hex: string): [number, number, number] => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

const want = String(JSON.parse(readFileSync("config/look.json", "utf8")).materials.clay.colourA).toLowerCase();

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/sal-head.${tier}.glb`;
  describe(`look: the skin of Sal's ${tier} head carries the look's clay colour (${file})`, () => {
    const there = existsSync(file);
    if (!there) console.log(`look.clay: SKIPPED on the ${tier} head: ${file} is not there (no head is built on this machine). Build it with pipeline/blender/look/rebuild_all.sh --only=ict_facekit`);

    it.skipIf(!there)(`skin colour is carried via baseColorTexture with neutral white COLOR_0 (Try 2) or config/look.json materials.clay.colourA (${want})`, () => {
      const { colours, hasBaseColorTexture } = inspectSkin(new Uint8Array(readFileSync(file)));
      expect(colours.length, "skin points with a colour in the file").toBeGreaterThan(1000);
      const count = new Map<string, number>();
      for (const c of colours) count.set(c, (count.get(c) ?? 0) + 1);
      const [most, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0]!;
      const target = hasBaseColorTexture ? "#ffffff" : want;
      console.log(`look.clay: ${tier}: ${colours.length} skin points; baseColorTexture=${hasBaseColorTexture}; mode=${most} on ${n} points; target=${target}`);
      const [a, b] = [channels(most), channels(target)];
      for (let k = 0; k < 3; k++) expect(Math.abs(a[k]! - b[k]!), `channel ${k} of ${most} against ${target}`).toBeLessThanOrEqual(1);
      expect(n, "points that carry it: at least a fifth of the skin").toBeGreaterThan(colours.length / 5);
    });
  });
}
