// Outside the repo, no change in src, no file of the game touched (B4938).
// node eleventh.mjs <outJson>    env ROW ROOT TIER=film|rough TOP=<n> STOPS=21,120 PRINT=0|1 W H
// A FRESH seated page, opened as tests/page.b3635-reload opens it (1280x720, /?tier=<tier>&seed=7&sw=0, the frame limit on, #sit
// clicked). TOP unset: the three top lights' maps as src sets them (512), nothing set. TOP=<n>: in the reader only, each top light's
// map size is set to n the moment the light is first found (a 10 ms timer and a look before every frame), before a map of it is made,
// and never switched after; the reader says for each light where it was found, how many frames had been given, and whether a map was
// already there. Frames are counted AT THE SEAT: frame 1 is the first frame given to the page after vrPoker.seated() is true.
// The page is stopped (given no frame) after frame 21 and after frame 120; at each stop the three maps are read (the tenth's read:
// through the texture, as a shadow is asked, and by a copy). Between the stops NOTHING is asked of the drawer and no call of the
// page's passes through the reader: a frame's ms is the time from its first callback to the next frame's first callback.
// PRINT=1: after the second stop, the three lights' settings, the library's and the drawer's (E.settings).
// MODE=reload: (4), the reload row's own steps for film and then rough, nothing else.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [outJson] = process.argv.slice(2); const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = path.resolve(process.env.ROOT); const TIER = process.env.TIER || "film";
const TOP = Number(process.env.TOP || 0); const STOPS = (process.env.STOPS || "21,120").split(",").map(Number); const PRINT = process.env.PRINT === "1";
const W = Number(process.env.W || 1280), H = Number(process.env.H || 720); const WAIT_MS = Number(process.env.WAIT_MS || 150000);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".ktx2": "image/ktx2", ".bin": "application/octet-stream" };
const out = { folder: ROOT, tier: TIER, top: TOP || "as the game sets it", stops: STOPS, w: W, h: H, started: new Date().toISOString() }; const put = () => fs.writeFileSync(outJson, JSON.stringify(out));
const slimMaps = (m) => (m && m.tops ? m.tops.map((t) => ({ who: t.who, cast: t.cast, visible: t.visible, size: t.size, map: t.map, is: t.is, tex: t.tex, lit: t.lit, copy: t.copy, errors: t.errors })) : m);
const round = (x) => Math.round(x * 100) / 100;
let browser = null, server = null;
try {
  server = http.createServer((req, res) => { const p = decodeURIComponent((req.url || "/").split("?")[0]); const file = path.resolve(ROOT, "." + path.normalize(p.endsWith("/") ? p + "index.html" : p));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { "cache-control": "no-store" }); res.end("not found"); return; }
    const body = fs.readFileSync(file); res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" }); res.end(body); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${server.address().port}`;
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  const launched = await launch({ width: W, height: H, frameLimit: true }); browser = launched.browser; await launched.page.close();
  if (process.env.MODE === "reload") {
    // (4) the reload row's own steps (tests/page.b3635-reload.test.ts, its read()), written again here; the file itself is not run and no
    // row is retaken. No reader is put into the page. One browser, a context for film, then one for rough, as the file has them.
    out.mode = "reload"; out.reloads = [];
    for (const tier of ["film", "rough"]) { const context = await browser.newContext({ viewport: { width: 1280, height: 720 } }); const row = { tier };
      try { const page = await context.newPage(); const t0 = Date.now();
        await page.goto(`${base}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120000 });
        await page.waitForFunction(() => { const b = document.querySelector("#sit"); return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true"; }, null, { timeout: 180000, polling: 100 });
        row.sitOfferedS = (Date.now() - t0) / 1000;
        await page.evaluate(() => document.querySelector("#sit").click());
        await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 60000 });
        await new Promise((r) => setTimeout(r, 2000));
        row.drawer = await page.evaluate(() => String(window.vrPoker.info().renderer ?? "unknown"));
        const t1 = Date.now(); await page.reload({ waitUntil: "commit", timeout: 300000 }); row.commitS = (Date.now() - t1) / 1000;
      } catch (e) { row.error = String(e && e.message).split("\n")[0].slice(0, 300); }
      await Promise.race([context.close(), new Promise((r) => setTimeout(r, 15000))]); out.reloads.push(row); put(); }
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 20000))]); browser = null; server.close();
    out.ended = new Date().toISOString(); put(); console.log("ELEVEN " + JSON.stringify({ mode: "reload", bar: "none judged here; the row's bar of 5 s is not moved and the row is not retaken", reloads: out.reloads })); process.exit(0);
  }
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript(`window.__elevenOn = true; window.__elevenWant = ${TOP}; window.__elevenStops = ${JSON.stringify(STOPS)};`);
  await context.addInitScript({ path: `${HERE}/eleventh.page.js` });
  const page = await context.newPage(); const t0 = Date.now();
  await page.goto(`${base}/?tier=${TIER}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120000 });
  await page.waitForFunction(() => { const b = document.querySelector("#sit"); return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true"; }, null, { timeout: 180000, polling: 100 });
  out.sitOfferedS = (Date.now() - t0) / 1000; out.beforeTheSeat = await page.evaluate(() => { const r = window.__eight.eleven.report(); return { sets: r.sets, given: window.__eight.eleven.given, looks: r.looks }; }); put();
  const tSit = Date.now();
  await page.evaluate(() => document.querySelector("#sit").click());
  await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 60000, polling: 50 });
  out.seatedS = (Date.now() - tSit) / 1000;
  out.drawer = await page.evaluate(() => String(window.vrPoker.info().renderer ?? "unknown")); put();
  out.reads = [];
  for (const stop of STOPS) {
    const tw = Date.now();
    await page.waitForFunction((stop) => window.__eight.eleven.stoppedAt === stop, stop, { timeout: WAIT_MS, polling: 50 });
    const row = { afterFrame: stop, waitedS: (Date.now() - tw) / 1000 }; const tr = Date.now();
    row.maps = slimMaps(await page.evaluate(() => window.__eight.maps())); row.readS = (Date.now() - tr) / 1000;
    out.reads.push(row); put();
    if (stop === STOPS[STOPS.length - 1]) { if (PRINT) { out.settings = await page.evaluate(() => window.__eight.settings()); put(); } }
    else await page.evaluate(() => window.__eight.eleven.resume());
  }
  out.report = await page.evaluate(() => window.__eight.eleven.report()); put();
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 20000))]); browser = null;
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); try { if (browser) { const pg = browser.contexts()[0] && browser.contexts()[0].pages()[0]; if (pg) out.reportAtTheFault = await Promise.race([pg.evaluate(() => { const r = window.__eight.eleven.report(); return { framesAtTheSeat: r.framesAtTheSeat, stoppedAt: r.stoppedAt, sets: r.sets, lastTs: r.ts.slice(-3) }; }), new Promise((r) => setTimeout(() => r("no answer"), 5000))]); } } catch (e2) {} }
if (browser) await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]);
if (server) server.close();
// the frames' ms: frame k runs from its first callback to the next frame's first callback (or to the stop's own mark)
const R = out.report; let line = { tier: TIER, top: out.top, error: out.error };
if (R) {
  const ms = {}; for (let k = 1; k <= R.ts.length; k++) { const end = R.stopTs[String(k)] !== undefined ? R.stopTs[String(k)] : R.ts[k]; if (end !== undefined) ms[k] = round(end - R.ts[k - 1]); }
  const span = (a, b) => { const v = []; for (let k = a; k <= b; k++) if (ms[k] !== undefined) v.push([ms[k], k]); if (!v.length) return null; const s = [...v].sort((x, y) => x[0] - y[0]); const own = []; for (let k = a; k <= b; k++) if (R.own[k - 1] !== undefined) own.push(R.own[k - 1]); own.sort((x, y) => x - y);
    return { frames: `${a} to ${b}`, n: v.length, middleMs: s[Math.floor(s.length / 2)][0], worstMs: s[s.length - 1][0], worstIsFrame: s[s.length - 1][1], leastMs: s[0][0], pageOwnMiddleMs: own.length ? own[Math.floor(own.length / 2)] : null, pageOwnWorstMs: own.length ? own[own.length - 1] : null }; };
  const a = STOPS[0], b = STOPS[STOPS.length - 1];
  out.frameMs = ms; out.first = span(1, a); out.steady = span(a + 1, b); out.steadyLessItsFirst = span(a + 2, b);
  const m = (i) => (out.reads[i] && Array.isArray(out.reads[i].maps) ? out.reads[i].maps.map((t) => ({ who: t.who, cast: t.cast, size: t.size && t.size[0], px0: t.tex ? t.tex[0] : t.map, pxOver0: t.tex ? t.tex[1] + t.tex[2] : null, is: t.is })) : out.reads[i] && out.reads[i].maps);
  line = { tier: TIER, top: out.top, drawer: out.drawer, sitOfferedS: out.sitOfferedS, seatedS: out.seatedS, givenBeforeTheSeat: R.givenBeforeTheSeat, framesAtTheSeat: R.framesAtTheSeat,
    sets: R.sets.map((s) => `${s.who}: ${s.where}, ${s.framesGivenBefore} frames given (${s.framesAtTheSeatBefore} at the seat), ${s.before && s.before[0]}->${s.after && s.after[0]}${s.hadMap ? ", HAD A MAP" : ", no map yet"}`),
    [`mapsAfter${a}`]: m(0), [`mapsAfter${b}`]: m(1), first: out.first, steady: out.steady, steadyLessItsFirst: out.steadyLessItsFirst, readS: out.reads.map((r) => r.readS), error: out.error };
}
out.ended = new Date().toISOString(); put();
console.log("ELEVEN " + JSON.stringify(line));
process.exit(0);
