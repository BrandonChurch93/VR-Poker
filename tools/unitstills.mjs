#!/usr/bin/env node
// node tools/unitstills.mjs [--unit sal,room,...] [--preset hand.before-draw] [--seed n] [--frame i] [--tier film] [--format WxH] [--keep] [--nn N] [--plan]
// "one still of every unit, its fixed test view, beside its approved picture, with its number
// (`export.files.unitStill`)" (kit/08-BUILD-ORDER.md, Phase 7, Review stop 3). One command for the seven:
// for each unit, `npm run still` at its fixed test view, at the film tier ("A judged still is always made at the
// film tier") and at the size of the approved picture it sits beside; then `npm run compare` beside a copy of
// that picture; with --keep, `npm run keep` under export.files.unitStill. `shop` has no picture and is kept alone.
// A view the page does not name is NOT MADE, in the words `npm run still` refuses it with: no other view is
// drawn in its place. The number of a still is the critics' and Brandon's: this tool prints MADE, never PASS.
// --preset and --frame name the moment for every unit but one that has its own (tools/lib/unitstills-plan.mjs,
// MOMENT_OF: shop is taken at the preset show.things, frame 4). --tier other than film is A TRIAL of the cameras:
// it is said in every line and in the record, and --keep is refused with it (a kept still is a judged one).
// --format WxH is a trial's alone: a judged still has the size of the approved picture it sits beside.
// One drawing at a time. Exit 0 when every asked unit was made, 1 otherwise. --plan prints the rows and draws nothing.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { checkDestination } from "./sheet.mjs";
import { UsageError, main, parse, probe, safeInput, shown, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { unitStillPlan, unitStillLine } from "./lib/unitstills-plan.mjs";

export const USAGE = "Usage: node tools/unitstills.mjs [--unit UNIT,UNIT] [--preset NAME] [--seed N] [--frame I] [--tier TIER] [--format WxH] [--keep] [--nn N] [--plan] [--out DIR]";

const lastWords = (r) => {
  const lines = `${r.stderr || ""}\n${r.stdout || ""}`.split("\n").map((l) => l.trim()).filter(Boolean);
  return (lines.find((l) => /failed:|^Still failed|^Compare failed|^Keep failed/.test(l)) || lines[0] || `exit ${r.status}`).slice(0, 400);
};
const node = (file, args) => spawnSync(process.execPath, [at("tools", file), ...args], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });

const run = async (argv) => {
  const o = parse(argv, { valued: ["unit", "preset", "seed", "frame", "tier", "format", "nn", "out"], switches: ["keep", "plan"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const cfg = config();
  const only = o.unit ? String(o.unit).split(",").map((s) => s.trim()).filter(Boolean) : null;
  const preset = o.preset ?? "hand.before-draw";
  const seed = o.seed ?? String(cfg.seed);
  const frame = o.frame ?? "0";
  const tier = o.tier ?? "film";
  if (!cfg.tiers || !cfg.tiers[tier]) throw new UsageError(`No tier is named ${tier}. The tiers are ${Object.keys(cfg.tiers || {}).filter((k) => k !== "note").join(", ")}.`);
  const trial = tier !== "film";
  if (trial && o.keep) throw new UsageError(`A still at the tier ${tier} is a trial of the camera, not a judged still ("A judged still is always made at the film tier"): it is not kept. Leave out --keep or --tier.`);
  if (o.format && !trial) throw new UsageError("A judged still has the size of the approved picture it sits beside: --format goes with a trial's --tier alone.");
  if (o.format && !/^[1-9]\d*x[1-9]\d*$/.test(String(o.format))) throw new UsageError(`--format is WIDTHxHEIGHT, as 1280x720; got ${o.format}.`);
  let rows;
  try {
    rows = unitStillPlan(cfg, { only, preset, frame: Number(frame), sizeOf: (key) => { const v = probe(safeInput(at(cfg.keys[key].file)).readFrom).video; return v ? { width: v.width, height: v.height } : null; } });
  } catch (e) {
    throw new UsageError(e.message);
  }
  if (o.format) rows = rows.map((r) => ({ ...r, format: String(o.format) }));
  if (o.plan) {
    for (const r of rows) console.log(`${r.unit}: view ${r.view}, ${r.key ? `beside ${r.key}` : "alone"}, ${r.format}, preset ${r.preset}, frame ${r.frame}, tier ${tier}${trial ? " (a trial, not a judged still)" : ""}, kept as "${r.name}".`);
    return 0;
  }
  const dir = o.out ? join(root, o.out) : at("out", "work", "unitstills");
  // npm run still writes into a folder that is there: a first run has none yet.
  mkdirSync(checkDestination(dir), { recursive: true });
  const results = [];
  for (const row of rows) {
    const started = process.hrtime.bigint();
    const seconds = () => Number(process.hrtime.bigint() - started) / 1e9;
    const still = checkDestination(join(dir, `${row.unit}.${row.view}.s${seed}.f${row.frame}${trial ? `.${tier}` : ""}.png`));
    let result;
    const drawn = node("still.mjs", ["--view", row.view, "--preset", row.preset, "--seed", seed, "--frame", String(row.frame), "--tier", tier, "--format", row.format, "--out", still]);
    if (drawn.status !== 0 || !existsSync(still)) result = { made: false, why: lastWords(drawn), step: "still" };
    else {
      let file = still;
      if (row.key) {
        file = join(dir, `${row.unit}.${row.view}.beside.${row.key}${trial ? `.${tier}` : ""}.png`);
        const beside = node("compare.mjs", ["--frame", still, "--key", row.key, "--view", row.view, "--out", file]);
        if (beside.status !== 0 || !existsSync(file)) result = { made: false, why: lastWords(beside), step: "compare" };
      }
      if (!result && o.keep) {
        const kept = node("keep.mjs", ["--from", file, "--to", "out", "--key", "unitStill", "--fill", `Unit=${row.name}`, ...(o.nn ? ["--nn", o.nn] : [])]);
        const name = /^(?:Kept|Already kept)[^:]*: (.+)$/m.exec(kept.stdout || "");
        if (kept.status !== 0) result = { made: false, why: lastWords(kept), step: "keep" };
        else result = { made: true, file: shown(file), kept: name ? name[1].trim() : "(see out/)", bytes: statSync(file).size };
      }
      if (!result) result = { made: true, file: shown(file), kept: null, bytes: statSync(file).size };
    }
    result.seconds = seconds();
    results.push({ ...row, ...result });
    console.log(`${unitStillLine(row, result)}${trial ? ` TRIAL at the tier ${tier}: not a judged still.` : ""}`);
  }
  const made = results.filter((r) => r.made).length;
  writeJson(join(dir, "unitstills.json"), await recordOf(import.meta.url, { what: "unitstills", preset, seed: Number(seed), frame: Number(frame), tier, trial, kept: !!o.keep, made, asked: results.length, results }));
  console.log(`Unit stills: ${made} of ${results.length} made${made < results.length ? `; not made: ${results.filter((r) => !r.made).map((r) => r.unit).join(", ")}` : ""}. Record: ${shown(join(dir, "unitstills.json"))}.`);
  return made === results.length ? 0 : 1;
};

await main(import.meta.url, "Unit stills", USAGE, run);
