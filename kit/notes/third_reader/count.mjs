// count.mjs: B8021 (4) (i) and (ii). Reads only. Same rules as tools/parts.mjs (filesHash, flagsIn, flagNames).
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
const root = "/home/user/workspace/VR-Poker";
const filesHash = (files) => { const h = createHash("sha256"); for (const f of [...files].sort()) { h.update(f + "\n"); if (existsSync(resolve(root, f))) h.update(readFileSync(resolve(root, f))); } return h.digest("hex"); };
const flagsIn = (source, file) => { const text = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/gm, (c, lead) => lead + " ".repeat(c.length - lead.length)); return [...text.matchAll(/(?<![A-Za-z0-9_$])standIn\(\s*(["'`])([^"'`]+)\1/g)].map((m) => ({ id: m[2], file, line: text.slice(0, m.index).split("\n").length })); };
const sources = (dir) => { const out = []; for (const name of readdirSync(dir).sort()) { const p = join(dir, name); if (statSync(p).isDirectory()) out.push(...sources(p)); else if (/\.(ts|tsx|js|mjs)$/.test(name) && !/\.d\.ts$/.test(name)) out.push(p); } return out; };
const flagNames = (flagId, partId) => { if (!flagId.includes("${")) return flagId === partId; const fixed = flagId.split(/\$\{[^}]*\}/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")); return new RegExp(`^${fixed.join(".+")}$`).test(partId); };
const reg = JSON.parse(readFileSync(join(root, "parts/PARTS.json"), "utf8"));
const flags = sources(join(root, "src")).flatMap((p) => flagsIn(readFileSync(p, "utf8"), relative(root, p)));
// (i) calls by unit
const callsByUnit = {}; const callRows = [];
for (const f of flags) {
  const units = [...new Set(reg.rows.filter((r) => flagNames(f.id, r.id)).map((r) => r.unit))];
  const key = units.length === 1 ? units[0] : units.length ? "several: " + units.join("+") : "none";
  callsByUnit[key] = (callsByUnit[key] ?? 0) + 1; callRows.push({ ...f, units: key });
}
// (ii) rows by unit
const by = {}; const rowsOut = [];
for (const r of reg.rows) {
  const u = (by[r.unit] ??= { rows: 0, standIn: 0, notStandIn: 0, noFile: 0, missing: 0, sameHash: 0, differsNoFlag: 0, differsFlagLeft: 0 });
  u.rows++;
  if (r.state !== "stand-in") { u.notStandIn++; continue; }
  u.standIn++;
  const miss = r.files.filter((f) => !existsSync(resolve(root, f)));
  const left = flags.filter((f) => flagNames(f.id, r.id));
  let cls;
  if (!r.files.length) cls = "noFile"; else if (miss.length) cls = "missing"; else if (filesHash(r.files) === r.standInHash) cls = "sameHash"; else cls = left.length ? "differsFlagLeft" : "differsNoFlag";
  u[cls]++;
  rowsOut.push({ id: r.id, unit: r.unit, group: r.group, cls, files: r.files.length, missing: miss.length, flags: left.map((f) => `${f.file}:${f.line}`) });
}
writeFileSync("count.rows.json", JSON.stringify({ commit: "07307998cb2eca1b0b812caa47e09c7a6c1c002a", flags: callRows, rows: rowsOut }, null, 1));
console.log("(i) standIn( calls under src:", flags.length); for (const [k, n] of Object.entries(callsByUnit)) console.log("   ", k, n);
console.log("(ii) unit | rows | not stand-in | stand-in | files differ, no flag left | files differ, flag left | files same as stand-in | a file missing | names no file");
for (const [k, u] of Object.entries(by)) console.log("   ", [k, u.rows, u.notStandIn, u.standIn, u.differsNoFlag, u.differsFlagLeft, u.sameHash, u.missing, u.noFile].join(" | "));
