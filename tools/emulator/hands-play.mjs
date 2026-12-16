#!/usr/bin/env node
// node tools/emulator/hands-play.mjs [--seeds 2,4,5,7,3,8] [--ticks 12000] [--table real|fake] [--input hand|controller]
// Plays one whole hand of poker for each seed with EMULATED tracked hands (IWER, Meta Quest 3 profile):
// starts a Vite server on the repo root, opens tools/emulator/hands.html in the workspace's headless
// browser, steps every tick itself and writes tools/emulator/records/emulator_hands.json.
// The table is the real one (src/scenes/table through src/hands/table-port.ts); --table fake stands the
// run on src/hands/fake-table.ts instead.
// --input controller plays the same hands "again with controllers" (kit/09-QA-GAUNTLET.md, row 14): the page
// is tools/emulator/controllers.html and the record tools/emulator/records/emulator_controllers.json; the
// record of the tracked hands, which the gates read, is not touched by it.
// The emulator is not a headset: what a real Quest 3 does stays UNKNOWN.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer as netServer } from "node:net";
import { createRequire } from "node:module";
import { createServer } from "vite";
import { launch, browserVersion } from "../lib/browser.mjs";
import { root, machine, mountainTime, commit, dirty } from "../lib/paths.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const records = join(here, "records");
mkdirSync(records, { recursive: true });
const require = createRequire(import.meta.url);
const version = (name) => {
  try {
    return require(join(root, "node_modules", name, "package.json")).version;
  } catch {
    return "not installed";
  }
};
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const seeds = String(flag("seeds", "2,4,5,7,3,8")).split(",").map(Number);
const maxTicks = Number(flag("ticks", 12000));
const table = flag("table", "real") === "fake" ? "fake" : "real";
const input = flag("input", "hand") === "controller" ? "controller" : "hand";
const pageFile = input === "controller" ? "controllers.html" : "hands.html";
const pageName = input === "controller" ? "emuControllers" : "emuHands";
const recordName = input === "controller" ? "emulator_controllers.json" : "emulator_hands.json";
const by = input === "controller" ? "emulated controllers" : "emulated tracked hands";
const chunk = 600;

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = netServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const port = await freePort();
const server = await createServer({
  root,
  logLevel: "error",
  clearScreen: false,
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  optimizeDeps: { include: ["iwer"] },
});
await server.listen();

const round = (n, d = 5) => (Number.isFinite(n) ? Math.round(n * 10 ** d) / 10 ** d : n);
const hands = [];
let fit = null;
let info = null;
let exitCode = 0;
for (const seed of seeds) {
  // A fresh browser for every hand: a fresh emulator, a fresh world.
  const { browser, page, consoleLines } = await launch({ width: 320, height: 240 });
  try {
    await page.goto(`http://127.0.0.1:${port}/tools/emulator/${pageFile}`, { waitUntil: "load" });
    await page.waitForFunction((g) => window[g], pageName, { timeout: 180000 });
    await page.evaluate((g) => window[g].ready, pageName);
    if (!fit) fit = await page.evaluate((g) => window[g].fit(), pageName);
    await page.evaluate(([g, s, t]) => window[g].start(s, t), [pageName, seed, table]);
    let r = null;
    for (let done = 0; done < maxTicks; done += chunk) {
      r = await page.evaluate(([g, n]) => window[g].run(n), [pageName, chunk]);
      if (r.ended >= 0) break;
    }
    info = await page.evaluate((g) => window[g].info(), pageName);
    const ok = r.ended >= 0;
    if (!ok) exitCode = 1;
    hands.push({
      seed,
      handEnded: ok,
      endedAtTick: r.ended,
      ticks: r.tick,
      xrFramesStepped: r.xrFrames,
      happenings: r.happenings,
      movesRead: r.read,
      plans: r.plans,
      skipped: r.skipped,
      notScripted: r.notScripted,
      held: r.held,
      everyTick: {
        minBetweenHandsM: round(r.minHandsM),
        minHandToHeadM: round(r.minHeadM),
        maxUnderFeltM: round(r.maxUnderFeltM),
        maxWristErrorM: round(r.maxWristErrorM, 7),
        ticksWithoutJoints: r.lostTicks,
        ...(input === "controller" ? { kinds: r.kinds, maxTriggerError: round(r.maxTriggerError, 7), maxSqueezeError: round(r.maxSqueezeError, 7) } : {}),
      },
      console: consoleLines.filter((l) => /error/i.test(l)).slice(0, 10),
    });
    console.log(`seed ${seed}: ${ok ? `hand ended at tick ${r.ended}` : `NOT ended after ${r.tick} ticks`}; ${r.happenings.length} happenings; ${r.xrFrames} XR frames`);
  } catch (e) {
    exitCode = 1;
    hands.push({ seed, handEnded: false, error: e.message.split("\n")[0], console: consoleLines.slice(-10) });
    console.error(`seed ${seed} failed: ${e.message.split("\n")[0]}`);
  } finally {
    await browser.close();
  }
}
await server.close();

