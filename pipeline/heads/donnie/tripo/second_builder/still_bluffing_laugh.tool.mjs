// B7119 (2): ONE STILL: BLUFFING DONNIE IN HIS LAUGH, AS THE PAGE STANDS (Donnie's head's second builder, Dec 12, 2026).
//
//   node <this file> <the join's tree> <out.png> [seed 5] [tick 58348] [tier rough] [wall seconds 270]
//
// ONE start. It changes no file of the join's and patches nothing the page is served. It opens the join's page
// the way the join's own tools do: vite's page server of the tree in this process (as tools/donnie-lid-probe.mjs),
// on a free port of 127.0.0.1, closed at the end; the tree's pinned browser (tools/lib/browser.mjs, `launch`),
// drawing in software; the address of tools/lib/frozen.mjs (mode capture, tier, w, h, preset, seed).
// In capture no tick is stepped until `vrPoker.step` (src/capture/api.ts line 277). The made-up player is put on
// at tick 0 (`setAutoplay(true)`), as the count of item 242 played (startNight with autoplay), and the night is
// stepped to the tick. There the tool reads Donnie's slice. Where it is the forecast's (row F1.33 begun at tick
// 58327, the tell donnie_goes_quiet, the action laugh) the still is drawn there; where it is not, the night is
// stepped on, 4 ticks at a time, to the first tick at which he holds that tell in a laugh on a sound row at
// least 20 ticks old, up to tick 100000; and where none is found, or the wall is reached, NO still is drawn.
// The camera: from the player's eyes (world.hands.head.p) to Donnie's head (world.men.Donnie.head), lowered
// 0.04 m, 16 degrees upright; the view "eyes"; 1920x1080.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const tree = process.argv[2];
const out = process.argv[3];
const seed = Number(process.argv[4] ?? 5);
const wantTick = Number(process.argv[5] ?? 58348);
const tier = process.argv[6] ?? "rough";
const wall = Number(process.argv[7] ?? 270);
if (!tree || !out) {
  console.error("usage: node still_bluffing_laugh.tool.mjs <tree> <out.png> [seed] [tick] [tier] [wall]");
  process.exit(2);
}
const W = 1920;
const H = 1080;
const FOV = 16;
const LOWER = 0.04;
const LAUGH_ROWS = ["F1.31", "F1.32", "F1.33", "F1.34", "F1.35"];
const t0 = Date.now();
const secs = () => (Date.now() - t0) / 1000;
const record = { what: "B7119 (2): one still, bluffing Donnie in his laugh, as the page stands", tree, seed, wantTick, tier, width: W, height: H, fovDegrees: FOV, aimLoweredM: LOWER, wallSeconds: wall, drawn: false };
const writeRecord = () => writeFileSync(out + ".record.json", JSON.stringify(record, null, 1) + "\n");

