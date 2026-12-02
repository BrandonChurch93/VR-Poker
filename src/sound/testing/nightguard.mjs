#!/usr/bin/env node
// npm run sound:nightguard -- [--seeds 1987,2,3] [--take FILE.take.json] [--no-room]
// THE GUARD'S TABLE (decision B83): over a whole night, how many samples the guard at the master
// changes, how deep the deepest change is, and which rows sound at each. Nothing is changed for it.
// A night: the game is run in node from sitting down to its end with the made-up player (startNight
// of src/capture/worldtake.ts, preset night.first, autoplay on). Only the sound rows and the head
// are kept: a whole take of a night is over a gigabyte of text. The rows go through the real player
// on the browser's own graph, rendered offline WITH THE GUARD OFF (renderTake of offline.ts), and
// every frame with a sample over mix.truePeakMaxDb is counted (guardTable of offline.ts).
// --take FILE: one take made by npm run take, instead of the nights.
// Nobody in the build can hear: the answer is numbers. It goes to out/work/sound/.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const room = !process.argv.includes("--no-room");
const takeFile = flag("take", null);
const seeds = takeFile ? [] : String(flag("seeds", "1987,2,3")).split(",").map(Number);
const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const dir = mkdtempSync(join(tmpdir(), "sound-nightguard-"));
const started = Date.now();
const secs = () => ((Date.now() - started) / 1000).toFixed(0);

/** The night of a seed, run in node: its sound rows and where the head was. */
const nightOf = async (seed) => {
  register();
  const { startNight } = await import(pathToFileURL(join(root, "src/capture/worldtake.ts")).href);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = () => night.engine.world;
  const hands = [];
  const soundCount = [];
  let lastHead = "";
  const write = (t) => {
    const head = JSON.stringify(world().hands.head);
    if (head !== lastHead) {
      lastHead = head;
      hands.push([t, { head: JSON.parse(head) }]);
    }
    const n = world().sound.events.length;
    if (!soundCount.length || soundCount[soundCount.length - 1][1] !== n) soundCount.push([t, n]);
  };
  write(0);
  let t = 0;
  const LIMIT = 60 * 60 * 90; // an hour and a half of ticks: no night is that long
  while (!world().game.over && t < LIMIT) {
    night.engine.step(1);
    write(++t);
  }
  const endedAt = t;
  // Two seconds more, for what the night's end itself plays.
  for (let more = 0; more < 120; more++) {
    night.engine.step(1);
    write(++t);
  }
  return { format: "vr-poker-world-take", version: 1, preset: "night.first", seed, startTick: night.startTick, ticks: t, endedAt, over: world().game.over, sound: JSON.parse(JSON.stringify(world().sound.events)), soundCount, slices: { hands, things: [[0, { list: [] }]] } };
};

const kindOf = (r) => (r.kind === "line" ? "voice" : r.kind === "music" || r.id === "bed.radio_static" || r.id.startsWith("tape.") ? "radio" : r.id.startsWith("bed.") ? "bed" : "one-shot");
/** The rows that sound in tick `t` of the take, by the list's lengths: a loop until its key is stopped or taken again. */
const soundingAt = (take, hz, t) => {
  const out = [];
  const tick = take.startTick + t;
  take.sound.forEach((r, i) => {
    if (r.action !== "play" || r.tick > tick) return;
    const item = manifest.items[r.id];
    if (!item) return;
    const piece = item.pieces[((r.take % item.pieces.length) + item.pieces.length) % item.pieces.length];
    let end = r.loop ? Infinity : r.tick + Math.ceil(((piece.seconds ?? 0) / (r.rate || 1)) * hz);
    if (r.key !== null) for (let j = i + 1; j < take.sound.length && take.sound[j].tick <= tick; j++) if (take.sound[j].key === r.key) end = Math.min(end, take.sound[j].tick + (take.sound[j].fadeTicks ?? 0));
    if (tick < end) out.push({ id: r.id, kind: kindOf(r) });
  });
  return out;
};

