#!/usr/bin/env node
// npm run keep -- --from FILE --to out|deliver (--key KEY [--nn N] [--fill "Unit=Sal|Group=Cards"] | --what "Plain description")
//                 [--resolution WIDTHxHEIGHT] [--take-record FILE] [--dry]
// Run it as: node tools/keep.mjs --from out/work/compare/x.png --to deliver --key unitStill --nn 1 --fill "Unit=Sal"
// Copies a chosen output from out/work/ to a tracked folder, out/ or deliver/, with its record, under the
// file names of `export` in config/showcase.json: a key of export.files, or export.pattern with --what
// (kit/shared/HOUSE-RULES.md, rules 11 to 15). It is the only helper command that writes to those folders.
// The resolution in the name is read from the file. No two kept files share a name: a name already taken by
// a file with other bytes is refused, never overwritten; the same bytes again is a quiet no-op. A file over
// repo.maxFileMb is refused. An approved picture is never kept: it already has its place.
// The record beside the kept file is the output's own record plus where it came from and its hash.
import { constants, copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { UsageError, main, parse, whole, probe, sha256Of, shown, recordOf, writeJson, config, root } from "./lib/cli.mjs";
import { checkDestination, readPlan } from "./sheet.mjs";
import { clipRecordOf } from "./lib/previewcheck-plan.mjs";

export const USAGE = 'Usage: node tools/keep.mjs --from FILE --to out|deliver (--key KEY [--nn N] [--fill "Name=Text|Name=Text"] | --what "Plain description") [--resolution WIDTHxHEIGHT] [--take-record FILE] [--dry]';
export const PLACES = ["out", "deliver"];

const fillOf = (text) => {
  const fill = {};
  for (const pair of String(text || "").split("|").filter(Boolean)) {
    const at = pair.indexOf("=");
    if (at < 1 || !pair.slice(at + 1).trim()) throw new UsageError(`--fill is Name=Text|Name=Text, not ${pair}.`);
    fill[pair.slice(0, at).trim().toLowerCase()] = pair.slice(at + 1).trim();
  }
  return fill;
};

/** The exported name without its ending. Pure. Every <Blank> of the pattern must be filled. */
export const exportName = (cfg, { key = null, what = null, nn = null, fill = {}, resolution = null }) => {
  if (!key === !what) throw new UsageError("Give --key KEY or --what TEXT, one of the two.");
  const pattern = key ? cfg.export.files[key] : cfg.export.pattern;
  if (!pattern) throw new UsageError(`export.files has no key ${key}. The keys are ${Object.keys(cfg.export.files).join(", ")}.`);
  const given = { ...Object.fromEntries(Object.entries(fill).map(([k, v]) => [k.toLowerCase(), v])) };
  if (what) given["what it is"] = what;
  if (nn !== null) given.nn = String(nn).padStart(2, "0");
  if (resolution) given.resolution = resolution;
  const name = pattern.replace(/<([^>]+)>/g, (_, blank) => {
    const v = given[blank.toLowerCase()];
    if (v === undefined) throw new UsageError(blank === "NN" ? `The name ${pattern} needs a number: --nn N.` : blank === "Resolution" ? `The name ${pattern} needs a resolution, and the file gives none: --resolution WIDTHxHEIGHT.` : `The name ${pattern} needs --fill "${blank}=...".`);
    return v;
  });
  if (/[\\/:*?"<>|\u0000-\u001f]/.test(name)) throw new UsageError(`A file name cannot hold these characters: ${name}`);
  if (!name.startsWith(`${cfg.project ?? "VR Poker"} - `) && !name.startsWith("VR Poker - ")) throw new UsageError(`Every exported name starts with the project name: ${name}`);
  return name;
};

// Bind the movie to the clip through each fit before trusting the clip's take.
const verifiedTake = (record, sha) => {
  for (let r = record; r; r = r.sourceRecord) {
    if (typeof sha !== "string" || !/^[0-9a-f]{64}$/.test(sha)) break;
    if (r.what === "clip" && r.output?.sha256 === sha) return r.take;
    if (r.sha256 !== sha) break;
    if (r.what === "fit") sha = r.fromSha256;
    else if (r.what !== "keep") break;
  }
  throw new Error("Movie SHA does not match its clip or fit record.");
};

// A preset made inside clip has no external take record. A take supplied to
// clip has one beside the take, not necessarily beside the movie. A moved
// copy can carry previewcheck's sibling or name the receipt explicitly.
const receiptOf = ({ source, own, sha, base, takeRecord, limit }) => {
  const clip = clipRecordOf(own);
  const sibling = source + ".take.record.json";
  const paths = [sibling];
  if (own?.what === "fit" && own.from) paths.push(resolve(base, own.from) + ".take.record.json");
  if (takeRecord) paths.push(resolve(takeRecord));
  else if (clip?.take?.file) paths.push(resolve(base, clip.take.file) + ".record.json");
  let bytes = null;
  for (const path of new Set(paths)) {
    if (readPlan(path).approved) throw new Error("Cannot keep an approved picture as a take record.");
    if (!existsSync(path)) {
      if (takeRecord && path === resolve(takeRecord)) throw new Error(`Missing take record: ${path}`);
      continue;
    }
    if (readPlan(realpathSync(path)).approved || !statSync(path).isFile()) throw new Error("Invalid take record file.");
    const take = verifiedTake(own, sha);
    if (statSync(path).size > limit) throw new Error("Take record exceeds repo.maxFileMb.");
    const data = readFileSync(path);
    const record = JSON.parse(data.toString("utf8"));
    if (!/^[0-9a-f]{64}$/.test(take?.sha256 ?? "") || record?.takeSha256 !== take.sha256)
      throw new Error("Take record SHA does not match the clip's take.");
    for (const k of ["preset", "seed", "ticks", "tickHz"]) {
      if (record[k] != null && take[k] != null && record[k] !== take[k]) throw new Error(`Take record ${k} does not match the clip.`);
    }
    if (bytes && !bytes.equals(data)) throw new Error("Conflicting take records for the movie.");
    bytes = data;
  }
  if (!bytes && clip?.take?.file) throw new Error("Missing take record: give --take-record FILE.");
  return bytes;
};

/** Copies one file to its kept name. `base` is the repo root (a temp folder in tests). */
export const keepFile = async ({ from, to, key = null, what = null, nn = null, fill = {}, resolution = null, takeRecord = null, dry = false, base = root, cfg = config(), size = null, metaUrl = import.meta.url }) => {
  if (!PLACES.includes(to)) throw new UsageError(`--to is ${PLACES.join(" or ")}, not ${to}.`);
  const source = resolve(from);
  if (!existsSync(source) || !statSync(source).isFile()) throw new Error(`File not found: ${from}`);
  if (readPlan(source).approved) throw new UsageError("An approved picture is never kept or copied to a tracked folder.");
  const bytes = statSync(source).size;
  if (bytes > cfg.repo.maxFileMb * 1e6) throw new Error(`${shown(source)} is ${(bytes / 1e6).toFixed(1)} MB; no file over repo.maxFileMb (${cfg.repo.maxFileMb} MB) is kept in the repo.`);
  let res = resolution;
  if (!res) {
    const v = size ?? (/\.(png|jpe?g|webp|mp4|mov|webm|gif)$/i.test(source) ? probe(source).video : null);
    if (v) res = `${v.width}x${v.height}`;
  }
  const name = exportName(cfg, { key, what, nn, fill, resolution: res }) + extname(source).toLowerCase();
  const dir = join(base, to);
  const target = checkDestination(join(dir, name));
  const sha = sha256Of(source);
  const taken = PLACES.map((p) => join(base, p, name)).filter((p) => existsSync(p));
  for (const other of taken) {
    if (sha256Of(other) !== sha) throw new Error(`${shown(other)} already exists with other bytes. No two exported files share a name: give the next --nn.`);
  }
  const same = existsSync(target);
  const ownFile = [`${source}.record.json`, source.replace(/\.[^.]+$/, ".json")].find((p) => existsSync(p) && p !== source);
  let own = null;
  try {
    own = ownFile ? JSON.parse(readFileSync(ownFile, "utf8")) : null;
  } catch {
    own = null;
  }
  const receipt = receiptOf({ source, own, sha, base, takeRecord, limit: cfg.repo.maxFileMb * 1e6 });
  if (key === "previewWholeHand" && !receipt) throw new Error("Whole-hand preview needs its clip and take records.");
  const keptRecord = checkDestination(target + ".record.json");
  const keptReceipt = target + ".take.record.json";
  for (const place of PLACES) {
    const other = checkDestination(join(base, place, name) + ".take.record.json");
    if (existsSync(other) && !receipt?.equals(readFileSync(other))) throw new Error(`${shown(other)} already exists with other bytes.`);
  }
  if (!same && existsSync(keptRecord)) throw new Error(`${shown(keptRecord)} already exists without its movie.`);
  if (same && receipt) {
    const previous = verifiedTake(JSON.parse(readFileSync(keptRecord, "utf8")), sha);
    if (previous?.sha256 !== clipRecordOf(own).take.sha256) throw new Error("Existing movie record names a different take.");
  }
  const record = await recordOf(metaUrl, { what: "keep", name, to, key, nn, from: shown(source), bytes, sha256: sha, resolution: res ?? null, sourceRecordFile: ownFile ? shown(ownFile) : null, sourceRecord: own });
  if (!dry && !same) {
    mkdirSync(dir, { recursive: true });
    copyFileSync(source, target, constants.COPYFILE_EXCL);
    if (sha256Of(target) !== sha) throw new Error(`The copy at ${shown(target)} is not the file it was copied from.`);
    writeJson(keptRecord, record);
  }
  if (!dry && receipt && !existsSync(keptReceipt)) writeFileSync(keptReceipt, receipt, { flag: "wx" });
  return { name, target, record, already: same, dry, hadRecord: !!own };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["from", "to", "key", "what", "nn", "fill", "resolution", "take-record"], switches: ["dry"] });
  if (!o.from || !o.to || o._.length) throw new UsageError("--from FILE and --to out|deliver are needed.");
  if (o.resolution && !/^\d+x\d+$/.test(o.resolution)) throw new UsageError(`--resolution is WIDTHxHEIGHT, not ${o.resolution}.`);
  const r = await keepFile({ from: o.from, to: o.to, key: o.key ?? null, what: o.what ?? null, nn: o.nn ? whole(o.nn, "nn", 1, 99) : null, fill: fillOf(o.fill), resolution: o.resolution ?? null, takeRecord: o["take-record"] ?? null, dry: !!o.dry });
  console.log(`${r.dry ? "Would keep" : r.already ? "Already kept, the same bytes" : "Kept"}: ${shown(r.target)}`);
  console.log(`From ${r.record.from}, ${r.record.bytes} bytes, sha256 ${r.record.sha256.slice(0, 12)}; ${r.hadRecord ? "its record went with it" : "it had no record of its own: the kept record says only where it came from"}.`);
  return 0;
};

await main(import.meta.url, "Keep", USAGE, run);
