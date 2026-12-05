// HOW A NIGHT'S LAST SECONDS ARE RENDERED, AND HOW THE PAGE ENDS THEM (the lead's job 4 (c), Dec 2, 2026).
//
//   node src/sound/testing/nightend.mjs [--take out/work/takes/night.first.s2.take.json] [--last 2] [--step 10]
//
// It reads a night's take kept by `npm run sound:nightguard -- --seeds N --keep-take` and renders it twice in the
// browser's own graph, offline, with the guard as the page has it:
//   AS THE TOOLS RENDER IT TODAY: the take to its last tick (the night's end and 120 ticks more) and one second
//     of tail. Nobody stands up: the render stops with whatever still sounds.
//   AS THE PAGE ENDS IT when the player stands up on the night's last tick: `player.standUp()` (src/sound/player.ts),
//     the master closed over TUNING.stopFadeSeconds.
// For each it gives the level in steps of --step ms over the last --last seconds before the night's end and after
// it, and where the street's siren stands on the night's last tick. It changes nothing and plays nothing.
// The level of a step: the root mean square of the two sides' samples in the step, in dB against full scale.
// Its first line says how the take's lines were timed (the manager's call M100). It makes no take; it reads one.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
import { takeTimed } from "./taketimed.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const takeFile = resolve(flag("take", join(root, "out/work/takes/night.first.s2.take.json")));
const lastSeconds = Number(flag("last", 2));
const stepMs = Number(flag("step", 10));
const SIREN = "street.siren_pass";
if (!existsSync(takeFile)) {
  console.error(`No take at ${takeFile}. Make it first: npm run sound:nightguard -- --seeds 2 --take-only`);
  process.exit(2);
}
const timed = takeTimed(takeFile);
console.log(timed.said);
const started = Date.now();
const take = JSON.parse(readFileSync(takeFile, "utf8"));
const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const endT = take.endedAt ?? take.ticks; // the night's last tick, counted from the take's start
const endTick = take.startTick + endT;
const dbOf = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const fmt = (db) => (Number.isFinite(db) ? db.toFixed(2) : "nothing (every sample 0)");

/** The siren's rows of the night: each start, how far into its file the night's end finds it, and its last place. */
const sirens = (hz) => {
  const starts = take.sound.filter((r) => r.id === SIREN && r.action === "play");
  const seconds = manifest.record?.sfx?.find((r) => r.id === SIREN)?.seconds ?? null;
  return starts.map((r) => {
    const moves = take.sound.filter((m) => m.key === r.key && m.tick >= r.tick && m.tick <= endTick && m.at);
    const lastMove = moves[moves.length - 1] ?? r;
    const into = (endTick - r.tick) / hz;
    return { startTick: r.tick, fileSeconds: seconds, secondsIntoItAtTheNightsEnd: into, soundsAtTheNightsEnd: seconds !== null && into >= 0 && into < seconds, lastPlace: lastMove.at, lastPlaceTick: lastMove.tick, moves: moves.length };
  });
};

