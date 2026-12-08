#!/usr/bin/env node
// SCRATCH, never committed: the take of tools/take.mjs with one script row that hands the game's own
// door ({do:"thing"}) the talk's name `peanut.in_glass` one second after sitting down on a later night.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { openPage, now, seconds, writeRecord } from "./lib/page.mjs";
import { root, config, workDir } from "./lib/paths.mjs";
const cfg = config();
const preset = "night.later", seed = cfg.seed, ticks = Number(process.argv[2] ?? 2700);
const script = [{ tick: 60, moves: [{ do: "thing", name: "peanut.in_glass", man: "Sal" }] }];
const started = now();
const { page, close, consoleLines } = await openPage({ width: 64, height: 36, tier: "rough", seed, query: { preset } });
let code = 0;
try {
  const made = await page.evaluate(({ preset, seed, script, ticks }) => window.vrPoker.makeTake({ preset, seed, script, ticks }), { preset, seed, script, ticks });
  const out = join(workDir("takes"), `peanut.in_glass.s${seed}.take.json`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, made.text);
  writeRecord(out, { what: "take", preset, seed, ticks: made.ticks, bytes: made.bytes, takeSha256: made.sha256, script });
  console.log(`Take: ${relative(root, out)}; ${made.ticks} ticks, ${made.bytes} characters, ${seconds(started).toFixed(1)} s; sha256 ${made.sha256}`);
} catch (e) { code = 1; console.error(`Take failed: ${e.message}`); for (const l of consoleLines.slice(-12)) console.error("  page " + l); } finally { await close(); }
process.exit(code);
