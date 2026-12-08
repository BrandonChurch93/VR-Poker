#!/usr/bin/env node
// The strip of the peanut bowl let go beside its seat (the lead's B3871 (1) d, Dec 8, 2026): "a strip from the
// seat on both tiers of the bowl let go 30 mm off its place, every third tick until it sits".
//   node pipeline/look/bench/table_bowlseat/strip.mjs --tier rough|film --out DIR [--off 0.03] [--fov 30]
// The page's own night (night.later, seed 1987) is started and stepped by this file, the hands' unit stepped
// with it. The right hand is led by scripted input rows, one for every tick: down on the bowl from above,
// closed on it and naming it, 0.2 m up and 0.2 m west with it, back until the BOWL is --off west of its place
// and 50 mm over where it stood (the wrist is steered by where the bowl is), then opened and naming nothing:
// what the open hand does with the bowl is the hands' unit's own. The hand is lifted 0.12 m in 4 ticks and
// led back to where its wrist rested in 12 ticks more. Two trials of this file, not kept: lifted 0.3 m
// straight up, the arm stays between the player's eyes and the bowl; led back level from the bowl's opening
// with no lift, the open hand takes the bowl with it (166.4 mm from its place 240 ticks after). The captions are switched off by capture's own switch (vrPoker.setCaptions(false)): on
// these ticks of this night a caption lies between this camera and the bowl (the same trial).
// The camera is the free camera of capture at the player's head as the world says it (world.hands.head.p), aimed at
// the bowl's place. A still is drawn on the tick the hand opens and on every third tick after it, until the
// bowl is within 5 mm of its place and slower than 1 mm/s across the table (BOWL_SEAT.nearM and .stillSpeed
// of src/scenes/table/things.ts, read here from the world's own numbers) and on two drawn ticks more.
// Writes DIR/<tier>_tNNN.png, each with a .record.json (the full commit, "+changes" after it if the tree was
// not clean), and DIR/<tier>.ticks.json: for every tick from the opening, the bowl's place off its own, its
// height over where it stood and its speed, read from the world and from no picture.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tier = a.flag("tier", "rough");
const outDir = resolve(a.flag("out", join(root, "out", "work", "table_bowlseat")));
const off = Number(a.flag("off", "0.03"));
const fov = Number(a.flag("fov", "30"));
const format = { width: 1280, height: 720, name: "1280x720" };
const PRESET = "night.later";
const SEED = 1987;
/** The grip point from the wrist, in the wrist's own frame (src/scenes/table/queries.ts, HAND.gripOffset). */
const GRIP = [0, -0.02, -0.08];
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  // The night, and the hand led up to the tick it opens.
  const start = await page.evaluate(async ({ preset, seed, off, GRIP }) => {
    window.vrPoker.reset(seed, preset);
    await window.vrPoker.ready;
    window.vrPoker.setCaptions(false);
    window.vrPoker.step(30);
    const s = () => window.vrPoker.state();
    const bowlOf = () => s().things.list.find((t) => t.kind === "peanut_bowl");
    const bowl = bowlOf();
    const home = [bowl.p[0], bowl.p[1], bowl.p[2]];
    const w0 = s().hands.right.wrist;
    const q = w0.q;
    // The grip offset turned by the wrist's turn: v + 2w(u x v) + 2 u x (u x v), u the turn's vector part.
    const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const u = [q[0], q[1], q[2]];
    const c1 = cross(u, GRIP);
    const c2 = cross(u, c1);
    const g = [GRIP[0] + 2 * (q[3] * c1[0] + c2[0]), GRIP[1] + 2 * (q[3] * c1[1] + c2[1]), GRIP[2] + 2 * (q[3] * c1[2] + c2[2])];
    let wrist = [w0.p[0], w0.p[1], w0.p[2]];
    const at = (x, y, z) => [x - g[0], y - g[1], z - g[2]];
    const legs = [
      { ticks: 20, closed: false, to: [wrist[0], home[1] + 0.25 - g[1], wrist[2]] },
      { ticks: 20, closed: false, to: at(home[0], home[1] + 0.25, home[2]) },
      { ticks: 20, closed: false, to: at(home[0], home[1] + 0.02, home[2]) },
      { ticks: 10, closed: true },
      { ticks: 20, closed: true, to: at(home[0] - 0.2, home[1] + 0.22, home[2]) },
      { ticks: 10, closed: true },
      { ticks: 20, closed: true, bowlTo: [home[0] - off, home[1] + 0.05, home[2]] },
      { ticks: 5, closed: true, bowlTo: [home[0] - off, home[1] + 0.05, home[2]] },
    ];
    let heldTicks = 0;
    for (const leg of legs) {
      for (let k = 0; k < leg.ticks; k++) {
        const left = leg.ticks - k;
        const b = bowlOf();
        if (leg.to) wrist = wrist.map((v, i) => v + (leg.to[i] - v) / left);
        else if (leg.bowlTo) wrist = wrist.map((v, i) => v + (leg.bowlTo[i] - b.p[i]) / left);
        const right = leg.closed ? { wrist: { p: wrist, q }, pinch: 1, curl: [1, 1, 1, 1, 1], holds: bowl.id } : { wrist: { p: wrist, q } };
        window.vrPoker.hands([{ tick: 0, right }]);
        window.vrPoker.step(1);
        if (s().hands.right.holds === bowl.id) heldTicks++;
      }
    }
    window.__strip = { home, q, wrist, away: [w0.p[0], w0.p[1], w0.p[2]], id: bowl.id, k: 0 };
    return { tick: s().tick, bowl: bowl.id, home, head: s().hands.head.p, wristAtRest: w0.p, heldTicks, holds: s().hands.right.holds };
  }, { preset: PRESET, seed: SEED, off, GRIP });
  const camera = { place: start.head, aim: start.home, fov };
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
  /** The bowl as the world says it now. */
  const read = () => page.evaluate(() => {
    const s = window.vrPoker.state();
    const m = window.__strip;
    const b = s.things.list.find((t) => t.id === m.id);
    return { tick: s.tick, afterOpening: m.k, offMm: Math.sqrt((b.p[0] - m.home[0]) ** 2 + (b.p[2] - m.home[2]) ** 2) * 1000, upMm: (b.p[1] - m.home[1]) * 1000, flatSpeed: Math.sqrt(b.v[0] ** 2 + b.v[2] ** 2), where: b.where, heldBy: b.heldBy ?? null, handHolds: s.hands.right.holds };
  });
  /** One tick more: the open hand, naming nothing, lifted 30 mm a tick for 4 ticks, then led back to where its wrist rested in 12 ticks. */
  const step = () => page.evaluate(() => {
    const m = window.__strip;
    if (m.k < 4) m.wrist = [m.wrist[0], m.wrist[1] + 0.03, m.wrist[2]];
    else {
      const left = Math.max(1, 16 - m.k);
      m.wrist = m.wrist.map((v, i) => v + (m.away[i] - v) / left);
    }
    window.vrPoker.hands([{ tick: 0, right: { wrist: { p: m.wrist, q: m.q } } }]);
    window.vrPoker.step(1);
    m.k++;
  });
  const ticks = [];
  const stills = [];
  let sitsFrom = -1;
  let after = 0;
  for (let k = 0; k <= 240; k++) {
    const r = await read();
    ticks.push(r);
    const sits = k > 0 && r.where === "table" && r.offMm <= 5 && r.flatSpeed <= 0.001 && r.heldBy === null;
    if (sits && sitsFrom < 0) sitsFrom = k;
    if (k % 3 === 0) {
      const started = now();
      const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
      const out = join(outDir, `${tier}_t${String(k).padStart(3, "0")}.png`);
      writeFileSync(out, pngOf(dataUrl));
      writeRecord(out, { commit: fullCommit(), what: "the peanut bowl let go beside its seat: one tick of the strip", madeBy: "pipeline/look/bench/table_bowlseat/strip.mjs", tier, samples: info.samples, format, preset: PRESET, seed: SEED, view: "free camera at the player's head, aimed at the bowl's place", camera, captions: "off by capture's own switch", askedOffM: off, ticksAfterTheHandOpens: k, bowl: r, loadSeconds, drawSeconds: seconds(started), renderer: info.renderer, men: info.men ?? null, standIns: info.standIns ?? null });
      stills.push({ file: `${tier}_t${String(k).padStart(3, "0")}.png`, ticksAfterTheHandOpens: k, offMm: r.offMm, upMm: r.upMm });
      if (sitsFrom >= 0 && ++after > 2) break;
    }
    await step();
  }
  writeFileSync(join(outDir, `${tier}.ticks.json`), JSON.stringify({ commit: fullCommit(), tier, preset: PRESET, seed: SEED, askedOffM: off, camera, start, sitsFromTicksAfterTheHandOpens: sitsFrom, stills, ticks }, null, 1) + "\n");
  console.log(`Strip: ${stills.length} stills in ${outDir} (${tier}); the bowl was in the hand ${start.heldTicks} ticks; on the tick the hand opens it is ${ticks[0].offMm.toFixed(1)} mm from its place and ${ticks[0].upMm.toFixed(1)} mm over where it stood; it sits from ${sitsFrom} ticks after; at the last still ${ticks[ticks.length - 1].offMm.toFixed(1)} mm from its place.`);
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Strip failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
