#!/usr/bin/env node
// The page's time on a frame where a row of the table's things changed place, with the one-shape trial off and on
// (the lead's ruling B759, item 2: "the rebuild and the re-send, in a bench on your machine, 1,000 frames, median
// and worst"). Run from the repository's root, once with the trial off and once with VITE_TABLE_ONE_SHAPE=1 in the
// environment (the page is built here):
//   node pipeline/look/bench/table_pack/oneshape_bench.mjs --out out/work/table_pack/bench.on.json [--preset hand.pot] [--frames 1000] [--still 200]
// Method. The rough tier's page (1280x720) loads a take of the preset. Two frames of it are chosen: the first, and
// the one of 30 spread over the take at which the most stacks stand elsewhere than at the first. The page then
// draws the two in turn, <frames> times in all (`vrPoker.still`, from the seat), so that on every drawing rows
// have changed since the drawing before. On each drawing are read:
//   - the bytes the page hands to the card's buffers and the time inside those calls (`bufferData` and
//     `bufferSubData` of the page's WebGL2 context, wrapped here; the calls of every owner are in it, which is why
//     the same is read with the trial off, and on 200 drawings (--still) of one frame over and over where no row changes);
//   - with the trial on, what the one shapes say of themselves (`userData.sent`: frames on which rows were
//     written again, corners written, and the time inside the writing, oneshape.ts);
//   - the whole of the drawing's time (the take's seek, every sample, the picture read back: for scale only).
// The page's clock has a step (measured here, the smallest step seen in 20,000 readings); a time under the step
// reads as 0 or as one step. So the writing is also timed in bulk, with the trial on: for each one shape, 1,000
// times, its rows as they stand are put again 50 times with one row a hair higher on every other time
// (`userData.rebuildBench`, 50 rebuilds in one reading of the clock), and 1,000 times with every row moved (4
// rebuilds in one reading); the time of one rebuild is the reading over the count.
// B863 (item 3): the timers and `userData.rebuildBench` are out of oneshape.ts. Where a one shape has none, the
// time inside the writing and the bulk part are not read (null, and no bulk line); the bytes, the calls and the
// time inside the calls are read as before, and the calls are also counted by name (`bufferSubData` apart).
// What this does not say: the card's own time to take the bytes (the calls return before the card has them), and
// anything about the headset.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/bench.json"));
const preset = a.flag("preset", "hand.pot");
const frames = Number(a.flag("frames", "1000"));
const stillFrames = Number(a.flag("still", "200"));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: cfg.seed, query: { preset } });
// A line of progress on the error stream at each hundredth drawing (the lead's ruling B804), with this machine's clock.
const began = Date.now();
page.on("console", (m) => { const t = m.text(); if (t.startsWith("bench: ")) console.error(`${t} (${Math.round((Date.now() - began) / 1000)} s since the page was up)`); });
try {
  const out = await page.evaluate(async ({ seed, preset, frames, stillFrames }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset, seed });
    await v.loadTake(t.text);
    const last = v.info().take.frames;
    // The clock's step.
    let step = Infinity; { let p = performance.now(); for (let i = 0; i < 20000; i++) { const n = performance.now(); if (n > p) { step = Math.min(step, n - p); p = n; } } }
    // The card's buffers: bytes and time in the calls.
    const gl = { bytes: 0, ms: 0, calls: 0, subCalls: 0, subBytes: 0 };
    let ctx = null;
    for (const name of ["bufferData", "bufferSubData"]) {
      const was = WebGL2RenderingContext.prototype[name];
      WebGL2RenderingContext.prototype[name] = function (...given) {
        const data = name === "bufferData" ? given[1] : given[2];
        ctx = this;
        const t0 = performance.now();
        const r = was.apply(this, given);
        gl.ms += performance.now() - t0; gl.calls++;
        const n = typeof data === "number" ? data : data && data.byteLength !== undefined ? (given.length > (name === "bufferData" ? 4 : 4) ? given[given.length - 1] * (data.BYTES_PER_ELEMENT ?? 1) : data.byteLength) : 0;
        gl.bytes += n;
        if (name === "bufferSubData") { gl.subCalls++; gl.subBytes += n; }
        return r;
      };
    }
    const stacksAt = (f) => { v.still("room.v1", f); return new Map(v.state().things.list.filter((x) => x && typeof x === "object" && x.kind === "stack").map((x) => [x.id, [...x.p, ...x.q].join(",")])); };
    const first = stacksAt(0);
    let b = 0, most = -1;
    for (let i = 1; i < 30; i++) { const f = Math.round((i * (last - 1)) / 29); const now = stacksAt(f); let n = 0; for (const [id, s] of now) if (first.get(id) !== s) n++; if (n > most) { most = n; b = f; } }
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    const ones = table.children.filter((c) => c.isMesh && !c.isInstancedMesh && c.name.startsWith("every thing on ") && c.userData.sent);
    const read = () => ones.map((m) => ({ frames: m.userData.sent.frames, corners: m.userData.sent.corners, n: m.userData.sent.ms ? m.userData.sent.ms.length : 0 }));
    const run = (pick, count, label) => {
      const rows = [];
      v.still("room.v1", pick(1)); v.still("room.v1", pick(0));
      for (let i = 0; i < count; i++) {
        for (const m of ones) if (m.userData.sent.ms) m.userData.sent.ms.length = 0;
        const s0 = read(); gl.bytes = 0; gl.ms = 0; gl.calls = 0; gl.subCalls = 0; gl.subBytes = 0;
        const t0 = performance.now();
        v.still("room.v1", pick(i + 1));
        const whole = performance.now() - t0;
        const s1 = read();
        if ((i + 1) % 100 === 0) console.log(`bench: ${label}, ${i + 1} of ${count} drawings`);
        rows.push({ whole, glBytes: gl.bytes, glMs: gl.ms, glCalls: gl.calls, glSubCalls: gl.subCalls, glSubBytes: gl.subBytes, sentFrames: s1.reduce((n, s, k) => n + s.frames - s0[k].frames, 0), sentCorners: s1.reduce((n, s, k) => n + s.corners - s0[k].corners, 0), rebuildMs: ones.some((m) => m.userData.sent.ms) ? ones.reduce((n, m) => n + (m.userData.sent.ms ?? []).reduce((x, y) => x + y, 0), 0) : null });
      }
      return rows;
    };
    const changing = run((i) => (i % 2 === 0 ? 0 : b), frames, "rows changing");
    const still = run(() => b, stillFrames, "no row changing");
    const bulk = ones.filter((m) => typeof m.userData.rebuildBench === "function").map((m) => {
      const one = [], all = [];
      for (let i = 0; i < 1000; i++) one.push(m.userData.rebuildBench(false, 25) / 50);
      for (let i = 0; i < 1000; i++) all.push(m.userData.rebuildBench(true, 2) / 4);
      return { shape: m.name, rows: (m.userData.rows ?? []).length, corners: m.geometry.getAttribute("position").count, cornersDrawn: m.geometry.drawRange.count, oneRowMs: one, everyRowMs: all };
    });
    const dbg = ctx ? ctx.getExtension("WEBGL_debug_renderer_info") : null;
    const card = ctx ? { subpixelBits: ctx.getParameter(ctx.SUBPIXEL_BITS), renderer: dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER) } : null;
    return { card, lastFrame: last - 1, frameA: 0, frameB: b, stacksElsewhere: most, clockStepMs: step, isolated: window.crossOriginIsolated === true, ones: ones.map((m) => m.name), changing, still, bulk };
  }, { seed: cfg.seed, preset, frames, stillFrames });
  const full = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), trialAsked: process.env.VITE_TABLE_ONE_SHAPE === "1", preset, ...out };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(full) + "\n");
  const stat = (xs) => { const s = [...xs].sort((x, y) => x - y); return { median: s[Math.floor(s.length / 2)], worst: s[s.length - 1], mean: s.reduce((x, y) => x + y, 0) / s.length }; };
  const line = (name, rows) => { const w = stat(rows.map((r) => r.whole)), g = stat(rows.map((r) => r.glMs)), by = stat(rows.map((r) => r.glBytes)), rb = stat(rows.map((r) => r.rebuildMs)), c = stat(rows.map((r) => r.sentCorners)); return `${name} (${rows.length} drawings): buffers ${Math.round(by.median)} bytes median, ${Math.round(by.worst)} worst, in ${stat(rows.map((r) => r.glCalls)).median} calls (${stat(rows.map((r) => r.glCalls)).worst} worst; of them bufferSubData ${stat(rows.map((r) => r.glSubCalls ?? 0)).median} calls, ${Math.round(stat(rows.map((r) => r.glSubBytes ?? 0)).median)} bytes); time in those calls ${g.median.toFixed(3)} ms median, ${g.mean.toFixed(4)} mean, ${g.worst.toFixed(3)} worst; one shapes wrote ${c.median} corners median, ${c.worst} worst${rows.some((r) => r.rebuildMs === null) ? " (the writing is not timed: no timer in oneshape.ts)" : `, in ${rb.median.toFixed(3)} ms median, ${rb.mean.toFixed(4)} mean, ${rb.worst.toFixed(3)} worst`}; whole drawing ${w.median.toFixed(1)} ms median, ${w.worst.toFixed(1)} worst`; };
  console.log(`${full.commit}, trial ${full.trialAsked ? "on" : "off"}, preset ${preset}: frames 0 and ${out.frameB} (${out.stacksElsewhere} stacks elsewhere), clock step ${out.clockStepMs} ms, card ${out.card?.renderer} (SUBPIXEL_BITS ${out.card?.subpixelBits}), one shapes: ${out.ones.join(", ") || "none"}`);
  console.log("  " + line("rows changing", out.changing));
  console.log("  " + line("no row changing", out.still));
  for (const b of out.bulk) { const o = stat(b.oneRowMs), e = stat(b.everyRowMs); console.log(`  ${b.shape} (${b.rows} rows, ${b.cornersDrawn / 3} triangles): one row moved ${(o.median * 1000).toFixed(1)} us median, ${(o.worst * 1000).toFixed(1)} worst; every row moved ${(e.median * 1000).toFixed(1)} us median, ${(e.worst * 1000).toFixed(1)} worst`); }
} finally {
  await close();
}
