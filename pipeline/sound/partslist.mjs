#!/usr/bin/env node
// The list for the join (the ninth owner's brief, Job 4): every sound row of parts/PARTS.json (unit `sound`: the
// sounds, the music, the voice files, the mix), and whether it has its own file in the two sets of public/audio on
// this commit, by the manifest that `ship` writes. No call is made; parts/PARTS.json is read, never written
// (it is not the sound owner's file). Run: node pipeline/sound/partslist.mjs [--write]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => JSON.parse(readFileSync(path.join(root, p), "utf8"));

export function partsList(base = root) {
  const parts = JSON.parse(readFileSync(path.join(base, "parts/PARTS.json"), "utf8")).rows.filter((r) => r.unit === "sound");
  const manifest = JSON.parse(readFileSync(path.join(base, "public/audio/manifest.json"), "utf8"));
  const sets = Object.values(manifest.sets); // [{dir, ext}, ...]
  const rows = parts.map((r) => {
    const id = r.id.replace(/^sound\.voice\./, "").replace(/^sound\./, "");
    const item = manifest.items[id];
    const files = [];
    const missing = [];
    for (const piece of item?.pieces ?? []) for (const s of sets) {
      const f = `public/audio/${s.dir}/${piece.file}.${s.ext}`;
      (existsSync(path.join(base, f)) ? files : missing).push(f);
    }
    for (const m of manifest.record?.music ?? []) if (m.id === id) for (const f of Object.values(m.files ?? {})) if (f?.file && !files.includes(f.file)) (existsSync(path.join(base, f.file)) ? files : missing).push(f.file);
    return { part: r.id, id, group: r.group, state: r.state, own: files.length > 0 && missing.length === 0, pieces: item?.pieces?.length ?? 0, files, missing };
  });
  const groups = {};
  for (const r of rows) { const g = (groups[r.group] ??= { rows: 0, own: 0 }); g.rows++; if (r.own) g.own++; }
  return { rows, groups, total: rows.length, own: rows.filter((r) => r.own).length, standInInParts: rows.filter((r) => r.state === "stand-in").length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const l = partsList();
  const lines = [
    "# The sound rows of parts/PARTS.json and their own files on this branch",
    "",
    "MADE BY A TOOL: `node pipeline/sound/partslist.mjs --write`. It reads `parts/PARTS.json` (unit `sound`) and `public/audio/manifest.json` and looks for every file on the disk. No call is made. \"Own file\" means: the manifest names the row and every file of every piece is there in both sets. It says nothing of how a file sounds.",
    "",
    `Rows: ${l.total}. Marked stand-in in parts/PARTS.json: ${l.standInInParts}. With their own file here: ${l.own}. Without: ${l.total - l.own}.`,
    "",
    "| group | rows | own file | none |", "|---|---|---|---|",
    ...Object.entries(l.groups).map(([g, v]) => `| ${g} | ${v.rows} | ${v.own} | ${v.rows - v.own} |`),
    "",
    "## Rows with their own file",
    "",
    "| part | pieces | files (first set; the second set holds the same names with its own extension) |", "|---|---|---|",
    ...l.rows.filter((r) => r.own).map((r) => `| ${r.part} | ${r.pieces || 1} | ${r.files.filter((f) => !f.includes("/mp3/")).join(" ")} |`),
    "",
    "## Rows without (the game treats them as stand-ins)",
    "",
    ...Object.keys(l.groups).map((g) => `- ${g}: ${l.rows.filter((r) => r.group === g && !r.own).map((r) => r.id).join(" ") || "none"}`),
    "",
  ];
  if (process.argv.includes("--write")) {
    writeFileSync(path.join(root, "pipeline/sound/reports/parts-with-files.md"), lines.join("\n"));
    writeFileSync(path.join(root, "pipeline/sound/reports/parts-with-files.json"), JSON.stringify({ note: "Made by pipeline/sound/partslist.mjs --write. No call.", total: l.total, own: l.own, groups: l.groups, rows: l.rows.filter((r) => r.own).map((r) => ({ part: r.part, files: r.files })) }, null, 1) + "\n");
  }
  console.log(lines.slice(4, 12).join("\n"));
  const bad = l.rows.filter((r) => r.missing.length);
  if (bad.length) { console.log(`FILES NAMED BY THE MANIFEST AND NOT ON THE DISK: ${bad.map((r) => `${r.id}: ${r.missing.join(" ")}`).join("; ")}`); process.exit(1); }
}
