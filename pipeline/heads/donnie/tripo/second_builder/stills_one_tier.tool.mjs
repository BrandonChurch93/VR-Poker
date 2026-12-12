// B7171 (3): STILLS OF ONE TIER AT THE SEAT'S OWN VIEW (Donnie's head's second builder, Dec 12, 2026).
//   node <this file> <the join's tree> <out prefix under /tmp> <tier: rough or film> [wall seconds 200] [only seed:tick]
// ONE start draws ONE tier (B7171 (2)). The page as it stands: nothing is answered with another file. In-process
// page server of the join's tree (read only) and the workspace's browser, ONE page at a time, night by night
// (seed 2, then seed 5), stepped to the tick, then a still at the seat's own view (setCamera(null),
// still("eyes")): seed 2 ticks 21644 and 21659 (F1.33's tick 176: jaw 1, hold 1 by item 256), seed 5 tick 58348.
// It records the sha256 of the head file the page itself was answered with, and MemAvailable of /proc/meminfo
// at the start, at each page's ready and after each still, and the least of those.
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const tree = process.argv[2];
const prefix = process.argv[3];
const TIER = process.argv[4];
const wall = Number(process.argv[5] ?? 200);
if (!tree || !prefix || !["rough", "film"].includes(TIER)) {
  console.error("usage: node stills_one_tier.tool.mjs <tree> <out prefix> <rough|film> [wall]");
  process.exit(2);
}
const W = 1920;
const H = 1080;
const ROW = "F1.33";
const ALL_NIGHTS = [
  { seed: 2, since: 21483, ticks: [21644, 21659] },
  { seed: 5, since: 58327, ticks: [58348] },
];
// [only]: "<seed>:<tick>" draws that one moment alone (added for the second start of B7171 (3), item 262).
const ONLY = process.argv[6] ? process.argv[6].split(":").map(Number) : null;
const NIGHTS = ONLY ? ALL_NIGHTS.filter((n) => n.seed === ONLY[0]).map((n) => ({ ...n, ticks: n.ticks.filter((t) => t === ONLY[1]) })).filter((n) => n.ticks.length) : ALL_NIGHTS;
if (!NIGHTS.length) {
  console.error("no such moment");
  process.exit(2);
}
const TIERS = [TIER];
const memAvailMB = () => Math.round(Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))[1]) / 1024);
const sha8 = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);
const t0 = Date.now();
const secs = () => (Date.now() - t0) / 1000;
const record = { what: "B7171 (3): stills of ONE tier at the seat's own view, the page as it stands", tree, tier: TIER, size: [W, H], row: ROW, nights: NIGHTS, wall, memAvailableMB: [{ at: "start", s: 0, mb: memAvailMB() }], pairs: [], notDrawn: [] };
const mem = (at) => record.memAvailableMB.push({ at, s: Number(secs().toFixed(1)), mb: memAvailMB() });
const writeRecord = () => writeFileSync(prefix + ".record.json", JSON.stringify(record, null, 1) + "\n");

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

  for (const tier of TIERS) {
    for (const night of NIGHTS) {
      const label = `${tier}.s${night.seed}`;
      if (secs() > wall - 80) {
        record.notDrawn.push({ pair: label, why: `the wall: ${secs().toFixed(1)} s of ${wall}` });
        continue;
      }
      const pr = { tier, seed: night.seed, begun: secs(), pages: {}, stills: [] };
      record.pairs.push(pr);
      const q = new URLSearchParams({ mode: "capture", tier, w: String(W), h: String(H), preset: "night.first", seed: String(night.seed) });
      const open = async (name) => {
        const r = (pr.pages[name] = { headAnswers: [] });
        const opened = await launch({ width: W, height: H });
        closers.push(opened.close);
        const { page } = opened;
        const want = `assets/men/donnie-head.${tier}.glb`;
        page.on("response", (res) => {
          const u = res.url();
          if (!u.includes("donnie-head")) return;
          res.body().then((b) => r.headAnswers.push({ url: u.replace(/^https?:\/\/[^/]+/, ""), status: res.status(), bytes: b.length, sha256: sha8(b) })).catch((e) => r.headAnswers.push({ url: u, failed: String(e.message ?? e) }));
        });
        await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
        await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
        await page.evaluate(() => window.vrPoker.ready);
        r.readySeconds = secs();
        mem(`${label} ready`);
        const first = await slice(page);
        if (first.tick !== 0) throw new Error(`${label} ${name}: the night stands at tick ${first.tick} before any step`);
        await page.evaluate(() => window.vrPoker.setAutoplay(true));
        return { name, page, r };
      };
      const stepTo = async (p, wantTick) => {
        let now = (await slice(p.page)).tick;
        while (now < wantTick) {
          const n = Math.min(4000, wantTick - now);
          now = await p.page.evaluate((k) => {
            window.vrPoker.step(k);
            return window.vrPoker.state().tick;
          }, n);
        }
        return slice(p.page);
      };
      const pages = [await open("standing")];
      for (const tick of night.ticks) {
        const at = await Promise.all(pages.map((p) => stepTo(p, tick)));
        const differ = [];
        const asNamed = at[0].tick === tick && at[0].lineId === ROW && at[0].lineSince === night.since;
        const st = { tick, steppedSeconds: secs(), night: at[0], sameNight: differ.length === 0, differ, asNamed, files: {} };
        pr.stills.push(st);
        if (differ.length || !asNamed) throw new Error(`${label} tick ${tick}: ${differ.length ? "the two pages' nights differ: " + differ.join(", ") : `not the named moment (he says ${at[0].lineId} since ${at[0].lineSince})`}; no still is drawn`);
        await Promise.all(
          pages.map(async (p) => {
            let timer = null;
            const dataUrl = await Promise.race([
              p.page.evaluate(() => {
                window.vrPoker.setCamera(null);
                return window.vrPoker.still("eyes");
              }),
              new Promise((_, rej) => (timer = setTimeout(() => rej(new Error(`${label} tick ${tick} ${p.name}: the wall during a still`)), Math.max(5, wall - secs()) * 1000))),
            ]);
            clearTimeout(timer);
            const png = Buffer.from(String(dataUrl).split(",")[1], "base64");
            const file = `${prefix}.${tier}.s${night.seed}.t${tick}.${p.name}.png`;
            writeFileSync(file, png);
            st.files[p.name] = { file, bytes: png.length, sha256: sha8(png), tickAfter: (await slice(p.page)).tick };
          }),
        );
        st.drawnSeconds = secs();
        mem(`${label} tick ${tick} drawn`);
        writeRecord();
      }
      for (const c of closers) await c().catch(() => {});
      closers = [];
      pr.ended = secs();
      writeRecord();
    }
  }
} catch (e) {
  mem("failed");
  record.failed = String(e && e.stack ? e.stack : e).slice(0, 2000);
  code = 1;
} finally {
  for (const c of closers) await c().catch(() => {});
  if (server) await server.close().catch(() => {});
  record.seconds = secs();
  record.leastMemAvailableMB = Math.min(...record.memAvailableMB.map((m) => m.mb));
  writeRecord();
}
console.log(JSON.stringify({ exit: code, seconds: record.seconds, leastMemAvailableMB: record.leastMemAvailableMB, pairs: record.pairs.length, stills: record.pairs.reduce((n, p) => n + p.stills.reduce((m, s) => m + Object.keys(s.files).length, 0), 0), notDrawn: record.notDrawn, failed: record.failed ?? null }));
process.exit(code);
