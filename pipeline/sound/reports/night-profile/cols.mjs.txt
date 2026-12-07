// Self time by (file, line, column) of a V8 .cpuprofile, and inclusive time by the same key (each key once a stack).
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const root = process.argv[3] ?? "";
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const self = new Map();
for (let i = 0; i < p.samples.length; i++) self.set(p.samples[i], (self.get(p.samples[i]) ?? 0) + (p.timeDeltas[i] ?? 0));
const key = (n) => `${n.callFrame.url.replace("file://", "").replace(root, "") || "(native)"}|${n.callFrame.lineNumber}|${n.callFrame.columnNumber}|${n.callFrame.functionName || "(anonymous)"}`;
const selfK = new Map(), incl = new Map();
const walk = (id, seen) => {
  const n = byId.get(id); const k = key(n); const s = self.get(id) ?? 0;
  selfK.set(k, (selfK.get(k) ?? 0) + s);
  const first = !seen.has(k); if (first) seen.add(k);
  let sum = s; for (const c of n.children ?? []) sum += walk(c, seen);
  if (first) { incl.set(k, (incl.get(k) ?? 0) + sum); seen.delete(k); }
  return sum;
};
walk(p.nodes[0].id, new Set());
const out = { self: [...selfK].sort((a, b) => b[1] - a[1]).slice(0, 40), incl: [...incl].filter(([k]) => /^src\//.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 60) };
fs.writeFileSync(process.argv[4], JSON.stringify(out));
console.log(out.self.slice(0, 5).map(([k, v]) => `${(v / 1e6).toFixed(2)} ${k}`).join("\n"));
