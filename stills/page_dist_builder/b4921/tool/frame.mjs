// Outside the repo, no change in src. node frame.mjs <outJson>   env ROW ROOT TIER=film MODES=none,pass,draw,none
// A seated page opened as tests/page.b3635-reload opens it (1280x720, seed 7, ?sw=0, the frame limit left on), given no frame of
// its own after 2 s at the seat; then one frame for each mode, the drawer waited for between them.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [outJson] = process.argv.slice(2); const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = path.resolve(process.env.ROOT); const TIER = process.env.TIER || "film"; const MODES = (process.env.MODES || "none,pass,draw,none").split(",").filter(Boolean);
// SIZES=512,1024,2048 (B4921 (2), the frame's time by size): the reader of the tenth (tenth.page.js) is loaded too; for each size, in the reader only, the three top
// lights' map size is set (no file of the game is touched), one frame is given for the maps to be made again, then N frames, each timed whole (mode none).
const SIZES = (process.env.SIZES || "").split(",").filter(Boolean).map(Number); const N = Number(process.env.N || 10); const W = Number(process.env.W || 1280), H = Number(process.env.H || 720);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary", ".ogg": "audio/ogg", ".bin": "application/octet-stream" };
const out = { folder: ROOT, tier: TIER, modes: MODES, started: new Date().toISOString() }; const put = () => fs.writeFileSync(outJson, JSON.stringify(out));
let browser = null, server = null;
try {
  server = http.createServer((req, res) => { const p = decodeURIComponent((req.url || "/").split("?")[0]); const file = path.resolve(ROOT, "." + path.normalize(p.endsWith("/") ? p + "index.html" : p));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { "cache-control": "no-store" }); res.end("not found"); return; }
    const body = fs.readFileSync(file); res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" }); res.end(body); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${server.address().port}`;
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  const launched = await launch({ width: W, height: H, frameLimit: true }); browser = launched.browser; await launched.page.close();
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript({ path: `${HERE}/frame.page.js` });
  if (SIZES.length) await context.addInitScript({ path: `${HERE}/tenth.page.js` });
  const page = await context.newPage(); const t0 = Date.now();
  await page.goto(`${base}/?tier=${TIER}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120000 });
  await page.waitForFunction(() => { const b = document.querySelector("#sit"); return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true"; }, null, { timeout: 180000, polling: 100 });
  out.sitOfferedS = (Date.now() - t0) / 1000;
  await page.evaluate(() => document.querySelector("#sit").click());
  await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2000));
  out.drawer = await page.evaluate(() => String(window.vrPoker.info().renderer ?? "unknown"));
  out.waits = [await page.evaluate(() => window.__frame.wait())]; out.frames = []; put();
  for (const mode of MODES) { const f = await page.evaluate((mode) => window.__frame.one(mode), mode); out.frames.push(f); out.waits.push(await page.evaluate(() => window.__frame.wait())); put(); }
  if (SIZES.length) { out.sizes = []; const slim = (f) => ({ frameMs: f.frameMs, pageMs: f.pageMs, drawerMs: f.drawerMs, draws: f.draws });
    for (const n of SIZES) { const row = { size: n }; row.set = await page.evaluate((n) => window.__eight.topSize(n), n); row.firstAfterTheSet = slim(await page.evaluate(() => window.__frame.one("none")));
      row.frames = []; for (let i = 0; i < N; i++) row.frames.push(slim(await page.evaluate(() => window.__frame.one("none"))));
      row.maps = await page.evaluate(() => { const m = window.__eight.maps(); return m.tops ? m.tops.map((t) => ({ who: t.who, size: t.size, tex: t.tex, is: t.is, map: t.map })) : m; });
      row.byTarget = (await page.evaluate(() => window.__frame.one("pass"))).parts.map((q) => ({ part: q.part, ms: Math.round(q.s * 1000), draws: q.draws }));
      out.sizes.push(row); put(); } }
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 20000))]); browser = null;
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); }
if (browser) await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]);
if (server) server.close();
out.ended = new Date().toISOString(); put();
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
console.log("FRAME " + JSON.stringify({ tier: TIER, w: W, h: H, sizes: (out.sizes || []).map((r) => ({ size: r.size, set: r.set.map((t) => `${t.who} ${t.before && t.before[0]}->${t.after && t.after[0]}${t.hadMap ? " (had a map)" : ""}`).join("; "), firstAfterTheSetMs: r.firstAfterTheSet.frameMs, n: r.frames.length, frameMsMedian: med(r.frames.map((f) => f.frameMs)), frameMsLeast: Math.min(...r.frames.map((f) => f.frameMs)), frameMsMost: Math.max(...r.frames.map((f) => f.frameMs)), pageMsMedian: med(r.frames.map((f) => f.pageMs)), drawerMsMedian: med(r.frames.map((f) => f.drawerMs)), draws: r.frames[0] && r.frames[0].draws, maps: Array.isArray(r.maps) ? r.maps.map((t) => `${t.who} ${t.size && t.size[0]}: ${t.is || t.map}`).join("; ") : r.maps, byTarget: r.byTarget.map((q) => `${q.ms} ms ${q.draws}d ${q.part}`) })), drawer: out.drawer, error: out.error || null, waits: (out.waits || []).map((w) => Number(w.toFixed(2))), frames: (out.frames || []).map((f) => ({ mode: f.mode, draws: f.draws, asks: f.asks, sentAfterS: f.sentAfterS, wholeS: f.wholeS, placedS: f.placedS, top: f.parts.slice(0, 14).map((p) => `${p.s} s ${p.draws}d ${p.parts}p ${p.part}`) })) }));
process.exit(0);
