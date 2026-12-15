#!/usr/bin/env node
// node tools/unitstills.mjs [--unit sal,room,...] [--preset hand.before-draw] [--seed n] [--frame i] [--keep] [--nn N] [--plan]
// "one still of every unit, its fixed test view, beside its approved picture, with its number
// (`export.files.unitStill`)" (kit/08-BUILD-ORDER.md, Phase 7, Review stop 3). One command for the seven:
// for each unit, `npm run still` at its fixed test view, at the film tier ("A judged still is always made at the
// film tier") and at the size of the approved picture it sits beside; then `npm run compare` beside a copy of
// that picture; with --keep, `npm run keep` under export.files.unitStill. `shop` has no picture and is kept alone.
// A view the page does not name is NOT MADE, in the words `npm run still` refuses it with: no other view is
// drawn in its place. The number of a still is the critics' and Brandon's: this tool prints MADE, never PASS.
// One drawing at a time. Exit 0 when every asked unit was made, 1 otherwise. --plan prints the rows and draws nothing.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { UsageError, main, parse, probe, safeInput, shown, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { unitStillPlan, unitStillLine } from "./lib/unitstills-plan.mjs";

export const USAGE = "Usage: node tools/unitstills.mjs [--unit UNIT,UNIT] [--preset NAME] [--seed N] [--frame I] [--keep] [--nn N] [--plan] [--out DIR]";

const lastWords = (r) => {
  const lines = `${r.stderr || ""}\n${r.stdout || ""}`.split("\n").map((l) => l.trim()).filter(Boolean);
  return (lines.find((l) => /failed:|^Still failed|^Compare failed|^Keep failed/.test(l)) || lines[0] || `exit ${r.status}`).slice(0, 400);
};
const node = (file, args) => spawnSync(process.execPath, [at("tools", file), ...args], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });

const run = async (argv) => {
  const o = parse(argv, { valued: ["unit", "preset", "seed", "frame", "nn", "out"], switches: ["keep", "plan"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const cfg = config();
  const only = o.unit ? String(o.unit).split(",").map((s) => s.trim()).filter(Boolean) : null;
  let rows;
  try {
    rows = unitStillPlan(cfg, { only, sizeOf: (key) => { const v = probe(safeInput(at(cfg.keys[key].file)).readFrom).video; return v ? { width: v.width, height: v.height } : null; } });
  } catch (e) {
    throw new UsageError(e.message);
  }
  const preset = o.preset ?? "hand.before-draw";
  const seed = o.seed ?? String(cfg.seed);
  const frame = o.frame ?? "0";
  if (o.plan) {
    for (const r of rows) console.log(`${r.unit}: view ${r.view}, ${r.key ? `beside ${r.key}` : "alone"}, ${r.format}, tier film, kept as "${r.name}".`);
    return 0;
  }
  const dir = o.out ? join(root, o.out) : at("out", "work", "unitstills");
  // npm run still writes into a folder that is there: a first run has none yet.
  mkdirSync(dir, { recursive: true });
  const results = [];
  for (const row of rows) {
    const started = process.hrtime.bigint();
    const seconds = () => Number(process.hrtime.bigint() - started) / 1e9;
    const still = join(dir, `${row.unit}.${row.view}.s${seed}.f${frame}.png`);
    let result;
    const drawn = node("still.mjs", ["--view", row.view, "--preset", preset, "--seed", seed, "--frame", frame, "--tier", "film", "--format", row.format, "--out", still]);
    if (drawn.status !== 0 || !existsSync(still)) result = { made: false, why: lastWords(drawn), step: "still" };
    else {
      let file = still;
      if (row.key) {
        file = join(dir, `${row.unit}.${row.view}.beside.${row.key}.png`);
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
    console.log(unitStillLine(row, result));
  }
  const made = results.filter((r) => r.made).length;
  writeJson(join(dir, "unitstills.json"), await recordOf(import.meta.url, { what: "unitstills", preset, seed: Number(seed), frame: Number(frame), tier: "film", kept: !!o.keep, made, asked: results.length, results }));
  console.log(`Unit stills: ${made} of ${results.length} made${made < results.length ? `; not made: ${results.filter((r) => !r.made).map((r) => r.unit).join(", ")}` : ""}. Record: ${shown(join(dir, "unitstills.json"))}.`);
  return made === results.length ? 0 : 1;
};

await main(import.meta.url, "Unit stills", USAGE, run);
