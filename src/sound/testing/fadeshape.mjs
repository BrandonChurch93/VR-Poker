// THE SHAPE OF ONE STOPPED KEY'S FADE, MEASURED (Dec 2, 2026; after the stand-up's finding of nightend.mjs).
//
//   node src/sound/testing/fadeshape.mjs [--id radio.last_kiss_goodnight] [--kind music] [--stop 600] [--fade 3]
//                                        [--offset 0] [--step 1] [--guard yes|no] [--room yes|no]
//
// It makes up a take of two rows: one sound played under a key on tick 0, and the row that stops that key on tick
// --stop with a fade of --fade ticks. It renders the take twice in the browser's own graph, offline: once with the
// stop row, once without it. The two renders hold the same samples up to the stop, so for each step of --step ms
// the level of the first against the level of the second is what the fade did to the sound, in dB.
// Beside each step stands what a straight line from the held level to nothing over the fade would give at the
// step's middle, counted from the first step that moved (the stop's row is read some ms after its own tick). It changes nothing and plays nothing. No line of a man is in the take, so nothing in it is timed
// by the list or by silent lengths (the manager's call M100): the stop's tick is given, not read.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const id = flag("id", "radio.last_kiss_goodnight");
const kind = flag("kind", "music");
const stopTick = Number(flag("stop", 600));
const fadeTicks = Number(flag("fade", 3));
const offsetTicks = Number(flag("offset", 0));
const stepMs = Number(flag("step", 1));
const guard = flag("guard", "yes") !== "no";
// --room no: the render without the room, so that what is left after the stop is the sound itself and not the room after it.
const room = flag("room", "yes") !== "no";
const RADIO = [-0.99, 0.98, -0.89];
const dbOf = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const fmt = (db) => (Number.isFinite(db) ? db.toFixed(2) : db === -Infinity ? "nothing" : "no number");
const started = Date.now();
const dir = mkdtempSync(join(tmpdir(), "sound-fadeshape-"));
let code = 0;
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(root, "public")]);
  const { browser, page } = await launch({ width: 320, height: 200 });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
    if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again.");
    const hz = await page.evaluate(() => soundOffline.tickHz);
    if (!(hz > 0)) throw new Error(`No tick rate read from the page: ${hz}`);
    const fadeSeconds = fadeTicks / hz;
    const playRow = { id, kind, tick: 0, at: RADIO, source: "radio", key: "measured", offsetTicks };
    const stopRow = { id, kind, tick: stopTick, action: "stop", key: "measured", gain: 0, fadeTicks };
    const ticks = stopTick + fadeTicks + 30;
    const beforeMs = 20;
    const afterMs = Math.round(fadeSeconds * 1000) + 60;
    const readOne = async (rows) => {
      const a = await page.evaluate(([t, o]) => soundOffline.renderTake(t, "audio/manifest.json", o), [{ ticks, rows }, { room, guard }]);
      const rate = a.frames / a.seconds;
      const stopFrame = Math.round((stopTick / hz) * rate);
      const from = stopFrame - Math.round((beforeMs / 1000) * rate);
      const count = Math.round(((beforeMs + afterMs) / 1000) * rate);
      const sides = [];
      for (let ch = 0; ch < 2; ch++) {
        const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, count]), "base64");
        sides.push(new Float32Array(b.buffer, b.byteOffset, b.length / 4));
      }
      const n = Math.round((stepMs / 1000) * rate);
      const steps = [];
      for (let i = 0; i + n <= count; i += n) {
        let sum = 0;
        for (let j = i; j < i + n; j++) for (const x of sides) sum += x[j] * x[j];
        steps.push({ ms: Math.round(((from + i - stopFrame) / rate) * 1000), level: Math.sqrt(sum / (2 * n)) });
      }
      return { rate, steps };
    };
    const stopped = await readOne([playRow, stopRow]);
    const plain = await readOne([playRow]);
    const against = stopped.steps.map((s, i) => (plain.steps[i].level > 0 ? dbOf(s.level / plain.steps[i].level) : NaN));
    const movedAt = stopped.steps.findIndex((s, i) => (Number.isFinite(against[i]) ? Math.abs(against[i]) > 0.01 : s.level !== plain.steps[i].level));
    const firstMoved = movedAt < 0 ? null : stopped.steps[movedAt];
    // The straight line counts from the first step that moved: the stop's row is read some ms after its own tick.
    const lineFrom = firstMoved ? firstMoved.ms : 0;
    const steps = stopped.steps.map((s, i) => {
      const mid = (s.ms - lineFrom + stepMs / 2) / 1000;
      const line = mid <= 0 ? 0 : mid >= fadeSeconds ? -Infinity : dbOf(1 - mid / fadeSeconds);
      return { msFromTheStopsTick: s.ms, stoppedDb: dbOf(s.level), notStoppedDb: dbOf(plain.steps[i].level), stoppedAgainstNotStoppedDb: against[i], aStraightLineFromTheFirstMovedStepWouldGiveDb: line };
    });
    const firstNothing = steps.find((s) => s.msFromTheStopsTick >= 0 && s.stoppedDb === -Infinity);
    const record = { what: "One stopped key's fade, the render with the stop row against the render without it (src/sound/testing/fadeshape.mjs).", id, kind, stopTick, fadeTicks, fadeSeconds, offsetTicks, guard, room, rate: stopped.rate, stepMs, secondsTheSoundPlayedBeforeTheStop: stopTick / hz, firstStepMovedMs: firstMoved?.ms ?? null, firstStepWithNothingMs: firstNothing?.msFromTheStopsTick ?? null, steps };
    const outDir = join(root, "out/work/sound");
    mkdirSync(outDir, { recursive: true });
    const outFile = join(outDir, `fadeshape.${id}.stop${stopTick}.fade${fadeTicks}.offset${offsetTicks}${guard ? "" : ".noguard"}${room ? "" : ".noroom"}.json`);
    writeFileSync(outFile, JSON.stringify(record, null, 1));
    console.log(`${id} played under a key on tick 0 (${offsetTicks} ticks into its file), stopped on tick ${stopTick} (${(stopTick / hz).toFixed(3)} s later) with a fade of ${fadeTicks} ticks = ${(fadeSeconds * 1000).toFixed(1)} ms; the guard ${guard ? "on, as the page has it" : "off"}; the room ${room ? "on, as the page has it" : "off"}; ${stopped.rate} Hz.`);
    console.log(`  first step where the stopped render differs from the other by more than 0.01 dB: ${firstMoved ? `${firstMoved.ms} ms after the stop's tick` : "none"}; first step with every sample 0: ${firstNothing ? `${firstNothing.msFromTheStopsTick} ms` : "none"}.`);
    console.log("  ms after the stop's tick: the stopped render against the other, dB (a straight line from the first moved step would give, dB)");
    for (const s of steps.filter((x) => x.msFromTheStopsTick >= -3)) console.log(`  ${String(s.msFromTheStopsTick).padStart(4)}: ${fmt(s.stoppedAgainstNotStoppedDb).padStart(9)}  (${fmt(s.aStraightLineFromTheFirstMovedStepWouldGiveDb)})   levels ${fmt(s.stoppedDb)} against ${fmt(s.notStoppedDb)} dB`);
    console.log(`Record: ${outFile}. ${((Date.now() - started) / 1000).toFixed(0)} s.`);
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
