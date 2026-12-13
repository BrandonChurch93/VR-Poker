// B7761 (5)(ii): ONE start, two stills and no third. Rough, the seat (the player's eyes), seed 1987, tick 68,404, the words off.
// Still A: no ask (the table reads skin 1, cloth 1). Still B: globalThis.donnieSheen = { skin: 0.28, cloth: 1 } set before the page's own files run.
// The game's own page from the working tree (vite's server, its cache in /dev/shm) and the workspace's own browser. Nothing is written on root.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { launch } from "../../../../tools/lib/browser.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const S = "/dev/shm/men_builder-b6106";
const OUT = `${S}/b7761`;
mkdirSync(OUT, { recursive: true });
const tier = "rough", W = 2720, H = 1530, SEED = 1987, TICK = 68404;
const PAIR = [{ tag: "skin1.00", ask: null }, { tag: "skin0.28", ask: { skin: 0.28, cloth: 1 } }];
const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const server = await createServer({ root: ROOT, cacheDir: `${S}/vite`, logLevel: "warn", server: { port: 5199, strictPort: true, host: "127.0.0.1" } });
await server.listen();
console.log(`PAIR server up ${sec()} s; tree ${ROOT}`);
const { page, consoleLines, close } = await launch({ width: 1920, height: 1080 });
const bad = [];
page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
page.on("requestfailed", (r) => bad.push(`failed ${r.url()}`));
let code = 0;
try {
  for (const shot of PAIR) {
    if (shot.ask) await page.addInitScript((a) => { globalThis.donnieSheen = a; }, shot.ask);
    const q = new URLSearchParams({ mode: "capture", tier, w: String(W), h: String(H), preset: "night.first", seed: String(SEED) });
    await page.goto(`http://127.0.0.1:5199/?${q}`, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 });
    await page.evaluate(() => window.vrPoker.ready);
    const ask = await page.evaluate(() => JSON.stringify(globalThis.donnieSheen ?? null));
    const table = await page.evaluate(async () => { try { const m = await import("/src/scenes/donnie/built/wear.ts"); return JSON.stringify(m.PAINTED_SHEEN); } catch (e) { return `NOT READ (${String(e.message).slice(0, 120)})`; } });
    console.log(`PAIR ${shot.tag} page ready ${sec()} s | the ask on the page ${ask} | the table by the page's own import ${table}`);
    await page.evaluate(() => window.vrPoker.setAutoplay(true));
    let at = await page.evaluate(() => window.vrPoker.state().tick);
    while (at < TICK) {
      const n = Math.min(2000, TICK - at);
      at = await page.evaluate((n) => { window.vrPoker.step(n); return window.vrPoker.state().tick; }, n);
    }
    const st = await page.evaluate(() => { const w = window.vrPoker.state(); const v = w.men.Donnie; return { tick: w.tick, over: w.game.over, action: v.action, variant: v.variant, since: v.actionSince }; });
    const off = await page.evaluate(() => window.vrPoker.setCaptions(false));
    await page.evaluate(() => window.vrPoker.setCamera());
    console.log(`PAIR ${shot.tag} state | tick ${st.tick}, over ${st.over} | Donnie: ${st.action} variant ${st.variant} since ${st.since} | setCaptions(false) gave ${off} | at ${sec()} s`);
    const drawn = Date.now();
    const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
    const stats = await page.evaluate(() => { const s = window.vrPoker.stats(); return { calls: s.calls, samples: s.samples }; });
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    const file = `${OUT}/still.${tier}.t${TICK}.seat.${shot.tag}.png`;
    writeFileSync(file, png);
    console.log(`PAIR ${shot.tag} still | the player's eyes | drawn in ${((Date.now() - drawn) / 1000).toFixed(1)} s, ${stats.calls} calls, ${stats.samples} samples | ${png.length} bytes | ${file} | at ${sec()} s`);
  }
} catch (e) { code = 1; console.log(`PAIR RUN ERROR ${String(e.message).slice(0, 600)}`); }
for (const l of consoleLines.filter((l) => /^(error|pageerror|warning)/.test(l)).slice(0, 25)) console.log(`  page ${l.slice(0, 300)}`);
for (const l of bad.slice(0, 12)) console.log(`  not found ${l}`);
console.log(`PAIR END ${sec()} s, exit ${code}`);
await close().catch(() => {});
await server.close().catch(() => {});
process.exit(code);
