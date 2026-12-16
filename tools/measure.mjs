#!/usr/bin/env node
// npm run measure -- patches --frame FRAME.png --key V1 [--view NAME]
//                    stepping --take FILE.take.json [--tracks name,name] [--step puppet|face]
//                    site
//                    list
// Run it as: node tools/measure.mjs patches --frame out/work/stills/room.v1.png --key V1 --view room.v1
// The measures of kit/07-QUALITY-BAR.md, Measures, that a helper command can take: each a number with its
// record in out/work/measure/, kept apart from any reviewer's opinion.
//   patches   quality.measures.patchesPerView fixed patches of a frame against the same patches of an
//             approved picture (read from its copy): the colour distance of each, their mean and largest, how
//             much brighter the frame is, how even its light is. No pass line: it falls or holds from round
//             to round, and the command says which against the last record of the same view and picture.
//   stepping  every pose change of a man's tracks in a take lands on a step (clock.puppetStepHz, or
//             faces.stepHz with --step face) and so on a whole drawn frame. Pass line: no change off a step.
//   site      the shipped site against budgets.site and repo.hostedFileMaxMb, read from the record of
//             tools/hostcheck.mjs for this commit.
//   list      every measure of the table, the command that takes it, and whether it is built.
// Exit 0 when the number was taken (and its pass line, where it has one, is met), 1 otherwise, 2 for usage.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { UsageError, main, parse, rawRgb, safeInput, safeName, sha256Of, shown, recordOf, writeJson, config, at, mb } from "./lib/cli.mjs";
import { commit } from "./lib/paths.mjs";
import { checkDestination } from "./sheet.mjs";
import { patchMeasure, steppingOf, trendOf } from "./lib/measures.mjs";

export const USAGE = "Usage: node tools/measure.mjs patches --frame FRAME.png (--key KEY | --picture FILE) [--view NAME] | stepping --take FILE [--tracks a,b] [--step puppet|face] | site | list";

/** Every row of the Measures table, and who takes it. `built` false means no command takes it yet. */
export const MEASURES = [
  { measure: "Patches of each seat still against V1, V2 and V3", by: "node tools/measure.mjs patches", built: true },
  { measure: "Where things are against picture T; the men's heights against picture L", by: "needs the places of the table's things and the men's heights from the engine (the world of a take, the view men.lineup); not built", built: false },
  { measure: "Texture detail in the texels view", by: "needs the diagnostic view texels (kit/04-LOOK.md, section 9), which the page does not draw yet; not built", built: false },
  { measure: "The mouth and jaw on the mesh", by: "the face checks, npm run faces (not this command)", built: false },
  { measure: "The hands at every tick", by: "npm run hands (not this command)", built: false },
  { measure: "Scripted reaches", by: "npm run hands (not this command)", built: false },
  { measure: "Stepping", by: "node tools/measure.mjs stepping", built: true },
  { measure: "Captions over a scripted night", by: "npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989 (and --off for the capture switch), from the engine's caption boxes and faces' boxes", built: true },
  { measure: "Liquid", by: "a test over the world of a take, in tests/ (not this command)", built: false },
  { measure: "Cards", by: "the rule tests and npm run night (not this command)", built: true },
  { measure: "Frame time per tier", by: "npm run budget", built: true },
  { measure: "The shipped site", by: "node tools/measure.mjs site, from node tools/hostcheck.mjs", built: true },
  { measure: "Sound", by: "node tools/mix.mjs for a take's mix; npm run sound for kept files", built: true },
];

const dirOut = () => at("out", "work", "measure");

