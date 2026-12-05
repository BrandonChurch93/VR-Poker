#!/usr/bin/env node
// The look builder's own still: one frame like tools/still.mjs, with what the bench needs on top:
//   --lamp 0..1 / --neon 0..1   the level a still asks for (the address carries it; play never does)
//   --bench ball,head,cloths    the test things under the lamp (src/world/bench.ts)
//   --fanAngle deg              room bench ask: fixed ceiling-fan rotor angle in degrees (?fanAngle, src/scenes/room/shapes.ts)
//   --lampSwing rad             room bench ask: fixed lamp Z-axis swing in radians (?lampSwing, clamped to maxSwing)
//   --lampSwingZ rad            room bench ask: fixed lamp X-axis swing in radians (?lampSwingZ, clamped to maxSwing)
//   --lampRimY m                room bench ask: lamp shade rim height override (?lampRimY, height comparison sheets)
//   --place x,y,z --aim x,y,z --fov degrees   a free camera
//   --head FILE.glb             Sal's head, handed to the bench (needs --bench with anything)
//   --trial JSON       a light tried on the page (trial.mjs); nothing of it is in the config or in src/
//   --timing 1         also times the making of every surface layer (the clock is here, not in src/)
// node src/world/bench/still.mjs --view room.v1 --lamp 0 --format 2720x1530 --tier film --out out/work/world/x.png
import { readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "../../../tools/lib/page.mjs";
import { root, config } from "../../../tools/lib/paths.mjs";
import { applyTrial } from "./trial.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const format = formatOf(a.flag("format", "seatStill"), cfg);
const view = a.flag("view", "room.v1");
const frame = Number(a.flag("frame", "33"));
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const out = resolve(a.flag("out", "out/work/world/bench.png"));
const query = { preset };
for (const key of ["lamp", "neon", "bench", "fanAngle", "lampSwing", "lampSwingZ", "lampRimY"]) if (a.flag(key) !== undefined) query[key] = a.flag(key);
const three = (text) => (text ? text.split(",").map(Number) : null);
const place = three(a.flag("place"));
const aim = three(a.flag("aim"));
const fov = a.flag("fov") ? Number(a.flag("fov")) : undefined;

const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
  }, { preset, seed });
  if (a.flag("head")) {
    // Sal's head as pipeline/blender/look built it: the file's bytes go to the bench; nothing is copied into the site.
    const b64 = readFileSync(resolve(a.flag("head"))).toString("base64");
    const got = await page.evaluate(async (b64) => {
      const raw = atob(b64);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      return window.vrPokerWorld.bench.addHead(bytes.buffer);
    }, b64);
    console.log(`Head: ${JSON.stringify(got)}`);
  }
  const tried = a.flag("trial") ? await applyTrial(page, JSON.parse(a.flag("trial"))) : null;
  if (tried) console.log(`Tried: ${JSON.stringify(tried)}`);
  if (place && aim) await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place, aim, fov });
  const started = now();
  const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
  const firstSeconds = seconds(started);
  // With --timing the frame is drawn again: the second drawing has nothing left to make (layers, programs).
  let drawSeconds = null;
  if (a.flag("timing") !== undefined) {
    const again = now();
    await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
    drawSeconds = seconds(again);
  }
  const stats = await page.evaluate(() => window.vrPoker.stats());
  const world = await page.evaluate(() => (window.vrPokerWorld ? window.vrPokerWorld.cost() : null));
  let layers = null;
  if (a.flag("timing") !== undefined && world) {
    layers = await page.evaluate(() => {
      const made = [];
      for (const name of window.vrPokerWorld.names()) {
        const t = performance.now();
        const px = window.vrPokerWorld.make(name);
        made.push({ name, px, ms: Math.round(performance.now() - t) });
      }
      return made;
    });
  }
  writeFileSync(out, pngOf(dataUrl));
  writeRecord(out, { what: "world bench still", view, frame, preset, seed, tier, samples: info.samples, format, query, place, aim, fov, tried, loadSeconds, firstSeconds, drawSeconds, stats, world, layers, renderer: info.renderer, standIns: info.standIns });
  console.log(`Still: ${relative(root, out)} (${format.width}x${format.height}, ${tier}); loaded ${loadSeconds.toFixed(1)} s, first drawing ${firstSeconds.toFixed(1)} s${drawSeconds === null ? "" : `, drawn again ${drawSeconds.toFixed(1)} s`}.`);
  console.log(`Stats: ${JSON.stringify(stats)}`);
  if (world) console.log(`World: ${JSON.stringify(world)}`);
  if (layers) console.log(`Layers: ${JSON.stringify(layers)}`);
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
