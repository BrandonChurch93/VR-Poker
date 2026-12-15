#!/usr/bin/env node
// npm run parts -- [--unit sal] [--file parts/PARTS.json] [--src src] [--standins PICTURE.png,PICTURE.png] [--show n] [--record FILE]
// Run it as: node tools/parts.mjs --unit sal --standins out/work/stills/sal.seat.standins.png
// The parts check (kit/05-ARCHITECTURE.md, Placeholders; src/core/CONTRACT.md, section F;
// kit/07-QUALITY-BAR.md, Machine checks). It reads parts/PARTS.json and passes a part only when
//   1. its state is not `stand-in`,
//   2. the hash of its files (each as its path, a newline, its bytes; sorted by path) differs from the
//      standInHash taken while it was a stand-in, and every file it names exists, and
//   3. no standIn("<id>" or .standIn("<id>" call with its id is left under src/.
// A stand-in call whose id is not written in the call as one plain string (a choice, a variable) is a flag this
// command cannot read: it is named with its file and line, and the command fails (unreadFlagsIn).
// A relabel never passes: a row whose state was changed and whose files were not fails line 2.
// For a unit (--unit) it also wants no flagged pixel in the `standins` view: give the unit's stills drawn
// with --diagnostic standins as --standins; a pixel that is not black there is a flagged one. Without
// pictures that line is NOT MEASURED and the unit does not pass.
// The record is out/work/parts/parts.<unit or all>.json. Exit 0 when everything asked for passes, else 1.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { UsageError, main, parse, whole, rawRgb, safeInput, sha256Of, shown, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { flaggedPixels } from "./lib/measures.mjs";

export const USAGE = "Usage: node tools/parts.mjs [--unit UNIT] [--file parts/PARTS.json] [--src DIR] [--standins PICTURE,PICTURE] [--show N] [--record FILE]";
export const STATES = ["stand-in", "built", "fallback"];

/** The hash of a part's files, as parts/make-parts.mjs takes it. */
export const filesHash = (files, base = root) => {
  const h = createHash("sha256");
  for (const f of [...files].sort()) {
    h.update(f + "\n");
    if (existsSync(resolve(base, f))) h.update(readFileSync(resolve(base, f)));
  }
  return h.digest("hex");
};

// A flag in a comment is not a call: comments are blanked first, line for line.
const blanked = (source) => source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/gm, (c, lead) => lead + " ".repeat(c.length - lead.length));

/**
 * The files whose standIn(partId) hands on an id its caller wrote: the core's markStandIn, which Stage.standIn
 * calls. The caller's own call is read where it stands, so the forwarding call is not a flag of its own.
 */
export const FORWARDERS = ["src/core/parts.ts"];

/**
 * Every stand-in call this command cannot read: standIn( or .standIn( whose id is not written in the call as one
 * plain string (a choice, a variable, a joined string). Such a call is a real flag that flagsIn does not count,
 * so the command fails on it by name. Not one: the function's own making or its type, and a forwarder's call. Pure.
 */
