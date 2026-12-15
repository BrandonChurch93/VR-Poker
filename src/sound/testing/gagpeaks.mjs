#!/usr/bin/env node
// node src/sound/testing/gagpeaks.mjs [--gags name,name] [--no-room] [--show N] [--take-only --takes-dir DIR]
// THE SHOP'S GAGS THROUGH THE PAGE'S GUARD. The levels of kit/12-SOUND.md were measured on whole nights of the
// made-up player, who buys nothing. This is the same measure over the shop's own gags (src/shop/gags.ts: 125,
// each a whole night of its preset from sitting down, played as tests/shop.gags.test.ts plays them), where the
// loudest things of the game sound: a slap, a firecracker, a drink on a man, the extinguisher.
// For each gag: the night is run in Node with the list read (the page's night), its sound rows go through the
// real player on the browser's own graph, rendered offline in the build's headless browser WITH THE PAGE'S GUARD
// (the limiter, then the fixed curve), and the true peak, the highest sample, the loudness and the guard's
// holds are read. The rule that faults is takepeak's own (takepeakVerdict of peaks.mjs): a true peak over
// TUNING.pageTruePeakMaxDb, or a sample over mix.truePeakMaxDb by more than a hair.
// The gags go ten to a process, one process at a time, each with its own browser: one browser for all 125 took
// the machine's memory to 66 MB free at the 60th gag (MEASURED, Dec 15, 2026), and a part stops itself under
// 1,000 MB free.
// The sound is left standing at the gag's end: no standUp (the gag's night does not end there).
// --take-only --takes-dir DIR: the gags' takes are written to DIR (<gag>.take.json) and nothing is rendered
// (for tools/mix.mjs, which reads a take). No browser is started.
// Nobody in the build can hear: the answer is numbers. It goes to out/work/sound/gagpeaks.json.
// Exit 0: no gag faulted and every row is accounted for (started, a stop or set, late or skipped). Exit 1: not so. Exit 2: the measure failed.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
import { levelLufs, truePeakDb } from "../../../tools/lib/mixer.mjs";
import { takepeakVerdict } from "./peaks.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const room = !process.argv.includes("--no-room");
const show = Number(flag("show", 12));
const started = Date.now();
const secs = () => ((Date.now() - started) / 1000).toFixed(0);
const dir = mkdtempSync(join(tmpdir(), "sound-gagpeaks-"));
const part = flag("part", null);
const PER_PROCESS = 10;
const FLOOR_MB = 1000;
const freeMb = () => Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))?.[1] ?? Infinity) / 1024;

