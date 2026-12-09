// Outside the repo, no change in src, no file of the game touched (B4971 (2), (3)). READINGS ONLY.
// node twelfth.mjs <outJson>    env ROW ROOT TIER=film|rough TOP=<n> STOPS=120,132 W H
// A FRESH seated page, opened as tests/page.b3635-reload opens it (1280x720, /?tier=<tier>&seed=7&sw=0, the frame limit on, #sit
// clicked). TOP unset: the three top lights' maps as src sets them (512), nothing set. TOP=<n> (used for ONE load, for (3) only): in
// the reader only, each top light's map size is set to n the moment the light is first found, before a map of it is made.
// Frames are counted AT THE SEAT: frame 1 is the first frame given to the page after vrPoker.seated() is true; the reader also keeps
// the count of frames given since the page began. From the page's start to the stop after frame 120 NOTHING is asked of the drawer and
// the reader makes no call of its own to it; the page's own calls are counted as they pass (twelfth.page.js, "the twelfth").
// At the stop after frame 120: the three maps read through their textures and as a shadow is asked; (3) the texture's and the copy's
// size and format, the copy made five ways; and, after all of that, a clear and a half-draw of the reader's own through each map's
// framebuffer, read through the texture. At the stop after frame 132 the three textures are read once more. The drawer's name is asked
// after the last stop only.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [outJson] = process.argv.slice(2); const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = path.resolve(process.env.ROOT); const TIER = process.env.TIER || "film";
const TOP = Number(process.env.TOP || 0); const STOPS = (process.env.STOPS || "120,132").split(",").map(Number);
const W = Number(process.env.W || 1280), H = Number(process.env.H || 720); const WAIT_MS = Number(process.env.WAIT_MS || 150000);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".ktx2": "image/ktx2", ".bin": "application/octet-stream" };
const out = { folder: ROOT, tier: TIER, top: TOP || "as the game sets it", stops: STOPS, w: W, h: H, started: new Date().toISOString() }; const put = () => fs.writeFileSync(outJson, JSON.stringify(out));
const round = (x) => Math.round(x * 100) / 100;
let browser = null, server = null;
try {
  server = http.createServer((req, res) => { const p = decodeURIComponent((req.url || "/").split("?")[0]); const file = path.resolve(ROOT, "." + path.normalize(p.endsWith("/") ? p + "index.html" : p));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { "cache-control": "no-store" }); res.end("not found"); return; }
    const body = fs.readFileSync(file); res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" }); res.end(body); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${server.address().port}`;
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  const launched = await launch({ width: W, height: H, frameLimit: true }); browser = launched.browser; await launched.page.close();
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript(`window.__elevenOn = true; window.__elevenWant = ${TOP}; window.__elevenStops = ${JSON.stringify(STOPS)}; window.__twelveOn = true;`);
  await context.addInitScript({ path: `${HERE}/twelfth.page.js` });
  const page = await context.newPage(); const t0 = Date.now();
  await page.goto(`${base}/?tier=${TIER}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120000 });
  await page.waitForFunction(() => { const b = document.querySelector("#sit"); return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true"; }, null, { timeout: 180000, polling: 100 });
  out.sitOfferedS = (Date.now() - t0) / 1000; out.beforeTheSeat = await page.evaluate(() => { const r = window.__eight.eleven.report(); return { sets: r.sets, given: window.__eight.eleven.given, looks: r.looks }; }); put();
  const tSit = Date.now();
  await page.evaluate(() => document.querySelector("#sit").click());
  await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 60000, polling: 50 });
  out.seatedS = (Date.now() - tSit) / 1000;
  put();
  out.reads = [];
  for (const stop of STOPS) {
    const tw = Date.now();
    await page.waitForFunction((stop) => window.__eight.eleven.stoppedAt === stop, stop, { timeout: WAIT_MS, polling: 50 });
    const row = { afterFrame: stop, waitedS: (Date.now() - tw) / 1000 }; const tr = Date.now();
    const first = stop === STOPS[0];
    row.read = await page.evaluate((o) => window.__eight.twelve.read(o), first ? { sizes: true, probe: true } : {}); row.readS = (Date.now() - tr) / 1000;
    out.reads.push(row); put();
    if (stop !== STOPS[STOPS.length - 1]) await page.evaluate(() => window.__eight.eleven.resume());
  }
  out.drawer = await page.evaluate(() => String(window.vrPoker.info().renderer ?? "unknown")); put();
  out.twelve = await page.evaluate(() => window.__eight.twelve.report()); put();
  out.report = await page.evaluate(() => window.__eight.eleven.report()); put();
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 20000))]); browser = null;
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); try { if (browser) { const pg = browser.contexts()[0] && browser.contexts()[0].pages()[0]; if (pg) out.reportAtTheFault = await Promise.race([pg.evaluate(() => { const r = window.__eight.eleven.report(); return { framesAtTheSeat: r.framesAtTheSeat, stoppedAt: r.stoppedAt, sets: r.sets, lastTs: r.ts.slice(-3) }; }), new Promise((r) => setTimeout(() => r("no answer"), 5000))]); if (pg) out.twelveAtTheFault = await Promise.race([pg.evaluate(() => window.__eight.twelve.report()), new Promise((r) => setTimeout(() => r("no answer"), 5000))]); } } catch (e2) {} }
if (browser) await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]);
if (server) server.close();
// the line: a light a row. Frames here are AT THE SEAT (frame given less the frames given before the seat).
const R = out.report, X = out.twelve; let line = { tier: TIER, top: out.top, error: out.error };
if (R && X) {
  const ms = {}; for (let k = 1; k <= R.ts.length; k++) { const end = R.stopTs[String(k)] !== undefined ? R.stopTs[String(k)] : R.ts[k]; if (end !== undefined) ms[k] = round(end - R.ts[k - 1]); }
  const v = Object.entries(ms).filter(([k]) => Number(k) >= 22 && Number(k) <= STOPS[0]).map(([, x]) => x).sort((a, b) => a - b);
  out.frameMs = ms; const base = X.givenBeforeTheSeat ?? 0; const at = (g) => (g === undefined || g === null ? null : g - base);
  const rd = (i) => (out.reads[i] && out.reads[i].read) || {};
  const lights = (rd(0).tops || []).map((t) => { const fb = X.fbs.find((f) => f.who === t.who); const again = (rd(1).tops || []).find((u) => u.who === t.who);
    return { who: t.who, firstDepthClearAtFrame: fb ? at(fb.firstDepthClear) : null, firstDrawAtFrame: fb ? at(fb.firstDraw) : null, framesWithCalls: fb ? fb.framesWithCalls : null, totals: fb ? fb.totals : null,
      [`px0At${STOPS[0]}`]: t.tex ? t.tex[0] : t.map, [`pxOver0At${STOPS[0]}`]: t.tex ? t.tex[1] + t.tex[2] : null, cast: t.cast, auto: t.auto, needs: t.needs,
      copyAsBefore: t.copies && t.copies.asBefore, copyCleared: t.copies && t.copies.clearedThenCopied && t.copies.clearedThenCopied.r, copyOfOwnFramebuffer: t.copies && t.copies.fromAFramebufferOfTheReadersOnTheSameTexture && t.copies.fromAFramebufferOfTheReadersOnTheSameTexture.r,
      afterAClearOfTheReaders: t.afterAClearOfTheReaders, afterAHalfDrawnByTheReader: t.afterAHalfDrawnByTheReader, [`px0At${STOPS[STOPS.length - 1]}`]: again && again.tex ? again.tex[0] : null }; });
  line = { tier: TIER, top: out.top, drawer: out.drawer, sitOfferedS: out.sitOfferedS, seatedS: out.seatedS, givenBeforeTheSeat: base, framesAtTheSeat: R.framesAtTheSeat, lights, ofTheReadersOwnPicture: rd(0).ofTheReadersOwnPicture, pageErrorsBefore: rd(0).pageErrorsBefore,
    depthFramebuffers: X.fbs.length, snaps: X.snaps.length, faults: X.faults, middleMs22to120: v.length ? v[Math.floor(v.length / 2)] : null, worstMs22to120: v.length ? v[v.length - 1] : null, readS: out.reads.map((r) => r.readS), error: out.error };
}
out.ended = new Date().toISOString(); put();
console.log("TWELVE " + JSON.stringify(line));
process.exit(0);
