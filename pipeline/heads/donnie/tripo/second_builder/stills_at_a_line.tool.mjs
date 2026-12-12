// B7203 (5) / B7200 (3): STILLS OF ONE TIER AT THE SEAT'S OWN VIEW AT TICKS OF A NAMED LINE OF DONNIE'S
// (Donnie's head's second builder, Dec 12, 2026).
//   node <this file> <the join's tree> <out prefix> <tier> <wall seconds> <preset> <seed> <lineId> <lineSince> <ticks after lineSince, e.g. 71,100>
// ONE page, ONE browser, the page as it stands (nothing answered with another file); in-process page server of
// the join's tree (read only); autoplay on, stepped to lineSince + each tick, then a still at the seat's own
// view (setCamera(null), still("eyes")), 1920x1080. No still is drawn unless at the first tick the page itself
// names the line with that lineSince. Memory available and root's free are read every second; the run stops
// itself (exit 3) when either falls under 1,600 MB (B7203 (4)).
import { writeFileSync, readFileSync, statfsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const [tree, prefix, TIER, wallArg, preset, seedArg, LINE, sinceArg, ticksArg] = process.argv.slice(2);
const wall = Number(wallArg);
const seed = Number(seedArg);
const since = Number(sinceArg);
const offs = String(ticksArg ?? "").split(",").filter(Boolean).map(Number);
if (!tree || !prefix || !["rough", "film"].includes(TIER) || !preset || !LINE || !offs.length || [wall, seed, since, ...offs].some((n) => !Number.isFinite(n))) {
  console.error("usage: node stills_at_a_line.tool.mjs <tree> <out prefix> <rough|film> <wall> <preset> <seed> <lineId> <lineSince> <ticks>");
  process.exit(2);
}
const W = 1920;
const H = 1080;
const memAvailMB = () => Math.round(Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))[1]) / 1024);
const rootFreeMB = () => {
  const s = statfsSync("/");
  return Math.round((s.bavail * s.bsize) / 1048576);
};
const sha8 = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);
const t0 = Date.now();
const secs = () => Number(((Date.now() - t0) / 1000).toFixed(1));
const record = { what: "B7203 (5): stills of ONE tier at the seat's own view at ticks of a named line, the page as it stands", tree, tier: TIER, size: [W, H], preset, seed, line: LINE, lineSince: since, ticksAfter: offs, wall, gauges: [{ at: "start", s: 0, memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB() }], least: null, headAnswers: [], stills: [] };
const gauge = (at) => record.gauges.push({ at, s: secs(), memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB() });
const writeRecord = () => writeFileSync(prefix + ".record.json", JSON.stringify(record, null, 1) + "\n");
let least = { memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB(), memAt: 0, reads: 0 };
let stopRule = null;
let rejectStop = null;
const stopped = new Promise((_, rej) => (rejectStop = rej));
stopped.catch(() => {});
const watch = setInterval(() => {
  const m = memAvailMB();
  const r = rootFreeMB();
  least.reads += 1;
  if (m < least.memAvailableMB) {
    least.memAvailableMB = m;
    least.memAt = secs();
  }
  if (r < least.rootFreeMB) least.rootFreeMB = r;
  if (!stopRule && (m < 1600 || r < 1600)) {
    stopRule = `stop rule at ${secs()} s: memory available ${m} MB, root ${r} MB`;
    rejectStop(new Error(stopRule));
  }
}, 1000);