let server = null;
let closeBrowser = null;
let code = 0;
try {
  const { createServer } = await import(join(tree, "node_modules/vite/dist/node/index.js"));
  const { launch } = await import(join(tree, "tools/lib/browser.mjs"));
  process.chdir(tree);
  server = await createServer({ root: tree, server: { port: 0, host: "127.0.0.1", watch: null }, logLevel: "silent" });
  await server.listen();
  const port = server.httpServer.address().port;
  const opened = await launch({ width: W, height: H });
  closeBrowser = opened.close;
  const { page, consoleLines } = opened;
  const q = new URLSearchParams({ mode: "capture", tier, w: String(W), h: String(H), preset: "night.first", seed: String(seed) });
  await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: Math.max(10, wall - secs() - 60) * 1000 });
  await page.evaluate(() => window.vrPoker.ready);
  record.readySeconds = secs();
  const info = await page.evaluate(() => {
    try {
      const i = window.vrPoker.info();
      return JSON.parse(JSON.stringify({ tier: i.tier ?? null, sceneTier: i.sceneTier ?? null, samples: i.samples ?? null, men: i.men ?? null, renderer: i.renderer ?? null, standIns: i.standIns ?? null, game: i.game ?? null, views: i.views ?? null }));
    } catch (e) {
      return { infoFailed: String(e && e.message ? e.message : e) };
    }
  });
  record.info = info;

  const donnie = () =>
    page.evaluate(() => {
      const w = window.vrPoker.state();
      const d = w.men.Donnie;
      return { tick: w.tick, seed: w.seed, autoplay: w.hands.autoplay, over: w.game.over, lineId: d.lineId, lineSince: d.lineSince, tells: [...(d.tells ?? [])], temper: d.temper ?? 0, action: d.action, actionSince: d.actionSince, actionUntil: d.actionUntil, head: d.head ?? null, eye: w.hands.head.p };
    });
  const first = await donnie();
  record.atStart = { tick: first.tick, seed: first.seed, autoplay: first.autoplay };
  if (first.tick !== 0) throw new Error(`the page's night stands at tick ${first.tick} before any step, not at 0: not the night of the count`);
  record.autoplaySet = await page.evaluate(() => window.vrPoker.setAutoplay(true));

  // Stepped to the tick, 4000 ticks a call, the wall read between calls.
  let now = 0;
  while (now < wantTick) {
    if (secs() > wall - 40) throw new Error(`the wall: at tick ${now} of ${wantTick} after ${secs().toFixed(1)} s; no still is drawn`);
    const n = Math.min(4000, wantTick - now);
    now = await page.evaluate((k) => {
      window.vrPoker.step(k);
      return window.vrPoker.state().tick;
    }, n);
  }
  record.steppedSeconds = secs();
  let d = await donnie();
  record.atWantedTick = { ...d, head: undefined, eye: undefined };
  const isIt = (s) => LAUGH_ROWS.includes(s.lineId) && s.tells.includes("donnie_goes_quiet") && s.action === "laugh" && s.tick - s.lineSince >= 20;
  record.asForecast = d.tick === wantTick && d.lineId === "F1.33" && d.lineSince === 58327 && d.tells.includes("donnie_goes_quiet") && d.action === "laugh";
  if (!record.asForecast) {
    // Not the forecast's tick: on, 4 ticks at a time, to the first tick of a bluffing laugh.
    while (!isIt(d) && d.tick < 100000 && !d.over) {
      if (secs() > wall - 40) throw new Error(`the wall: no bluffing laugh found up to tick ${d.tick} after ${secs().toFixed(1)} s; no still is drawn`);
      await page.evaluate(() => {
        for (let i = 0; i < 50; i++) {
          window.vrPoker.step(4);
          const w = window.vrPoker.state();
          const m = w.men.Donnie;
          if ((m.tells ?? []).includes("donnie_goes_quiet") && m.action === "laugh" && m.lineId && m.lineId.startsWith("F1.3") && w.tick - m.lineSince >= 20) break;
        }
      });
      d = await donnie();
    }
    if (!isIt(d)) throw new Error(`no bluffing laugh of his found from tick ${wantTick} to tick ${d.tick}; no still is drawn`);
  }
  record.atStill = { ...d };
  if (!d.head) throw new Error("world.men.Donnie.head is not written on his slice; no camera can be aimed; no still is drawn");

  const aim = [d.head[0], d.head[1] - LOWER, d.head[2]];
  record.camera = { place: d.eye, aim, fovDegrees: FOV };
  const started = secs();
  const dataUrl = await page.evaluate(({ eye, aim, fov }) => {
    window.vrPoker.setCamera(eye, aim, fov);
    return window.vrPoker.still("eyes");
  }, { eye: d.eye, aim, fov: FOV });
  record.drawSeconds = secs() - started;
  const after = await donnie();
  record.tickAfterTheStill = after.tick;
  const png = Buffer.from(String(dataUrl).split(",")[1], "base64");
  writeFileSync(out, png);
  record.drawn = true;
  record.bytes = png.length;
  record.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8);
} catch (e) {
  code = 1;
  record.stopped = e instanceof Error ? e.message : String(e);
  console.error("STOPPED:", record.stopped);
} finally {
  record.seconds = secs();
  writeRecord();
  if (closeBrowser) await closeBrowser().catch(() => {});
  if (server) await server.close().catch(() => {});
}
console.log(JSON.stringify({ drawn: record.drawn, asForecast: record.asForecast ?? null, seconds: record.seconds, atStill: record.atStill ? { tick: record.atStill.tick, lineId: record.atStill.lineId, lineSince: record.atStill.lineSince, tells: record.atStill.tells, action: record.atStill.action } : null, bytes: record.bytes ?? 0, stopped: record.stopped ?? null }));
process.exit(code);
