// Does the page reach a file? Walks the imports from index.html's module scripts (static, export-from and
// import("…")) through src, and prints the shortest chain to each file asked for. Written for the lead's
// B8034 (2b): a code part is "reached" when the page's own import chain names its files.
//   node tools/reach.mjs src/game/referee.ts …        the files named
//   node tools/reach.mjs --part code.rules-of-the-game  the files of that row of parts/PARTS.json
// Exit 0 when every file is reached, 1 when one is not. It reads text only; it runs nothing.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
let asked = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--part") {
    const id = args[++i];
    const row = JSON.parse(readFileSync(join(root, "parts/PARTS.json"), "utf8")).rows.find((p) => p.id === id);
    if (!row) { console.error(`no part ${id}`); process.exit(2); }
    if (row.files.length === 0) { console.error(`part ${id} names no file`); process.exit(2); }
    asked.push(...row.files);
  } else asked.push(args[i]);
}
if (asked.length === 0) { console.error("name a file or --part <id>"); process.exit(2); }

const isFile = (p) => existsSync(p) && statSync(p).isFile();
function find(from, spec) {
  if (!spec.startsWith(".") && !spec.startsWith("/")) return null; // a package, not ours
  const base = spec.startsWith("/") ? join(root, spec) : join(dirname(join(root, from)), spec);
  const clean = base.replace(/\?.*$/, "");
  for (const tail of ["", ".ts", ".tsx", ".mjs", ".js", ".json", "/index.ts"]) {
    if (isFile(clean + tail)) return normalize(clean + tail).slice(root.length + 1);
  }
  return null;
}
const html = readFileSync(join(root, "index.html"), "utf8");
const starts = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map((m) => find("index.html", m[1])).filter(Boolean);
const via = new Map(starts.map((s) => [s, "index.html"]));
const queue = [...starts];
const importRe = /(?:^|[\s;])(?:import|export)\s+(?:type\s+)?(?:[^"'`;]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
while (queue.length) {
  const f = queue.shift();
  if (!/\.(ts|tsx|mjs|js)$/.test(f)) continue;
  const text = readFileSync(join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  for (const m of text.matchAll(importRe)) {
    if (/^\s*(?:import|export)\s+type\s/.test(m[0])) continue; // a type alone is not loaded
    const to = find(f, m[1] ?? m[2]);
    if (to && !via.has(to)) { via.set(to, f); queue.push(to); }
  }
}
let missed = 0;
for (const f of asked) {
  if (!isFile(join(root, f))) { console.log(`MISSING     ${f}`); missed++; continue; }
  if (!via.has(f)) { console.log(`NOT REACHED ${f}`); missed++; continue; }
  const chain = [f];
  while (chain[0] !== "index.html") chain.unshift(via.get(chain[0]));
  console.log(`REACHED     ${f}  (${chain.length - 1} steps: ${chain.join(" > ")})`);
}
console.log(`${asked.length - missed} of ${asked.length} reached; the page loads ${via.size} of our files.`);
process.exit(missed ? 1 : 0);