const patches = async (o) => {
  if (!o.frame) throw new UsageError("patches needs --frame FRAME.");
  if (!o.key === !o.picture) throw new UsageError("Give --key KEY or --picture FILE, one of the two.");
  const cfg = config();
  if (o.key && !cfg.keys[o.key]) throw new UsageError(`No approved picture has the key ${o.key}. The keys are ${Object.keys(cfg.keys).join(", ")}.`);
  const frame = safeInput(o.frame);
  if (frame.approved) throw new UsageError("--frame is a frame of the build, not an approved picture.");
  const picture = safeInput(o.key ? at(cfg.keys[o.key].file) : o.picture);
  const a = rawRgb(frame.readFrom);
  const b = rawRgb(picture.readFrom);
  const result = patchMeasure(a, b, cfg.quality.measures.patchesPerView);
  const view = o.view ?? basename(frame.path, extname(frame.path));
  const name = `patches.${safeName(view)}.${safeName(o.key ?? basename(picture.path, extname(picture.path)))}`;
  const file = checkDestination(o.out ? resolve(o.out) : join(dirOut(), `${name}.json`));
  let before = null;
  try {
    before = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    before = null;
  }
  const trend = trendOf(result.meanDeltaE, before?.result?.meanDeltaE);
  const sameShape = Math.abs(a.width / a.height - b.width / b.height) < 0.01;
  const record = await recordOf(import.meta.url, {
    what: "measure.patches", view, key: o.key ?? null, passLine: null,
    frame: { path: frame.path, sha256: sha256Of(frame.readFrom), width: a.width, height: a.height },
    picture: { path: picture.path, readFrom: picture.readFrom, sha256: sha256Of(picture.readFrom), width: b.width, height: b.height },
    sameShape, colour: "mean of each patch in linear light, then CIE L*a*b* (D65); distance CIE 1976",
    result, trend, before: before ? { made: before.made, commit: before.commit, frameSha256: before.frame?.sha256, meanDeltaE: before.result?.meanDeltaE, maxDeltaE: before.result?.maxDeltaE } : null,
  });
  writeJson(file, record);
  appendFileSync(checkDestination(file.replace(/\.json$/, ".history.jsonl")), JSON.stringify({ made: record.made, commit: record.commit, frameSha256: record.frame.sha256, meanDeltaE: result.meanDeltaE, maxDeltaE: result.maxDeltaE, meanLighter: result.meanLighter, lightSpread: result.lightSpread, trend }) + "\n");
  console.log(`Patches, ${view} against ${o.key ?? shown(picture.path)}: ${result.count} patches, mean distance ${result.meanDeltaE}, largest ${result.maxDeltaE} (patch ${result.worst}); the frame is ${Math.abs(result.meanLighter)} L* ${result.meanLighter >= 0 ? "lighter" : "darker"}; spread of light ${result.lightSpread.frame} in the frame, ${result.lightSpread.picture} in the picture.`);
  console.log(trend.word === "first" ? "No earlier record of this measure: this is the first." : `Against the last record (${before.made}, commit ${before.commit}): ${trend.word}${trend.word === "held" ? "" : ` by ${Math.abs(trend.change)}`}${trend.word === "rose" ? ". A rise is explained in the log" : ""}.`);
  if (!sameShape) console.log(`NOTE  the frame (${a.width}x${a.height}) and the picture (${b.width}x${b.height}) are not the same shape: the patches are the same parts of each, not the same places in the room.`);
  console.log(`Record: ${shown(file)}`);
  return 0;
};

const stepping = async (o) => {
  if (!o.take) throw new UsageError("stepping needs --take FILE.");
  if (o.step && !["puppet", "face"].includes(o.step)) throw new UsageError(`--step is puppet or face, not ${o.step}.`);
  const file = resolve(o.take);
  if (!existsSync(file)) throw new Error(`Take not found: ${o.take}`);
  const take = JSON.parse(readFileSync(file, "utf8"));
  const world = take.format === "vr-poker-world-take";
  if ((take.format !== "vr-poker-take" && !world) || !take.clock || (!world && !take.tracks)) throw new Error("Not a take this command can read.");
  // A take of the game keeps what each man is doing when it changes (slices.men), not his pose at each tick:
  // there is no pose to read until the men's systems write one, so it is not measured, and says so.
  if (world) take.tracks = take.tracks ?? {};
  const hz = o.step === "face" ? take.clock.faceStepHz : take.clock.puppetStepHz;
  const per = take.clock.tickHz / hz;
  const perFrame = take.clock.tickHz / take.clock.captureFps;
  const men = /(^|[.:_-])(sal|vince|donnie|men)([.:_-]|$)/i;
  const names = o.tracks ? o.tracks.split(",").map((s) => s.trim()).filter(Boolean) : Object.keys(take.tracks).filter((n) => men.test(n));
  for (const n of names) if (!take.tracks[n]) throw new UsageError(`The take has no track ${n}. Its tracks are ${Object.keys(take.tracks).join(", ")}.`);
  const tracks = names.map((n) => ({ track: n, ...steppingOf(take.tracks[n], per) }));
  const measured = tracks.length > 0;
  const pass = measured ? tracks.every((t) => t.pass) && Number.isInteger(per / perFrame) : null;
  const out = join(dirOut(), `stepping.${safeName(basename(file).replace(/\.take\.json$/, ""))}.${o.step ?? "puppet"}.json`);
  writeJson(out, await recordOf(import.meta.url, { what: "measure.stepping", passLine: "every pose change of a man lands on a whole drawn frame (clock.note)", take: { file: shown(file), sha256: sha256Of(file), format: take.format, preset: take.preset, seed: take.seed, ticks: take.ticks }, clock: take.clock, step: o.step ?? "puppet", stepHz: hz, ticksPerStep: per, ticksPerFrame: perFrame, measured, pass, tracks }));
  if (!measured) console.log(world ? `NOT MEASURED  stepping: the take ${shown(file)} is a take of the game, which keeps what each man is doing and not his pose at each tick; there is no pose change to read yet.` : `NOT MEASURED  stepping: the take ${shown(file)} holds no track of a man (its tracks: ${Object.keys(take.tracks).join(", ")}). Name tracks with --tracks.`);
  for (const t of tracks) console.log(`${t.pass ? "PASS" : "FAIL"}  stepping, ${t.track}: ${t.changes} pose changes in ${t.ticks} ticks, ${t.offStep} off a step of ${per} ticks (${hz} a second)${t.offStep ? `, first at ticks ${t.firstOffStepTicks.join(", ")}` : ""}`);
  console.log(`Record: ${shown(out)}`);
  return pass === false ? 1 : 0;
};

