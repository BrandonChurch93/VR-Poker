// B7696 4, 5 (pushed before it is run): b7678_patterns.print.mjs for the runs named in RUNS (default S1 S2 S3): a print with no process:
// each text counted in the tree's file and in the kept served text; the served lines it changes, as changed.
import fs from "node:fs";
const file = fs.readFileSync("/tmp/w/j3/src/world/lights.ts", "utf8"), served = fs.readFileSync("/dev/shm/s1/b7638/served.lights.ts.txt", "utf8");
const out = {};
for (const n of String(process.env.RUNS ?? "S1 S2 S3").split(" ")) {
  const re = process.env[`RUN_${n}_RE`], to = process.env[`RUN_${n}_TO`];
  const cnt = (t) => (t.match(new RegExp(re, "g")) || []).length;
  const after = served.replace(new RegExp(re), to), a = served.split("\n"), b = after.split("\n"), ch = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) ch.push([i + 1, b[i].trim().slice(0, 150)]);
  const fa = file.split("\n"), fb = file.replace(new RegExp(re), to).split("\n"), fch = [];
  for (let i = 0; i < fa.length; i++) if (fa[i] !== fb[i]) fch.push(i + 1);
  out[n] = { to, "found in the tree's file": cnt(file), "found in the kept served text": cnt(served), "file lines it would change (not changed)": fch, "served lines changed": ch.map((c) => c[0]), "as changed": ch.map((c) => c[1]), "line count kept": a.length === b.length };
}
console.log(JSON.stringify(out, null, 1));