const tableWords = table === "real" ? "the real table of src/scenes/table (read through src/hands/table-port.ts)" : "the FAKE table of src/hands/fake-table.ts";
const ended = hands.filter((h) => h.handEnded);
const out = {
  what: `One whole hand of poker for each seed, played by ${by} (IWER, Meta Quest 3 profile) against the real game and ${tableWords}. The emulator is not a headset: what a real Quest 3 does is UNKNOWN.`,
  // What the Phase 2 gate reads: a whole hand reached its end by emulated tracked hands, on which commit, with which device profile.
  gate: {
    line: "emulator, not a headset",
    ...(input === "controller" ? { input: "controllers (the tracked hands' record is emulator_hands.json)" } : {}),
    aWholeHandReachedItsEnd: hands.length > 0 && ended.length === hands.length,
    seedsPlayed: hands.map((h) => h.seed),
    seedsEnded: ended.map((h) => h.seed),
    deviceProfile: info?.profile ?? null,
    emulator: `iwer ${version("iwer")}`,
    table,
    game: "real (src/game/system.ts)",
    commit: commit() + (dirty() ? "+changes" : ""),
    everyTick: {
      ticksWithoutJoints: hands.reduce((n, h) => n + (h.everyTick?.ticksWithoutJoints ?? 0), 0),
      minBetweenHandsM: Math.min(...hands.map((h) => h.everyTick?.minBetweenHandsM ?? Infinity)),
      minHandToHeadM: Math.min(...hands.map((h) => h.everyTick?.minHandToHeadM ?? Infinity)),
      maxUnderFeltM: Math.max(...hands.map((h) => h.everyTick?.maxUnderFeltM ?? -Infinity)),
      skippedSteps: hands.reduce((n, h) => n + (h.skipped?.length ?? 0), 0),
    },
  },
  label: "MEASURED on this machine by tools/emulator/hands-play.mjs",
  when: mountainTime(),
  commit: commit() + (dirty() ? "+changes" : ""),
  machine: machine(),
  browser: browserVersion(),
  packages: { iwer: version("iwer"), vite: version("vite"), "playwright-core": version("playwright-core") },
  how:
    input === "controller"
      ? "Each tick: the scripted player's hands and head are set on the emulated device (each hand as the controller it would hold: the grip that puts the wrist where the script has it, the trigger at the pinch, the squeeze at the mean curl of the last three fingers), one XR frame is stepped, the grips, triggers, squeezes and the viewer pose are read from the XRFrame with the page's own reader (readHeadsetFrame) and go through the page's own headset source (controllerHand of src/hands) into the hands system; then the real game and the hands step that tick. The page steps every frame itself; no wall clock is read. A hand is not driven by its fingers: what a controller cannot say is lost, as in a headset with controllers."
      : "Each tick: the scripted player's hands and head are set on the emulated device (wrist pinned, pose open, each finger blended toward fist by its curl, pinch value), one XR frame is stepped, the 25 joints of each hand and the viewer pose are read from the XRFrame and go through the tracked-hand reader into the hands system. One XR frame a tick; no wall clock.",
  emulator: info,
  fit: input === "controller" ? { what: "Where the emulator's grip is from the pose that is set on a controller (it sets the origin of the pointing ray), each side, and the check of that measure on a second, turned pose.", sides: fit } : { what: "What the tracked-hand reader reads off the emulator's joints for hands set through the mapping (right hand).", shapes: fit },
  hands,
};
writeFileSync(join(records, recordName), JSON.stringify(out, null, 2) + "\n");
console.log(`${ended.length} of ${hands.length} hands reached their end by ${by} (an emulator, not a headset).`);
console.log(`Written ${join("tools", "emulator", "records", recordName)}`);
process.exit(exitCode);
