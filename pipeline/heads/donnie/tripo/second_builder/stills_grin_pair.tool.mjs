// B7136 (2): A TWIN PAIR OF STILLS, THE GRIN'S ADD ON AND OFF, AT ONE MOMENT WHERE THE GRIN STANDS ON A LAUGH
// (Donnie's head's second builder, Dec 12, 2026).
//
//   node <this file> <the join's tree> <out prefix> [seed 2] [tick 21644] [tier rough] [wall seconds 110]
//
// ONE start: one page server of the tree in this process (as item 245's tool), and TWO pages of it side by side,
// each in the tree's pinned browser (tools/lib/browser.mjs, `launch`), each the same address (mode capture, tier,
// 1920x1080, preset night.first, the seed), each with the made-up player put on at tick 0 and stepped to the tick.
//   page ON:  as the page stands. Nothing set.
//   page OFF: at tick 0, before any step, the ONE mix faces.live.tellMixes.donnie_grins is set empty in the page's
//             memory (the way of item 249's tool: the module taken by the address the page took it by, read back
//             through src/core/config.ts's `config`). No src line, no file of the join's, no head file is changed
//             and nothing the page is served is patched. The other three tells' mixes are NOT touched (Sal and
//             Vince stand in the seat's frame). Where it is not held, NO still is drawn.
// GATES, before any still: both pages stand at the tick with Donnie's slice, his head's place and the player's
// eyes the same, value for value; he says the named row and holds donnie_grins. Else NO still.
// THE STILLS: first the SEAT'S VIEW from both pages (no camera set: the page's own view "eyes", 70 degrees
// upright by config formats.seatFovDegrees); then, where the wall leaves time, my 16 degrees from both (from the
// player's eyes to Donnie's head lowered 0.04 m, as items 245 and 249).
// AFTER the stills, from each page: what live.ts's own addsAt lays on him at the tick (the temper, the tells and
// the listening alone; no body, no sound row). Recorded; not a gate.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const tree = process.argv[2];
const prefix = process.argv[3];
const seed = Number(process.argv[4] ?? 2);
const wantTick = Number(process.argv[5] ?? 21644);
const tier = process.argv[6] ?? "rough";
const wall = Number(process.argv[7] ?? 110);
const ROW = "F1.33";
const TELL = "donnie_grins";
if (!tree || !prefix) {
  console.error("usage: node stills_grin_pair.tool.mjs <tree> <out prefix> [seed] [tick] [tier] [wall]");
  process.exit(2);
}
const W = 1920;
const H = 1080;
const FOV = 16;
const LOWER = 0.04;
const t0 = Date.now();
const secs = () => (Date.now() - t0) / 1000;
const record = { what: "B7136 (2): a twin pair of stills, the grin's add on and off, where the grin stands on a laugh", tree, seed, wantTick, row: ROW, tell: TELL, tier, width: W, height: H, wallSeconds: wall, seatDrawn: false, sixteenDrawn: false, pages: {} };
const writeRecord = () => writeFileSync(prefix + ".record.json", JSON.stringify(record, null, 1) + "\n");

