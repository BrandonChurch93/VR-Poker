#!/usr/bin/env node
// One fan in each man's hand, the table's (the lead's B505, B651 4, B688 4): the frame's time and one picture.
//   node pipeline/look/bench/men_glass_holds/fans.mjs --tag before|after [--frames 300] [--out <folder>]
// (--frames 0 draws the two pictures and times nothing.)
//   node pipeline/look/bench/men_glass_holds/fans.mjs --tag after --seed 9 --tick 100256 --man Vince --tier film
// With --tick the night (of --seed, default 2) is stepped to exactly that tick, the picture of --man (default
// both) is drawn there on --tier (default rough) and named fan_<man>_<tag>_<tier>_s<seed>_t<tick>.png; nothing
// is timed. For the tick the night's tool names (npm run men:glassnight: "the fan:") IN A RUN WITH --lines list:
// the page reads the sound's list before a night, the tool only with that flag, and without it the tool's night
// is another night with other ticks (MEASURED Dec 5, 2026, seed 9: they part at tick 524), so a tick of such a
// run drawn here shows another moment.
//   ... --eye 0.30,1.05,0.55
// With --eye the picture is drawn from that place (a place of the seat's box, SEAT_HEAD_BOX of
// src/scenes/men/holds.ts) and not from the seat's eye place, and `_e<x>_<y>_<z>` is added to its name.
//   ... --hold R
// With --hold R the picture is aimed at his right hold (the hand of the glass) and not his left, 60 mm over it
// as for the left, and named hold_<man>_... and not fan_<man>_...: a sip's tick from the seat (the lead's B822).
// The night night.first at seed 2 is started live on the rough tier (1280x720) with the made-up player playing
// the player's moves, and stepped to the first tick at which the game has a card in Vince's fan and one in
// Donnie's. There one picture of each man is drawn from the seat's eye place at 3 times the seat view's size,
// aimed at his left hold (where the fan is held). Nothing is written on a picture.
// Then --frames frames are drawn from the seat (room.v1), each one tick after the last, at ticks where both men
// still have a card in the fan (ticks where one has none are stepped over and not drawn). For each frame three
// times are read with performance.now() inside the page: `still` (every system's draw, the renderer's draw and
// the canvas read back as a PNG: window.vrPoker.still), `png` (the read back alone, of the same canvas:
// window.vrPoker.png) and their difference, the frame's own time. The median and the worst of each are
// printed with the renderer's name. The same file run in a worktree at an earlier commit draws the same ticks.
// Written to out/work/men_glass_holds/: fan_<man>_<tag>_rough.png (+ .record.json) and frametime_<tag>.json.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tag = a.flag("tag", "after");
const frames = Number(a.flag("frames", "300"));
const tier = a.flag("tier", "rough");
const atTick = a.flag("tick", "");
const onlyMan = a.flag("man", "");
const format = { width: 1280, height: 720, name: "1280x720" };
const outDir = resolve(a.flag("out", join(root, "out", "work", "men_glass_holds")));
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain", "--untracked-files=no").length > 0 ? "+changes" : "");
const untracked = () => git("ls-files", "--others", "--exclude-standard", "--directory").split("\n").filter(Boolean);
const SEED = Number(a.flag("seed", "2"));
const PRESET = "night.first";
const eyeFlag = a.flag("eye", "");
const EYE = eyeFlag === "" ? [0, 1.2, 0.9] : eyeFlag.split(",").map(Number);
if (EYE.length !== 3 || EYE.some((v) => !Number.isFinite(v))) throw new Error("--eye is three numbers, as 0.30,1.05,0.55");
const eyeName = eyeFlag === "" ? "" : `_e${EYE.map((v) => v.toFixed(2)).join("_")}`;
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const SIDE = a.flag("hold", "L");
if (SIDE !== "L" && SIDE !== "R") throw new Error("--hold is L or R");
const HOLDS = { Donnie: `donnie_hold_${SIDE}`, Vince: `vince_hold_${SIDE}` };
const median = (xs) => [...xs].sort((x, y) => x - y)[Math.floor(xs.length / 2)];
const worst = (xs) => Math.max(...xs);

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
try {
  const info = await page.evaluate(async ({ seed, preset }) => {
    window.vrPoker.reset(seed, preset);
    await window.vrPoker.ready;
    window.vrPoker.setAutoplay(true);
    return window.vrPoker.info();
  }, { seed: SEED, preset: PRESET });
  const first = await page.evaluate(({ holds, atTick }) => {
    const api = window.vrPoker;
    const both = (s) => ["Vince", "Donnie"].every((m) => s.things.list.some((t) => t.kind === "card" && t.data?.seat === m && t.data?.spot === "fan"));
    let s = api.state();
    if (atTick !== null) {
      api.step(atTick - s.tick);
    } else {
      while (s.tick < 60000 && !both(s)) { api.step(1); s = api.state(); }
      // A few ticks on, so that the deal's own flight of the last card is over.
      api.step(240);
    }
    s = api.state();
    api.still("room.v1");
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const at = {};
    for (const [man, name] of Object.entries(holds)) {
      const o = scene.getObjectByName(name);
      if (!o) { at[man] = null; continue; }
      o.updateWorldMatrix(true, false);
      at[man] = [o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]];
    }
    const cards = Object.fromEntries(["Vince", "Donnie"].map((m) => [m, s.things.list.filter((t) => t.kind === "card" && t.data?.seat === m && t.data?.spot === "fan").length]));
    return { tick: s.tick, both: both(s), at, cards, actions: { Vince: s.men.Vince.action, Donnie: s.men.Donnie.action } };
  }, { holds: HOLDS, atTick: atTick === "" ? null : Number(atTick) });
  if (atTick !== "" && first.tick !== Number(atTick)) throw new Error(`the night stands at tick ${first.tick}, not ${atTick}`);
  console.log(`${tag}: tick ${first.tick}, both hold ${first.both}; the game's cards in the fans ${JSON.stringify(first.cards)}; actions ${JSON.stringify(first.actions)}; renderer ${info.renderer}`);
  for (const [man, at] of Object.entries(first.at)) {
    if (onlyMan && man !== onlyMan) continue;
    if (!at) { console.log(`${man}: no hold named ${HOLDS[man]} in the scene`); code = 1; continue; }
    const camera = { place: EYE, aim: [at[0], at[1] + 0.06, at[2]], fov: fov3 };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
    const stats = await page.evaluate(() => window.vrPoker.stats());
    await page.evaluate(() => window.vrPoker.setCamera(null));
    const out = join(outDir, `${SIDE === "R" ? "hold" : "fan"}_${man.toLowerCase()}_${tag}_${tier}${atTick === "" ? "" : `_s${SEED}_t${atTick}`}${eyeName}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), untracked: untracked(), what: SIDE === "R" ? `the glass in his right hand: ${man}, ${tag}` : `one fan in each man's hand: ${man}, ${tag}`, tier, format, seed: SEED, preset: PRESET, live: { tick: first.tick }, view: "free camera", camera, times: TIMES, hold: HOLDS[man], leftHold: SIDE === "L" ? at : null, rightHold: SIDE === "R" ? at : null, cardsOfTheGame: first.cards[man], action: first.actions[man], draws: stats.calls, triangles: stats.triangles });
    console.log(`  ${relative(root, out)}  ${stats.calls} draws, ${stats.triangles} triangles`);
  }
  // --frames 0: the pictures alone.
  if (frames <= 0 || atTick !== "") { await close(); process.exit(code); }
  const timed = await page.evaluate((frames) => {
    const api = window.vrPoker;
    const both = (s) => ["Vince", "Donnie"].every((m) => s.things.list.some((t) => t.kind === "card" && t.data?.seat === m && t.data?.spot === "fan"));
    const out = { ticks: [], still: [], png: [], calls: [], triangles: [] };
    // Ten frames first that are not counted (shaders, caches).
    for (let i = 0; i < 10; i++) { api.step(1); api.still("room.v1"); }
    let s = api.state();
    while (out.ticks.length < frames && s.tick < 120000) {
      api.step(1);
      s = api.state();
      if (!both(s)) continue;
      const t0 = performance.now();
      api.still("room.v1");
      const t1 = performance.now();
      api.png();
      const t2 = performance.now();
      out.ticks.push(s.tick);
      out.still.push(t1 - t0);
      out.png.push(t2 - t1);
      const st = api.stats();
      out.calls.push(st.calls);
      out.triangles.push(st.triangles);
    }
    return out;
  }, frames);
  const own = timed.still.map((x, i) => x - timed.png[i]);
  const sum = { commit: fullCommit(), untracked: untracked(), tag, tier, format, seed: SEED, preset: PRESET, renderer: info.renderer, headset: "UNKNOWN: not measured on a headset", frames: timed.ticks.length, firstTick: timed.ticks[0], lastTick: timed.ticks.at(-1), ms: { still: { median: median(timed.still), worst: worst(timed.still) }, png: { median: median(timed.png), worst: worst(timed.png) }, frame: { median: median(own), worst: worst(own) } }, draws: { least: Math.min(...timed.calls), most: Math.max(...timed.calls) }, triangles: { least: Math.min(...timed.triangles), most: Math.max(...timed.triangles) }, timed };
  const out = join(outDir, `frametime_${tag}.json`);
  writeFileSync(out, JSON.stringify(sum) + "\n");
  console.log(`${tag}: ${sum.frames} frames, ticks ${sum.firstTick} to ${sum.lastTick}; still median ${sum.ms.still.median.toFixed(2)} ms worst ${sum.ms.still.worst.toFixed(2)}; png median ${sum.ms.png.median.toFixed(2)} worst ${sum.ms.png.worst.toFixed(2)}; frame (still - png) median ${sum.ms.frame.median.toFixed(2)} worst ${sum.ms.frame.worst.toFixed(2)}; draws ${sum.draws.least} to ${sum.draws.most}; triangles ${sum.triangles.least} to ${sum.triangles.most}; renderer ${info.renderer}`);
  console.log(relative(root, out));
  for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`fans.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
