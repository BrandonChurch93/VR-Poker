#!/usr/bin/env node
// npm run sound:liveplaced -- [--runs N] [--loops N] [--no-table] [--load-to-press MS] [--wait MS]
// How long a placed sound gives nothing after the press, in a LIVE context of the build's headless
// browser: the real player (src/sound/player.ts), a voice at Sal's mouth on the tick of the press
// (liveFirstPlaced of src/sound/testing/offline.ts). Every run is a fresh browser: the browser keeps
// its table of head shapes once it has it. --loops N: N busy loops beside it. --no-table: the
// player is told not to make its panner at load, to set the two side by side. --load-to-press MS:
// the wait between making the player and the press (0 is the hardest). Nobody in the build can
// hear: the answer is times, in ms.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
const runs = Number(flag("runs", 5));
const loops = Number(flag("loops", 0));
const wait = Number(flag("wait", 20000));
const table = !process.argv.includes("--no-table");
const loadToPress = Number(flag("load-to-press", 0));
const dir = mkdtempSync(join(tmpdir(), "sound-liveplaced-"));
const kids = Array.from({ length: loops }, () => spawn("sh", ["-c", "while :; do :; done"]));
let code = 0;
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir]);
  const all = [];
  try {
    for (let n = 0; n < runs; n++) {
      const { browser, page } = await launch({ width: 320, height: 200 });
      try {
        await page.goto(served.address, { waitUntil: "load" });
        const a = await Promise.race([page.evaluate(([w, t, l]) => soundOffline.liveFirstPlaced(w, t, l), [wait, table, loadToPress]), new Promise((done) => setTimeout(() => done(null), wait + 20000))]);
        all.push(a);
        const ms = (v) => (v === null ? "never" : `${v.toFixed(0)} ms`);
        console.log(a === null ? `run ${n + 1}: no answer in ${wait + 20000} ms` : `run ${n + 1}: runs ${ms(a.runningMs)} after the press; first sample before the place at frame ${a.beforePlaceFrame}, after the place at frame ${a.afterPlaceFrame}; the place gave nothing for ${a.silentMs === null ? "ever" : `${a.silentMs.toFixed(1)} ms`} of the sound's own time; the page saw it ${ms(a.afterPlaceMs)} after the press`);
      } finally {
        await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 3000))]);
      }
    }
  } finally {
    await served.close();
  }
  const silent = all.filter((a) => a && a.silentMs !== null).map((a) => a.silentMs).sort((x, y) => x - y);
  console.log(`MEASURED, ${runs} fresh browsers, ${loops} busy loops beside, ${table ? "the player as built (its panner made at load)" : "the player told to make no panner at load"}, ${loadToPress} ms from load to press: the place gave nothing for ${silent.length ? `${silent[0].toFixed(1)} to ${silent[silent.length - 1].toFixed(1)} ms of the sound's own time (median ${silent[Math.floor(silent.length / 2)].toFixed(1)})` : "no run that answered"}; ${all.filter((a) => !a || a.afterPlaceMs === null).length} of ${runs} gave no signal after the place in ${wait} ms.`);
} catch (e) {
  console.error(`The measure failed: ${e.message}`);
  code = 2;
} finally {
  for (const k of kids) k.kill("SIGKILL");
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
