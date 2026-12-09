// Outside the repo, no change in src (B4869 (1), (2)). The launcher the card jobs used (tools/lib/browser.mjs of the row tree).
// node eight.mjs game <outDir>   env ROW ROOT W H MOMENTS=all|last
//   ONE fresh film page of the game's folder, the seat still's steps (view room.v1, preset hand.before-draw, seed 1987, frame 33).
//   Three moments: after ready; right before the first still (the take loaded); after the first still. At each: the card's
//   memory in use by the driver's own count (nvidia-smi; null where there is no card), the page's own count of what it holds
//   (estimated from its calls). MOMENTS=all: at each moment also the game's own three top shadow maps read, the plain set of
//   depth pictures made in the game's own context and in a second context of the page's own. MOMENTS=last: those only at the
//   third moment, so nothing but the count stands before the first still. Then a second still, and the maps once more.
// node eight.mjs fill <outDir>   env ROW FILL_TO_MIB
//   An EMPTY page (no file of the game): the plain set, then textures of 4096x4096 RGBA8 (64 MiB each, each cleared on the
//   card) until the card's memory in use reaches FILL_TO_MIB (default: its whole less 200 MiB; 512 where there is no card),
//   the plain set after each step; then the textures let go and the plain set once more.
import fs from "node:fs"; import crypto from "node:crypto"; import path from "node:path"; import { execSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const [mode, outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = process.env.ROOT; const W = Number(process.env.W || 2720), H = Number(process.env.H || 1530);
const MOMENTS = process.env.MOMENTS || "all";
const out = { mode, moments: mode === "game" ? MOMENTS : undefined, folder: ROOT, w: W, h: H, started: new Date().toISOString() };
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const put = () => fs.writeFileSync(`${outDir}/eight.json`, JSON.stringify(out));
const card = () => { try { const s = execSync("nvidia-smi --query-gpu=memory.used,memory.total --format=csv,noheader,nounits", { timeout: 8000, stdio: ["ignore", "pipe", "ignore"] }).toString().trim().split("\n")[0]; const [u, t] = s.split(",").map((x) => Number(x.trim())); return Number.isFinite(u) ? { usedMiB: u, totalMiB: t } : null; } catch { return null; } };
const T0 = Date.now(); const at = () => Number(((Date.now() - T0) / 1000).toFixed(2));
let closeAll = async () => {};
const short = (p) => (p && p.count ? p.count : p);
try {
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  out.card = [{ when: "before the browser", atS: at(), card: card() }];
  if (mode === "game") {
    const { serveDirs } = await import(`${ROW}/tools/lib/frozen.mjs`);
    const served = await serveDirs([ROOT]);
    const { browser, page, consoleLines } = await launch({ width: Math.min(W, 1920), height: Math.min(H, 1080) });
    closeAll = async () => { await browser.close().catch(() => {}); await served.close().catch(() => {}); };
    out.browser = browser.version();
    await page.addInitScript({ path: `${HERE}/eight.page.js` });
    out.card.push({ when: "the browser open, no page", atS: at(), card: card() });
    const q = new URLSearchParams({ mode: "capture", tier: "film", w: String(W), h: String(H), preset: "hand.before-draw", seed: "1987" });
    const t0 = Date.now();
    await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    out.readyS = Number(((Date.now() - t0) / 1000).toFixed(2));
    out.drawer = await page.evaluate(() => String(window.vrPoker.info().renderer ?? "unknown")).catch(() => "unknown");
    const all = MOMENTS === "all"; out.at = [];
    const moment = async (label, o) => { const c = card(); const row = await page.evaluate(({ label, o }) => window.__eight.moment(label, o), { label, o }); row.card = c; row.atS = at(); row.cardAfterTheReads = card(); out.at.push(row); put(); return row; };
    await moment("1 after ready", { maps: all, own: all, second: all });
    await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); }, { preset: "hand.before-draw", seed: 1987 });
    await moment("2 right before the first still", { maps: all, own: all, second: all });
    const still = async (name) => {
      const t = Date.now(); const url = await page.evaluate(() => window.vrPoker.still("room.v1", 33));
      const png = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(`${outDir}/${name}.png`, png);
      return { name, sha256: sha(png), bytes: png.length, drawS: Number(((Date.now() - t) / 1000).toFixed(2)) };
    };
    out.first = await still("first"); put();
    await moment("3 after the first still", { maps: true, own: true, second: true });
    out.second = await still("second"); put();
    await moment("4 after a second still", { maps: true, own: false, second: false });
    out.countFault = await page.evaluate(() => window.__eight.countFault || null);
    out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
    await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
    out.card.push({ when: "the browser closed", atS: at(), card: card() });
  } else {
    const { browser, page, consoleLines } = await launch({ width: 640, height: 360 });
    closeAll = async () => { await browser.close().catch(() => {}); };
    out.browser = browser.version();
    await page.addInitScript({ path: `${HERE}/eight.page.js` });
    await page.goto("data:text/html,<title>eight: an empty page</title><p>no file of the game</p>", { waitUntil: "load" });
    const c0 = card(); out.card.push({ when: "the empty page open", atS: at(), card: c0 });
    const target = Number(process.env.FILL_TO_MIB || (c0 ? c0.totalMiB - 200 : 512)); out.fillToMiB = target; out.steps = [];
    let r = await page.evaluate(() => window.__eight.fillStep(0, 4096)); out.drawer = r.drawer;
    const p0 = await page.evaluate(() => window.__eight.fillPlain());
    out.steps.push({ step: 0, fill: r, card: card(), atS: at(), plain: p0.count, plainRows: p0.count && p0.count.right === p0.count.pictures ? undefined : p0.rows, plainError: p0.error }); put();
    for (let step = 1; step <= 90 && at() < Number(process.env.FILL_SECONDS || 170); step++) {
      const c = card(); const cur = c ? c.usedMiB : r.heldMiB; const room = target - cur;
      if (room < 64 || r.heldMiB > target + 1024) break;
      const count = room > 1536 ? 16 : room > 512 ? 4 : 1;
      r = await page.evaluate((count) => window.__eight.fillStep(count, 4096), count);
      const after = card(); let p = { error: "not asked: the context is lost" };
      if (!r.lost) p = await page.evaluate(() => window.__eight.fillPlain());
      out.steps.push({ step, fill: { asked: r.asked, done: r.done, textures: r.textures, heldMiB: r.heldMiB, errors: r.errors, lost: r.lost, lastPx: r.lastPx }, card: after, atS: at(), plain: p.count, plainRows: p.count && p.count.right === p.count.pictures && p.count.copiesSame === p.count.copies ? undefined : p.rows, plainError: p.error }); put();
      if (r.lost || r.errors.length || r.done < r.asked) break;
    }
    out.stoppedAt = { atS: at(), heldMiB: r.heldMiB, textures: r.textures, card: card() };
    const let_go = await page.evaluate(() => { const F = window.__eight.fill; if (!F.gl || F.gl.isContextLost()) return { lost: true }; for (const t of F.texs) F.gl.deleteTexture(t); const n = F.texs.length; F.texs = []; F.mib = 0; F.gl.finish(); return { letGo: n, plain: window.__eight.fillPlain() }; }).catch((e) => ({ error: String(e && e.message).slice(0, 200) }));
    out.afterLetGo = { letGo: let_go.letGo, lost: let_go.lost, error: let_go.error, plain: let_go.plain && let_go.plain.count, plainRows: let_go.plain && let_go.plain.count && let_go.plain.count.right === let_go.plain.count.pictures ? undefined : let_go.plain && let_go.plain.rows, card: card(), atS: at() };
    out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
    await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
    out.card.push({ when: "the browser closed", atS: at(), card: card() });
  }
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 5000))]); }
out.ended = new Date().toISOString(); out.seconds = at(); put();
// one line
const pc = (p) => (p && p.count ? `${p.count.right}/${p.count.pictures} right, ${p.count.empty} empty, ${p.count.other} other, copies ${p.count.copiesSame}/${p.count.copies} same${p.count.errorsAfter && p.count.errorsAfter.length ? ", errors " + p.count.errorsAfter.join(",") : ""}` : p && p.error ? "error: " + p.error : "not asked");
const mp = (m) => (m && m.tops ? m.tops.map((t) => `${t.who}:${t.tex ? t.tex.slice(0, 3).join("/") : t.map}${t.copy ? " copy " + (Array.isArray(t.copy) ? t.copy.slice(0, 3).join("/") : "err") : ""}`).join(" ") + (m.error ? " ERROR " + m.error : "") : m && m.error ? "error: " + m.error : "not asked");
const line = mode === "game"
  ? { mode, moments: MOMENTS, drawer: out.drawer, readyS: out.readyS, first: out.first && out.first.sha256.slice(0, 12), second: out.second && out.second.sha256.slice(0, 12), seconds: out.seconds, error: out.error || null, countFault: out.countFault || null,
      at: (out.at || []).map((a) => ({ label: a.label, cardMiB: a.card && a.card.usedMiB, held: (a.heldBefore || []).map((h) => `ctx${h.context}: tex ${h.textures} ${h.texturesMB} MB, rb ${h.renderbuffers} ${h.renderbuffersMB} MB, buf ${h.buffers} ${h.buffersMB} MB`), library: a.libraryCounts, maps: mp(a.maps), own: pc(a.plainInTheGamesContext), second: pc(a.plainInASecondContext), mapsAfter: a.mapsAfterThePlainSets ? mp(a.mapsAfterThePlainSets) : undefined })) }
  : { mode, drawer: out.drawer, fillToMiB: out.fillToMiB, seconds: out.seconds, error: out.error || null, steps: (out.steps || []).map((s) => [s.step, s.fill.textures, Math.round(s.fill.heldMiB), s.card && s.card.usedMiB, s.fill.errors.join(",") || "-", s.fill.lost ? "LOST" : "-", s.plain ? `${s.plain.right}/${s.plain.pictures}r ${s.plain.empty}e ${s.plain.other}o c${s.plain.copiesSame}/${s.plain.copies}` : s.plainError]), stoppedAt: out.stoppedAt, afterLetGo: out.afterLetGo && { letGo: out.afterLetGo.letGo, lost: out.afterLetGo.lost, card: out.afterLetGo.card && out.afterLetGo.card.usedMiB, plain: out.afterLetGo.plain ? `${out.afterLetGo.plain.right}/${out.afterLetGo.plain.pictures}r` : out.afterLetGo.error } };
console.log("EIGHT " + JSON.stringify(line));
process.exit(0);
