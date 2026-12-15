// B8020 b: b7764_one_start_a_scratch_head.tool.mjs line for line but for ONE line: the stop rule is 1,000 MB of memory or of root (the finishing order's floor), not 1,600.
// B7764 4: the tool of B7704 (below, line for line) with ONE addition: when SCRATCH_HEAD names a file, the page's ask for
// /donnie-head.<tier>.glb is answered with that file's bytes (the three-run tool's own lines 136 to 142; record:
// runs.<R>.scratch). No head file is placed; no file of the tree is changed. Nothing is thrown by the addition.
// B7704 4 (pushed before it is run; NOT trialled: no start is granted for a trial): one_start_runs_X_then_Y_one_text_each.tool.mjs
// with ONE addition and no other change: when AT_TICK is set in the environment the night is stepped straight to that tick
// (400 ticks at a time) and the still is drawn THERE, only if the page itself then names line AT_LINE with action AT_ACTION;
// else no still is drawn and it ends other than at 0. Without AT_TICK it is the old tool, line for line.
// B7633 5: PRINT BACK added (no other change): (1) in the route, the matched span before and after and the sha256 of both
// served texts; (2) from the page, the felt light's own line out of each head's compiled fragment text, kept by a wrap of
// shaderSource set before the page loads (record: runs.<R>.zero.answers and runs.<R>.feltLines).
// B7477 (4): the tool of B7412 (5) with a second run Y of the same kind (RUN_Y_RE, RUN_Y_TO, RUN_Y_WHAT): ONE START, runs X then Y,
// one at a time, each replacing ONE text of src/world/lights.ts on its way to the browser. No file is changed; no copy is made.
// (first made for B7412 (5); the ruling's name is given at run time by RUN_X_RULING) ONE START OF ONE RUN AT REST FROM THE SEAT, A READING: run X replaces one text of src/world/lights.ts as
// served, given at run time by the environment (RUN_X_RE a regular expression, RUN_X_TO its replacement, RUN_X_WHAT
// its name in the record). No number of a light stands in this file. The rest is the tool of B7372 (5) as it stood.
// B7372 (5): ONE START OF AT MOST TWO RUNS AT REST FROM THE SEAT, A READING: G the lamp-bounce's sky colour a grey of the
// same linear level (0.817487), nothing else changed; K the men's skin grade off (my choice by (4)(c)). The rest is
// the tool of B7355 (4) as it stood, its other runs kept.
// B7355 (4): ONE START OF FOUR RUNS AT REST FROM THE SEAT, EACH WITH ONE LIGHT AT 0 (a reading, not a mend). In each
// run ONE text of the page's answer for /src/world/lights.ts is replaced on its way to the browser (no line of any
// file is changed): T the scale of man-top-donnie 0; F the scale of man-fill-donnie 0; H fill.intensity = 0;
// N bounce.intensity = 0. A run whose text is not found exactly once draws no still. Each run stops at 150 s from
// its own start (B7355 (4)); the wall is the 4th argument. Runs: the 14th argument, default T,F,H,N; the 13th
// (a scratch head) is not used. Built on the three-run tool, whose words follow.
// B7291 (1): ONE START OF THREE RUNS AT REST FROM THE SEAT: (A) the film as it stands; (B) the same with
// the felt's strength at 0 (the page's answer for /src/world/lights.ts has the one text "feltStrength: 0.14"
// replaced on its way to the browser: no line of the file is changed); (C) the same with Donnie's film head
// answered by a scratch head (the cheeks' texels changed in its one colour picture). One page server, one
// browser opened once, three page loads one after another; between runs the page goes to about:blank and the
// tool waits for memory available >= 3,300 MB (25 s at most, else it stops there). Extra arguments after <fov>:
// <scratch head .glb> <runs, e.g. A,B,C>. Built on the tool of B7255 (1), whose words follow.
// B7255 (1): ONE FILM STILL OF DONNIE AT REST, THE EYE AT THE SEAT'S PLACE AND TURNED TO FACE HIM
// (Donnie's head's second builder, Dec 12, 2026).
//   node <this file> <the join's tree> <out prefix> <tier> <wall seconds> <preset> <seed> <from tick> <last tick> <hold ticks> <place x,y,z> <aim x,y,z> <fov>
// ONE page, ONE browser, the page as it stands (nothing answered with another file; no state is set); in-process
// page server of the join's tree (read only); autoplay on; stepped 10 ticks at a time from <from tick>. The still
// is drawn at the first tick at which, for <hold ticks>, Donnie's action has been "idle", he has had no tells and
// no line of his was running (his lineUntil passed or no lineId; nobody named Donnie in talk.speaking). If no such
// tick comes by <last tick> the still is drawn there and asNamed is false. The camera: the page's own
// setCamera(place, aim, fov), then still("eyes"), 1920x1080. Memory available and root's free are read every
// second; the run stops itself (exit 3) when either falls under 1,600 MB.
import { writeFileSync, readFileSync, statfsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const [tree, prefix, TIER, wallArg, preset, seedArg, fromArg, lastArg, holdArg, placeArg, aimArg, fovArg, scratchArg, runsArg] = process.argv.slice(2);
const RUNS = String(runsArg ?? "X").split(",");
const wall = Number(wallArg);
const seed = Number(seedArg);
const FROM = Number(fromArg);
const LAST = Number(lastArg);
const HOLD = Number(holdArg);
const AT = Number(process.env.AT_TICK || 0); const AT_LINE = String(process.env.AT_LINE ?? ""); const AT_ACTION = String(process.env.AT_ACTION ?? "");
const PLACE = String(placeArg ?? "").split(",").map(Number);
const AIM = String(aimArg ?? "").split(",").map(Number);
const FOV = Number(fovArg);
if (!tree || !prefix || !["rough", "film"].includes(TIER) || !preset || PLACE.length !== 3 || AIM.length !== 3 || [wall, seed, FROM, LAST, HOLD, FOV, ...PLACE, ...AIM].some((n) => !Number.isFinite(n))) {
  console.error("usage: node three_runs_at_rest_from_the_seat.tool.mjs <tree> <out prefix> <rough|film> <wall> <preset> <seed> <from> <last> <hold> <place> <aim> <fov> <scratch head> <runs>");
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
const record = { what: String(process.env.RUN_X_RULING ?? "(no ruling named at run time)") + ": one start of one run at rest from the seat; run X replaces one text of src/world/lights.ts as served, the text given at run time by RUN_X_RE, RUN_X_TO and named by RUN_X_WHAT; " + String(process.env.RUN_X_WHAT ?? ""), runs: {}, tree, tier: TIER, size: [W, H], preset, seed, fromTick: FROM, lastTick: LAST, holdTicks: HOLD, camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, wall, gauges: [{ at: "start", s: 0, memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB() }], least: null, headAnswers: [], stills: [] };
const gauge = (at) => record.gauges.push({ at, s: secs(), memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB() });
const writeRecord = () => writeFileSync(prefix + ".record.json", JSON.stringify(record, null, 1) + "\n");
let least = { memAvailableMB: memAvailMB(), rootFreeMB: rootFreeMB(), memAt: 0, reads: 0 };
let stopRule = null;
let currentRun = null; // B7305 (3): the least memory available of each run, read by the same watch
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
  if (currentRun && m < (currentRun.leastMemAvailableMB ?? Infinity)) {
    currentRun.leastMemAvailableMB = m;
    currentRun.leastMemAt = secs();
  }
  if (!stopRule && (m < 1000 || r < 1000)) {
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
      const flat = {};
      for (const [k, v] of Object.entries(d)) if (v === null || ["number", "string", "boolean"].includes(typeof v)) flat[k] = v;
      const speaking = (w.talk && Array.isArray(w.talk.speaking) ? w.talk.speaking : null);
      const speakingText = speaking ? speaking.map((v) => JSON.stringify(v).slice(0, 160)) : null;
      const lineRuns = d.lineId != null && Number.isFinite(d.lineUntil) ? w.tick <= d.lineUntil : null;
      const named = speakingText ? speakingText.some((t) => t.includes("Donnie")) : null;
      return { tick: w.tick, seed: w.seed, over: w.game.over, action: d.action, tells: [...(d.tells ?? [])], lineId: d.lineId ?? null, lineSince: d.lineSince ?? null, lineUntil: d.lineUntil ?? null, lineRunsByLineUntil: lineRuns, donnieNamedInSpeaking: named, speaking: speakingText, his: flat };
    });
  const atRest = (n) => n.action === "idle" && n.tells.length === 0 && n.lineRunsByLineUntil !== true && n.donnieNamedInSpeaking !== true && (n.lineId == null || n.lineRunsByLineUntil === false || n.donnieNamedInSpeaking === false);
    const q = new URLSearchParams({ mode: "capture", tier: TIER, w: String(W), h: String(H), preset, seed: String(seed) });
  const opened = await Promise.race([launch({ width: W, height: H }), stopped]);
  closers.push(opened.close);
  const { page } = opened;
  await page.addInitScript(() => {
    const keep = (window.__feltKept = []);
    for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
      if (!C) continue;
      const o = C.prototype.shaderSource;
      C.prototype.shaderSource = function (s, src) {
        try { if (typeof src === "string" && src.includes("hfShadow * hfFelt")) keep.push(src); } catch (e) { /* kept nothing */ }
        return o.call(this, s, src);
      };
    }
  });
  let runName = "";
  page.on("response", (res) => {
    const u = res.url();
    if (!u.includes("donnie-head")) return;
    const name = runName;
    res.body().then((b) => record.headAnswers.push({ run: name, url: u.replace(/^https?:\/\/[^/]+/, ""), status: res.status(), bytes: b.length, sha256: sha8(b) })).catch((e) => record.headAnswers.push({ run: name, url: u, failed: String(e.message ?? e) }));
  });
  const RUN_STOP = 150;
  let runTimer = null;
  const call = (which) => new RegExp("placeMenSpot\\(\\s*men\\[seat\\]\\." + which + ",\\s*menCfg\\." + which + ",\\s*restX,\\s*restY,\\s*restZ,\\s*ux,\\s*uz,\\s*seatScale\\s*\\)");
  const ZERO = {
    T: { what: "the scale of man-top-donnie 0: seatScale of the top's call becomes seat === \"donnie\" ? 0 : seatScale", re: call("top"), to: 'placeMenSpot(men[seat].top, menCfg.top, restX, restY, restZ, ux, uz, seat === "donnie" ? 0 : seatScale)' },
    F: { what: "the scale of man-fill-donnie 0: seatScale of the fill's call becomes seat === \"donnie\" ? 0 : seatScale", re: call("fill"), to: 'placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seat === "donnie" ? 0 : seatScale)' },
    H: { what: "fill.intensity = live.fill becomes fill.intensity = 0", re: /\bfill\.intensity\s*=\s*live\.fill\s*;/, to: "fill.intensity = 0;" },
    G: { what: "the lamp-bounce's sky colour a grey of the same linear level: new THREE.Color(g.lamp.bounce.sky) becomes new THREE.Color(0.817487, 0.817487, 0.817487)", re: /new\s+THREE\.Color\(\s*g\.lamp\.bounce\.sky\s*\)/, to: "new THREE.Color(0.817487, 0.817487, 0.817487)" },
    K: { what: "the men's skin grade off, all men: const skinGradeOn = !MEN_GRADE_OFF becomes const skinGradeOn = false", re: /const\s+skinGradeOn\s*=\s*!MEN_GRADE_OFF\s*;/, to: "const skinGradeOn = false;" },
    X: { what: String(process.env.RUN_X_WHAT ?? ""), re: new RegExp(String(process.env.RUN_X_RE ?? "(?!)")), to: String(process.env.RUN_X_TO ?? "") },
    Y: { what: String(process.env.RUN_Y_WHAT ?? ""), re: new RegExp(String(process.env.RUN_Y_RE ?? "(?!)")), to: String(process.env.RUN_Y_TO ?? "") },
    N: { what: "bounce.intensity = live.bounce becomes bounce.intensity = 0", re: /\bbounce\.intensity\s*=\s*live\.bounce\s*;/, to: "bounce.intensity = 0;" },
  };
  for (const R of RUNS) {
    runName = R;
    const rr = (record.runs[R] = { startedSeconds: secs() });
    currentRun = rr;
    writeRecord();
    try {
      if (R !== RUNS[0]) {
        await page.goto("about:blank");
        const w0 = Date.now();
        while (memAvailMB() < 3300 && Date.now() - w0 < 25000) await new Promise((r) => setTimeout(r, 500));
        rr.memAvailableBeforeTheLoadMB = memAvailMB();
        rr.waitedSeconds = Number(((Date.now() - w0) / 1000).toFixed(1));
        if (rr.memAvailableBeforeTheLoadMB < 3300) throw new Error(`run ${R}: memory available ${rr.memAvailableBeforeTheLoadMB} MB under 3,300 MB before the load; not loaded`);
      }
      if (wall - secs() < 30) throw new Error(`run ${R}: ${Math.round(wall - secs())} s left of the wall; not loaded`);
      await page.unrouteAll({ behavior: "wait" }).catch(() => {});
      const Z = ZERO[R] ?? (process.env[`RUN_${R}_RE`] ? { what: String(process.env[`RUN_${R}_WHAT`] ?? ""), re: new RegExp(String(process.env[`RUN_${R}_RE`])), to: String(process.env[`RUN_${R}_TO`] ?? "") } : undefined); // B7577 3: any run name with its own RUN_<name>_RE, _TO, _WHAT
      if (!Z) throw new Error(`run ${R}: no such run`);
      rr.zero = { asked: Z.what, answers: [] };
      await page.route((url) => url.pathname.endsWith("/src/world/lights.ts"), async (route) => {
        const res = await route.fetch();
        const text = await res.text();
        const found = text.match(new RegExp(Z.re.source, "g")) ?? [];
        const body = found.length === 1 ? text.replace(Z.re, Z.to) : text;
        if (found.length !== 1) { try { writeFileSync(`${prefix}.${R}.served.lights.ts.txt`, text); rr.zero.keptWhole = `${prefix}.${R}.served.lights.ts.txt`; } catch (e) { rr.zero.keptWhole = "not kept: " + String(e).slice(0, 200); } } // B7638 4: on a miss the served text is kept whole
        rr.zero.answers.push({ url: route.request().url().replace(/^https?:\/\/[^/]+/, ""), status: res.status(), found: found.length, replaced: found.length === 1 && body !== text, bytesBefore: text.length, bytesAfter: body.length, sha256Before: createHash("sha256").update(text).digest("hex"), sha256After: createHash("sha256").update(body).digest("hex"), spanBefore: found.length === 1 ? found[0] : null, spanAfter: found.length === 1 ? found[0].replace(Z.re, Z.to) : null });
        await route.fulfill({ response: res, body });
      });
      if (process.env.SCRATCH_HEAD) {
        const scratchB = readFileSync(process.env.SCRATCH_HEAD);
        rr.scratch = { file: process.env.SCRATCH_HEAD, bytes: scratchB.length, sha256: sha8(scratchB), answers: [] };
        await page.route((url) => url.pathname.endsWith(`/donnie-head.${TIER}.glb`), async (route) => {
          rr.scratch.answers.push({ url: route.request().url().replace(/^https?:\/\/[^/]+/, "") });
          await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: scratchB });
        });
      }
      const runStop = new Promise((_, rej) => (runTimer = setTimeout(() => rej(new Error(`run ${R}: stopped at ${RUN_STOP} s from its start`)), Math.max(1, RUN_STOP - (secs() - rr.startedSeconds)) * 1000)));
      runStop.catch(() => {});
      await Promise.race([
        (async () => {
          await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
          await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
          await page.evaluate(() => window.vrPoker.ready);
        })(),
        stopped,
        runStop,
      ]);
      rr.readySeconds = secs();
      gauge(`${R} ready`);
      if (!(rr.zero.answers.length >= 1 && rr.zero.answers.every((a) => a.replaced))) throw new Error(`run ${R}: the light was NOT set to 0 at run time (${JSON.stringify(rr.zero.answers)}); no still drawn`);
      const first = await slice(page);
      if (first.tick !== 0 || first.seed !== seed) throw new Error(`the night stands at tick ${first.tick}, seed ${first.seed}, before any step`);
      await page.evaluate(() => window.vrPoker.setAutoplay(true));
      let now = first.tick;
      let run = 0;
      let night = first;
      const walk = [];
      while (now < (AT || LAST)) {
        if (secs() - rr.startedSeconds > RUN_STOP) throw new Error(`run ${R}: stopped at ${RUN_STOP} s from its start (while stepping)`);
        const target = AT ? Math.min(AT, now + 400) : now < FROM ? FROM : Math.min(LAST, now + 10);
        now = await page.evaluate((k) => {
          window.vrPoker.step(k);
          return window.vrPoker.state().tick;
        }, target - now);
        night = await slice(page);
        const ok = AT ? night.tick === AT : atRest(night);
        run = AT ? (ok ? HOLD : 0) : ok ? run + (walk.length ? 10 : 0) : 0;
        walk.push({ tick: night.tick, action: night.action, tells: night.tells.length, lineId: night.lineId, atRest: ok, heldTicks: run });
        if (ok && run >= HOLD) break;
      }
      rr.walk = walk;
      const st = { run: R, tick: night.tick, steppedSeconds: secs(), night, heldTicks: run, asNamed: AT ? night.tick === AT && night.lineId === AT_LINE && night.action === AT_ACTION : atRest(night) && run >= HOLD };
      if (AT && !st.asNamed) { record.stills.push(st); writeRecord(); throw new Error(`run ${R}: at tick ${night.tick} the page names line ${night.lineId}, action ${night.action}, not ${AT_LINE}, ${AT_ACTION} at ${AT}; no still drawn`); }
      record.stills.push(st);
      writeRecord();
      let timer = null;
      const dataUrl = await Promise.race([
        page.evaluate(({ PLACE, AIM, FOV }) => {
          window.vrPoker.setCamera(PLACE, AIM, FOV);
          return window.vrPoker.still("eyes");
        }, { PLACE, AIM, FOV }),
        new Promise((_, rej) => (timer = setTimeout(() => rej(new Error(`run ${R}, tick ${night.tick}: the wall during the still`)), Math.max(5, wall - secs()) * 1000))),
        stopped,
        runStop,
      ]);
      clearTimeout(timer);
      clearTimeout(runTimer);
      const png = Buffer.from(String(dataUrl).split(",")[1], "base64");
      const file = `${prefix}.${R}.${TIER}.${preset}.s${seed}.t${night.tick}.png`;
      writeFileSync(file, png);
      st.file = { file, bytes: png.length, sha256: sha8(png), tickAfter: (await slice(page)).tick };
      rr.feltLines = await page.evaluate(() => {
        const out = {};
        for (const src of window.__feltKept ?? []) {
          const who = src.includes("uDonnieLowerLidGain") ? "donnie" : src.includes("uSalBrowBandStrength") ? "sal" : src.includes("vbY") ? "vince" : "other";
          const i = src.indexOf("diffuseColor.rgb * (uHeadFeltLamp * ");
          const j = i < 0 ? -1 : src.indexOf(" * (hfShadow * hfFelt", i);
          const line = i < 0 || j < 0 ? "(the line is not found)" : src.slice(i, j + 21).slice(0, 220);
          const k = who + " | " + line;
          out[k] = (out[k] ?? 0) + 1;
        }
        return { kept: (window.__feltKept ?? []).length, lines: out };
      }).catch((e) => ({ failed: String(e && e.message ? e.message : e).slice(0, 300) }));
      st.drawnSeconds = secs();
      rr.drawnSeconds = st.drawnSeconds;
      gauge(`${R} tick ${night.tick} drawn`);
      writeRecord();
    } catch (e) {
      clearTimeout(runTimer);
      rr.failed = String(e && e.message ? e.message : e).slice(0, 600);
      gauge(`${R} failed`);
      writeRecord();
      if (stopRule || /the wall|not loaded|no still drawn/.test(rr.failed)) throw e; // B7638 4: a pattern not found once ends other than at 0
    }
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
console.log(JSON.stringify({ exit: code, seconds: record.seconds, least, stopRule, stills: record.stills.map((s) => ({ run: s.run, tick: s.tick, asNamed: s.asNamed, heldTicks: s.heldTicks, action: s.night?.action, lineId: s.night?.lineId, lineRunsByLineUntil: s.night?.lineRunsByLineUntil, donnieNamedInSpeaking: s.night?.donnieNamedInSpeaking, file: s.file?.file ?? null, sha256: s.file?.sha256 ?? null, drawnSeconds: s.drawnSeconds ?? null })), headAnswers: record.headAnswers, failed: record.failed ?? null }));
process.exit(code);
