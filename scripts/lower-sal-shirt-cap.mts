// The lead's B2779 (3) / B2819 (3) / B2909 (1): the made cap of the shirt's top, where it lies beside the jaw
// at his left, is put at its made depth in the rough body.
//
// The cap is a level piece that closes the shirt's top: in public/assets/men/sal-body.rough.glb, mesh
// "sal_body", the points of the collar's cream (vertex colour 0.71 / 0.60 / 0.37) on one level, 1.045 m as
// the body's build left them. At the lean of tick 124 of night.later (seed 1987, line D2.10) it is drawn
// beside the jaw as a pale piece standing free of the collar. Both readers of the sheet c73 put "the cap
// alone 20 mm down" before the cap as it stood on the rough tier; "cap and wing 30 mm down" was dropped.
//
// THE DEPTH IS A MADE NUMBER (B2895 (2), B2909 (1)). How much of the cap is seen hangs on the rough head, so
// the depth is found from the head the tree binds by `npm run sal:capdepth` (src/scenes/sal/built/cap.tool.ts)
// and read here from src/scenes/sal/built/rough.cap.json. This script stops when that file was made for
// another head or another body than the tree's.
//
// What is moved: the 182 of those points that lie at x > 0.085 m (his left, the side the lean opens) and at
// z >= -0.13 m, to the made depth under 1.045 m, from wherever a run before left them. Nothing else in the
// file is written: no other point, no normal, no index, no word of the JSON chunk; the file's length is the
// same. The film body is not touched: its shirt's top is not level there and no ray lands on it.
//
// THE 5 POINTS AT THE BACK STAY at 1.045 m: the strip's end at the back of the neck, where the jacket's
// collar stands before it; lowered, one of them (point 1811) lies 6.4 mm before a face of the jacket and
// tests/scene.sal.rough-cull.test.ts counts it as through the jacket.
//
// A second run finds the 182 points at the made depth and writes nothing (B2344).
//
//   npx tsx scripts/lower-sal-shirt-cap.mts        (or, with the depth found first: npm run sal:cap)
import fs from "node:fs";
import path from "node:path";
import { CAP_FILE, CAP_MESH, CAP_POINTS, CAP_POINTS_AT_THE_BACK, CAP_STOOD_M, capOfGlb, putCapInGlb, sha256Of, type CapMade } from "../src/scenes/sal/built/cap";

const FILE = path.resolve("public/assets/men/sal-body.rough.glb");
const HEAD = path.resolve("public/assets/men/sal-head.rough.glb");
const name = path.relative(process.cwd(), FILE);
const madeName = path.relative(process.cwd(), CAP_FILE);

if (!fs.existsSync(CAP_FILE)) throw new Error(`${madeName} is not there: run npm run sal:capdepth first`);
const made = JSON.parse(fs.readFileSync(CAP_FILE, "utf8")) as CapMade;
const headSha = sha256Of(fs.readFileSync(HEAD));
if (made.head.sha256 !== headSha) {
  throw new Error(`${madeName} was made for the rough head ${made.head.sha256.slice(0, 12)}; the tree's is ${headSha.slice(0, 12)}: run npm run sal:capdepth first`);
}
const glb = Buffer.from(fs.readFileSync(FILE));
const stood = Buffer.from(glb);
putCapInGlb(stood, 0, name);
if (made.body.sha256CapAsItStood !== sha256Of(stood)) {
  throw new Error(`${madeName} was made for another rough body (with the cap where it stood: ${made.body.sha256CapAsItStood.slice(0, 12)}; the tree's: ${sha256Of(stood).slice(0, 12)}): run npm run sal:capdepth first`);
}
const was = capOfGlb(glb, name).depthMm;
const written = putCapInGlb(glb, made.depthMm, name);
const at = (CAP_STOOD_M - made.depthMm / 1000).toFixed(3);
if (written === 0) {
  console.log(`${name}: ${CAP_MESH}: the cap's ${CAP_POINTS} points lie ${made.depthMm} mm down at ${at} m and its ${CAP_POINTS_AT_THE_BACK} at the back at ${CAP_STOOD_M.toFixed(3)} m already; nothing to write`);
} else {
  fs.writeFileSync(FILE, glb);
  console.log(`${name}: ${CAP_MESH}: ${written} points of the cap written, from ${was} mm down to ${made.depthMm} mm down (${at} m); its ${CAP_POINTS_AT_THE_BACK} at the back stay at ${CAP_STOOD_M.toFixed(3)} m; ${glb.length} bytes, as before`);
}
