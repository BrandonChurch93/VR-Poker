// The rough tier's frame time in the page's own loop (the lead's word of 1:50 PM, Dec 2, 2026): the number a
// headset feels, not a still's seconds. Run in a tree's root, ALONE on the machine (a tree is the repo or a
// worktree of it, so two trees are read the same way, one after the other):
//   node src/world/bench/frametime.mjs NAME [frames=300] [settle=30]
// It builds the tree's page once, opens it at ?mode=probe&tier=rough&stats=1 with the browser's frame limit
// ON (tools/lib/browser.mjs says why a page with its own loop wants it on), presses Sit down, and then prints
// (1) MINE: the gaps between N frame stamps of the browser's own frames after `settle` are left out (the
//     game draws once in each), and (2) PROBE: the page's own text (src/ui/page/meter.ts: 240 frames after 30).
// A still of the page goes to out/frame/NAME.png. On a machine that draws in software the stamps come on a
// 16.7 ms grid and the numbers are no graphics card's: the probe's text says so itself.
import path from "node:path";
import fs from "node:fs";
const cwd = process.cwd();
const [name = "tree", framesArg = "300", settleArg = "30"] = process.argv.slice(2);
const N = Number(framesArg), S = Number(settleArg);
const outDir = path.join(cwd, "out/frame");
fs.mkdirSync(outDir, { recursive: true });
const { frozenSite, serveDirs } = await import(path.join(cwd, "tools/lib/frozen.mjs"));
const { launch } = await import(path.join(cwd, "tools/lib/browser.mjs"));
const mt = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", hour: "numeric", minute: "2-digit", second: "2-digit" }).format(new Date());
console.log(`== ${name} start ${mt()}`);
const site = await frozenSite(cwd);
const served = await serveDirs([site.dir, site.publicDir].filter((d) => d && fs.existsSync(d)));
const { browser, page, consoleLines } = await launch({ width: 1280, height: 720, frameLimit: true });
console.log(`browser pid ${browser.process?.()?.pid ?? "?"}`);
try {
  await page.goto(`${served.address}?mode=probe&tier=rough&stats=1`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  console.log(`ready ${mt()}`);
  await page.click("#sit", { timeout: 60000 });
  await page.waitForFunction(() => document.body.dataset.state === "seated" || document.querySelector("#probe:not([hidden])"), null, { timeout: 300000 });
  console.log(`seated ${mt()}`);
  // (2) my own count on the same loop: one stamp per browser frame, the game draws once in each.
  const mine = await page.evaluate(({ N, S }) => new Promise((done) => {
    const stamps = []; let left = S;
    const tick = (t) => { if (left > 0) left--; else stamps.push(t); if (stamps.length > N) return done(stamps); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { N, S });
  const gaps = mine.slice(1).map((t, i) => t - mine[i]).sort((a, b) => a - b);
  const at = (q) => gaps[Math.min(gaps.length - 1, Math.floor(q * gaps.length))];
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  console.log(`MINE ${name}: frames ${gaps.length} after ${S}; mean ${mean.toFixed(2)} ms; median ${at(0.5).toFixed(2)}; p95 ${at(0.95).toFixed(2)}; worst ${gaps[gaps.length - 1].toFixed(2)}; best ${gaps[0].toFixed(2)}`);
  await page.waitForFunction(() => document.querySelector("#probe")?.dataset.done === "1", null, { timeout: 600000 });
  const text = await page.evaluate(() => document.querySelector("#probe-text").value);
  console.log(`PROBE ${name}:\n${text}`);
  const info = await page.evaluate(() => { try { const i = window.vrPoker.info(); return { tier: i.tier, format: i.format, commit: i.hashes?.commit }; } catch (e) { return String(e); } });
  console.log(`info ${JSON.stringify(info)}`);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) }).catch((e) => console.log("no screenshot: " + e.message.split("\n")[0]));
} catch (e) {
  console.log(`FAILED ${name}: ${e.message}\n  ${consoleLines.slice(-10).join("\n  ")}`);
} finally {
  await browser.close().catch(() => {});
  await served.close().catch(() => {});
  console.log(`== ${name} end ${mt()}`);
  process.exit(0);
}
