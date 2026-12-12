// B7157 (3): THE MEASURING TRIAL'S STILLS (Donnie's head's second builder, Dec 12, 2026). Scratch alone.
//   node <this file> <the join's tree> <out prefix under /tmp> <scratch rough glb> <scratch film glb> [wall seconds 330]
// ONE start. In-process page server of the join's tree (read only) and the workspace's browser, as my
// stills_grin_pair.tool.mjs. Tier by tier (rough first), night by night (seed 2, then seed 5), TWO pages side
// by side: STANDING (the page as it stands) and SCRATCH (the same page, but the browser's own request for
// assets/men/donnie-head.<tier>.glb is answered with the scratch file; no file of the tree is changed, no src
// line). Both stepped to the same tick; the nights compared; then stills at the seat's own view
// (setCamera(null), still("eyes")):
//   seed 2: tick 21644 (item 252's moment) and tick 21659 (F1.33's tick 176, where the sum of item 256 says
//           jaw 1, hold 1); seed 5: tick 58348 (items 245, 249's moment).
// It records, for each page, the sha256 of the head file the page itself was answered with.
// A pair is begun only where the wall leaves 80 seconds; what is not drawn is said in the record.
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const tree = process.argv[2];
const prefix = process.argv[3];
const scratch = { rough: process.argv[4], film: process.argv[5] };
const wall = Number(process.argv[6] ?? 330);
if (!tree || !prefix || !scratch.rough || !scratch.film) {
  console.error("usage: node stills_normals_trial.tool.mjs <tree> <out prefix> <scratch rough> <scratch film> [wall]");
  process.exit(2);
}
const W = 1920;
const H = 1080;
const ROW = "F1.33";
const NIGHTS = [
  { seed: 2, since: 21483, ticks: [21644, 21659] },
  { seed: 5, since: 58327, ticks: [58348] },
];
const TIERS = ["rough", "film"];
const sha8 = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);
const t0 = Date.now();
const secs = () => (Date.now() - t0) / 1000;
const record = { what: "B7157 (3): stills at the seat's own view, the standing pair beside a scratch pair whose laugh shapes carry normals", tree, scratch: { rough: { file: scratch.rough, sha256: sha8(readFileSync(scratch.rough)) }, film: { file: scratch.film, sha256: sha8(readFileSync(scratch.film)) } }, width: W, height: H, wallSeconds: wall, pairs: [], notDrawn: [] };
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
        if (name === "scratch") {
          const body = readFileSync(scratch[tier]);
          await page.route((u) => u.pathname.endsWith(want), (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
        }
        page.on("response", (res) => {
          const u = res.url();
          if (!u.includes("donnie-head")) return;
          res.body().then((b) => r.headAnswers.push({ url: u.replace(/^https?:\/\/[^/]+/, ""), status: res.status(), bytes: b.length, sha256: sha8(b) })).catch((e) => r.headAnswers.push({ url: u, failed: String(e.message ?? e) }));
        });
        await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
        await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
        await page.evaluate(() => window.vrPoker.ready);
        r.readySeconds = secs();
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
      const pages = await Promise.all([open("standing"), open("scratch")]);
      for (const tick of night.ticks) {
        const at = await Promise.all(pages.map((p) => stepTo(p, tick)));
        const differ = Object.keys(at[0]).filter((k) => JSON.stringify(at[0][k]) !== JSON.stringify(at[1][k]));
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
        writeRecord();
      }
      for (const c of closers) await c().catch(() => {});
      closers = [];
      pr.ended = secs();
      writeRecord();
    }
  }
} catch (e) {
  record.failed = String(e && e.stack ? e.stack : e).slice(0, 2000);
  code = 1;
} finally {
  for (const c of closers) await c().catch(() => {});
  if (server) await server.close().catch(() => {});
  record.seconds = secs();
  writeRecord();
}
console.log(JSON.stringify({ exit: code, seconds: record.seconds, pairs: record.pairs.length, stills: record.pairs.reduce((n, p) => n + p.stills.reduce((m, s) => m + Object.keys(s.files).length, 0), 0), notDrawn: record.notDrawn, failed: record.failed ?? null }));
process.exit(code);
