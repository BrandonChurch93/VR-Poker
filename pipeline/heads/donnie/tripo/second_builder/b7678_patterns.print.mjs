// B7678 (pushed before it is run; its fathers were scratch and never pushed: a miss said at B7669's end): a print with no process: each text counted in the file and in the kept served text; the served lines it changes.
import fs from "node:fs";
const file = fs.readFileSync("/tmp/w/j3/src/world/lights.ts", "utf8"), served = fs.readFileSync("/dev/shm/s1/b7638/served.lights.ts.txt", "utf8");
const out = {};
for (const n of ["X1", "X2"]) {
  const re = process.env[`RUN_${n}_RE`], to = process.env[`RUN_${n}_TO`];
  const cnt = (t) => (t.match(new RegExp(re, "g")) || []).length;
  const after = served.replace(new RegExp(re), to), a = served.split("\n"), b = after.split("\n"), ch = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) ch.push([i + 1, b[i].trim().slice(0, 120)]);
  out[n] = { pattern: re, to, "found in the file": cnt(file), "found in the kept served text": cnt(served), "served lines changed": ch.map((c) => c[0]), "as changed": ch.map((c) => c[1]), "line count kept": a.length === b.length };
}
console.log(JSON.stringify(out, null, 1));
