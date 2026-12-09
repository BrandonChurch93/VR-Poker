// Outside the repo, no change in src (B5085). The tenth job's tool turned to FRAMES IN A ROW: a fresh film page of the game's folder,
// the take made and loaded as tools/clip.mjs does it (makeTake then loadTake), then the recorder's own call, one frame after another:
// window.vrPoker.still(VIEW, i), i = FROM .. FROM+COUNT-1. After EVERY frame the three top lights' maps are read (tenth.page.js, E.maps,
// not a line changed). Each frame: sha256, bytes, the seconds of the call, the maps. The PNGs of the frames named in KEEP are written.
//   node fifteenth.mjs <outDir>     env: ROW, ROOT, W, H, FROM, COUNT, KEEP ("33,62"), LIST ("62,33": only these frames, in this order), STOP_S
import fs from "node:fs"; import crypto from "node:crypto"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = process.env.ROOT; const W = Number(process.env.W || 2720), H = Number(process.env.H || 1530);
const FROM = Number(process.env.FROM || 33), COUNT = Number(process.env.COUNT || 30); const VIEW = process.env.VIEW || "room.v1";
const KEEP = new Set((process.env.KEEP || "").split(",").filter(Boolean).map(Number));
const LIST = (process.env.LIST || "").split(",").filter(Boolean).map(Number); const ORDER = LIST.length ? LIST : Array.from({ length: COUNT }, (_, k) => FROM + k);
const STOP_S = Number(process.env.STOP_S || 0);
const out = { folder: ROOT, w: W, h: H, view: VIEW, order: ORDER, started: new Date().toISOString(), frames: [] };
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const put = () => fs.writeFileSync(`${outDir}/fifteenth.json`, JSON.stringify(out));
const T0 = Date.now(); const at = () => Number(((Date.now() - T0) / 1000).toFixed(2));
let closeAll = async () => {};
try {
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  const { serveDirs } = await import(`${ROW}/tools/lib/frozen.mjs`);
  const served = await serveDirs([ROOT]);
  const { browser, page, consoleLines } = await launch({ width: Math.min(W, 1920), height: Math.min(H, 1080) });
  closeAll = async () => { await browser.close().catch(() => {}); await served.close().catch(() => {}); };
  out.browser = browser.version();
  await page.addInitScript({ path: `${HERE}/tenth.page.js` });
  const q = new URLSearchParams({ mode: "capture", tier: "film", w: String(W), h: String(H), preset: "hand.before-draw", seed: "1987" });
  const t0 = Date.now();
  await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  out.readyS = Number(((Date.now() - t0) / 1000).toFixed(2));
  out.drawer = await page.evaluate(() => String(window.vrPoker.info().renderer ?? "unknown")).catch(() => "unknown");
  out.takeFrames = await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); const l = await window.vrPoker.loadTake(t.text); return l && l.frames; }, { preset: "hand.before-draw", seed: 1987 });
  put();
  for (const i of ORDER) {
    if (STOP_S && at() > STOP_S) { out.stopped = `stopped before frame ${i}: ${at()} s gone, ${STOP_S} s given`; break; }
    const t = Date.now();
    const url = await page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view: VIEW, i });
    const drawS = Number(((Date.now() - t) / 1000).toFixed(2));
    const png = Buffer.from(url.split(",")[1], "base64");
    if (KEEP.has(i)) fs.writeFileSync(`${outDir}/f${i}.png`, png);
    const tm = Date.now();
    const m = await page.evaluate(() => { try { return window.__eight.maps(); } catch (e) { return { error: String(e).slice(0, 200) }; } });
    const lost = await page.evaluate(() => { const c = document.querySelector("canvas"); const gl = c && c.getContext("webgl2"); return gl ? gl.isContextLost() : null; });
    const who = ["sal", "vince", "donnie"]; const tops = (m && m.tops) || [];
    const rows = who.map((w) => { const x = tops.find((y) => y.who === w); if (!x || !x.tex || !x.size) return { who: w, read: false, why: String((x && x.map) || (m && m.error) || "no such light found") };
      const all = x.size[0] * x.size[1]; return { who: w, read: true, size: x.size[0], pxAt0: x.tex[0], pxAtFar: x.tex[1], pxBetween: x.tex[2], onlyZero: x.tex[0] === all }; });
    const red = rows.filter((r) => r.read && r.onlyZero).map((r) => r.who); const notRead = rows.filter((r) => !r.read).map((r) => r.who);
    out.frames.push({ i, sha256: sha(png), bytes: png.length, drawS, mapsS: Number(((Date.now() - tm) / 1000).toFixed(2)), atS: at(), contextLost: lost, gate: red.length ? "RED" : notRead.length ? "NOT READ" : "GREEN", onlyZero: red, notRead, maps: rows.map((r) => r.read ? [r.who, r.size, r.pxAt0, r.pxAtFar, r.pxBetween] : [r.who, r.why]) });
    put();
  }
  out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
  await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
  out.ended = new Date().toISOString(); out.wholeS = at(); put();
  const f = out.frames; const ds = f.map((x) => x.drawS);
  console.log("FIFTEENTH " + JSON.stringify({ drawer: out.drawer, readyS: out.readyS, takeFrames: out.takeFrames, frames: f.length, first: f[0] && [f[0].i, f[0].sha256.slice(0, 12)], last: f.length && [f[f.length - 1].i, f[f.length - 1].sha256.slice(0, 12)],
    gateGreen: f.filter((x) => x.gate === "GREEN").length, gateRed: f.filter((x) => x.gate === "RED").map((x) => x.i), gateNotRead: f.filter((x) => x.gate === "NOT READ").map((x) => x.i), lost: f.filter((x) => x.contextLost).map((x) => x.i),
    drawSFirst: ds[0], drawSRestMin: ds.length > 1 ? Math.min(...ds.slice(1)) : null, drawSRestMax: ds.length > 1 ? Math.max(...ds.slice(1)) : null, drawSSum: Number(ds.reduce((a, b) => a + b, 0).toFixed(2)), stopped: out.stopped || null, wholeS: out.wholeS }));
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e).slice(0, 600); put();
  await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
  console.log("FIFTEENTH " + JSON.stringify({ error: out.error.slice(0, 300), frames: out.frames.length }));
}
process.exit(0);