export const unreadFlagsIn = (source, file = "") => {
  const text = blanked(source);
  const out = [];
  for (const m of text.matchAll(/(?<![A-Za-z0-9_$])standIn\(/g)) {
    if (/\bfunction\s*$/.test(text.slice(0, m.index))) continue;
    // The call's words, to its closing bracket; brackets inside a string are not counted.
    let depth = 1;
    let quote = "";
    let i = m.index + m[0].length;
    for (; i < text.length && depth > 0; i++) {
      const c = text[i];
      if (quote) {
        if (c === "\\") i++;
        else if (c === quote) quote = "";
      } else if (c === '"' || c === "'" || c === "`") quote = c;
      else if (c === "(") depth++;
      else if (c === ")") depth--;
    }
    const inside = text.slice(m.index + m[0].length, i - 1);
    const first = inside.trim();
    if (!first) continue; // no id at all: the making of a method with no word, or a call that flags nothing
    if (/^[A-Za-z_$][\w$]*\??\s*:/.test(first)) continue; // a typed word: the function's own shape
    if (/^\s*[{:]/.test(text.slice(i))) continue; // followed by a body or a type: the function's own making
    if (/^(["'`])([^"'`]+)\1\s*(,|$)/.test(first)) continue; // one plain string: flagsIn reads it
    if (FORWARDERS.includes(file.replace(/\\/g, "/")) && /^[A-Za-z_$][\w$]*\s*(,|$)/.test(first)) continue;
    out.push({ file, line: text.slice(0, m.index).split("\n").length, call: `standIn(${inside.replace(/\s+/g, " ")})` });
  }
  return out;
};

/** Every id flagged in source text by standIn("id") or .standIn("id", ...), with the file. Pure. */
export const flagsIn = (source, file = "") => {
  const text = blanked(source);
  return [...text.matchAll(/(?<![A-Za-z0-9_$])standIn\(\s*(["'`])([^"'`]+)\1/g)].map((m) => ({ id: m[2], file, line: text.slice(0, m.index).split("\n").length }));
};

const sources = (dir) => {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...sources(p));
    else if (/\.(ts|tsx|js|mjs)$/.test(name) && !/\.d\.ts$/.test(name)) out.push(p);
  }
  return out;
};

/** What is wrong with the register's own shape. Pure. An empty list is a register this command can read. */
export const shapeFaults = (register, units) => {
  const faults = [];
  if (!register || !Array.isArray(register.rows)) return ["PARTS.json has no rows"];
  const seen = new Set();
  for (const [i, r] of register.rows.entries()) {
    const where = `row ${i + 1}${r && r.id ? ` (${r.id})` : ""}`;
    if (!r || typeof r.id !== "string" || !r.id) faults.push(`${where}: no id`);
    else if (seen.has(r.id)) faults.push(`${where}: the id is there twice`);
    else seen.add(r.id);
    if (!units.includes(r?.unit)) faults.push(`${where}: unit ${r?.unit} is not a key of config.units, code or sound`);
    if (!STATES.includes(r?.state)) faults.push(`${where}: state ${r?.state} is not one of ${STATES.join(", ")}`);
    if (!Array.isArray(r?.files) || r.files.some((f) => typeof f !== "string")) faults.push(`${where}: files is not a list of paths`);
    if (!/^[0-9a-f]{64}$/.test(r?.standInHash ?? "")) faults.push(`${where}: standInHash is not a sha256`);
    if (!Array.isArray(r?.history) || !r.history.length) faults.push(`${where}: no history`);
    else if (r.history[r.history.length - 1].state !== r.state) faults.push(`${where}: the last history entry says ${r.history[r.history.length - 1].state}, the row says ${r.state}`);
  }
  return faults;
};

/** One row against the three lines. `flags` are the flags left in the source; `base` is the repo root. */
/**
 * Whether a flag in the code names a part. A flag's id may be put together in the code
 * (`${UNIT[man]}.body`): what is put in is unknown here, so it names every part its fixed words fit. Pure.
 */
export const flagNames = (flagId, partId) => {
  if (!flagId.includes("${")) return flagId === partId;
  const fixed = flagId.split(/\$\{[^}]*\}/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${fixed.join(".+")}$`).test(partId);
};

export const checkPart = (row, flags, base = root) => {
  const why = [];
  if (row.state === "stand-in") why.push("its state is stand-in");
  const missing = row.files.filter((f) => !existsSync(resolve(base, f)));
  if (row.state !== "stand-in") {
    if (!row.files.length) why.push("it names no file, so nothing shows it was built");
    else if (missing.length) why.push(`${missing.length} of its files are not there: ${missing.slice(0, 3).join(", ")}`);
    else if (filesHash(row.files, base) === row.standInHash) why.push("its files are the ones it had as a stand-in (a relabel)");
  }
  const left = flags.filter((f) => flagNames(f.id, row.id));
  if (left.length) why.push(`flagged as a stand-in in ${left.slice(0, 3).map((f) => `${f.file}:${f.line}`).join(", ")}`);
  return { id: row.id, unit: row.unit, group: row.group, state: row.state, pass: why.length === 0, why };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["unit", "file", "src", "standins", "show", "record"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  const cfg = config();
  const units = [...Object.keys(cfg.units), "code", "sound"];
  if (o.unit && !units.includes(o.unit)) throw new UsageError(`No unit is named ${o.unit}. The units are ${units.join(", ")}.`);
  if (o.standins && !o.unit) throw new UsageError("--standins pictures are of one unit: give --unit with them.");
  const show = o.show ? whole(o.show, "show", 0, 100000) : 12;
  const file = o.file ? resolve(o.file) : at("parts", "PARTS.json");
  // The record a gate reads is written only for the repo's own register; any other file gets its own.
  const out = o.record ? resolve(o.record) : join(at("out", "work", "parts"), `parts.${o.unit ?? "all"}${o.file ? ".other" : ""}.json`);
  if (!existsSync(file)) {
    console.log(`FAIL  the register: ${shown(file)} is not there`);
    writeJson(out, await recordOf(import.meta.url, { what: "parts", unit: o.unit ?? null, pass: false, register: { file: shown(file), found: false } }));
    return 1;
  }
  const base = o.file ? resolve(file, "..", "..") : root;
  const register = JSON.parse(readFileSync(file, "utf8"));
  const faults = shapeFaults(register, units);
  console.log(`${faults.length ? "FAIL" : "PASS"}  the register: ${shown(file)}, ${register.rows?.length ?? 0} rows${faults.length ? `, ${faults.length} faults in its shape: ${faults.slice(0, 3).join("; ")}` : ", every row in the shape of src/core/CONTRACT.md, section F"}`);
  if (faults.length) {
    writeJson(out, await recordOf(import.meta.url, { what: "parts", unit: o.unit ?? null, pass: false, register: { file: shown(file), found: true, sha256: sha256Of(file), faults } }));
    return 1;
  }
  const srcDir = o.src ? resolve(o.src) : join(base, "src");
  const flags = sources(srcDir).flatMap((p) => flagsIn(readFileSync(p, "utf8"), relative(base, p)));
  const unread = sources(srcDir).flatMap((p) => unreadFlagsIn(readFileSync(p, "utf8"), relative(base, p).replace(/\\/g, "/")));
  const ids = new Set(register.rows.map((r) => r.id));
  const all = [...ids];
  const strays = flags.filter((f) => (f.id.includes("${") ? !all.some((id) => flagNames(f.id, id)) : !ids.has(f.id)));
  const rows = register.rows.filter((r) => !o.unit || r.unit === o.unit).map((r) => checkPart(r, flags, base));
  const failed = rows.filter((r) => !r.pass);
  const byUnit = {};
  for (const r of rows) {
    const u = (byUnit[r.unit] ??= { parts: 0, pass: 0, standIn: 0 });
    u.parts++;
    if (r.pass) u.pass++;
    if (r.state === "stand-in") u.standIn++;
  }
  for (const [u, n] of Object.entries(byUnit)) console.log(`${n.pass === n.parts ? "PASS" : "FAIL"}  ${u}: ${n.pass} of ${n.parts} parts pass; ${n.standIn} in state stand-in`);
  if (!rows.length) console.log(`FAIL  ${o.unit}: the register has no part of this unit`);
  for (const r of failed.slice(0, show)) console.log(`      ${r.id}: ${r.why.join("; ")}`);
  if (failed.length > show) console.log(`      and ${failed.length - show} more (--show N prints more; all are in the record)`);
  console.log(`${strays.length ? "FAIL" : "PASS"}  flags in ${shown(srcDir)}: ${flags.length} stand-in calls${strays.length ? `, ${strays.length} with an id the register does not have: ${strays.slice(0, 5).map((f) => `${f.id} (${f.file}:${f.line})`).join(", ")}` : `, every id in the register${flags.some((f) => f.id.includes("${")) ? ` (${flags.filter((f) => f.id.includes("${")).length} put together in the code, read as every part their fixed words fit)` : ""}`}`);
  if (unread.length) console.log(`FAIL  flags this command cannot read: ${unread.length} stand-in call${unread.length > 1 ? "s" : ""} whose id is not written in the call: ${unread.slice(0, 5).map((f) => `${f.file}:${f.line} ${f.call}`).join(", ")}${unread.length > 5 ? `, and ${unread.length - 5} more` : ""}. Write the id as one plain string in each call.`);
  let view = null;
  if (o.unit) {
    if (!o.standins) {
      view = { measured: false, pass: false, pictures: [] };
      console.log(`NOT MEASURED  ${o.unit}, no flagged pixel in the standins view: give the unit's stills drawn with --diagnostic standins as --standins`);
    } else {
      const pictures = o.standins.split(",").map((s) => s.trim()).filter(Boolean).map((p) => {
        const input = safeInput(p);
        if (input.approved) throw new UsageError("--standins is a still of the build in the standins view, not an approved picture.");
        return { file: shown(input.path), sha256: sha256Of(input.readFrom), ...flaggedPixels(rawRgb(input.readFrom)) };
      });
      view = { measured: true, pass: pictures.every((p) => p.flagged === 0), pictures };
      for (const p of pictures) console.log(`${p.flagged === 0 ? "PASS" : "FAIL"}  ${o.unit}, no flagged pixel in the standins view, ${p.file}: ${p.flagged} of ${p.pixels} pixels flagged${p.flagged ? ` (${(p.part * 100).toFixed(2)} in a hundred)` : ""}`);
    }
  }
  const pass = rows.length > 0 && failed.length === 0 && strays.length === 0 && unread.length === 0 && (!view || view.pass);
  writeJson(out, await recordOf(import.meta.url, { what: "parts", unit: o.unit ?? null, pass, register: { file: shown(file), found: true, sha256: sha256Of(file), rows: register.rows.length }, src: shown(srcDir), flags: flags.length, strays, unread, byUnit, standinsView: view, failed: failed.length, parts: rows }));
  console.log(`Parts${o.unit ? `, ${o.unit}` : ""}: ${pass ? "PASS" : "FAIL"}, ${rows.length - failed.length} of ${rows.length} parts pass. Record: ${shown(out)}`);
  return pass ? 0 : 1;
};

await main(import.meta.url, "Parts", USAGE, run);