const site = async () => {
  const cfg = config();
  const file = join(at("out", "work", "hostcheck"), "hostcheck.json");
  if (!existsSync(file)) throw new Error("No record of the shipped site: run node tools/hostcheck.mjs first.");
  const h = JSON.parse(readFileSync(file, "utf8"));
  const fresh = String(h.commit).replace("+changes", "") === commit();
  const b = cfg.budgets.site;
  const largest = h.largest?.[0];
  const numbers = { totalMb: h.totalBytes / 1e6, largestFileMb: largest ? largest.bytes / 1e6 : null, firstLoadMb: h.firstLoad ? h.firstLoad.bytes / 1e6 : null, files: h.files };
  const pass = !!h.pass && !!h.cleanBuild && fresh && numbers.totalMb <= b.totalMb && numbers.largestFileMb !== null && numbers.largestFileMb <= Math.min(b.largestFileMb, cfg.repo.hostedFileMaxMb) && numbers.firstLoadMb !== null && numbers.firstLoadMb <= b.firstLoadMb;
  const out = writeJson(join(dirOut(), "site.json"), await recordOf(import.meta.url, { what: "measure.site", passLine: "budgets.site, repo.hostedFileMaxMb", budgets: b, hostedFileMaxMb: cfg.repo.hostedFileMaxMb, numbers, pass, from: { file: shown(file), made: h.made, commit: h.commit, pass: h.pass, cleanBuild: !!h.cleanBuild, ofThisCommit: fresh } }));
  console.log(`${pass ? "PASS" : "FAIL"}  the shipped site: ${h.files} files, ${mb(h.totalBytes)} of ${b.totalMb} MB; largest ${largest ? `${largest.file} ${mb(largest.bytes)}` : "none"} of ${cfg.repo.hostedFileMaxMb} MB; first load ${h.firstLoad ? mb(h.firstLoad.bytes) : "not measured"} of ${b.firstLoadMb} MB`);
  if (!fresh) console.log(`FAIL  the record is of commit ${h.commit}, and the repo is at ${commit()}: run node tools/hostcheck.mjs again.`);
  if (!h.cleanBuild) console.log("FAIL  the record is not of a clean build: run node tools/hostcheck.mjs without --skip-build.");
  console.log(`Record: ${shown(out)}`);
  return pass ? 0 : 1;
};

const run = async (argv) => {
  const [which, ...rest] = argv;
  const o = parse(rest, { valued: ["frame", "key", "picture", "view", "out", "take", "tracks", "step"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  if (which === "patches") return patches(o);
  if (which === "stepping") return stepping(o);
  if (which === "site") return site();
  if (which === "list") {
    for (const m of MEASURES) console.log(`${m.built ? "BUILT    " : "NOT BUILT"}  ${m.measure}: ${m.by}`);
    return 0;
  }
  throw new UsageError(which ? `No measure is named ${which}.` : "Name a measure: patches, stepping, site or list.");
};

await main(import.meta.url, "Measure", USAGE, run);
