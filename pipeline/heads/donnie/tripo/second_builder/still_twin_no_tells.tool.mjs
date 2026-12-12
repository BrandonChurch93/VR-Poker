// B7127 (2): THE TWIN OF ITEM 245'S STILL: THE SAME NIGHT, THE SAME MOMENT, THE TELLS' ADDS HELD AT 0
// BY THIS TOOL ALONE (Donnie's head's second builder, Dec 12, 2026).
//
//   node <this file> <the join's tree> <out.png> <item 245's record.json> [seed 5] [tick 58348] [tier rough] [wall 110]
//
// ONE start. It is still_bluffing_laugh.tool.mjs (item 245) with three things added and its search taken out:
//  (a) THE HOLD. No src line, no file of the join's and no head file is changed, and nothing the page is served is
//      patched. The tells' adds are laid at ONE place, src/faces/live.ts line 1101, from the page's own numbers
//      (config/showcase.json, faces.live.tellMixes), which the page holds as ONE object in its memory
//      (src/main.ts line 12 and src/core/config.ts lines 3 and 10 take the same module; it is not frozen). At tick
//      0, before any step, this tool, in the page, takes that same module by the address the page itself took it
//      by (read from the page's served src/main.ts and src/core/config.ts) and sets every tell's mix to an empty
//      mix in the page's memory. It then reads the mixes back through src/core/config.ts's `config`. Where the
//      two addresses differ, or `config` is not that same object, or a mix is not empty when read back, the adds
//      are NOT held: the tool stops and NO still is drawn.
//  (b) THE SAME NIGHT. At the tick, Donnie's slice, his head's place and the player's eyes must be item 245's
//      record's, value for value. Where one differs the night is not the same: NO still is drawn.
//  (c) The tells themselves stand in the game's state (he still holds donnie_goes_quiet); what else the page
//      does with a tell (live.ts line 593, `stillTells`) is not touched. Only the adds are at 0.
// The camera, the view, the size and the tier are item 245's.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const tree = process.argv[2];
const out = process.argv[3];
const firstRecordPath = process.argv[4];
const seed = Number(process.argv[5] ?? 5);
const wantTick = Number(process.argv[6] ?? 58348);
const tier = process.argv[7] ?? "rough";
const wall = Number(process.argv[8] ?? 110);
if (!tree || !out || !firstRecordPath) {
  console.error("usage: node still_twin_no_tells.tool.mjs <tree> <out.png> <item 245's record.json> [seed] [tick] [tier] [wall]");
  process.exit(2);
}
const firstRecord = JSON.parse(readFileSync(firstRecordPath, "utf8"));
const W = 1920;
const H = 1080;
const FOV = 16;
const LOWER = 0.04;
const t0 = Date.now();
const secs = () => (Date.now() - t0) / 1000;
const record = { what: "B7127 (2): the twin of item 245's still: the same night and moment, the tells' adds held at 0 by the tool alone", tree, seed, wantTick, tier, width: W, height: H, fovDegrees: FOV, aimLoweredM: LOWER, wallSeconds: wall, drawn: false };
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
  // (a) THE HOLD, at tick 0, before any step.
  const held = await page.evaluate(async () => {
    const served = async (u) => (await fetch(u)).text();
    const spec = (src) => {
      const m = src.match(/from\s+["']([^"']*showcase\.json[^"']*)["']/);
      return m ? m[1] : null;
    };
    const mainSpec = spec(await served("/src/main.ts"));
    const coreSpec = spec(await served("/src/core/config.ts"));
    if (!mainSpec || !coreSpec) return { held: false, why: "the page's address of config/showcase.json is not found in its served src/main.ts or src/core/config.ts", mainSpec, coreSpec };
    const mainUrl = new URL(mainSpec, location.origin + "/src/main.ts").href;
    const coreUrl = new URL(coreSpec, location.origin + "/src/core/config.ts").href;
    if (mainUrl !== coreUrl) return { held: false, why: "src/main.ts and src/core/config.ts take config/showcase.json by two addresses", mainUrl, coreUrl };
    const raw = await import(mainUrl);
    const core = await import("/src/core/config.ts");
    const same = core.config === raw.default;
    const mixes = raw.default.faces.live.tellMixes;
    const before = JSON.parse(JSON.stringify(mixes));
    for (const k of Object.keys(mixes)) mixes[k] = {};
    const back = JSON.parse(JSON.stringify(core.config.faces.live.tellMixes));
    const empty = Object.keys(back).length === Object.keys(before).length && Object.values(back).every((m) => Object.keys(m).length === 0);
    const loaded = performance.getEntriesByType("resource").map((e) => e.name);
    return { held: same && empty, why: same ? (empty ? null : "a mix is not empty when read back") : "src/core/config.ts's config is not the module's object", mainSpec, coreSpec, mainUrl, same, before, back, pageLoadedThatAddress: loaded.includes(mainUrl), resourceEntries: loaded.length };
  });
  record.hold = held;
  if (!held.held) throw new Error(`the tells' adds are NOT held at 0 (${held.why}); no still is drawn`);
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
  // (b) THE SAME NIGHT as item 245's record, value for value.
  const was = firstRecord.atStill;
  const differ = Object.keys(was).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(d[k]));
  record.asFirstStill = differ.length === 0;
  record.differsFromFirstStill = differ.map((k) => ({ key: k, first: was[k], twin: d[k] ?? null }));
  record.asForecast = record.asFirstStill;
  if (differ.length) throw new Error(`the night is not item 245's at tick ${d.tick}: ${differ.join(", ")} differ; no still is drawn`);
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
  // AFTER the still (so nothing of the draw is touched): what live.ts's own addsAt lays on him at this tick with
  // the page's numbers as held, and with the tells' mixes as they stood before the hold (a copy; nothing set back).
  // No body and no sound row are handed in: the temper, the tells and the listening alone. Recorded; not a gate.
  record.addsRead = await page.evaluate(async ({ before }) => {
    try {
      const live = await import("/src/faces/live.ts");
      const core = await import("/src/core/config.ts");
      const w = window.vrPoker.state();
      const pick = (a) => ({ mouthPressLeft: a.mouthPressLeft ?? 0, mouthPressRight: a.mouthPressRight ?? 0, browInnerUp: a.browInnerUp ?? 0, cheekSquintLeft: a.cheekSquintLeft ?? 0, mouthSmileLeft: a.mouthSmileLeft ?? 0 });
      const held = live.addsAt(w, "Donnie", w.tick, core.config, undefined).adds;
      const asItStood = { ...core.config, faces: { ...core.config.faces, live: { ...core.config.faces.live, tellMixes: before } } };
      const stood = live.addsAt(w, "Donnie", w.tick, asItStood, undefined).adds;
      return { tick: w.tick, tells: [...(w.men.Donnie.tells ?? [])], held: pick(held), asItStood: pick(stood) };
    } catch (e) {
      return { failed: String(e && e.message ? e.message : e) };
    }
  }, { before: held.before });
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
console.log(JSON.stringify({ drawn: record.drawn, held: record.hold ? record.hold.held : null, asFirstStill: record.asFirstStill ?? null, seconds: record.seconds, atStill: record.atStill ? { tick: record.atStill.tick, lineId: record.atStill.lineId, lineSince: record.atStill.lineSince, tells: record.atStill.tells, action: record.atStill.action } : null, bytes: record.bytes ?? 0, addsRead: record.addsRead ?? null, stopped: record.stopped ?? null }));
process.exit(code);
