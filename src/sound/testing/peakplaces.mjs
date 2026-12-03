#!/usr/bin/env node
// npm run sound:peakplaces -- --take FILE.take.json [--tree DIR] [--parts] [--second] [--rate 44100] [--no-room]
// WHERE THE TRUE PEAK OF THE PAGE STANDS OVER mix.truePeakMaxDb, AND WHY A TAKE IS AS LOUD AS IT IS.
// The take's sound rows go through the real player on the browser's own graph, rendered offline in
// the build's headless browser with the guard as the page has it (the limiter, then the fixed curve).
// Read off the samples:
//   - every place where the true peak (the mixer's own measure: the samples and three points between
//     each pair) is over mix.truePeakMaxDb: the take's tick, how far over, which rows sound;
//   - the loudness with the standard's gate (the tool's number) and with no gate, and what the gate dropped.
// --parts   five more renders with no guard: the voices alone, the radio alone, the beds alone, the
//           fan's tick alone, the other one-shots alone. Every row stays in the take (so the table is
//           turned down under a voice as in the whole); the rows of the other parts play at gain 0.
// --second  one more render that decodes the list's second set of files in place of the first.
// --rate N  one more render at N Hz (a device that does not run at 48000 Hz). Loudness is not read there.
// --tree DIR the player, the list and the files of another tree (DIR/src/sound, DIR/public/audio).
// For a night: npm run sound:nightguard -- --seeds 2 --take-only   (writes out/work/takes/night.first.s2.take.json)
// Nobody in the build can hear: the answer is numbers. It goes to out/work/sound/.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
import { truePeakDb } from "../../../tools/lib/mixer.mjs";
import { gateRead, partOf, soundingAt, truePeakPlaces } from "./peaks.mjs";
import { takeTimed } from "./taketimed.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const tree = resolve(flag("tree", root));
const takeFile = flag("take", null);
const room = !process.argv.includes("--no-room");
const parts = process.argv.includes("--parts");
const second = process.argv.includes("--second");
const otherRate = Number(flag("rate", 0));
if (!takeFile || !existsSync(resolve(takeFile))) {
  console.error("Name a take: --take FILE.take.json (npm run take, or npm run sound:nightguard -- --seeds 2 --take-only).");
  process.exit(2);
}
// The first line: how the take's lines were timed (the manager's call M100). This tool makes no take; it reads one.
const timed = takeTimed(resolve(takeFile));
console.log(timed.said);
const started = Date.now();
const secs = () => ((Date.now() - started) / 1000).toFixed(0);
const dir = mkdtempSync(join(tmpdir(), "sound-peakplaces-"));
const manifest = JSON.parse(readFileSync(join(tree, "public/audio/manifest.json"), "utf8"));
const whole = JSON.parse(readFileSync(resolve(takeFile), "utf8"));
// Only what the player reads is handed to the page.
const take = { format: whole.format, version: whole.version, preset: whole.preset, seed: whole.seed, startTick: whole.startTick, ticks: whole.ticks, sound: whole.sound, soundCount: whole.soundCount, slices: { hands: whole.slices.hands.map(([t, h]) => [t, { head: h.head }]), things: [[0, { list: [] }]] } };
const fix = (v, n = 3) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
let code = 0;
try {
  await build({ root: tree, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(tree, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(tree, "public")]);
  /** One render in a fresh browser (a night's render is hundreds of megabytes): the samples, in node. */
  const render = async (name, rows, options) => {
    writeFileSync(join(dir, "one.take.json"), JSON.stringify({ ...take, sound: rows }));
    const { browser, page } = await launch({ width: 320, height: 200 });
    try {
      await page.goto(served.address, { waitUntil: "load" });
      const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
      if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again.");
      const hz = await page.evaluate(() => soundOffline.tickHz);
      const mix = await page.evaluate(() => soundOffline.mix);
      const a = await page.evaluate(([o]) => soundOffline.renderTake("one.take.json", "audio/manifest.json", o), [{ room, ...options }]);
      const channels = [];
      for (let ch = 0; ch < 2; ch++) {
        const x = new Float32Array(a.frames);
        for (let from = 0; from < a.frames; from += 480000) {
          const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, 480000]), "base64");
          x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
        }
        channels.push(x);
      }
      console.log(`  rendered: ${name} (${a.frames} frames, ${a.stats.started} started, limiter ${a.stats.limiter}). ${secs()} s.`);
      return { a, channels, hz, mix, rate: a.frames / a.seconds };
    } finally {
      // Only the browser this tool started, by its own handle (rule B130).
      await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]);
    }
  };
  const answer = { what: "where the page's true peak stands over mix.truePeakMaxDb over a take, and the take's loudness with and without the gate; the live player's own graph rendered offline", linesTimed: timed.linesTimed, linesTimedReadFromTheTake: timed.fromTheTake, take: resolve(takeFile), tree, preset: take.preset, seed: take.seed, ticks: take.ticks, rows: take.sound.length, room };
  // The delay of the page's guard, in frames at 48000 Hz: the limiter's look (5 ms, 240) and the curve's own filters (MEASURED 173).
  const read = (r, withGuard) => {
    const delay = withGuard ? Math.round((413 * r.rate) / 48000) : 0;
    const p = truePeakPlaces(r.channels, r.mix.truePeakMaxDb, r.rate);
    const places = p.places.map((w) => {
      const tick = Math.min(take.ticks, Math.floor((Math.max(0, w.topFrame - delay) / r.rate) * r.hz));
      const rows = soundingAt(take, manifest, r.hz, tick);
      const of = (k) => [...new Set(rows.filter((x) => x.part === k).map((x) => x.id))].sort();
      return { tick, seconds: fix(w.topFrame / r.rate), lastsMs: fix(((w.lastFrame - w.firstFrame + 1) / r.rate) * 1000, 2), points: w.points, samples: w.samples, topDb: fix(w.topDb, 4), overDb: fix(w.topDb - r.mix.truePeakMaxDb, 8), topSampleDb: w.samples ? fix(w.topSampleDb, 6) : null, ear: w.ear === 0 ? "left" : "right", between: w.between, voice: of("voice"), oneShot: [...of("one-shot"), ...of("fan")], radio: of("radio"), bed: of("bed") };
    });
    let top = 0;
    for (const x of r.channels) for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > top) top = Math.abs(x[i]);
    return { frames: r.a.frames, rate: r.rate, started: r.a.stats.started, limiter: r.a.stats.limiter, guardHolds: r.a.stats.guardHolds, guardHeldMs: fix(r.a.stats.guardHeldSeconds * 1000, 0), guardDeepestDb: fix(r.a.stats.guardDeepestDb), truePeakDb: fix(truePeakDb(r.channels), 4), topSampleDb: fix(20 * Math.log10(top), 6), lineDb: r.mix.truePeakMaxDb, pointsOver: p.pointsOver, samplesOver: p.samplesOver, placeCount: places.length, places };
  };
  const say = (name, m, g) => {
    console.log(`${name}: true peak ${m.truePeakDb} dB, highest sample ${m.topSampleDb} dB; over ${m.lineDb} dB: ${m.pointsOver} points (of them ${m.samplesOver} plain samples) in ${m.placeCount} places. The count (M37): ${m.guardHolds} holds, ${m.guardHeldMs} ms, deepest ${m.guardDeepestDb} dB.${g ? ` Loudness ${fix(g.gatedLufs)} LUFS with the gate, ${fix(g.noGateLufs)} LUFS with no gate; the gate stood at ${fix(g.gateLufs)} LUFS and dropped ${g.dropped} of ${g.blocks} blocks (${g.underMinus70} more under -70).` : ""}`);
  };
  const page = await render("the page's guard, the first set", take.sound, { guard: true });
  answer.page = read(page, true);
  answer.page.loudness = gateRead(page.channels);
  say("THE PAGE (the limiter, then the fixed curve)", answer.page, answer.page.loudness);
  for (const w of answer.page.places) console.log(`  tick ${w.tick} (${w.seconds} s): ${w.points} points in ${w.lastsMs} ms, top ${w.topDb} dB (${w.overDb >= 0.0001 ? w.overDb : (w.overDb ?? 0).toExponential(1)} dB over, ${w.between ? "between two samples" : "a sample"}, ${w.ear} ear); voice: ${w.voice.join(", ") || "none"}; one-shot: ${w.oneShot.join(", ") || "none"}; radio: ${w.radio.join(", ") || "none"}; beds: ${w.bed.join(", ") || "none"}`);
  page.channels.length = 0;
  if (second) {
    const r = await render("the page's guard, the second set", take.sound, { guard: true, set: "second" });
    answer.secondSet = { set: manifest.sets?.second ?? null, ...read(r, true), loudness: gateRead(r.channels) };
    say(`THE SECOND SET (${manifest.sets?.second?.ext ?? "?"} in place of ${manifest.sets?.first?.ext ?? "?"})`, answer.secondSet, answer.secondSet.loudness);
  }
  if (otherRate) {
    const r = await render(`the page's guard at ${otherRate} Hz`, take.sound, { guard: true, rate: otherRate });
    answer.otherRate = read(r, true);
    say(`AT ${otherRate} Hz (the browser brings every file to the device's rate before the guard)`, answer.otherRate, null);
  }
  if (parts) {
    const none = await render("no guard, every row", take.sound, { guard: false });
    answer.noGuard = { ...read(none, false), places: undefined, loudness: gateRead(none.channels) };
    say("NO GUARD, EVERY ROW", answer.noGuard, answer.noGuard.loudness);
    none.channels.length = 0;
    answer.parts = {};
    for (const part of ["voice", "radio", "bed", "fan", "one-shot"]) {
      const rows = take.sound.map((r) => (partOf(r) === part ? r : { ...r, gain: 0 }));
      const count = take.sound.filter((r) => r.action === "play" && partOf(r) === part).length;
      const r = await render(`no guard, ${part} alone`, rows, { guard: false });
      const g = gateRead(r.channels);
      answer.parts[part] = { rows: count, truePeakDb: fix(truePeakDb(r.channels), 3), ...g };
      console.log(`  ${part} alone (${count} rows): ${fix(g.noGateLufs)} LUFS with no gate, ${fix(g.gatedLufs)} LUFS with the gate (it dropped ${g.dropped} of ${g.blocks} blocks, ${g.underMinus70} more under -70).`);
    }
    // The parts add up as energies when they do not move together: set beside the whole as a check.
    const sum = Object.values(answer.parts).reduce((n, p) => n + Math.pow(10, (p.noGateLufs + 0.691) / 10), 0);
    answer.partsSumNoGateLufs = -0.691 + 10 * Math.log10(sum);
    console.log(`  the five parts added as energies: ${fix(answer.partsSumNoGateLufs)} LUFS with no gate; the whole with no guard: ${fix(answer.noGuard.loudness.noGateLufs)} LUFS.`);
  }
  mkdirSync(join(root, "out/work/sound"), { recursive: true });
  const out = join(root, "out/work/sound", `peakplaces.${take.preset}.s${take.seed}${tree === root ? "" : `.${basename(tree)}`}.json`);
  writeFileSync(out, JSON.stringify(answer, null, 1) + "\n");
  console.log(`Record: ${out}. ${secs()} s.`);
  await served.close();
} catch (e) {
  console.error(`The measure failed: ${e.stack ?? e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
