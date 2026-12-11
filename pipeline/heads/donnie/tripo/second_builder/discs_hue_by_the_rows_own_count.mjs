// discs_hue_by_the_rows_own_count.mjs: a READER (B6402 (6) read 2, run on B6437 (3)). It changes nothing, judges nothing, holds no bar.
//
//   node discs_hue_by_the_rows_own_count.mjs NAME=FILE.glb [NAME=FILE.glb ...] [--out r.json]
//
// The count of the row "Donnie's eyes' discs: F3's hue and a pupil (B1646 (5) as restated by B1748 (1))", on any head file. It writes
// none of that count itself: it takes the row's own lines out of ../shapes.test.mjs as they stand (the line `const most`, the line
// `const gltfOf`, and the lines from `const F3_IRIS_LAB` to the end of `const discOf`), runs them, and prints for each ball what the
// row prints and the hue's degrees from F3's (the row's bar is 5 or less; this tool holds none). It stops if those lines are not found.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const test = readFileSync(join(here, "..", "shapes.test.mjs"), "utf8"); const L = test.split("\n");
const one = (start) => { const hit = L.filter((l) => l.startsWith(start)); if (hit.length !== 1) throw new Error(`STOP: ${hit.length} lines start with ${start}`); return hit[0]; };
const a = L.findIndex((l) => l.startsWith("const F3_IRIS_LAB")), b0 = L.findIndex((l) => l.startsWith("const discOf"));
if (a < 0 || b0 < a) throw new Error("STOP: the row's lines are not found");
let b = b0; while (L[b] !== "};") b++;
const src = [one("const most "), one("const gltfOf "), ...L.slice(a, b + 1), "return { discOf, ballOf, hueDeg, F3_IRIS_LAB };"].join("\n");
const { discOf, ballOf, hueDeg, F3_IRIS_LAB } = new Function(src)();
const args = process.argv.slice(2); const outAt = args.indexOf("--out"); const out = outAt >= 0 ? args[outAt + 1] : null;
const doc = { tool: "pipeline/heads/donnie/tripo/second_builder/discs_hue_by_the_rows_own_count.mjs", testSha256: createHash("sha256").update(test).digest("hex"), rowsLines: [a + 1, b + 1], f3IrisLab: F3_IRIS_LAB, f3HueDeg: hueDeg(F3_IRIS_LAB), files: {} };
for (const spec of args.filter((x, i) => x.includes("=") && i !== outAt + 1)) {
  const [name, file] = [spec.slice(0, spec.indexOf("=")), spec.slice(spec.indexOf("=") + 1)]; const bytes = new Uint8Array(readFileSync(file));
  const f = { file, sha256: createHash("sha256").update(bytes).digest("hex"), balls: {} };
  for (const ball of ["eyeball_L", "eyeball_R"]) {
    const d = discOf(ballOf(bytes, ball)); const off = Math.abs(hueDeg(d.irisLab) - hueDeg(F3_IRIS_LAB));
    f.balls[ball] = { ...d, sizeOfAAndB: Math.hypot(d.irisLab[1], d.irisLab[2]), hueDeg: hueDeg(d.irisLab), hueDegFromF3s: off };
    console.log(`${name} ${f.sha256.slice(0, 8)} ${ball}: pupil ${d.pupil}, iris ${d.iris} from ${d.irisNearestDeg.toFixed(1)} deg, Lab ${d.irisLab.map((v) => v.toFixed(2)).join(", ")}, a and b ${f.balls[ball].sizeOfAAndB.toFixed(2)}, hue from F3's ${off.toFixed(1)} deg`);
  }
  doc.files[name] = f;
}
if (out) writeFileSync(out, JSON.stringify(doc, null, 1));
