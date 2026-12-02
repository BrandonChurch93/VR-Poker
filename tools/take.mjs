#!/usr/bin/env node
// npm run take -- [--preset p] [--seed n] [--out file.take.json]
// A take from a preset, a seed and the preset's hand script: the game is run through once without
// drawing and what every drawn thing needs at every tick is written down (kit/05-ARCHITECTURE.md,
// Determinism). Takes go to out/work/takes/ and are never committed.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { args, openPage, now, seconds, writeRecord } from "./lib/page.mjs";
import { root, config, workDir } from "./lib/paths.mjs";

const a = args();
const cfg = config();
const preset = a.flag("preset", "phase0.throw");
const seed = Number(a.flag("seed", cfg.seed));
const started = now();
const { page, close, consoleLines } = await openPage({ width: 64, height: 36, tier: "rough", seed, query: { preset } });
let code = 0;
try {
  const made = await page.evaluate(({ preset, seed }) => window.vrPoker.makeTake({ preset, seed }), { preset, seed });
  const used = JSON.parse(made.text);
  const out = a.flag("out") ? resolve(a.flag("out")) : join(workDir("takes"), `${used.preset}.s${used.seed}.take.json`);
  mkdirSync(dirname(out), { recursive: true }); // --out may name a folder that is not there yet
  writeFileSync(out, made.text);
  writeRecord(out, { what: "take", preset: used.preset, seed: used.seed, ticks: made.ticks, bytes: made.bytes, takeSha256: made.sha256 });
  console.log(`Take: ${relative(root, out)}`);
  console.log(`Preset ${used.preset}, seed ${used.seed}, ${made.ticks} ticks, ${made.bytes.toLocaleString("en-US")} characters, made in ${seconds(started).toFixed(1)} s with the page load.`);
  console.log(`sha256 ${made.sha256}`);
  if (used.preset !== preset) console.log(`Asked for preset ${preset}, which does not exist; the page used ${used.preset}.`);
} catch (e) {
  code = 1;
  console.error(`Take failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
