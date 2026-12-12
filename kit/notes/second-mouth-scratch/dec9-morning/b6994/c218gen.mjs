// c218gen.mjs <my test .ts> <out .mjs>  -- B6994 (1): makes my page-reading tool from the kept copy of my test.
// It takes these lines of the test and no others: 152 to 167 (the imports but vitest's, ROOT, playwright, the
// picture's size, the seat's eye, the aim, the angle), 790 and 791 (the parts' names), 990, 991, 995, 997, 998 (the
// hold's shapes, the dark bar, the piece's list, the two shapes of the answer) and 1000 to 1161 (readHold whole).
// Four places are changed in that copy, each counted; the test itself is not written to:
//   1. import.meta.dirname becomes "/tmp/wtJ/tests" (the tool lies in my tool folder, the page's tree is the run tree);
//   2. the page helper is imported by its full path in the run tree;
//   3. after the two corner points are put, every point of the loop is put on the screen as well and kept;
//   4. the answer carries, beside all the test returns, the loop's points and for each corner a patch of the two
//      pictures the test already holds (part and Lum of each px, 45 columns and 30 rows on every side of the point).
// No row, no bar, no expect. TypeScript is taken off by esbuild as the run tree holds it. It starts nothing.
import fs from "node:fs";
import { createRequire } from "node:module";
const [src, out] = process.argv.slice(2);
const lines = fs.readFileSync(src, "utf8").split("\n");
const need = (n, start) => { if (!(lines[n - 1] ?? "").startsWith(start)) { console.log(`line ${n} does not begin "${start}"`); process.exit(2); } };
need(152, "import { spawn }"); need(157, "import { freePort }"); need(159, "const ROOT"); need(163, "const W = 1600;"); need(167, "const FOV");
need(790, "const PART_NAMES"); need(791, "const partsSaid"); need(990, "const LAUGH_HOLD"); need(991, "const HOLD_DARK"); need(995, "const PIECE_INDEX");
need(997, "interface Pit"); need(998, "interface Hold"); need(1000, "async function readHold("); need(1161, "}");
const take = (a, b) => lines.slice(a - 1, b).join("\n");
let t = [take(152, 167), take(790, 791), take(990, 991), take(995, 995), take(997, 998), take(1000, 1161)].join("\n");
let bad = 0;
const rep = (name, from, to, want) => {
  const n = t.split(from).length - 1;
  console.log(`change ${name}: ${n} place${n === 1 ? "" : "s"}${n !== want ? ` -- NOT ${want}` : ""}`);
  if (n !== want) bad++;
  t = t.split(from).join(to);
};
rep("1, the folder", "import.meta.dirname", '"/tmp/wtJ/tests"', 1);
rep("2, the page helper", 'from "../tools/lib/page.mjs"', 'from "/tmp/wtJ/tools/lib/page.mjs"', 1);
rep("3, the loop's points", "corners = [put(ib), put(ia)];",
  "corners = [put(ib), put(ia)]; win.__c218loop = []; for (let i = 0; i < pos.count; i++) { if (Math.round(prt.getX(i)) !== 0 || !pieceAt.has(key(i))) continue; const p = put(i); win.__c218loop.push([i, +p.x.toFixed(2), +p.y.toFixed(2), +pos.getX(i).toFixed(5), +pos.getY(i).toFixed(5)]); }", 1);
rep("4, the patches", "return { loopPoints, shapesSet, pits, line:",
  "return { c218: { loop: win.__c218loop, patches: corners.map((c: any, n: number) => { const cx = Math.round(c.x), cy = Math.round(c.y), X0 = Math.max(0, cx - 45), X1 = Math.min(a.W - 1, cx + 45), Y0 = Math.max(0, cy - 30), Y1 = Math.min(a.H - 1, cy + 30); let k = \"\"; const L: number[] = []; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { k += String(partAt(x, y)); L.push(Math.round(lum(x, y) * 10)); } return { n, cx, cy, at: [c.x, c.y], X0, X1, Y0, Y1, k, L }; }) }, loopPoints, shapesSet, pits, line:", 1);
if (bad) { console.log("NOT MADE"); process.exit(2); }
const esbuild = createRequire("/tmp/wtJ/package.json")("esbuild");
const js = esbuild.transformSync(t, { loader: "ts", format: "esm", target: "esnext" }).code;
const main = `
// ---- c218's own end: the hold's read of each tier as readHold makes it; the answer kept to a file. No row, no bar.
if (process.env.C218_DRY === "1") { console.log("[c218] dry: the tool loaded; readHold is a " + typeof readHold + "; no vite, no browser, no page"); process.exit(0); }
{
  const o = process.env.C218_OUT;
  if (!o) { console.log("[c218] no C218_OUT"); process.exit(3); }
  let failed = 0;
  for (const tier of ["rough", "film"]) {
    const t0 = Date.now();
    try {
      const r = await readHold(tier);
      fs.writeFileSync(o + "." + tier + ".json", JSON.stringify({ tier, head: r.head, ms: Date.now() - t0, hold: r.hold }));
      console.log("[c218] " + tier + ", " + r.head + ": read in " + (Date.now() - t0) + " ms; loop points " + r.hold.loopPoints + "; shapes set " + r.hold.shapesSet + "; " + r.hold.pits.map((p) => p.side + ": point " + p.point + " at px " + p.at.join(", ") + ", box x " + p.box[0] + " to " + p.box[2] + ", y " + p.box[1] + " to " + p.box[3] + "; " + partsSaid(p.by) + "; dark px of the mouth's piece " + p.darkPiece).join(" | "));
    } catch (e) { failed++; console.log("[c218] " + tier + ": FAILED after " + (Date.now() - t0) + " ms: " + String((e && e.stack) || e).slice(0, 800)); }
  }
  process.exit(failed ? 1 : 0);
}
`;
fs.writeFileSync(out, "// MADE by c218gen.mjs from my test " + src + "; see c218gen.mjs for what it is.\n" + js + main);
console.log(`MADE ${out}: ${(js + main).split("\n").length} lines; esbuild ${esbuild.version}`);
