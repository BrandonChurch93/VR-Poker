// THE 22 UNSPOKEN PERFORMANCES ON THE DEV PAGE, IN A REAL BROWSER (the lead's B9185, Dec 16, 2026).
// The node proof (backed22.ts) reads the page's loader against a made-up `fetch`. This one opens the page itself:
// the dev server of this tree (vite, loose files, no packs), headless Chromium, live mode, the Sit down button.
// What it reads, all from the page's own modules (the same module objects the page runs: /src/faces/acts.ts):
//   requests   every /faces/ and /packs/ request the page made, with the moment (before Sit down is offered,
//              before seated, after);
//   held       which of the 22 the page's registry holds (actFileOf) when Sit down is offered, when seated,
//              and the first tick all 22 are held;
//   cue        the made-up player set playing (the page's api.setAutoplay), the night watched frame by frame
//              on the wall clock, then stepped on by the page's own api.step; on each tick read, for each man,
//              the selectors (faceActsAt, witnessAt, bodyActAt), the face (faceAt) and its `act`, and the same
//              face with JUST that id's file off (the registry put back in the same task, before any frame).
// The face is asked for with no spoken line's file (performance null): above the mouth an act adds the same.
// Reads only; nothing is written but the record under the out folder; no build, no pack, no register.
// A dev page is not the packed site; pixels and a headset are UNKNOWN; nothing is called MET.
// Exit 1 if: a file of the 22 is not held when Sit down is offered or when seated; an id that began moved
// nothing above the mouth by its file; the face named no act while a selector answered, or named an id with its
// file off; the mouth differed; the page threw. Ids that did not begin in the run are printed, not failed.
// Run from the repo root:   VRPOKER_REFERENCE_COPY=<the verified copy under out> node kit/notes/third_reader/browser22.mjs [out folder]
// (the page's startup check asks for the approved pictures; the copy keeps the originals unread).
//   BROWSER_SEED (2), BROWSER_WATCH_MS (wall clock part, 45000), BROWSER_LAST (last tick stepped to, 30000),
//   BROWSER_STEP_MS (most wall time stepping, 150000), BROWSER_AUTOPLAY (0: the made-up player is left off from
//   the start, so the table waits on the player), BROWSER_SWITCHES (JSON [[tick, on], ...]: the made-up player
//   stopped and started by the page's api.setAutoplay when the world's tick is that tick, in the stepped part).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(process.env.REPO ?? ".");
const OUT = resolve(process.argv[2] ?? join(ROOT, "out/third_reader/browser22"));
const SEED = Number(process.env.BROWSER_SEED ?? 2);
const WATCH_MS = Number(process.env.BROWSER_WATCH_MS ?? 45000);
const LAST = Number(process.env.BROWSER_LAST ?? 30000);
const STEP_MS = Number(process.env.BROWSER_STEP_MS ?? 150000);
const AUTOPLAY = process.env.BROWSER_AUTOPLAY !== "0";
const SWITCHES = JSON.parse(process.env.BROWSER_SWITCHES ?? "[]");
const IDS = ["F1.07", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.17", "F1.21", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.46"];

const { createServer } = await import(pathToFileURL(join(ROOT, "node_modules/vite/dist/node/index.js")).href);
const { launch } = await import(pathToFileURL(join(ROOT, "tools/lib/browser.mjs")).href);

