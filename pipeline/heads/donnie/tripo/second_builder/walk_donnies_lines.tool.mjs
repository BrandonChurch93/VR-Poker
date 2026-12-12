// B7203 (5): WALK A NIGHT FOR DONNIE'S LINES (Donnie's head's second builder, Dec 12, 2026). No still is drawn.
//   node <this file> <the join's tree> <out json> <seeds, e.g. 2,5> [wall seconds 240] [step ticks 20] [most ticks a night 400000]
// ONE rough page at a time (ONE browser), the page as it stands, in-process page server of the join's tree
// (read only). Each night is stepped <step> ticks at a time with autoplay on; whenever the page's state names a
// line of Donnie's not yet written (lineId with lineSince), it is written with the tick it was first seen at.
// A line shorter than <step> ticks that ends between two looks is NOT seen. Stops a night at game.over, at the
// most ticks, at the wall, or when memory available or root's free falls under 1,600 MB (B7203 (4)).
import { writeFileSync, readFileSync, statfsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const tree = process.argv[2];
const outFile = process.argv[3];
// <seeds>: each entry a seed (preset night.first) or <preset>:<seed>, e.g. night.later:3 (added for the second
// walk of B7203 (5), item 268: by file E3.04 is of the moment "You sit down again", a later night's).
const entries = String(process.argv[4] ?? "").split(",").filter(Boolean).map((e) => (e.includes(":") ? { preset: e.split(":")[0], seed: Number(e.split(":")[1]) } : { preset: "night.first", seed: Number(e) }));
const seeds = entries.map((e) => e.seed);
const wall = Number(process.argv[5] ?? 240);
const STEP = Number(process.argv[6] ?? 20);
const MOST = Number(process.argv[7] ?? 400000);
if (!tree || !outFile || !seeds.length || seeds.some((s) => !Number.isFinite(s))) {
  console.error("usage: node walk_donnies_lines.tool.mjs <tree> <out json> <seeds> [wall] [step] [most ticks]");
  process.exit(2);
}
const W = 1920;
const H = 1080;
const TIER = "rough";
const memAvailMB = () => Math.round(Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))[1]) / 1024);
const rootFreeMB = () => {
  const s = statfsSync("/");
  return Math.round((s.bavail * s.bsize) / 1048576);
};
const sha8 = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);
const t0 = Date.now();
const secs = () => Number(((Date.now() - t0) / 1000).toFixed(1));
const record = { what: "B7203 (5): a walk of whole nights for Donnie's lines, rough page as it stands, no still", tree, tier: TIER, size: [W, H], seeds, entries, wall, stepTicks: STEP, mostTicks: MOST, gauges: [{ at: "start", s: 0, memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB() }], nights: [] };
const gauge = (at) => {
  const g = { at, s: secs(), memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB() };
  record.gauges.push(g);
  return g;
};
const writeRecord = () => writeFileSync(outFile, JSON.stringify(record, null, 1) + "\n");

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
  for (const { preset, seed } of entries) {
    const night = { preset, seed, begun: secs(), headAnswers: [], lines: [], ended: null };
    record.nights.push(night);
    if (secs() > wall - 20) {
      night.ended = { why: `not begun: the wall (${secs()} s of ${wall})` };
      continue;
    }
    const q = new URLSearchParams({ mode: "capture", tier: TIER, w: String(W), h: String(H), preset, seed: String(seed) });
    const opened = await launch({ width: W, height: H });
    closers.push(opened.close);
    const { page } = opened;
    page.on("response", (res) => {
      const u = res.url();
      if (!u.includes("donnie-head")) return;
      res.body().then((b) => night.headAnswers.push({ url: u.replace(/^https?:\/\/[^/]+/, ""), status: res.status(), bytes: b.length, sha256: sha8(b) })).catch(() => {});
    });
    await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
    await page.evaluate(() => window.vrPoker.ready);
    night.readySeconds = secs();
    gauge(`s${seed} ready`);
    const first = await page.evaluate(() => {
      const w = window.vrPoker.state();
      return { tick: w.tick, seed: w.seed };
    });
    if (first.tick !== 0 || first.seed !== seed) throw new Error(`s${seed}: the night stands at tick ${first.tick}, seed ${first.seed}, before any step`);
    await page.evaluate(() => window.vrPoker.setAutoplay(true));
    let last = null;
    let now = { tick: 0, over: false };
    for (;;) {
      const to = Math.min(MOST, now.tick + 4000);
      now = await page.evaluate(
        (a) => {
          const out = [];
          let last = a.last;
          let w = window.vrPoker.state();
          while (w.tick < a.to && !w.game.over) {
            window.vrPoker.step(a.step);
            w = window.vrPoker.state();
            const d = w.men.Donnie;
            if (d.lineId) {
              const key = d.lineId + "@" + d.lineSince;
              if (key !== last) {
                out.push({ lineId: d.lineId, lineSince: d.lineSince, seenAtTick: w.tick, action: d.action ?? null, tells: [...(d.tells ?? [])] });
                last = key;
              }
            }
          }
          return { tick: w.tick, over: w.game.over, out, last };
        },
        { to, step: STEP, last },
      );
      last = now.last;
      night.lines.push(...now.out);
      const g = gauge(`s${seed} tick ${now.tick}`);
      writeRecord();
      if (now.over) {
        night.ended = { why: "game.over", tick: now.tick };
        break;
      }
      if (now.tick >= MOST) {
        night.ended = { why: `the most ticks (${MOST})`, tick: now.tick };
        break;
      }
      if (g.memAvailableMB < 1600 || g.rootFreeMB < 1600) {
        night.ended = { why: `stop rule: memory available ${g.memAvailableMB} MB, root ${g.rootFreeMB} MB`, tick: now.tick };
        code = 3;
        break;
      }
      if (secs() > wall - 10) {
        night.ended = { why: `the wall (${secs()} s of ${wall})`, tick: now.tick };
        break;
      }
    }
    night.endedSeconds = secs();
    for (const c of closers) await c().catch(() => {});
    closers = [];
    writeRecord();
    if (code) break;
  }
} catch (e) {
  gauge("failed");
  record.failed = String(e && e.stack ? e.stack : e).slice(0, 2000);
  code = 1;
} finally {
  for (const c of closers) await c().catch(() => {});
  if (server) await server.close().catch(() => {});
  record.seconds = secs();
  record.leastMemAvailableMB = Math.min(...record.gauges.map((m) => m.memAvailableMB));
  record.leastRootFreeMB = Math.min(...record.gauges.map((m) => m.rootFreeMB));
  writeRecord();
}
console.log(JSON.stringify({ exit: code, seconds: record.seconds, leastMemAvailableMB: record.leastMemAvailableMB, leastRootFreeMB: record.leastRootFreeMB, nights: record.nights.map((n) => ({ preset: n.preset, seed: n.seed, lines: n.lines.length, ended: n.ended, E304: n.lines.filter((l) => l.lineId === "E3.04") })), failed: record.failed ?? null }));
process.exit(code);