let code = 0;
try {
  register();
  const at = (p) => import(pathToFileURL(join(root, p)).href);
  const { readTheList } = await at("src/sound/testing/listread.ts");
  const read = await readTheList();
  console.log(read.said);
  const { startNight } = await at("src/capture/worldtake.ts");
  const { gagNames, presetOfGag, SHOP_GAGS } = await at("src/shop/gags.ts");
  const { config } = await at("src/core/config.ts");
  const hz = config.clock.tickHz;
  const asked = flag("gags", null);
  const names = asked ? String(asked).split(",") : gagNames();
  for (const name of names) if (!SHOP_GAGS[name]) throw new Error(`No gag named ${name} in src/shop/gags.ts.`);

  /** The night of one gag, run in Node: its sound rows and where the head was. */
  const takeOf = (name) => {
    const preset = presetOfGag(name);
    const night = startNight({ preset });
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
    const ticks = SHOP_GAGS[name].seconds * hz;
    for (let t = 1; t <= ticks; t++) {
      night.engine.step(1);
      write(t);
    }
    return { format: "vr-poker-world-take", version: 1, clock: config.clock, preset, seed: night.seed ?? 0, startTick: night.startTick, ticks, endedAt: null, linesTimed: read.timed, linesTimedFromList: read.linesTimed, lines: read.lines, sound: JSON.parse(JSON.stringify(world().sound.events)), soundCount, slices: { hands, things: [[0, { list: [] }]] } };
  };

  if (process.argv.includes("--take-only")) {
    const to = resolve(flag("takes-dir", join(root, "out/work/sound/gagtakes")));
    mkdirSync(to, { recursive: true });
    let rowsIn = 0;
    for (const name of names) {
      const take = takeOf(name);
      rowsIn += take.sound.length;
      writeFileSync(join(to, `${name}.take.json`), JSON.stringify(take));
    }
    console.log(`${names.length} takes, ${rowsIn} sound rows, in ${to}. ${secs()} s.`);
    rmSync(dir, { recursive: true, force: true });
    process.exit(0);
  }

  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(root, "public")]);
  const { browser, page } = await launch({ width: 320, height: 200 });
  const rows = [];
  try {
    await page.goto(served.address, { waitUntil: "load" });
    const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
    if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again: the fault is the browser's first load of its table of head shapes.");
    const mix = await page.evaluate(() => soundOffline.mix);
    const tuning = await page.evaluate(() => soundOffline.tuning);
    const line = Math.pow(10, mix.truePeakMaxDb / 20);
    let n = 0;
    for (const name of part ? names : []) {
      if (freeMb() < FLOOR_MB) throw new Error(`Under ${FLOOR_MB} MB of free memory before ${name}: stopped.`);
      const take = takeOf(name);
      const file = `gag.${n++}.take.json`;
      writeFileSync(join(dir, file), JSON.stringify(take));
      const a = await page.evaluate(([t, r]) => soundOffline.renderTake(t, "audio/manifest.json", { room: r, guard: true }), [file, room]);
      const channels = [];
      for (let ch = 0; ch < 2; ch++) {
        const x = new Float32Array(a.frames);
        for (let from = 0; from < a.frames; from += 480000) {
          const b = Buffer.from(await page.evaluate(([c, f, m]) => soundOffline.chunk(c, f, m), [ch, from, 480000]), "base64");
          x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
        }
        channels.push(x);
      }
      rmSync(join(dir, file), { force: true });
      const peak = truePeakDb(channels);
      const loud = levelLufs(channels);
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
      const verdict = takepeakVerdict({ guard: true, truePeakDb: peak, topSampleDb, takeMaxDb: mix.truePeakMaxDb, pageTruePeakMaxDb: tuning.pageTruePeakMaxDb, hairDb: tuning.pageSampleHairDb });
      const s = a.stats;
      rows.push({
        gag: name, preset: take.preset, ticks: take.ticks, rows: a.rows, started: s.started, stopOrSet: take.sound.filter((e) => e.action !== "play").length, late: s.late, notOnList: a.notOnList, notFetched: a.notFetched, notLoaded: s.notLoaded,
        truePeakDb: Number(peak.toFixed(3)), topSampleDb: Number(topSampleDb.toFixed(3)), samplesOver, lufs: loud.lufs === null ? null : Number(loud.lufs.toFixed(1)),
        peakTick: a.peakTick, soundingAtPeak: a.soundingAtPeak, limiter: s.limiter, guardHolds: s.guardHolds, guardHeldSeconds: s.guardHeldSeconds, guardDeepestDb: s.guardDeepestDb,
        faults: verdict.faults,
      });
    }
    if (part) {
      writeFileSync(part, JSON.stringify(rows));
    } else {
      // The whole: every ten gags in a process of their own, one after another.
      await browser.close();
      for (let from = 0; from < names.length; from += PER_PROCESS) {
        const some = names.slice(from, from + PER_PROCESS);
        const file = join(dir, `part.${from}.json`);
        const ran = spawnSync(process.execPath, [new URL(import.meta.url).pathname, "--gags", some.join(","), "--part", file, ...(room ? [] : ["--no-room"])], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
        if (ran.status !== 0) throw new Error(`The part from ${some[0]} ended ${ran.status}: ${(ran.stderr || ran.stdout || "").trim().split("\n").pop()}`);
        rows.push(...JSON.parse(readFileSync(file, "utf8")));
        rmSync(file, { force: true });
        console.log(`  ${rows.length} of ${names.length} gags rendered, ${secs()} s, ${freeMb().toFixed(0)} MB free`);
      }
    }
    if (part) {
      code = 0;
    } else {
    const faulted = rows.filter((r) => r.faults.length);
    const byPeak = [...rows].sort((p, q) => q.truePeakDb - p.truePeakDb);
    const byHolds = [...rows].sort((p, q) => (q.guardHeldSeconds ?? 0) - (p.guardHeldSeconds ?? 0));
    const sum = (f) => rows.reduce((t, r) => t + f(r), 0);
    const answer = {
      what: "each of the shop's gags, a whole night of its preset run in Node with the list read, its sound rows through the live player's own graph rendered offline in the headless browser with the page's guard",
      linesTimed: read.timed, room, gags: rows.length, truePeakMaxDb: mix.truePeakMaxDb, pageTruePeakMaxDb: tuning.pageTruePeakMaxDb, pageSampleHairDb: tuning.pageSampleHairDb,
      faulted: faulted.map((r) => r.gag), highestTruePeakDb: byPeak[0]?.truePeakDb ?? null, highestTruePeakGag: byPeak[0]?.gag ?? null,
      rowsNotOnList: [...new Set(rows.flatMap((r) => r.notOnList))].sort(), filesNotFetched: [...new Set(rows.flatMap((r) => r.notFetched))].sort(), rowsStopOrSet: sum((r) => r.stopOrSet), rowsUnaccounted: sum((r) => r.rows - r.started - r.stopOrSet - r.late - r.notLoaded), rowsLate: sum((r) => r.late), rowsNotLoaded: sum((r) => r.notLoaded),
      rows,
      note: "MEASURED. Every file loaded before each render; the sound left standing at the gag's end (no standUp). Nobody in the build can hear. A headset: UNKNOWN.",
    };
    mkdirSync(join(root, "out/work/sound"), { recursive: true });
    const out = join(root, "out/work/sound/gagpeaks.json");
    writeFileSync(out, JSON.stringify(answer, null, 1) + "\n");
    console.log(`${rows.length} gags, ${sum((r) => r.rows)} sound rows, ${sum((r) => r.started)} started, ${sum((r) => r.stopOrSet)} stop or set rows, ${answer.rowsLate} too late, ${answer.rowsNotLoaded} skipped, ${answer.rowsNotOnList.length} ids not on the list${answer.rowsNotOnList.length ? ` (${answer.rowsNotOnList.join(", ")})` : ""}, ${answer.filesNotFetched.length} files not fetched.`);
    console.log(`Rows that neither started nor are a stop or set, a late or a skipped row: ${answer.rowsUnaccounted}.`);
    console.log(`The page's limits: true peak at or under ${tuning.pageTruePeakMaxDb} dB; no sample over ${mix.truePeakMaxDb} dB by more than ${tuning.pageSampleHairDb} dB.`);
    console.log(`Highest true peaks:`);
    for (const r of byPeak.slice(0, show)) console.log(`  ${r.truePeakDb.toFixed(3)} dB  ${r.gag}  (highest sample ${r.topSampleDb.toFixed(3)} dB, ${r.lufs} LUFS, tick ${r.peakTick}; guard ${r.guardHolds} holds, ${r.guardHeldSeconds} s, deepest ${r.guardDeepestDb} dB; sounding: ${r.soundingAtPeak.join(", ") || "nothing keyed"})`);
    console.log(`Longest held by the guard:`);
    for (const r of byHolds.slice(0, Math.min(show, 6))) console.log(`  ${r.guardHeldSeconds} s in ${r.guardHolds} holds, deepest ${r.guardDeepestDb} dB  ${r.gag}`);
    console.log(faulted.length ? `FAULT: ${faulted.length} of ${rows.length} gags: ${faulted.map((r) => `${r.gag} (${r.faults.join("; ")})`).join(" | ")}` : `No fault in ${rows.length} gags.`);
    console.log(`Record: ${out.replace(`${root}/`, "")}. ${secs()} s.`);
    code = faulted.length || answer.rowsUnaccounted !== 0 ? 1 : 0;
    }
  } finally {
    await browser.close().catch(() => {});
    await served.close();
  }
} catch (e) {
  console.error(`The measure failed: ${e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
