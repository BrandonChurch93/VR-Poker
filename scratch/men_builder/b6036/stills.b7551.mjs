// B7551 (7): four stills, rough, one walk, one process. The runner of B7335 (3) (out/work/men/b7335/side.mjs, itself the runner of
// B7205 (4)) with the camera set for the close still and put back to the player's eyes after it (src/capture/api.ts 811).
// The game's own page from the working tree (the dev server, its cache in /dev/shm) and the workspace's own browser; the night of
// seed 1987 stepped by the page's own step(). node stills.mjs. Nothing is written on root; nothing under src is touched.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { launch } from "../../../../tools/lib/browser.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const S = "/dev/shm/men_builder-b6106";
const OUT = `${S}/b7551`;
// Room space, metres; x the player's right, z toward the player, origin under the table's centre. The close cameras are mine, from the piles' places of holdstep.b7542.txt.
const SHOTS = [
  { tick: 38936, man: "Donnie", count: 68, cam: { place: [0.25, 0.9, 0.31], aim: [0.366, 0.765, 0.039], fov: 35 } },
  { tick: 68404, man: "Vince", count: 92, cam: { place: [-0.25, 0.9, 0.33], aim: [-0.373, 0.765, 0.057], fov: 35 } },
];
const tier = "rough", W = 2720, H = 1530, SEED = 1987;
const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const server = await createServer({ root: ROOT, cacheDir: `${S}/vite`, logLevel: "warn", server: { port: 5199, strictPort: true, host: "127.0.0.1" } });
await server.listen();
console.log(`STILLS server up ${sec()} s; tree ${ROOT}`);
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
  console.log(`STILLS page ready ${sec()} s`);
  const info = await page.evaluate(() => { const i = window.vrPoker.info(); return JSON.parse(JSON.stringify({ tier: i.tier, samples: i.samples, preset: i.preset, seed: i.seed, format: i.format, renderer: i.renderer })); });
  console.log(`STILLS info | ${JSON.stringify(info).slice(0, 800)}`);
  const auto = await page.evaluate(() => window.vrPoker.setAutoplay(true));
  let at = await page.evaluate(() => window.vrPoker.state().tick);
  console.log(`STILLS autoplay ${auto}; the night stands on tick ${at}`);
  for (const shot of SHOTS) {
    while (at < shot.tick) {
      const n = Math.min(2000, shot.tick - at);
      at = await page.evaluate((n) => { window.vrPoker.step(n); return window.vrPoker.state().tick; }, n);
    }
    const st = await page.evaluate((man) => { const w = window.vrPoker.state(); const v = w.men[man]; return { tick: w.tick, over: w.game.over, action: v.action, variant: v.variant, since: v.actionSince }; }, shot.man);
    console.log(`STILLS state | tick ${st.tick}, over ${st.over} | ${shot.man}: ${st.action} variant ${st.variant} since ${st.since}, count ${shot.count} of his top up | at ${sec()} s`);
    for (const view of ["seat", "close"]) {
      const cam = await page.evaluate((c) => (c ? window.vrPoker.setCamera(c.place, c.aim, c.fov) : window.vrPoker.setCamera()), view === "close" ? shot.cam : null);
      const drawn = Date.now();
      const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
      const stats = await page.evaluate(() => { const s = window.vrPoker.stats(); return { calls: s.calls, samples: s.samples }; });
      const png = Buffer.from(dataUrl.split(",")[1], "base64");
      const file = `${OUT}/still.${tier}.t${shot.tick}.${view}-${shot.man.toLowerCase()}.png`;
      writeFileSync(file, png);
      console.log(`STILLS still | tick ${shot.tick} ${view} | camera ${cam ? JSON.stringify(cam) : "the player's eyes"} | drawn in ${((Date.now() - drawn) / 1000).toFixed(1)} s, ${stats.calls} calls, ${stats.samples} samples | ${file}, ${(png.length / 1e6).toFixed(2)} MB | at ${sec()} s`);
    }
    await page.evaluate(() => window.vrPoker.setCamera());
  }
} catch (e) { code = 1; console.log(`STILLS RUN ERROR ${String(e.message).slice(0, 600)}`); }
for (const l of consoleLines.filter((l) => /^(error|pageerror|warning)/.test(l)).slice(0, 25)) console.log(`  page ${l.slice(0, 300)}`);
for (const l of bad.slice(0, 12)) console.log(`  not found ${l}`);
console.log(`STILLS END ${sec()} s, exit ${code}`);
await close().catch(() => {});
await server.close().catch(() => {});
process.exit(code);
