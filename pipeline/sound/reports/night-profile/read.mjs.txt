// Reads a V8 .cpuprofile: self time by function and by file, inclusive time by function (each function once a stack).
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const root = process.argv[3] ?? "";
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const self = new Map();
for (let i = 0; i < p.samples.length; i++) self.set(p.samples[i], (self.get(p.samples[i]) ?? 0) + (p.timeDeltas[i] ?? 0));
const total = [...self.values()].reduce((a, b) => a + b, 0);
const key = (n) => `${n.callFrame.functionName || "(anonymous)"} ${n.callFrame.url.replace("file://", "").replace(root, "") || "(native)"}:${n.callFrame.lineNumber + 1}`;
const fileOf = (n) => n.callFrame.url.replace("file://", "").replace(root, "").replace(/^.*node_modules\//, "node_modules/") || `(${n.callFrame.functionName})`;
const selfFn = new Map(), selfFile = new Map(), incl = new Map();
const walk = (id, seen) => {
  const n = byId.get(id); const k = key(n); const s = self.get(id) ?? 0;
  selfFn.set(k, (selfFn.get(k) ?? 0) + s); selfFile.set(fileOf(n), (selfFile.get(fileOf(n)) ?? 0) + s);
  const first = !seen.has(k); if (first) seen.add(k);
  let sum = s; for (const c of n.children ?? []) sum += walk(c, seen);
  if (first) { incl.set(k, (incl.get(k) ?? 0) + sum); seen.delete(k); }
  return sum;
};
walk(p.nodes[0].id, new Set());
const top = (m, n, f = () => true) => [...m].filter(([k]) => f(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `  ${(v / 1e6).toFixed(2)} s ${(100 * v / total).toFixed(1)}%  ${k.slice(0, 150)}`).join("\n");
console.log(`sampled ${(total / 1e6).toFixed(2)} s, ${p.samples.length} samples`);
console.log("SELF by function:\n" + top(selfFn, Number(process.argv[4] ?? 14)));
console.log("SELF by file:\n" + top(selfFile, 14));
console.log("INCLUSIVE by function (under src/):\n" + top(incl, Number(process.argv[5] ?? 30), (k) => /src\//.test(k)));
