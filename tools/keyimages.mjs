#!/usr/bin/env node
// node tools/keyimages.mjs [--key V1,T,...] [--preset hand.before-draw] [--seed n] [--frame i] [--keep-in DIR] [--plan] [--out DIR]
// "a comparison image for every key in `keys`" (kit/08-BUILD-ORDER.md, Phase 4 gate; Phase 3: "comparison
// images committed"); "Every judged view ... captured fresh from the frozen commit, each beside its approved
// picture" (kit/09-QA-GAUNTLET.md). One command for the fourteen keys: for each, `npm run still` at the judged
// view the kit sets beside that picture (tools/lib/keyimages-plan.mjs), at the film tier ("A judged still is
// always made at the film tier") and at the picture's own size; then `npm run compare` beside a copy of the
// picture. With --keep-in DIR (a folder under out/ or deliver/, where the gates read) the sheet is written
// there as a JPEG with its record beside it, to be committed.
// A view the page does not name is NOT MADE, in the words `npm run still` refuses it with: no other view is
// drawn in its place. How near a still is to its picture is judged by eye: this tool prints MADE, never PASS.
// One drawing at a time. Exit 0 when every asked key was made, 1 otherwise. --plan prints the rows and draws nothing.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { checkDestination } from "./sheet.mjs";
import { join, relative, resolve } from "node:path";
import { UsageError, main, parse, probe, ffmpeg, safeInput, sha256Of, shown, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { keyImagePlan, keyImageLine, keyImagesLast, keptName } from "./lib/keyimages-plan.mjs";

export const USAGE = "Usage: node tools/keyimages.mjs [--key KEY,KEY] [--preset NAME] [--seed N] [--frame I] [--keep-in DIR] [--plan] [--out DIR]";

const lastWords = (r) => {
  const lines = `${r.stderr || ""}\n${r.stdout || ""}`.split("\n").map((l) => l.trim()).filter(Boolean);
  return (lines.find((l) => /failed:|^Still failed|^Compare failed/.test(l)) || lines[0] || `exit ${r.status}`).slice(0, 400);
};
const node = (file, args) => spawnSync(process.execPath, [at("tools", file), ...args], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });

const run = async (argv) => {
  const o = parse(argv, { valued: ["key", "preset", "seed", "frame", "keep-in", "out"], switches: ["plan"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const cfg = config();
  const only = o.key ? String(o.key).split(",").map((s) => s.trim()).filter(Boolean) : null;
  let rows;
  try {
    rows = keyImagePlan(cfg, { only, sizeOf: (key) => { const v = probe(safeInput(at(cfg.keys[key].file)).readFrom).video; return v ? { width: v.width, height: v.height } : null; } });
  } catch (e) {
    throw new UsageError(e.message);
  }
  let keepIn = null;
  if (o["keep-in"]) {
    keepIn = checkDestination(resolve(root, o["keep-in"]));
    const rel = relative(root, keepIn).split("\\").join("/");
    if (!/^(out|deliver)\//.test(rel) || /^out\/work(\/|$)/.test(rel)) throw new UsageError("--keep-in is a folder under out/ (not out/work/) or deliver/: the gates read a comparison image's record there.");
  }
  const preset = o.preset ?? "hand.before-draw";
  const seed = o.seed ?? String(cfg.seed);
  const frame = o.frame ?? "0";
  if (o.plan) {
    for (const r of rows) console.log(`${r.key}: view ${r.view}, ${r.format}, tier film; the picture shows ${r.shows}.`);
    return 0;
  }
  const dir = o.out ? join(root, o.out) : at("out", "work", "keyimages");
  mkdirSync(checkDestination(dir), { recursive: true });
  if (keepIn) mkdirSync(keepIn, { recursive: true });
  const results = [];
  for (const row of rows) {
    const started = process.hrtime.bigint();
    const seconds = () => Number(process.hrtime.bigint() - started) / 1e9;
    const still = checkDestination(join(dir, `${row.key}.${row.view}.s${seed}.f${frame}.png`));
    let result;
    const drawn = node("still.mjs", ["--view", row.view, "--preset", preset, "--seed", seed, "--frame", frame, "--tier", "film", "--format", row.format, "--out", still]);
    if (drawn.status !== 0 || !existsSync(still)) result = { made: false, why: lastWords(drawn), step: "still" };
    else {
      const sheet = join(dir, `${row.key}.${row.view}.beside.${row.key}.png`);
      const beside = node("compare.mjs", ["--frame", still, "--key", row.key, "--view", row.view, "--out", sheet]);
      if (beside.status !== 0 || !existsSync(sheet)) result = { made: false, why: lastWords(beside), step: "compare" };
      else {
        result = { made: true, file: shown(sheet), bytes: statSync(sheet).size, kept: null, sheet };
      }
    }
    result.seconds = seconds();
    results.push({ ...row, ...result });
    console.log(`${row.key}, ${row.view}: ${result.made ? "drawn and set beside its picture" : "not drawn"} (${result.seconds.toFixed(1)} s)`);
  }
  // Kept only after the last drawing, so that every still and sheet is of the tree as it stood at the start.
  for (const r of results) {
    if (keepIn && r.made) {
      const kept = checkDestination(join(keepIn, keptName(r)));
      ffmpeg(["-i", r.sheet, "-frames:v", "1", "-q:v", "3", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact", kept]);
      const made = JSON.parse(readFileSync(`${r.sheet}.record.json`, "utf8"));
      writeJson(`${kept}.record.json`, { ...made, kept: { path: shown(kept), bytes: statSync(kept).size, sha256: sha256Of(kept), from: shown(r.sheet), fromSha256: sha256Of(r.sheet), how: "the sheet as a JPEG (ffmpeg -q:v 3), nothing else changed" }, still: { preset, seed: Number(seed), frame: Number(frame), tier: "film", format: r.format } });
      r.kept = shown(kept);
      r.keptBytes = statSync(kept).size;
    }
    delete r.sheet;
    console.log(keyImageLine(r, r));
  }
  const made = results.filter((r) => r.made).length;
  writeJson(join(dir, "keyimages.json"), await recordOf(import.meta.url, { what: "key images: one comparison image for each key of `keys`", preset, seed: Number(seed), frame: Number(frame), tier: "film", keptIn: keepIn ? shown(keepIn) : null, made, asked: results.length, results, last: keyImagesLast(results) }));
  console.log(`${keyImagesLast(results)} Record: ${shown(join(dir, "keyimages.json"))}.`);
  return made === results.length ? 0 : 1;
};

await main(import.meta.url, "Key images", USAGE, run);
