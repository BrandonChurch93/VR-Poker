// B7335 (3): Vince's top up from beside his hand. The runner of B7205 (4) with ONE new call, setCamera, the page's own free camera of capture (src/capture/api.ts 811).
// B7205 (4): the game's own page from the working tree (the dev server, its cache in /dev/shm) and the workspace's
// own browser; the night of seed 1987 stepped by the page's own step(), a still from the player's eyes on each tick
// named. node seat.mjs <tier> <label> <tick> [<tick> ...]. Nothing is written on root.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { launch } from "../../../../tools/lib/browser.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const S = "/dev/shm/men_builder-b6106";
const OUT = `${S}/b7335`;
// The camera, reckoned by paper (FORECAST.B7335.1): room space, metres; x the player's right, z toward the player, origin under the table's centre.
const CAM = { place: [-0.449, 0.78, 0.502], aim: [-0.53, 0.78, 0.11], fov: 50 };
const [tier, label, ...rest] = process.argv.slice(2);
const ticks = rest.map(Number);
const W = 2720, H = 1530, SEED = 1987;
const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const server = await createServer({ root: ROOT, cacheDir: `${S}/vite`, logLevel: "warn", server: { port: 5199, strictPort: true, host: "127.0.0.1" } });
await server.listen();
console.log(`SEAT server up ${sec()} s; tree ${ROOT}`);
const { page, consoleLines, close } = await launch({ width: 1920, height: 1080 });
const bad = [];
page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
page.on("requestfailed", (r) => bad.push(`failed ${r.url()}`));
let code = 0;
try {
  const q = new URLSearchParams({ mode: "capture", tier, w: String(W), h: String(H), preset: "night.first", seed: String(SEED) });
  await page.goto(`http://127.0.0.1:5199/?${q}`, { waitUntil: "load", timeout: 180000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  console.log(`SEAT page ready ${sec()} s`);
  const info = await page.evaluate(() => { const i = window.vrPoker.info(); return JSON.parse(JSON.stringify({ tier: i.tier, samples: i.samples, preset: i.preset, seed: i.seed, format: i.format, men: i.men, game: i.game, standIns: i.standIns, renderer: i.renderer })); });
  console.log(`SEAT info | ${JSON.stringify(info).slice(0, 1500)}`);
  const auto = await page.evaluate(() => window.vrPoker.setAutoplay(true));
  let at = await page.evaluate(() => window.vrPoker.state().tick);
  console.log(`SEAT autoplay ${auto}; the night stands on tick ${at}`);
  const cam = await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), CAM);
  console.log(`SEAT camera | ${JSON.stringify(cam)}`);
  for (const target of ticks) {
    while (at < target) {
      const n = Math.min(2000, target - at);
      at = await page.evaluate((n) => { window.vrPoker.step(n); return window.vrPoker.state().tick; }, n);
    }
    const st = await page.evaluate(() => { const w = window.vrPoker.state(); const v = w.men.Vince; return { tick: w.tick, over: w.game.over, action: v.action, since: v.actionSince, cut: !!v.cut }; });
    const drawn = Date.now();
    const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
    const stats = await page.evaluate(() => { const s = window.vrPoker.stats(); return { calls: s.calls, triangles: s.triangles, samples: s.samples }; });
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    const file = `${OUT}/still.${label}.${tier}.t${target}.png`;
    writeFileSync(file, png);
    console.log(`SEAT still | ${label} ${tier} | asked tick ${target}, the page's tick ${st.tick}, over ${st.over} | Vince: ${st.action} since ${st.since}${st.cut ? ", a cut" : ""} | drawn in ${((Date.now() - drawn) / 1000).toFixed(1)} s, ${stats.calls} calls, ${stats.samples} samples | ${file}, ${(png.length / 1e6).toFixed(2)} MB | at ${sec()} s`);
  }
} catch (e) { code = 1; console.log(`SEAT RUN ERROR ${String(e.message).slice(0, 600)}`); }
for (const l of consoleLines.filter((l) => /^(error|pageerror|warning)/.test(l)).slice(0, 25)) console.log(`  page ${l.slice(0, 300)}`);
for (const l of bad.slice(0, 12)) console.log(`  not found ${l}`);
console.log(`SEAT END ${sec()} s, exit ${code}`);
await close().catch(() => {});
await server.close().catch(() => {});
process.exit(code);
