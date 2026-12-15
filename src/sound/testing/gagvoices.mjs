#!/usr/bin/env node
// node src/sound/testing/gagvoices.mjs [--gags name,name]
// THE VOICES OVER THE REST, IN THE SHOP'S GAGS. kit/12-SOUND.md, section 8: "in any stretch with a voice, the
// voice at least mix.voiceOverRestMinDb above everything else together". The repo's own tool for it is the
// offline mix (tools/mix.mjs --shipped: the files the page fetches, the game's own levels and its duck under a
// voice), and it had been run on review.hand alone. This runs it on each of the shop's gags (src/shop/gags.ts),
// where the loudest things of the game sound in the player's own hand, and reads each line's number from the
// mix's record (stats.lines[].overRestDb: the line over everything else, over its whole length).
// The takes are made in Node with the list read (gagpeaks.mjs --take-only); one mix at a time; no browser.
// A line that is still sounding at the take's last tick is cut by the take and is named apart: its number is of
// its first ticks only and faults nothing.
// Nobody in the build can hear: the answer is numbers. It goes to out/work/sound/gagvoices.json.
// Exit 0: every whole line stands the rule's number over the rest. Exit 1: one or more do not. Exit 2: failed.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const started = Date.now();
const secs = () => ((Date.now() - started) / 1000).toFixed(0);
const dir = mkdtempSync(join(tmpdir(), "sound-gagvoices-"));
const FLOOR_MB = 1000;
const freeMb = () => Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))?.[1] ?? Infinity) / 1024;
const run = (args) => spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });

let code = 0;
try {
  const asked = flag("gags", null);
  const took = run([join(root, "src/sound/testing/gagpeaks.mjs"), "--take-only", "--takes-dir", dir, ...(asked ? ["--gags", asked] : [])]);
  if (took.status !== 0) throw new Error(`The takes were not made: ${(took.stderr || took.stdout || "").trim().split("\n").pop()}`);
  console.log(took.stdout.trim().split("\n")[0]);
  const names = readdirSync(dir).filter((f) => f.endsWith(".take.json")).map((f) => f.replace(/\.take\.json$/, "")).sort();
  const rows = [];
  let minDb = null;
  for (const name of names) {
    if (freeMb() < FLOOR_MB) throw new Error(`Under ${FLOOR_MB} MB of free memory before ${name}: stopped.`);
    const takeFile = join(dir, `${name}.take.json`);
    const wav = join(dir, `${name}.wav`);
    const mixed = run([join(root, "tools/mix.mjs"), "--take", takeFile, "--shipped", "--out", wav]);
    if (mixed.status !== 0) throw new Error(`The mix of ${name} ended ${mixed.status}: ${(mixed.stderr || mixed.stdout || "").trim().split("\n").pop()}`);
    const record = JSON.parse(readFileSync(`${wav}.record.json`, "utf8"));
    const take = JSON.parse(readFileSync(takeFile, "utf8"));
    rmSync(wav, { force: true });
    rmSync(`${wav}.record.json`, { force: true });
    rmSync(takeFile, { force: true });
    minDb = record.mix.voiceOverRestMinDb;
    const hz = take.clock.tickHz;
    const lines = (record.stats.lines ?? []).filter((l) => typeof l.overRestDb === "number").map((l) => ({
      id: l.id, tick: l.tick, toTick: Math.round(l.toSeconds * hz), overRestDb: l.overRestDb, overPlainDb: typeof l.overPlainDb === "number" ? Number(l.overPlainDb.toFixed(2)) : null, lowestBlock: l.lowestBlock ?? null,
      cutByTheTake: Math.round(l.toSeconds * hz) >= take.ticks,
    }));
    // What else sounded in a short line's stretch: every play row that is no line, no bed and not the fan's tick, from one second before it.
    const during = (l) => [...new Set(take.sound.filter((e) => e.action === "play" && e.kind !== "line" && !/^bed\.|^fan\./.test(e.id) && ((e.tick >= l.tick - hz && e.tick <= l.toTick) || (e.loop && e.tick <= l.toTick))).map((e) => `${e.id}${e.loop ? " (loop)" : ""} at gain ${e.gain}`))];
    const short = lines.filter((l) => !l.cutByTheTake && l.overRestDb < minDb).map((l) => ({ ...l, sounding: during(l) }));
    rows.push({ gag: name, preset: take.preset, ticks: take.ticks, lines: lines.length, whole: lines.filter((l) => !l.cutByTheTake).length, cut: lines.filter((l) => l.cutByTheTake).map((l) => `${l.id} ${l.overRestDb}`), short, voiceOverRestDb: record.stats.voiceOverRestDb ?? null, truePeakDb: record.stats.truePeakDb ?? null, lufs: record.stats.lufs ?? null, checks: record.checks, played: record.stats.played ?? null, skipped: record.stats.skipped ?? null });
    if (rows.length % 25 === 0) console.log(`  ${rows.length} of ${names.length} gags mixed, ${secs()} s`);
  }
  const sum = (f) => rows.reduce((t, r) => t + f(r), 0);
  const shortGags = rows.filter((r) => r.short.length);
  const answer = {
    what: "each of the shop's gags, a whole night of its preset run in Node with the list read, mixed by tools/mix.mjs --shipped; each line's level over everything else, over its whole length",
    rule: `kit/12-SOUND.md, section 8: the voice at least mix.voiceOverRestMinDb (${minDb} dB) above everything else together`,
    gags: rows.length, lines: sum((r) => r.lines), wholeLines: sum((r) => r.whole), linesCutByTheTake: sum((r) => r.cut.length), shortLines: sum((r) => r.short.length), shortGags: shortGags.map((r) => r.gag),
    otherChecksNotTrue: rows.filter((r) => r.checks?.truePeak !== true || r.checks?.program !== true || r.checks?.songsAfterBand !== true).map((r) => r.gag),
    rows,
    note: "MEASURED. Nobody in the build can hear. A headset: UNKNOWN. The levels are starting numbers that Brandon's ear settles (kit/12, section 8).",
  };
  mkdirSync(join(root, "out/work/sound"), { recursive: true });
  const out = join(root, "out/work/sound/gagvoices.json");
  writeFileSync(out, JSON.stringify(answer, null, 1) + "\n");
  console.log(`${rows.length} gags, ${answer.lines} lines: ${answer.wholeLines} whole, ${answer.linesCutByTheTake} still sounding at the take's last tick (named apart, they fault nothing).`);
  console.log(`${answer.wholeLines - answer.shortLines} of ${answer.wholeLines} whole lines stand ${minDb} dB or more over everything else; ${answer.shortLines} do not, in ${shortGags.length} gags:`);
  for (const r of shortGags) for (const l of r.short) console.log(`  ${l.overRestDb.toFixed(2)} dB  ${l.id}  ticks ${l.tick} to ${l.toTick}  ${r.gag}  (over the plain sounds alone ${l.overPlainDb ?? "none"} dB; sounding: ${l.sounding.join(", ") || "nothing but beds and the radio"})`);
  console.log(`The mix's other checks (true peak, program level, songs after the band) not true in: ${answer.otherChecksNotTrue.length ? answer.otherChecksNotTrue.join(", ") : "none"}.`);
  console.log(`Record: ${out.replace(`${root}/`, "")}. ${secs()} s.`);
  code = answer.shortLines || answer.otherChecksNotTrue.length ? 1 : 0;
} catch (e) {
  console.error(`The measure failed: ${e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
