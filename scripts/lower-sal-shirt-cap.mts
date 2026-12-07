// The lead's B2779 (3) / B2819 (3), Dec 7, 2026: the made cap of the shirt's top, where it lies beside the jaw
// at his left, is lowered 20 mm in the rough body.
//
// The cap is a level piece that closes the shirt's top: in public/assets/men/sal-body.rough.glb, mesh
// "sal_body", the points of the collar's cream (vertex colour 0.71 / 0.60 / 0.37) at the height 1.045 m.
// At the lean of tick 124 of night.later (seed 1987, line D2.10) it is drawn beside the jaw as a pale piece
// standing free of the collar (tests/scene.sal.collar-cap.test.ts: 113 of the 2,952 rays through the box
// beside the jaw land on it first). Both readers of the sheet c73 put this kind, "the cap alone 20 mm down",
// before the cap as it stood on the rough tier; "cap and wing 30 mm down" was dropped.
//
// What is moved: the 182 of those points that lie at x > 0.085 m (his left, the side the lean opens) and at
// z >= -0.13 m, each 20 mm down, to 1.025 m. Nothing else in the file is written: no other point, no
// normal, no index, no word of the JSON chunk; the file's length is the same. The film body is not touched:
// its shirt's top is not level there and no ray lands on it (the same row, film: 0).
//
// THE 5 POINTS AT THE BACK STAY. The readers' kind had all 187 points at x > 0.085 m down. The 5 of them
// behind z = -0.13 m are the strip's end at the back of the neck, where the jacket's collar stands before
// it; lowered, one of them (point 1811) comes to lie 6.4 mm before a face of the jacket and
// tests/scene.sal.rough-cull.test.ts counts it as through the jacket (1 against its bar of 0). They stay
// at 1.045 m; a file that has them down (the commit 24eda20f) has them put back.
//
// A second run finds the 182 points at 1.025 m and the 5 at 1.045 m and writes nothing (B2344).
//
//   npx tsx scripts/lower-sal-shirt-cap.mts
import fs from "node:fs";
import path from "node:path";

const FILE = path.resolve("public/assets/men/sal-body.rough.glb");
const MESH = "sal_body";
const CREAM = [0.71, 0.6, 0.37] as const;
const LEFT_OF_M = 0.085;
const BACK_FROM_M = -0.13;
const WAS_M = 1.045;
const DOWN_M = 20 / 1000;
const POINTS = 182;
const POINTS_AT_THE_BACK = 5;

const glb = Buffer.from(fs.readFileSync(FILE));
if (glb.readUInt32LE(0) !== 0x46546c67 || glb.readUInt32LE(4) !== 2) throw new Error(`${FILE}: not a glTF 2.0 binary`);
const jsonLength = glb.readUInt32LE(12);
if (glb.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${FILE}: the first chunk is not JSON`);
const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8")) as {
  meshes: { name?: string; primitives: { attributes: Record<string, number> }[] }[];
  accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string; min?: number[] }[];
  bufferViews: { byteOffset?: number; byteStride?: number }[];
};
if (glb.readUInt32LE(20 + jsonLength + 4) !== 0x004e4942) throw new Error(`${FILE}: the second chunk is not BIN`);
const bin = 20 + jsonLength + 8;

const meshes = json.meshes.filter((m) => m.name === MESH);
if (meshes.length !== 1 || meshes[0]!.primitives.length !== 1) throw new Error(`${FILE}: one mesh named ${MESH} with one primitive wanted`);
const attributes = meshes[0]!.primitives[0]!.attributes;
const view = (name: string, parts: number): { at: number; stride: number; count: number; min?: number[] } => {
  const index = attributes[name];
  if (index === undefined) throw new Error(`${FILE}: ${MESH} has no ${name}`);
  const accessor = json.accessors[index]!;
  if (accessor.componentType !== 5126) throw new Error(`${FILE}: ${MESH} ${name} is not of floats`);
  const bufferView = json.bufferViews[accessor.bufferView]!;
  return {
    at: bin + (bufferView.byteOffset ?? 0) + (accessor.byteOffset ?? 0),
    stride: bufferView.byteStride ?? parts * 4,
    count: accessor.count,
    min: accessor.min,
  };
};
const position = view("POSITION", 3);
const colour = view("COLOR_0", json.accessors[attributes["COLOR_0"]!]!.type === "VEC4" ? 4 : 3);
if (position.min && position.min[1]! > WAS_M - DOWN_M) throw new Error(`${FILE}: the lowered cap would lie under the mesh's stated lowest point`);

const near = (a: number, b: number, by: number): boolean => Math.abs(a - b) < by;
const UP = Math.fround(WAS_M);
const DOWN = Math.fround(UP - DOWN_M);
let front = 0;
let back = 0;
let written = 0;
for (let i = 0; i < position.count; i++) {
  const p = position.at + i * position.stride;
  const c = colour.at + i * colour.stride;
  if (glb.readFloatLE(p) <= LEFT_OF_M) continue;
  if (!near(glb.readFloatLE(c), CREAM[0], 0.02) || !near(glb.readFloatLE(c + 4), CREAM[1], 0.02) || !near(glb.readFloatLE(c + 8), CREAM[2], 0.02)) continue;
  const y = glb.readFloatLE(p + 4);
  if (y !== UP && y !== DOWN) {
    if (near(y, WAS_M, 0.001) || near(y, WAS_M - DOWN_M, 0.001)) throw new Error(`${FILE}: point ${i} of the cap at ${y}, neither ${UP} nor ${DOWN}`);
    continue;
  }
  const atTheBack = glb.readFloatLE(p + 8) < BACK_FROM_M;
  if (atTheBack) back++;
  else front++;
  const want = atTheBack ? UP : DOWN;
  if (y !== want) {
    glb.writeFloatLE(want, p + 4);
    written++;
  }
}
const name = path.relative(process.cwd(), FILE);
if (front !== POINTS || back !== POINTS_AT_THE_BACK) {
  throw new Error(`${FILE}: ${front} points of the cap before z = ${BACK_FROM_M} m and ${back} behind it; ${POINTS} and ${POINTS_AT_THE_BACK} wanted`);
}
if (written === 0) {
  console.log(`${name}: ${MESH}: the cap's ${POINTS} points lie at ${(WAS_M - DOWN_M).toFixed(3)} m and its ${POINTS_AT_THE_BACK} at the back at ${WAS_M.toFixed(3)} m already; nothing to write`);
} else {
  fs.writeFileSync(FILE, glb);
  console.log(`${name}: ${MESH}: ${written} points of the cap written (${POINTS} at ${(WAS_M - DOWN_M).toFixed(3)} m, ${POINTS_AT_THE_BACK} at the back at ${WAS_M.toFixed(3)} m); ${glb.length} bytes, as before`);
}
