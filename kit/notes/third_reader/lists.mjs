// lists.mjs ROOT: the stand-in rows of parts/PARTS.json by unit, one row a line (B8029 4). Reads only.
// Same flag rules as tools/parts.mjs (flagsIn, flagNames). Writes rows.<unit>.tsv beside itself.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const root = process.argv[2];
const here = dirname(fileURLToPath(import.meta.url));
const flagsIn = (source, file) => { const text = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/gm, (c, lead) => lead + " ".repeat(c.length - lead.length)); return [...text.matchAll(/(?<![A-Za-z0-9_$])standIn\(\s*(["'`])([^"'`]+)\1/g)].map((m) => ({ id: m[2], file, line: text.slice(0, m.index).split("\n").length })); };
const sources = (dir) => { const out = []; for (const name of readdirSync(dir).sort()) { const p = join(dir, name); if (statSync(p).isDirectory()) out.push(...sources(p)); else if (/\.(ts|tsx|js|mjs)$/.test(name) && !/\.d\.ts$/.test(name)) out.push(p); } return out; };
const flagNames = (flagId, partId) => { if (!flagId.includes("${")) return flagId === partId; const fixed = flagId.split(/\$\{[^}]*\}/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")); return new RegExp(`^${fixed.join(".+")}$`).test(partId); };
const reg = JSON.parse(readFileSync(join(root, "parts/PARTS.json"), "utf8"));
const flags = sources(join(root, "src")).flatMap((p) => flagsIn(readFileSync(p, "utf8"), relative(root, p)));
const man = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const sets = Object.values(man.sets);
const out = {}; const sum = {};
for (const r of reg.rows) {
  if (r.state !== "stand-in") continue;
  const left = flags.filter((f) => flagNames(f.id, r.id));
  let cls = "NOT-MEASURED", ev = "";
  if (left.length) { cls = "FLAGGED"; ev = left.map((f) => `${f.file}:${f.line}`).join(" "); }
  else if (r.unit === "sound") {
    const key = r.id.replace(/^sound\.(voice\.)?/, "");
    const item = man.items[key];
    if (item) {
      const files = item.pieces.flatMap((p) => sets.map((s) => `public/audio/${s.dir}/${p.file}.${s.ext}`));
      const miss = files.filter((f) => !existsSync(join(root, f)));
      cls = miss.length ? "NOT-SHIPPED" : "IN-TREE-BY-FILE"; ev = miss.length ? "missing " + miss.join(" ") : files.join(" ");
    } else { cls = "NOT-SHIPPED"; const n = man.notShipped.find((x) => x.row === key); ev = n ? "manifest notShipped: " + n.why.slice(0, 160) : "no item in public/audio/manifest.json"; }
  } else if (r.group === "performance") {
    const f = `public/faces/${r.id.split(".performance.")[1]}.json`;
    if (existsSync(join(root, f))) { cls = "IN-TREE-BY-FILE"; ev = f; }
  }
  (out[r.unit] ??= []).push([r.id, r.group, cls, ev].join("\t"));
  const s = (sum[r.unit] ??= {}); s[cls] = (s[cls] ?? 0) + 1;
}
for (const [u, lines] of Object.entries(out)) writeFileSync(join(here, `rows.${u}.tsv`), "id\tgroup\tclass\tevidence\n" + lines.join("\n") + "\n");
for (const [u, s] of Object.entries(sum)) console.log(u, JSON.stringify(s));