let code = 0;
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const jobs = [];
  if (takeFile) {
    if (!existsSync(resolve(takeFile))) throw new Error(`No take at ${takeFile}.`);
    const take = JSON.parse(readFileSync(resolve(takeFile), "utf8"));
    // Only what the player reads is handed to the page.
    const slim = { format: take.format, version: take.version, preset: take.preset, seed: take.seed, startTick: take.startTick, ticks: take.ticks, sound: take.sound, soundCount: take.soundCount, slices: { hands: take.slices.hands.map(([t, h]) => [t, { head: h.head }]), things: [[0, { list: [] }]] } };
    jobs.push({ name: `take ${take.preset} seed ${take.seed}`, file: `take.${take.preset}.s${take.seed}`, take: slim });
  }
  for (const seed of seeds) {
    const take = await nightOf(seed);
    console.log(`Night of seed ${seed}: ${take.ticks} ticks (${(take.ticks / 3600).toFixed(1)} min), ended in tick ${take.endedAt}${take.over ? "" : " (NOT over: the limit was reached)"}, ${take.sound.length} sound rows. ${secs()} s.`);
    jobs.push({ name: `night of seed ${seed}`, file: `night.s${seed}`, take });
  }
  const served = await serveDirs([dir, join(root, "public")]);
  const table = [];
  try {
    for (const job of jobs) {
      writeFileSync(join(dir, `${job.file}.take.json`), JSON.stringify(job.take));
      // A fresh browser for each: a night's render is hundreds of megabytes.
      const { browser, page } = await launch({ width: 320, height: 200 });
      try {
        await page.goto(served.address, { waitUntil: "load" });
        const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
        if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again.");
        const hz = await page.evaluate(() => soundOffline.tickHz);
        const a = await page.evaluate(([t, r]) => soundOffline.renderTake(t, "audio/manifest.json", { room: r, guard: false }), [`${job.file}.take.json`, room]);
        const g = await page.evaluate(() => soundOffline.guardTable(200));
        const rate = a.frames / a.seconds;
        const holds = g.holds.map((h) => {
          const tick = Math.min(job.take.ticks, Math.floor((h.firstFrame / rate) * hz));
          const rows = soundingAt(job.take, hz, tick);
          const of = (k) => [...new Set(rows.filter((r) => r.kind === k).map((r) => r.id))].sort();
          return { tick, seconds: Number((h.firstFrame / rate).toFixed(3)), changed: h.changed, lastsMs: Number((((h.lastFrame - h.firstFrame + 1) / rate) * 1000).toFixed(2)), topDb: Number(h.topDb.toFixed(3)), deepestDb: Number(h.deepestDb.toFixed(3)), voice: of("voice"), bed: of("bed"), radio: of("radio"), oneShot: of("one-shot") };
        });
        const answer = { what: "the guard's table over a night, the live player's own graph rendered offline with the guard off", name: job.name, room, ticks: job.take.ticks, seconds: a.seconds, frames: a.frames, rows: a.rows, files: a.files, notOnList: a.notOnList, notFetched: a.notFetched, started: a.stats.started, late: a.stats.late, notLoaded: a.stats.notLoaded, samplePeakDb: a.samplePeakDb, peakTick: a.peakTick, thresholdDb: g.thresholdDb, changed: g.changed, holdCount: g.holdCount, deepestDb: Number(g.deepestDb.toFixed(3)), holds, note: "MEASURED. A sample the guard changes: a frame whose sample on either side is over mix.truePeakMaxDb. The guard's finer steps between two samples are not seen. Nobody in the build can hear." };
        mkdirSync(join(root, "out/work/sound"), { recursive: true });
        const out = join(root, "out/work/sound", `nightguard.${job.file}${room ? "" : ".noroom"}.json`);
        writeFileSync(out, JSON.stringify(answer, null, 1) + "\n");
        table.push(answer);
        console.log(`${job.name}: ${a.frames} frames (${(a.seconds / 60).toFixed(1)} min), ${a.rows} rows, ${a.stats.started} started, ${a.notOnList.length} ids not on the list, ${a.notFetched.length} files not fetched. Highest sample: left ${a.samplePeakDb[0].toFixed(3)}, right ${a.samplePeakDb[1].toFixed(3)} dB in tick ${a.peakTick}. Samples the guard changes: ${g.changed} in ${g.holdCount} holds; deepest change ${g.deepestDb.toFixed(3)} dB. Record: ${out}. ${secs()} s.`);
        for (const h of holds) console.log(`  tick ${h.tick} (${h.seconds} s): ${h.changed} samples in ${h.lastsMs} ms, top ${h.topDb} dB, change ${h.deepestDb} dB; voice: ${h.voice.join(", ") || "none"}; one-shot: ${h.oneShot.join(", ") || "none"}; radio: ${h.radio.join(", ") || "none"}; beds: ${h.bed.join(", ") || "none"}`);
      } finally {
        await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]);
        rmSync(join(dir, `${job.file}.take.json`), { force: true });
      }
    }
  } finally {
    await served.close();
  }
} catch (e) {
  console.error(`The measure failed: ${e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
