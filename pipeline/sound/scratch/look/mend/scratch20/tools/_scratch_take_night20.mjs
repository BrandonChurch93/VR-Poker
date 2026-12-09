#!/usr/bin/env node
// SCRATCH, never committed: a take with one row said on request at the preset's start (the take's own `line`, the
// door the address's `line` uses: src/capture/worldtake.ts). node tools/_scratch_take_line.mjs <row> [ticks] [preset]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { openPage, now, seconds, writeRecord } from "./lib/page.mjs";
import { root, config, workDir } from "./lib/paths.mjs";
const cfg = config();
const seed = Number(process.argv[2]), ticks = Number(process.argv[3]), preset = "night.first", line = null;
const started = now();
const { page, close, consoleLines } = await openPage({ width: 64, height: 36, tier: "rough", seed, query: { preset } });
let code = 0;
try {
  const made = await page.evaluate(({ preset, seed, line, ticks }) => window.vrPoker.makeTake({ preset, seed, ticks, autoplay: true }), { preset, seed, line, ticks });
  const out = join(workDir("takes"), `night20.${preset}.s${seed}.t${ticks}.take.json`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, made.text);
  writeRecord(out, { what: "take", preset, seed, line, ticks: made.ticks, bytes: made.bytes, takeSha256: made.sha256 });
  console.log(`Take: ${relative(root, out)}; ${made.ticks} ticks, ${made.bytes} characters, ${seconds(started).toFixed(1)} s; sha256 ${made.sha256}`);
  for (const l of consoleLines.filter((l) => /VR Poker:/.test(l)).slice(-4)) console.log("  page " + l.slice(0, 200));
} catch (e) { code = 1; console.error(`Take failed: ${e.message}`); for (const l of consoleLines.slice(-12)) console.error("  page " + l); } finally { await close(); }
process.exit(code);
