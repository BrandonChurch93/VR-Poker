// Outside the repo, no change in src (B4921 (2)). ninth.mjs with THE ROW added; the launcher the card jobs used (tools/lib/browser.mjs).
// node tenth.mjs game <outDir>    env ROW ROOT W H TOP=<n> STILLS=1..3 PLAIN=0|1 SIZED=0|1
//   ONE fresh film page of the game's folder, the seat still's steps (view room.v1, preset hand.before-draw, seed 1987, frame 33).
//   TOP unset: the three top lights' maps as src sets them (512). TOP=<n>: in the reader only, their size is set to n right before
//   the first still (no file of the game is touched).
//   THE ROW (its bar written before the job, not moved): after the first still each of the three top lights' maps holds at least
//   one px that is not 0. RED when any of the three holds only px at 0. A map that could not be read is said NOT READ, never green.
//   After every still only the three maps are read (PLAIN=1 adds the eighth's plain sets, SIZED=1 the sized sets, as the ninth did).
// node ninth.mjs empty <outDir>   env ROW
//   An EMPTY page (data:, no file of the game), the eighth job's own launch: the plain set, the sized set, the plain set again.
// node ninth.mjs two <outDir>     env ROW ORDER=seven-first|eight-first LAUNCH=eight|seven
//   seven.html (job 7's reader, as it was) served alone; in the same page the eighth's plain set in a fresh context of its own,
//   in the order named. LAUNCH=eight: the window and arguments of job 8's empty page (640x360); LAUNCH=seven: those of job 7
//   (2720x1530, the frame limit left on).
import fs from "node:fs"; import crypto from "node:crypto"; import path from "node:path"; import http from "node:http"; import { execSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const [mode, outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = process.env.ROOT; const W = Number(process.env.W || 2720), H = Number(process.env.H || 1530);
const TOP = Number(process.env.TOP || 0); const SIZED = process.env.SIZED === "1"; const STILLS = Number(process.env.STILLS || 1); const PLAIN = process.env.PLAIN === "1";
const out = { mode, folder: mode === "game" ? ROOT : undefined, w: W, h: H, top: TOP || undefined, sized: SIZED, started: new Date().toISOString() };
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const put = () => fs.writeFileSync(`${outDir}/tenth.json`, JSON.stringify(out));
const card = () => { try { const s = execSync("nvidia-smi --query-gpu=memory.used,memory.total --format=csv,noheader,nounits", { timeout: 8000, stdio: ["ignore", "pipe", "ignore"] }).toString().trim().split("\n")[0]; const [u, t] = s.split(",").map((x) => Number(x.trim())); return Number.isFinite(u) ? { usedMiB: u, totalMiB: t } : null; } catch { return null; } };
const T0 = Date.now(); const at = () => Number(((Date.now() - T0) / 1000).toFixed(2));
let closeAll = async () => {};
const pc = (p) => (p && p.count ? `${p.count.right}/${p.count.pictures} right, ${p.count.empty} empty, ${p.count.other} other, copies ${p.count.copiesSame}/${p.count.copies} same${p.count.errorsAfter && p.count.errorsAfter.length ? ", errors " + p.count.errorsAfter.join(",") : ""}` : p && p.error ? "error: " + p.error : "not asked");
const sz = (p) => (p && p.bySize ? Object.entries(p.bySize).map(([k, b]) => `${k}: ${b.right}/${b.pictures}r ${b.empty}e ${b.other}o c${b.copiesSame}/${b.copies} ${b.pattern}`).join(" | ") + (p.error ? " ERROR " + p.error : "") + (p.count && p.count.errorsAfter.length ? " errors " + p.count.errorsAfter.join(",") : "") + (p.count && p.count.lost ? " LOST" : "") : p && p.error ? "error: " + p.error : "not asked");
const mp = (m) => (m && m.tops ? m.tops.map((t) => `${t.who}${t.size ? " " + t.size[0] : ""}:${t.tex ? t.tex.slice(0, 3).join("/") : t.map}${t.copy ? " copy " + (Array.isArray(t.copy) ? t.copy.slice(0, 3).join("/") : "err") : ""}`).join(" ") + (m.error ? " ERROR " + m.error : "") : m && m.error ? "error: " + m.error : "not asked");
let line = { mode };
try {
  const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  out.card = [{ when: "before the browser", atS: at(), card: card() }];
  if (mode === "game") {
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
    out.at = [];
    const moment = async (label, o) => { const c = card(); const row = await page.evaluate(({ label, o }) => window.__eight.moment9(label, o), { label, o }); row.card = c; row.atS = at(); row.cardAfterTheReads = card(); out.at.push(row); put(); return row; };
    await moment("1 after ready", {});
    await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); }, { preset: "hand.before-draw", seed: 1987 });
    await moment("2 right before the first still", {});
    if (TOP) { out.topSet = await page.evaluate((n) => window.__eight.topSize(n), TOP); put(); }
    const still = async (name) => {
      const t = Date.now(); const url = await page.evaluate(() => window.vrPoker.still("room.v1", 33));
      const png = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(`${outDir}/${name}.png`, png);
      return { name, sha256: sha(png), bytes: png.length, drawS: Number(((Date.now() - t) / 1000).toFixed(2)) };
    };
    out.first = await still("first"); put();
    out.cardAfterTheFirstStill = card();
    const m3 = await moment("3 after the first still", { maps: true, own: PLAIN, second: PLAIN, sized: SIZED });
    // THE ROW
    { const tops = (m3.maps && m3.maps.tops) || []; const who = ["sal", "vince", "donnie"];
      const rows = who.map((w) => { const t = tops.find((x) => x.who === w); if (!t) return { who: w, read: false, why: "no such light found" };
        if (!t.tex || !t.size) return { who: w, read: false, why: String(t.map || "no read") };
        const all = t.size[0] * t.size[1]; return { who: w, read: true, size: t.size[0], px: all, pxAt0: t.tex[0], pxAtFar: t.tex[1], pxBetween: t.tex[2], onlyZero: t.tex[0] === all, copy: Array.isArray(t.copy) ? t.copy.slice(0, 3) : (t.copy ? "error" : null) }; });
      const red = rows.filter((r) => r.read && r.onlyZero).map((r) => r.who); const notRead = rows.filter((r) => !r.read).map((r) => r.who);
      out.row = { bar: "after the first still each of the three top lights' maps holds at least one px that is not 0", verdict: red.length ? "RED" : notRead.length ? "NOT READ" : "GREEN", onlyZero: red, notRead, mapsError: (m3.maps && m3.maps.error) || null, rows }; put(); }
    if (STILLS > 1) { out.second = await still("second"); put(); await moment("4 after a second still", { maps: true }); }
    if (STILLS > 2) { out.third = await still("third"); put(); await moment("5 after a third still", { maps: true }); }
    out.countFault = await page.evaluate(() => window.__eight.countFault || null);
    out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
    await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
    out.card.push({ when: "the browser closed", atS: at(), card: card() });
    line = { mode, top: TOP || "as the game sets it", drawer: out.drawer, readyS: out.readyS, first: out.first.sha256.slice(0, 12), firstDrawS: out.first.drawS, second: out.second && out.second.sha256.slice(0, 12), secondDrawS: out.second && out.second.drawS, third: out.third && out.third.sha256.slice(0, 12), thirdDrawS: out.third && out.third.drawS, row: out.row, cardAfterTheFirstStillMiB: out.cardAfterTheFirstStill && out.cardAfterTheFirstStill.usedMiB, topSet: out.topSet && out.topSet.map((t) => `${t.who} ${t.before}->${t.after}${t.hadMap ? " (had a map)" : ""}`).join("; "), countFault: out.countFault || null,
      at: out.at.map((a) => ({ label: a.label, cardMiB: a.card && a.card.usedMiB, held: (a.heldBefore || []).map((h) => `ctx${h.context}: tex ${h.textures} ${h.texturesMB} MB, rb ${h.renderbuffers} ${h.renderbuffersMB} MB, buf ${h.buffers} ${h.buffersMB} MB`), maps: mp(a.maps), own: pc(a.plainInTheGamesContext), second: pc(a.plainInASecondContext), sizedOwn: sz(a.sizedInTheGamesContext), sizedSecond: sz(a.sizedInASecondContext), mapsAfter: a.mapsAfterTheSizedSets ? mp(a.mapsAfterTheSizedSets) : undefined })) };
  } else if (mode === "empty") {
    const { browser, page, consoleLines } = await launch({ width: 640, height: 360 });
    closeAll = async () => { await browser.close().catch(() => {}); };
    out.browser = browser.version();
    await page.addInitScript({ path: `${HERE}/tenth.page.js` });
    await page.goto("data:text/html,<title>ninth: an empty page</title><p>no file of the game</p>", { waitUntil: "load" });
    out.card.push({ when: "the empty page open", atS: at(), card: card() });
    const r = await page.evaluate(() => window.__eight.fillStep(0, 4096)); out.drawer = r.drawer;
    out.plainFirst = await page.evaluate(() => window.__eight.fillPlain()); out.card.push({ when: "after the plain set", atS: at(), card: card() }); put();
    out.sized = await page.evaluate(() => window.__eight.sized(window.__eight.fill.gl, { guard: false })); out.card.push({ when: "after the sized set", atS: at(), card: card() }); put();
    out.plainAfter = await page.evaluate(() => window.__eight.fillPlain()); put();
    out.sizedAgain = await page.evaluate(() => window.__eight.sized(window.__eight.fill.gl, { guard: false })); put();
    out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
    await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
    out.card.push({ when: "the browser closed", atS: at(), card: card() });
    line = { mode, drawer: out.drawer, plainFirst: pc(out.plainFirst), sized: sz(out.sized), plainAfter: pc(out.plainAfter), sizedAgain: sz(out.sizedAgain) };
  } else if (mode === "two") {
    const ORDER = process.env.ORDER || "seven-first"; const LAUNCH = process.env.LAUNCH || "eight"; out.order = ORDER; out.launch = LAUNCH;
    const html = fs.readFileSync(`${HERE}/seven.html`);
    const server = http.createServer((q, s) => { if (q.url.split("?")[0] === "/seven.html") { s.writeHead(200, { "content-type": "text/html; charset=utf-8" }); s.end(html); } else { s.writeHead(404); s.end(); } });
    await new Promise((r) => server.listen(0, "127.0.0.1", r)); const port = server.address().port;
    const { browser, page, consoleLines } = await launch(LAUNCH === "seven" ? { width: 2720, height: 1530, frameLimit: true } : { width: 640, height: 360 });
    closeAll = async () => { await browser.close().catch(() => {}); server.close(); };
    out.browser = browser.version();
    await page.addInitScript({ path: `${HERE}/tenth.page.js` });
    await page.goto(`http://127.0.0.1:${port}/seven.html`, { waitUntil: "load", timeout: 60000 });
    const seven = async () => { const read = await page.evaluate((o) => window.seven(o), { big: 0, rounds: 2 });
      // job 7's own count (seven.mjs), as it was
      let empty = 0, right = 0, other = 0, errs = 0, notComplete = 0, copies = 0, copiesSame = 0, copiesEmpty = 0, copyErrors = 0;
      const one = (r) => { if (!r.tex) return; const all = r.size * r.size; if (r.status !== 36053) notComplete++; if (r.errors) errs++; if (r.copy) { copies++; const c = Array.isArray(r.copy) ? r.copy : r.copy.r; if (!Array.isArray(r.copy)) copyErrors++; if (JSON.stringify(c) === JSON.stringify(r.tex)) copiesSame++; if (c[0] === all) copiesEmpty++; } if (r.tex[0] === all) empty++; else if (r.tex[0] === 0 && r.tex[2] > 0) right++; else other++; };
      for (const s of (read && read.series) || []) { if (s.errors) errs++; for (const r of s.rows) { if (r.maps) r.maps.forEach(one); else if (r.alive) { empty += r.empty.length; right += r.right; other += r.other.length; notComplete += r.statusNot; } else one(r); } }
      return { count: { made: read && read.made, empty, right, other, copies, copiesSame, copiesEmpty, errs, notComplete, lost: read && read.lost, error: read && read.error }, read }; };
    const eight = async () => page.evaluate(() => window.__eight.plain(window.__eight.fresh(), { guard: false }));
    out.steps = [];
    const step = async (who) => { const t = Date.now(); const r = who === "seven" ? await seven() : await eight(); out.steps.push({ who, ms: Date.now() - t, count: r.count, error: r.error, rows: who === "eight" ? r.rows : undefined, sevenRead: who === "seven" && (r.count.empty || r.count.other) ? r.read : undefined }); put(); };
    const order = ORDER === "seven-first" ? ["seven", "eight", "seven", "eight"] : ["eight", "seven", "eight", "seven"];
    for (const who of order) await step(who);
    out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
    await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
    line = { mode, order: ORDER, launch: LAUNCH, steps: out.steps.map((s) => (s.who === "seven" ? `seven: made ${s.count.made}, ${s.count.right} right, ${s.count.empty} empty, ${s.count.other} other, copies ${s.count.copiesSame}/${s.count.copies} same${s.count.error ? ", ERROR " + s.count.error : ""}` : "eight: " + pc(s))) };
  } else throw new Error("mode?");
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 5000))]); }
out.ended = new Date().toISOString(); out.seconds = at(); put();
line.seconds = out.seconds; line.error = out.error || null;
console.log("TENTH " + JSON.stringify(line));
process.exit(0);
