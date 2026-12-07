// The lead's B2732 / B2742 (a), Dec 7, 2026: the film tie's blade washes out at the lean-back 42 ticks into
// a laugh (tests/scene.sal.collar.browser.test.ts, B1712 (1): washed pixels 7.4 percent against the bar's
// 6.0 at tick 58 of night.later, seed 1987, line D2.10, once the laugh begins on the row's first beat).
// The washed pixels are the blade's sheen, so this sets the roughness of the film body's `sal_cloth_tie`
// material: 0.5 -> 0.53. MEASURED on the film tier, rest wash / tick 58 wash / rest p95 / tick 58 p95:
//   0.50: 2.07 / 7.36 / 109.7 / 119.0      0.53: 1.46 / 3.18 / 107.8 / 112.4
//   0.56: 0.88 / 1.61 / 107.0 / 107.4      0.65: 0.03 / 0.00 / 102.5 / 97.1
// Only the file's JSON chunk is written again; the binary chunk is carried over byte for byte. A second
// run gives the same bytes (B2344).
//
//   npx tsx scripts/set-sal-tie-sheen.mts
import fs from "node:fs";
import path from "node:path";

const FILE = path.resolve("public/assets/men/sal-body.film.glb");
const MATERIAL = "sal_cloth_tie";
const ROUGHNESS = 0.53;

const glb = fs.readFileSync(FILE);
if (glb.readUInt32LE(0) !== 0x46546c67 || glb.readUInt32LE(4) !== 2) throw new Error(`${FILE}: not a glTF 2.0 binary`);
const jsonLength = glb.readUInt32LE(12);
if (glb.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${FILE}: the first chunk is not JSON`);
const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8")) as {
  materials: { name?: string; pbrMetallicRoughness?: { roughnessFactor?: number } }[];
};
const found = json.materials.filter((m) => m.name === MATERIAL);
if (found.length !== 1) throw new Error(`${FILE}: ${found.length} materials named ${MATERIAL}, 1 wanted`);
const pbr = found[0]!.pbrMetallicRoughness;
if (!pbr) throw new Error(`${FILE}: ${MATERIAL} has no pbrMetallicRoughness`);
const was = pbr.roughnessFactor;
pbr.roughnessFactor = ROUGHNESS;

let text = Buffer.from(JSON.stringify(json), "utf8");
const pad = (4 - (text.length % 4)) % 4;
if (pad > 0) text = Buffer.concat([text, Buffer.alloc(pad, 0x20)]);
const rest = glb.subarray(20 + jsonLength);
const head = Buffer.alloc(20);
glb.copy(head, 0, 0, 20);
head.writeUInt32LE(20 + text.length + rest.length, 8);
head.writeUInt32LE(text.length, 12);
const out = Buffer.concat([head, text, rest]);
if (out.equals(glb)) {
  console.log(`${path.relative(process.cwd(), FILE)}: ${MATERIAL} roughness ${was}; nothing to write`);
} else {
  fs.writeFileSync(FILE, out);
  console.log(`${path.relative(process.cwd(), FILE)}: ${MATERIAL} roughness ${was} -> ${ROUGHNESS}; ${glb.length} -> ${out.length} bytes`);
}