let server = null;
const closers = [];
let code = 0;
try {
  const { createServer } = await import(join(tree, "node_modules/vite/dist/node/index.js"));
  const { launch } = await import(join(tree, "tools/lib/browser.mjs"));
  process.chdir(tree);
  server = await createServer({ root: tree, server: { port: 0, host: "127.0.0.1", watch: null }, logLevel: "silent" });
  await server.listen();
  const port = server.httpServer.address().port;
  const q = new URLSearchParams({ mode: "capture", tier, w: String(W), h: String(H), preset: "night.first", seed: String(seed) });

  const slice = (page) =>
    page.evaluate(() => {
      const w = window.vrPoker.state();
      const d = w.men.Donnie;
      return { tick: w.tick, seed: w.seed, autoplay: w.hands.autoplay, over: w.game.over, lineId: d.lineId, lineSince: d.lineSince, tells: [...(d.tells ?? [])], temper: d.temper ?? 0, action: d.action, actionSince: d.actionSince, actionUntil: d.actionUntil, head: d.head ?? null, eye: w.hands.head.p };
    });

  // PHASE 1: each page opened, the hold laid (OFF) or only read (ON), stepped to the tick.
  const open = async (name, off) => {
    const r = (record.pages[name] = { off });
    const opened = await launch({ width: W, height: H });
    closers.push(opened.close);
    const { page, consoleLines } = opened;
    await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: Math.max(10, wall - secs() - 60) * 1000 });
    await page.evaluate(() => window.vrPoker.ready);
    r.readySeconds = secs();
    const first = await slice(page);
    if (first.tick !== 0) throw new Error(`page ${name}: the night stands at tick ${first.tick} before any step, not at 0`);
    const held = await page.evaluate(async ({ off, tell }) => {
      const served = async (u) => (await fetch(u)).text();
      const spec = (src) => {
        const m = src.match(/from\s+["']([^"']*showcase\.json[^"']*)["']/);
        return m ? m[1] : null;
      };
      const mainSpec = spec(await served("/src/main.ts"));
      const coreSpec = spec(await served("/src/core/config.ts"));
      if (!mainSpec || !coreSpec) return { ok: false, why: "the page's address of config/showcase.json is not found in its served src/main.ts or src/core/config.ts", mainSpec, coreSpec };
      const mainUrl = new URL(mainSpec, location.origin + "/src/main.ts").href;
      const coreUrl = new URL(coreSpec, location.origin + "/src/core/config.ts").href;
      if (mainUrl !== coreUrl) return { ok: false, why: "src/main.ts and src/core/config.ts take config/showcase.json by two addresses", mainUrl, coreUrl };
      const raw = await import(mainUrl);
      const core = await import("/src/core/config.ts");
      const same = core.config === raw.default;
      const mixes = raw.default.faces.live.tellMixes;
      const before = JSON.parse(JSON.stringify(mixes));
      if (off) mixes[tell] = {};
      const back = JSON.parse(JSON.stringify(core.config.faces.live.tellMixes));
      const others = Object.keys(before).filter((k) => k !== tell).every((k) => JSON.stringify(back[k]) === JSON.stringify(before[k]));
      const mine = off ? Object.keys(back[tell] ?? { x: 1 }).length === 0 : JSON.stringify(back[tell]) === JSON.stringify(before[tell]);
      const ok = same && others && mine && Object.keys(before[tell] ?? {}).length > 0;
      return { ok, why: ok ? null : !same ? "src/core/config.ts's config is not the module's object" : !others ? "another tell's mix changed" : "the grin's mix is not as wanted when read back, or was empty before", mainSpec, same, before, back };
    }, { off, tell: TELL });
    r.hold = held;
    if (!held.ok) throw new Error(`page ${name}: the grin's add is NOT ${off ? "held at 0" : "left as it stands"} (${held.why}); no still is drawn`);
    r.autoplaySet = await page.evaluate(() => window.vrPoker.setAutoplay(true));
    let now = 0;
    while (now < wantTick) {
      if (secs() > wall - 50) throw new Error(`page ${name}: the wall: at tick ${now} of ${wantTick} after ${secs().toFixed(1)} s; no still is drawn`);
      const n = Math.min(4000, wantTick - now);
      now = await page.evaluate((k) => {
        window.vrPoker.step(k);
        return window.vrPoker.state().tick;
      }, n);
    }
    r.steppedSeconds = secs();
    r.atTick = await slice(page);
    return { name, page, consoleLines, r, before: held.before };
  };
  const pages = await Promise.all([open("on", false), open("off", true)]);
  const [on, off] = pages;

  // GATES.
  const a = on.r.atTick;
  const b = off.r.atTick;
  const differ = Object.keys(a).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  record.sameNight = differ.length === 0;
  record.differBetweenPages = differ.map((k) => ({ key: k, on: a[k], off: b[k] ?? null }));
  if (differ.length) throw new Error(`the two pages' nights differ at tick ${a.tick}: ${differ.join(", ")}; no still is drawn`);
  record.asNamed = a.tick === wantTick && a.lineId === ROW && a.tells.includes(TELL);
  if (!record.asNamed) throw new Error(`at tick ${a.tick} he says ${a.lineId} with tells [${a.tells.join(", ")}]: not the named moment (${ROW}, ${TELL}); no still is drawn`);
  if (!a.head) throw new Error("world.men.Donnie.head is not written on his slice; no still is drawn");
  if (secs() > wall - 45) throw new Error(`the wall: ${secs().toFixed(1)} s before the first stills; no still is drawn`);

  const draw = async (p, kind) => {
    const started = secs();
    const dataUrl = await p.page.evaluate(({ kind, eye, aim, fov }) => {
      if (kind === "seat") window.vrPoker.setCamera(null);
      else window.vrPoker.setCamera(eye, aim, fov);
      return window.vrPoker.still("eyes");
    }, { kind, eye: a.eye, aim: [a.head[0], a.head[1] - LOWER, a.head[2]], fov: FOV });
    const png = Buffer.from(String(dataUrl).split(",")[1], "base64");
    const file = `${prefix}.${kind}.${p.name}.png`;
    writeFileSync(file, png);
    p.r[kind] = { file, bytes: png.length, drawSeconds: secs() - started, tickAfter: (await slice(p.page)).tick };
  };

  // PHASE 2: the seat's view, both pages.
  await Promise.all(pages.map((p) => draw(p, "seat")));
  record.seatDrawn = true;
  record.seatSeconds = secs();
  writeRecord();

  // PHASE 3: my 16 degrees, both pages, where the wall leaves time.
  if (secs() < wall - 40) {
    record.sixteenCamera = { place: a.eye, aim: [a.head[0], a.head[1] - LOWER, a.head[2]], fovDegrees: FOV };
    await Promise.all(pages.map((p) => draw(p, "sixteen")));
    record.sixteenDrawn = true;
    record.sixteenSeconds = secs();
  } else {
    record.sixteenNotDrawn = `the wall: ${secs().toFixed(1)} s after the seat's stills; the 16 degree pair is not drawn`;
  }

  // AFTER the stills: the adds read from live.ts's own addsAt, each page.
  for (const p of pages) {
    p.r.addsRead = await p.page.evaluate(async ({ before }) => {
      try {
        const live = await import("/src/faces/live.ts");
        const core = await import("/src/core/config.ts");
        const w = window.vrPoker.state();
        const pick = (x) => ({ cheekSquintLeft: x.cheekSquintLeft ?? 0, cheekSquintRight: x.cheekSquintRight ?? 0, mouthSmileLeft: x.mouthSmileLeft ?? 0, mouthSmileRight: x.mouthSmileRight ?? 0, mouthPressLeft: x.mouthPressLeft ?? 0, browInnerUp: x.browInnerUp ?? 0 });
        const asPage = live.addsAt(w, "Donnie", w.tick, core.config, undefined).adds;
        const asItStood = { ...core.config, faces: { ...core.config.faces, live: { ...core.config.faces.live, tellMixes: before } } };
        const stood = live.addsAt(w, "Donnie", w.tick, asItStood, undefined).adds;
        return { tick: w.tick, tells: [...(w.men.Donnie.tells ?? [])], asThePageHolds: pick(asPage), asItStood: pick(stood) };
      } catch (e) {
        return { failed: String(e && e.message ? e.message : e) };
      }
    }, { before: p.before });
    p.r.pageLines = p.consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8);
  }
} catch (e) {
  code = 1;
  record.stopped = e instanceof Error ? e.message : String(e);
  console.error("STOPPED:", record.stopped);
} finally {
  record.seconds = secs();
  writeRecord();
  await Promise.all(closers.map((c) => c().catch(() => {})));
  if (server) await server.close().catch(() => {});
}
console.log(JSON.stringify({ seatDrawn: record.seatDrawn, sixteenDrawn: record.sixteenDrawn, sameNight: record.sameNight ?? null, asNamed: record.asNamed ?? null, seconds: record.seconds, on: record.pages.on ? { atTick: record.pages.on.atTick, addsRead: record.pages.on.addsRead ?? null } : null, off: record.pages.off ? { hold: record.pages.off.hold ? record.pages.off.hold.ok : null, addsRead: record.pages.off.addsRead ?? null } : null, stopped: record.stopped ?? null }));
process.exit(code);