let server = null;
let closers = [];
let code = 0;
try {
  const { createServer } = await import(join(tree, "node_modules/vite/dist/node/index.js"));
  const { launch } = await import(join(tree, "tools/lib/browser.mjs"));
  process.chdir(tree);
  server = await createServer({ root: tree, server: { port: 0, host: "127.0.0.1", watch: null }, logLevel: "silent" });
  await server.listen();
  const port = server.httpServer.address().port;
  const slice = (page) =>
    page.evaluate(() => {
      const w = window.vrPoker.state();
      const d = w.men.Donnie;
      return { tick: w.tick, seed: w.seed, over: w.game.over, lineId: d.lineId, lineSince: d.lineSince, tells: [...(d.tells ?? [])], temper: d.temper ?? 0, action: d.action, actionSince: d.actionSince };
    });
  const q = new URLSearchParams({ mode: "capture", tier: TIER, w: String(W), h: String(H), preset, seed: String(seed) });
  const opened = await Promise.race([launch({ width: W, height: H }), stopped]);
  closers.push(opened.close);
  const { page } = opened;
  page.on("response", (res) => {
    const u = res.url();
    if (!u.includes("donnie-head")) return;
    res.body().then((b) => record.headAnswers.push({ url: u.replace(/^https?:\/\/[^/]+/, ""), status: res.status(), bytes: b.length, sha256: sha8(b) })).catch((e) => record.headAnswers.push({ url: u, failed: String(e.message ?? e) }));
  });
  await Promise.race([
    (async () => {
      await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
      await page.evaluate(() => window.vrPoker.ready);
    })(),
    stopped,
  ]);
  record.readySeconds = secs();
  gauge("ready");
  const first = await slice(page);
  if (first.tick !== 0 || first.seed !== seed) throw new Error(`the night stands at tick ${first.tick}, seed ${first.seed}, before any step`);
  await page.evaluate(() => window.vrPoker.setAutoplay(true));
  for (const [i, off] of offs.entries()) {
    const tick = since + off;
    if (secs() > wall - 20) {
      record.stills.push({ tick, notDrawn: `the wall: ${secs()} s of ${wall}` });
      continue;
    }
    let now = (await slice(page)).tick;
    while (now < tick) {
      const n = Math.min(4000, tick - now);
      now = await page.evaluate((k) => {
        window.vrPoker.step(k);
        return window.vrPoker.state().tick;
      }, n);
    }
    const night = await slice(page);
    const st = { tick, after: off, steppedSeconds: secs(), night, asNamed: night.tick === tick && night.lineId === LINE && night.lineSince === since };
    record.stills.push(st);
    if (night.tick !== tick) throw new Error(`tick ${tick}: the page stands at ${night.tick}; no still is drawn`);
    if (i === 0 && !st.asNamed) throw new Error(`tick ${tick}: not the named moment (he says ${night.lineId} since ${night.lineSince}); no still is drawn`);
    let timer = null;
    const dataUrl = await Promise.race([
      page.evaluate(() => {
        window.vrPoker.setCamera(null);
        return window.vrPoker.still("eyes");
      }),
      new Promise((_, rej) => (timer = setTimeout(() => rej(new Error(`tick ${tick}: the wall during a still`)), Math.max(5, wall - secs()) * 1000))),
      stopped,
    ]);
    clearTimeout(timer);
    const png = Buffer.from(String(dataUrl).split(",")[1], "base64");
    const file = `${prefix}.${TIER}.${preset}.s${seed}.${LINE}.t${off}.png`;
    writeFileSync(file, png);
    st.file = { file, bytes: png.length, sha256: sha8(png), tickAfter: (await slice(page)).tick };
    st.drawnSeconds = secs();
    gauge(`tick ${tick} drawn`);
    writeRecord();
  }
} catch (e) {
  gauge("failed");
  record.failed = String(e && e.stack ? e.stack : e).slice(0, 2000);
  code = stopRule ? 3 : 1;
} finally {
  clearInterval(watch);
  for (const c of closers) await Promise.race([c().catch(() => {}), new Promise((r) => setTimeout(r, 8000))]);
  if (server) await Promise.race([server.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]);
  record.seconds = secs();
  record.least = least;
  record.stopRule = stopRule;
  writeRecord();
}
console.log(JSON.stringify({ exit: code, seconds: record.seconds, least, stopRule, stills: record.stills.map((s) => ({ tick: s.tick, asNamed: s.asNamed, lineId: s.night?.lineId, file: s.file?.file ?? null, sha256: s.file?.sha256 ?? null, drawnSeconds: s.drawnSeconds ?? null, notDrawn: s.notDrawn ?? null })), headAnswers: record.headAnswers, failed: record.failed ?? null }));
process.exit(code);
