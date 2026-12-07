// Inclusive time of the direct callees of a function at (file, column) in a V8 .cpuprofile, and the callees of those callees.
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const root = process.argv[3]; const [file, col] = [process.argv[4], Number(process.argv[5])]; const depth = Number(process.argv[6] ?? 1);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const self = new Map();
for (let i = 0; i < p.samples.length; i++) self.set(p.samples[i], (self.get(p.samples[i]) ?? 0) + (p.timeDeltas[i] ?? 0));
const tot = (id) => { const n = byId.get(id); let s = self.get(id) ?? 0; for (const c of n.children ?? []) s += tot(c); return s; };
const key = (n) => `${n.callFrame.url.replace("file://", "").replace(root, "") || "(native)"}|${n.callFrame.columnNumber}|${n.callFrame.functionName || "(anonymous)"}`;
const is = (n) => n.callFrame.url.endsWith(file) && n.callFrame.columnNumber === col;
const kids = new Map(); let own = 0, all = 0;
for (const n of p.nodes) if (is(n)) { own += self.get(n.id) ?? 0; all += tot(n.id); for (const c of n.children ?? []) { const k = key(byId.get(c)); kids.set(k, (kids.get(k) ?? 0) + tot(c)); } }
console.log(JSON.stringify({ all: +(all / 1e6).toFixed(2), own: +(own / 1e6).toFixed(2), kids: [...kids].sort((a, b) => b[1] - a[1]).slice(0, Number(process.argv[7] ?? 16)).map(([k, v]) => [k, +(v / 1e6).toFixed(2)]) }));
