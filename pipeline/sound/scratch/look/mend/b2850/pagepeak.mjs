#!/usr/bin/env node
// npm run sound:takepeak -- [--take FILE.take.json] [--base DIR] [--no-room] [--no-guard] [--guard curve|limiter] [--stand-up]
// The peak of the live mix over a take, as the live player's own graph sums it: the take's sound
// rows go through the real player (src/sound/player.ts) on the browser's own graph, rendered offline
// in the build's headless browser (src/sound/testing/offline.ts), and the true peak of the samples is
// read with the mixer's own measure (truePeakDb of tools/lib/mixer.mjs).
// WHAT IT FAULTS (exit 1; the manager's call M41, the lead's ruling of 2:32 PM MT, Dec 2, 2026):
// with the page's guard, a true peak over the page's limit (TUNING.pageTruePeakMaxDb, -0.1 dB,
// point 3) or a sample over mix.truePeakMaxDb by more than a hair (TUNING.pageSampleHairDb, point 4
// and B199). The true peak is still printed beside mix.truePeakMaxDb (-1 dB), the take's and the
// finished video's number; over it on the page is no fault. With --no-guard or --guard curve|limiter
// it is a measure of that guard and faults as before: a true peak over mix.truePeakMaxDb.
// The rule is takepeakVerdict of peaks.mjs (tests/livesound.peaks.test.ts).
// --base DIR reads the list and the files of another tree (DIR/public/audio).
// Every file is loaded before the render starts. A row whose id the list does not hold is silent and
// is named. Nobody in the build can hear: the answer is numbers. It goes to out/work/sound/.
// Make the take first: npm run take -- --preset hand.whole
// HOW THE TAKE'S LINES WERE TIMED (M100): this tool makes no take, it reads one. Its first line and its
// record say how that take's lines were timed (taketimed.mjs): a take of npm run take is the page's, the
// list read; a take of sound:nightguard says it itself.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { build } from "/home/user/workspace/VR-Poker/node_modules/vite/dist/node/index.js";
import { launch } from "/home/user/workspace/VR-Poker/tools/lib/browser.mjs";
import { serveDirs } from "/home/user/workspace/VR-Poker/tools/lib/frozen.mjs";
import { levelLufs, truePeakDb } from "/home/user/workspace/VR-Poker/tools/lib/mixer.mjs";
import { takepeakVerdict } from "/home/user/workspace/VR-Poker/src/sound/testing/peaks.mjs";
import { takeTimed } from "/home/user/workspace/VR-Poker/src/sound/testing/taketimed.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = "/home/user/workspace/VR-Poker";
const base = resolve(flag("base", root));
const takeFile = resolve(flag("take", join(root, "out/work/takes/hand.whole.s1987.take.json")));
const room = !process.argv.includes("--no-room");
// --no-guard: the master straight to the output (decision B74), to set the guard against no guard.
// --guard curve: the fixed curve alone (the guard before M41's limiter). --guard limiter: the limiter alone.
// Neither: the guard as the page has it (the limiter, then the fixed curve).
const guardFlag = flag("guard", null);
const guard = process.argv.includes("--no-guard") ? false : guardFlag === "curve" || guardFlag === "limiter" ? guardFlag : true;
// --stand-up: end the render as the page ends a night (player.standUp() on endedAt ?? ticks), instead of leaving the sound standing through the tail.
const standUp = process.argv.includes("--stand-up");
if (!existsSync(takeFile)) {
  console.error(`No take at ${takeFile}. Make it first: npm run take -- --preset hand.whole`);
  process.exit(2);
}
const takeMeta = JSON.parse(readFileSync(takeFile, "utf8"));
const standUpAtTick = standUp ? (takeMeta.endedAt ?? takeMeta.ticks) : undefined;
const endingSaid = standUp ? `ending: standUp on tick ${standUpAtTick} (as the page ends it)` : "ending: no standUp (sound left standing through the tail)";
// The first line: how the take's lines were timed (the manager's call M100) and which ending is rendered.
const timed = takeTimed(takeFile);
console.log(`${timed.said} (${endingSaid})`);
const started = Date.now();
const dir = mkdtempSync(join(tmpdir(), "sound-takepeak-"));
let code = 0;
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(base, "public"), dirname(takeFile)]);
  const { browser, page } = await launch({ width: 320, height: 200 });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    // The browser's table of head shapes first, or a placed render can hang for good (the finding in offline.ts).
    const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
    if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again: the fault is the browser's first load of its table of head shapes.");
    const standOpt = standUpAtTick !== undefined ? { standUpAtTick } : {};
    const a = await page.evaluate(([t, m, r, g, so]) => soundOffline.renderTake(t, m, { room: r, guard: g, ...so }), [basename(takeFile), "audio/manifest.json", room, guard, standOpt]);
    const channels = [];
    for (let ch = 0; ch < 2; ch++) {
      const x = new Float32Array(a.frames);
      for (let from = 0; from < a.frames; from += 480000) {
        const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, 480000]), "base64");
        x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
      }
      channels.push(x);
    }
    const mix = await page.evaluate(() => soundOffline.mix);
    const tuning = await page.evaluate(() => soundOffline.tuning);
    const peak = truePeakDb(channels);
    const loud = levelLufs(channels);
    // The highest sample as it is, and how many samples stand over mix.truePeakMaxDb.
    const line = Math.pow(10, mix.truePeakMaxDb / 20);
    let top = 0;
    let samplesOver = 0;
    for (const x of channels) {
      for (let i = 0; i < x.length; i++) {
        const v = Math.abs(x[i]);
        if (v > top) top = v;
        if (v > line) samplesOver++;
      }
    }
    const topSampleDb = top > 0 ? 20 * Math.log10(top) : -Infinity;
    const verdict = takepeakVerdict({ guard, truePeakDb: peak, topSampleDb, takeMaxDb: mix.truePeakMaxDb, pageTruePeakMaxDb: tuning.pageTruePeakMaxDb, hairDb: tuning.pageSampleHairDb });
    const answer = {
      what: "the live player's own graph over a take, rendered offline in the headless browser",
      take: takeFile, linesTimed: timed.linesTimed, linesTimedReadFromTheTake: timed.fromTheTake, ending: endingSaid, standUpAtTick: standUpAtTick ?? null, list: join(base, "public/audio/manifest.json"), room, guard,
      ...a,
      truePeakDb: Number(peak.toFixed(2)), truePeakDbFine: Number(peak.toFixed(4)), lufsFine: loud.lufs === null ? null : Number(loud.lufs.toFixed(4)), truePeakMaxDb: mix.truePeakMaxDb, over: peak > mix.truePeakMaxDb, underBy: Number((mix.truePeakMaxDb - peak).toFixed(2)),
      pageTruePeakMaxDb: tuning.pageTruePeakMaxDb, pageSampleHairDb: tuning.pageSampleHairDb, topSampleDb, samplesOver, verdict,
      lufs: loud.lufs === null ? null : Number(loud.lufs.toFixed(1)), lufsMeasure: loud.measure,
      note: "MEASURED. Every file loaded before the render; the master open from the first sample; rows whose id the list does not hold are silent (notOnList). Nobody in the build can hear.",
    };
    // B2850: this copy under /tmp writes its record and the two channels (float32, left then right) where --to says.
    const to = flag("to", null);
    if (!to) throw new Error("--to PREFIX is needed");
    const out = `${to}${guard === true ? ".guard" : guard === false ? ".noguard" : `.${guard}`}.json`;
    writeFileSync(out.replace(/\.json$/, ".left.f32"), Buffer.from(channels[0].buffer, channels[0].byteOffset, channels[0].byteLength));
    writeFileSync(out.replace(/\.json$/, ".right.f32"), Buffer.from(channels[1].buffer, channels[1].byteOffset, channels[1].byteLength));
    writeFileSync(out, JSON.stringify(answer, null, 1) + "\n");
    console.log(`Take ${a.preset}, seed ${a.seed}, ${a.ticks} ticks, ${a.rows} sound rows, ${a.files} files loaded, ${a.notOnList.length} ids not on the list, ${a.notFetched.length} files not fetched.`);
    console.log(`The player: ${a.stats.started} started, ${a.stats.late} too late to start, ${a.stats.unknown} rows of ids not on the list, ${a.stats.notLoaded} skipped, ${a.stats.noLevel} played with no listed level.`);
    console.log(`Highest sample: left ${a.samplePeakDb[0].toFixed(2)} dB, right ${a.samplePeakDb[1].toFixed(2)} dB of full scale, in tick ${a.peakTick} of the take, while these sounded: ${a.soundingAtPeak.join(", ") || "nothing keyed"}.`);
    console.log(`The guard: ${guard === true ? "as the page has it (the limiter, then the fixed curve)" : guard === false ? "none" : guard === "curve" ? "the fixed curve alone" : "the limiter alone"}; the limiter is ${a.stats.limiter}${a.stats.limiterWhy ? ` (${a.stats.limiterWhy})` : ""}. The count (M37): ${a.stats.guardHolds} holds, ${(a.stats.guardHeldSeconds * 1000).toFixed(0)} ms, deepest ${a.stats.guardDeepestDb.toFixed(2)} dB.`);
    console.log(`True peak ${answer.truePeakDb} dB; mix.truePeakMaxDb ${mix.truePeakMaxDb} dB (the take's and the finished video's number): ${answer.over ? `over by ${(-answer.underBy).toFixed(2)} dB` : `under by ${answer.underBy} dB`}. Loudness of the whole render ${answer.lufs} LUFS (${loud.measure}).`);
    if (guard === true) console.log(`The page's limits (M41): true peak at or under ${tuning.pageTruePeakMaxDb} dB (point 3): ${peak <= tuning.pageTruePeakMaxDb ? `held, under by ${(tuning.pageTruePeakMaxDb - peak).toFixed(2)} dB` : "NOT held"}. No sample over ${mix.truePeakMaxDb} dB (point 4): highest sample ${topSampleDb.toFixed(6)} dB, ${samplesOver} over${samplesOver ? `, the highest by ${verdict.sampleOverDb.toExponential(2)} dB: ${verdict.hair ? `a hair (B199, no more than ${tuning.pageSampleHairDb} dB), counted, no fault` : "MORE than a hair"}` : ""}.`);
    console.log(verdict.faults.length ? `FAULT (${verdict.rule}): ${verdict.faults.join("; ")}.` : `No fault (${verdict.rule}).`);
    console.log(`Record: ${out}. ${((Date.now() - started) / 1000).toFixed(1)} s.`);
    code = verdict.exit;
  } finally {
    await browser.close();
    await served.close();
  }
} catch (e) {
  console.error(`The measure failed: ${e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