mkdirSync(OUT, { recursive: true });
const cache = join(OUT, "vitecache");
const server = await createServer({ root: ROOT, cacheDir: cache, server: { host: "127.0.0.1", port: 0, hmr: false, watch: null }, logLevel: "error", clearScreen: false });
await server.listen();
const port = server.httpServer.address().port;
const base = `http://127.0.0.1:${port}`;
let opened = null;
let code = 1;
try {
  opened = await launch({ width: 960, height: 540, frameLimit: true });
  const { page, consoleLines } = opened;
  let phase = "before Sit down is offered";
  const t0 = Date.now();
  const requests = [];
  page.on("response", (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes("/faces/") || u.pathname.includes("/packs/")) requests.push({ path: u.pathname, status: r.status(), ms: Date.now() - t0, phase });
  });
  const url = `${base}/?tier=rough&seed=${SEED}&sw=0`;
  await page.goto(url, { waitUntil: "commit", timeout: 120_000 });
  await page.waitForFunction(() => { const b = document.querySelector("#sit"); return typeof window.vrPoker?.seated === "function" && !!b && !b.disabled && b.getAttribute("aria-busy") !== "true"; }, null, { timeout: 240_000, polling: 100 });
  const heldNow = () => page.evaluate(async (ids) => { const acts = await import("/src/faces/acts.ts"); return ids.filter((id) => !!acts.actFileOf(id)); }, IDS);
  const offered = { ms: Date.now() - t0, held: await heldNow() };
  phase = "Sit down offered, before seated";
  await page.evaluate(() => document.querySelector("#sit").click());
  await page.waitForFunction(() => window.vrPoker?.seated?.() === true, null, { timeout: 120_000 });
  const seated = { ms: Date.now() - t0, held: await heldNow(), tick: await page.evaluate(() => window.vrPoker.state().tick) };
  phase = "seated";

  const watched = await page.evaluate(async ({ ids, WATCH_MS, LAST, STEP_MS, AUTOPLAY, SWITCHES }) => {
    const acts = await import("/src/faces/acts.ts");
    const witness = await import("/src/faces/witness.ts");
    const body = await import("/src/faces/body-act.ts");
    const { faceAt } = await import("/src/faces/face.ts");
    const { isEyeLook, isMouthShape } = await import("/src/faces/names.ts");
    const { faceRowWorld } = await import("/src/scenes/men/facerow.ts");
    const { config } = await import("/src/core/config.ts");
    const api = window.vrPoker;
    const MEN = ["Sal", "Vince", "Donnie"];
    const stats = {};
    const stat = (id) => (stats[id] ??= { wall: { begun: 0, ticks: 0, first: null, faceDiffers: 0, actNamed: 0, actOther: 0, actNone: 0, actOffNamed: 0, mouth: 0 }, stepped: { begun: 0, ticks: 0, first: null, faceDiffers: 0, actNamed: 0, actOther: 0, actNone: 0, actOffNamed: 0, mouth: 0 } });
    const lastRead = {};
    let reads = 0, allHeldAt = null, heldLeast = 99;
    const face = (w, man, tick) => faceAt({ man, world: w, tick, config, performance: null, lastPerformance: null, stepped: false });
    const sample = (world, part) => {
      reads++;
      const tick = world.tick;
      const files = ids.map((id) => acts.actFileOf(id)).filter(Boolean);
      heldLeast = Math.min(heldLeast, files.length);
      if (allHeldAt === null && files.length === ids.length) allHeldAt = { tick, part };
      for (const man of MEN) {
        const w = faceRowWorld(world, man);
        const on = new Set();
        for (const a of acts.faceActsAt(w, man, tick, config)) on.add(a.id);
        const wi = witness.witnessAt(w, man, tick, config); if (wi) on.add(wi.id);
        const bo = body.bodyActAt(w, man, tick, config); if (bo) on.add(bo.id);
        if (!on.size) continue;
        const all = face(w, man, tick);
        for (const id of on) {
          const st = stat(id)[part];
          if (lastRead[id] !== reads - 1) st.begun++;
          lastRead[id] = reads;
          st.ticks++;
          if (st.first === null) st.first = tick;
          // Just this file off, and back, in this one task: no frame is drawn between.
          acts.forgetActFiles();
          for (const f of files) if (f.id !== id) acts.giveActFile(f);
          const off = face(w, man, tick);
          acts.forgetActFiles();
          for (const f of files) acts.giveActFile(f);
          let above = 0, mouth = 0;
          for (const n of new Set([...Object.keys(all.shapes), ...Object.keys(off.shapes)])) {
            if (Math.abs((all.shapes[n] ?? 0) - (off.shapes[n] ?? 0)) <= 1e-9) continue;
            if (isMouthShape(n, man, config)) mouth++; else if (!isEyeLook(n)) above++;
          }
          if (above) st.faceDiffers++;
          if (mouth) st.mouth++;
          if (all.act?.id === id) st.actNamed++; else if (all.act) st.actOther++; else st.actNone++;
          if (off.act?.id === id) st.actOffNamed++;
        }
      }
    };
    api.setAutoplay(AUTOPLAY);
    const switchAt = new Map(SWITCHES);
    let switched = 0;
    // The wall clock part: the page's own frames move the night; each new tick seen is read.
    const began = performance.now();
    let frames = 0, seen = -1;
    const firstTick = api.state().tick;
    await new Promise((done) => {
      const frame = () => {
        frames++;
        const world = api.state();
        if (world.tick !== seen) { seen = world.tick; sample(world, "wall"); }
        if (performance.now() - began < WATCH_MS) requestAnimationFrame(frame); else done();
      };
      requestAnimationFrame(frame);
    });
    const wall = { ms: Math.round(performance.now() - began), frames, firstTick, lastTick: api.state().tick, reads };
    // The stepped part: the page's own api.step, one tick at a time, every tick read.
    const stepBegan = performance.now();
    let world = api.state();
    const readsBefore = reads;
    for (const id in lastRead) lastRead[id] = -1;
    while (world.tick < LAST && !world.game?.over && performance.now() - stepBegan < STEP_MS) {
      for (let i = 0; i < 400 && world.tick < LAST && !world.game?.over; i++) { if (switchAt.has(world.tick)) { api.setAutoplay(switchAt.get(world.tick)); switched++; } world = api.step(1); sample(world, "stepped"); }
      await new Promise((r) => setTimeout(r, 0));
    }
    const stepped = { ms: Math.round(performance.now() - stepBegan), lastTick: world.tick, reads: reads - readsBefore, over: !!world.game?.over };
    return { wall, stepped, allHeldAt, heldLeast, heldAtEnd: ids.filter((id) => !!acts.actFileOf(id)), autoplay: world.hands.autoplay, switched, hand: world.game?.hand ?? null, seed: world.seed, stats, table: (acts.ALL_ACTS ?? []).length };
  }, { ids: IDS, WATCH_MS, LAST, STEP_MS, AUTOPLAY, SWITCHES });

  const faceFiles = requests.filter((r) => /\/faces\/F1\.\d+\.json$/.test(r.path));
  const asked = Object.fromEntries(IDS.map((id) => { const r = faceFiles.find((x) => x.path.endsWith(`/faces/${id}.json`)); return [id, r ? { status: r.status, ms: r.ms, phase: r.phase } : null]; }));
  const errors = consoleLines.filter((l) => l.startsWith("pageerror") || l.startsWith("error"));
  const record = { url: url.replace(base, ""), route: "dev page, loose files", madeUpPlayer: AUTOPLAY ? "playing from the start" : "left off from the start", switches: SWITCHES, browser: opened.executablePath.split("/").slice(-3).join("/"), seed: SEED, offered, seated, asked, packsAsked: requests.filter((r) => r.path.includes("/packs/")).map((r) => `${r.path} ${r.status}`), faceRequests: requests.filter((r) => r.path.includes("/faces/")).length, ...watched, errors: errors.slice(0, 20) };
  writeFileSync(join(OUT, "browser22.json"), JSON.stringify(record, null, 1) + "\n");
  const rows = ["id\tasked (status, ms, when)\theld when offered\theld when seated\twall: begun\twall: first tick\twall: ticks\twall: face differs\twall: act names it\tstepped: begun\tstepped: first tick\tstepped: ticks\tstepped: face differs\tstepped: act names it\tact names another\tact names none\tact names it with file off\tmouth differs"];
  for (const id of IDS) {
    const s = watched.stats[id], a = asked[id];
    const w = s?.wall, t = s?.stepped;
    rows.push([id, a ? `${a.status}, ${a.ms}, ${a.phase}` : "not asked", offered.held.includes(id) ? "yes" : "no", seated.held.includes(id) ? "yes" : "no", w?.begun ?? 0, w?.first ?? "", w?.ticks ?? 0, w?.faceDiffers ?? 0, w?.actNamed ?? 0, t?.begun ?? 0, t?.first ?? "", t?.ticks ?? 0, t?.faceDiffers ?? 0, t?.actNamed ?? 0, (w?.actOther ?? 0) + (t?.actOther ?? 0), (w?.actNone ?? 0) + (t?.actNone ?? 0), (w?.actOffNamed ?? 0) + (t?.actOffNamed ?? 0), (w?.mouth ?? 0) + (t?.mouth ?? 0)].join("\t"));
  }
  writeFileSync(join(OUT, "browser22.tsv"), rows.join("\n") + "\n");
  console.log(rows.join("\n"));
  const begunWall = IDS.filter((id) => (watched.stats[id]?.wall.faceDiffers ?? 0) > 0), begunStepped = IDS.filter((id) => (watched.stats[id]?.stepped.faceDiffers ?? 0) > 0);
  console.log(`[browser22] ${record.route}, ${record.browser}, ${record.url}; the made-up player ${record.madeUpPlayer}, switches ${JSON.stringify(SWITCHES)} (${watched.switched} applied); ALL_ACTS in the page ${watched.table}; face requests ${record.faceRequests}, packs asked ${record.packsAsked.length}`);
  console.log(`[browser22] the 22 files asked for: ${IDS.filter((id) => asked[id]?.status === 200).length} answered 200; by moment: ${JSON.stringify(Object.fromEntries(["before Sit down is offered", "Sit down offered, before seated", "seated"].map((p) => [p, IDS.filter((id) => asked[id]?.phase === p).length])))}`);
  console.log(`[browser22] held when Sit down was offered (${offered.ms} ms) ${offered.held.length} of 22; when seated (${seated.ms} ms, tick ${seated.tick}) ${seated.held.length}; fewest held on a tick read ${watched.heldLeast}; all 22 first held at ${JSON.stringify(watched.allHeldAt)}; at the end ${watched.heldAtEnd.length}`);
  console.log(`[browser22] wall clock: ${watched.wall.ms} ms, ${watched.wall.frames} frames, ticks ${watched.wall.firstTick} to ${watched.wall.lastTick}; face moved by its file: ${begunWall.join(" ") || "none"}`);
  console.log(`[browser22] stepped by the page's api.step: to tick ${watched.stepped.lastTick} in ${watched.stepped.ms} ms, ${watched.stepped.reads} ticks read; face moved by its file: ${begunStepped.join(" ") || "none"}`);
  console.log(`[browser22] not begun in this browser run: ${IDS.filter((id) => !begunWall.includes(id) && !begunStepped.includes(id)).join(" ") || "none"}; page errors ${errors.length}${errors.length ? `: ${errors[0].slice(0, 200)}` : ""}`);
  const fails = [];
  if (offered.held.length !== 22) fails.push(`held when Sit down was offered ${offered.held.length} of 22`);
  if (seated.held.length !== 22) fails.push(`held when seated ${seated.held.length} of 22`);
  if (watched.heldLeast !== 22) fails.push(`fewest held on a tick read ${watched.heldLeast}`);
  for (const id of IDS) for (const part of ["wall", "stepped"]) {
    const st = watched.stats[id]?.[part];
    if (!st || !st.ticks) continue;
    if (!st.faceDiffers) fails.push(`${id} (${part}) began and moved nothing above the mouth by its file`);
    if (st.actNone) fails.push(`${id} (${part}) the face named no act on ${st.actNone} ticks`);
    if (st.actOffNamed) fails.push(`${id} (${part}) the face named it with its file off on ${st.actOffNamed} ticks`);
    if (st.mouth) fails.push(`${id} (${part}) the mouth differed on ${st.mouth} ticks`);
  }
  if (errors.length) fails.push(`page errors ${errors.length}`);
  console.log(`[browser22] fails ${fails.length}${fails.length ? `: ${fails.join("; ")}` : ""}`);
  writeFileSync(join(OUT, "browser22.json"), JSON.stringify({ ...record, fails }, null, 1) + "\n");
  code = fails.length ? 1 : 0;
} catch (e) {
  console.log(`[browser22] FAILED: ${String(e?.stack ?? e).slice(0, 1200)}`);
  if (opened) console.log(opened.consoleLines.slice(-12).join("\n").slice(0, 2000));
} finally {
  if (opened) await opened.close().catch(() => {});
  await server.close().catch(() => {});
  rmSync(cache, { recursive: true, force: true });
}
process.exit(code);
