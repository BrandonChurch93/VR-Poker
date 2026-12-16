// A probe, not a gate (B8562): the same frames of one take drawn at a named tier by vrPoker.still("eyes", frame)
// on a built site, each timed, with what the page says of itself.
//   node tools/probes/p7join/tierstill.mjs <siteDir> <take.json> <outDir> <tier> <frame,frame,...>
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { browserArgs } from "../../../tools/lib/browser.mjs";
import { findBrowser } from "../../../tools/lib/paths.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
const [site, takeFile, outDir, tier, frames] = process.argv.slice(2);
const out = resolve(outDir);
mkdirSync(out, { recursive: true });
const handed = join(out, `handed.${tier}`);
rmSync(handed, { recursive: true, force: true });
mkdirSync(handed, { recursive: true });
writeFileSync(join(handed, "clip-take.json"), readFileSync(takeFile));
const served = await serveDirs([resolve(site), handed]);
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: browserArgs });
const rec = { tier, site, take: createHash("sha256").update(readFileSync(takeFile)).digest("hex"), frames: [] };
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  page.on("pageerror", (e) => console.log(`page error: ${String(e.message).split("\n")[0]}`));
  const t0 = Date.now();
  await page.goto(`${served.address}?mode=capture&tier=${tier}&w=1280&h=720`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 1200000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async () => { const text = await (await fetch("/clip-take.json", { cache: "no-store" })).text(); await window.vrPoker.loadTake(text); window.vrPoker.setCaptions(true); });
  rec.loadSeconds = (Date.now() - t0) / 1000;
  for (const f of frames.split(",")) {
    const r = await page.evaluate((i) => { const a = performance.now(); const url = window.vrPoker.still("eyes", i); return { ms: performance.now() - a, url }; }, Number(f));
    const png = Buffer.from(r.url.split(",")[1], "base64");
    const name = `${tier}.f${String(f).padStart(4, "0")}.png`;
    writeFileSync(join(out, name), png);
    rec.frames.push({ frame: Number(f), seconds: r.ms / 1000, file: name, bytes: png.length, sha256: createHash("sha256").update(png).digest("hex") });
    console.log(`${tier}: frame ${f}, ${(r.ms / 1000).toFixed(1)} s`);
  }
  const info = await page.evaluate(() => { const i = window.vrPoker.info(); return { tier: i.tier, assets: i.assets, sceneTier: i.sceneTier, samples: i.samples, format: i.format, captions: i.captions, renderer: i.renderer, standIns: i.standInUnits ?? i.standIns ?? null, stats: i.stats ?? null, men: i.men }; });
  rec.info = info;
} finally {
  await browser.close().catch(() => {});
  await served.close();
  rmSync(handed, { recursive: true, force: true });
  writeFileSync(join(out, `${tier}.record.json`), JSON.stringify(rec, null, 1));
}