const dir = mkdtempSync(join(tmpdir(), "sound-nightend-"));
let code = 0;
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(root, "public"), dirname(takeFile)]);
  const { browser, page } = await launch({ width: 320, height: 200 });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
    if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again.");
    const hz = await page.evaluate(() => soundOffline.tickHz);
    const tuning = await page.evaluate(() => soundOffline.tuning);
    const readOne = async (name, options) => {
      const a = await page.evaluate(([t, o]) => soundOffline.renderTake(t, "audio/manifest.json", o), [basename(takeFile), { room: true, guard: true, ...options }]);
      const rate = a.frames / a.seconds;
      const endFrame = Math.round((endT / hz) * rate);
      const from = Math.max(0, endFrame - Math.round(lastSeconds * rate));
      const count = a.frames - from;
      const sides = [];
      for (let ch = 0; ch < 2; ch++) {
        const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, count]), "base64");
        sides.push(new Float32Array(b.buffer, b.byteOffset, b.length / 4));
      }
      const n = Math.round((stepMs / 1000) * rate);
      const steps = [];
      for (let i = 0; i + n <= count; i += n) {
        let sum = 0;
        let top = 0;
        for (let j = i; j < i + n; j++) for (const x of sides) {
          sum += x[j] * x[j];
          if (Math.abs(x[j]) > top) top = Math.abs(x[j]);
        }
        steps.push({ msFromTheNightsEnd: Math.round(((from + i - endFrame) / rate) * 1000), levelDb: dbOf(Math.sqrt(sum / (2 * n))), highestSampleDb: dbOf(top) });
      }
      // The last sample that is not 0, counted from the night's end.
      let lastNot = -1;
      for (let j = count - 1; j >= 0 && lastNot < 0; j--) if (sides[0][j] !== 0 || sides[1][j] !== 0) lastNot = j;
      const lastSoundMs = lastNot < 0 ? null : ((from + lastNot - endFrame) / rate) * 1000;
      const before = steps.filter((s) => s.msFromTheNightsEnd < 0);
      const after = steps.filter((s) => s.msFromTheNightsEnd >= 0);
      const mean = (list) => dbOf(Math.sqrt(list.reduce((sum, s) => sum + 10 ** (s.levelDb / 10), 0) / Math.max(1, list.length)));
      return { name, frames: a.frames, rate, renderSeconds: a.seconds, nightsEndSeconds: endT / hz, secondsRenderedAfterTheNightsEnd: (a.frames - endFrame) / rate, levelOverTheLastSecondsDb: mean(before), lowestStepBeforeDb: Math.min(...before.map((s) => s.levelDb)), highestStepBeforeDb: Math.max(...before.map((s) => s.levelDb)), lastStepOfTheRender: steps[steps.length - 1], lastSampleNotZeroMsAfterTheNightsEnd: lastSoundMs, renderEndsMsAfterTheNightsEnd: ((a.frames - endFrame) / rate) * 1000, firstStepWithNothingMs: after.find((s) => !Number.isFinite(s.levelDb))?.msFromTheNightsEnd ?? null, firstStepUnderMinus90Ms: after.find((s) => s.levelDb < -90)?.msFromTheNightsEnd ?? null, steps };
    };
    const asTools = await readOne("as the tools render it today (nobody stands up)", {});
    const asPage = await readOne("as the page ends it (the player stands up on the night's last tick)", { standUpAtTick: endT });
    const record = { what: "The last seconds of a night in the offline render, two ways (src/sound/testing/nightend.mjs).", take: basename(takeFile), preset: take.preset, seed: take.seed, linesTimed: timed.linesTimed, linesTimedFromList: timed.linesTimedFromList, lines: timed.lines, startTick: take.startTick, nightsLastTick: endTick, ticksOfTheTake: take.ticks, tickHz: hz, stopFadeSeconds: tuning.stopFadeSeconds, stepMs, sirens: sirens(hz), asTools, asPage };
    const outDir = join(root, "out/work/sound");
    mkdirSync(outDir, { recursive: true });
    const outFile = join(outDir, `nightend.s${take.seed}${timed.linesTimed === "silent lengths" ? ".silent" : ""}.json`);
    writeFileSync(outFile, JSON.stringify(record, null, 1));
    console.log(`NIGHT OF SEED ${take.seed}, ${String(timed.linesTimed).toUpperCase()}: the night's last tick is ${endTick} (${(endT / hz).toFixed(3)} s after the take's start); the take holds ${take.ticks - endT} ticks more.`);
    for (const s of record.sirens) console.log(`  ${SIREN} started on tick ${s.startTick}; its file lasts ${s.fileSeconds} s; the night's end is ${s.secondsIntoItAtTheNightsEnd.toFixed(3)} s into it (${s.soundsAtTheNightsEnd ? "it sounds at the end" : "it is over by then"}); its last place ${JSON.stringify(s.lastPlace)} written on tick ${s.lastPlaceTick} (${s.moves} rows of its key).`);
    for (const r of [asTools, asPage]) {
      console.log(`${r.name.toUpperCase()}:`);
      console.log(`  level over the last ${lastSeconds} s before the night's end: ${fmt(r.levelOverTheLastSecondsDb)} dB; its ${stepMs} ms steps run from ${fmt(r.lowestStepBeforeDb)} to ${fmt(r.highestStepBeforeDb)} dB.`);
      console.log(`  the render goes on ${r.renderEndsMsAfterTheNightsEnd.toFixed(1)} ms after the night's end; its last sample that is not 0 stands ${r.lastSampleNotZeroMsAfterTheNightsEnd === null ? "nowhere" : `${r.lastSampleNotZeroMsAfterTheNightsEnd.toFixed(2)} ms after the night's end`}; its last ${stepMs} ms step holds ${fmt(r.lastStepOfTheRender.levelDb)} dB.`);
      console.log(`  first step after the night's end under -90 dB: ${r.firstStepUnderMinus90Ms === null ? "none" : `${r.firstStepUnderMinus90Ms} ms`}; first step with every sample 0: ${r.firstStepWithNothingMs === null ? "none" : `${r.firstStepWithNothingMs} ms`}.`);
      const near = r.steps.filter((s) => s.msFromTheNightsEnd >= -50 && s.msFromTheNightsEnd < 120);
      console.log(`  steps from 50 ms before the night's end to 120 ms after (ms: dB): ${near.map((s) => `${s.msFromTheNightsEnd}: ${fmt(s.levelDb)}`).join("; ")}`);
    }
    console.log(`Record: ${outFile} (every step of both renders). ${((Date.now() - started) / 1000).toFixed(0)} s.`);
  } finally {
    await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]);
    await served.close();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  code = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
