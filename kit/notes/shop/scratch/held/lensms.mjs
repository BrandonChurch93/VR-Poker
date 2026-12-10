// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5589 (4), 8:16 PM MT, Dec 9, 2026): "print the snap's frame's
// own ms before and after on this machine". How: one page; N times the same night is made and loaded afresh and its
// snap's frame drawn as a still. The scene's own onBeforeRender and onAfterRender are wrapped for the eye's first
// draw of that still: the frame's ms is from the scene's onBeforeRender of the eye's draw to the renderer's
// gl.finish() after the scene's own onAfterRender (where the drawer makes the lens's draw); the hook's ms is the
// scene's onAfterRender with its gl.finish() alone. gl.finish() is this tool's, so that what the card is still
// drawing is paid inside the reading. This machine draws by software; a headset's time is UNKNOWN.
// Usage: node lensms.mjs <label> <table|held> [rough|film] [N]
import { appendFileSync, readFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const label = process.argv[2] ?? "x", night = "table", tier = process.argv[3] ?? "rough";
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
// The night of the picture's own rows (tests/shop.printpicture.rows.ts): the camera bought on tick 30 and resting on the
// table, eight snaps on ticks 600, 1000, 1200 ... 2200; the still of each snap's frame (its tick + 2) is drawn in order.
const SNAPS = [600, 1000, 1200, 1400, 1600, 1800, 2000, 2200];
const script = [{ tick: 30, presses: ["shop.buy:camera"] }, ...SNAPS.map((tick) => ({ tick, presses: [SNAP] }))];
const ticks = 2212;
const OUT = `/dev/shm/gp/lensms.txt`;
const log = (s) => { console.log(s); appendFileSync(OUT, s + "\n"); };
const t0 = Date.now();
const { page, close } = await openPage({ width: 320, height: 180, tier, seed: cfg.seed, query: { preset: "night.later" } });
try {
  const r = await page.evaluate(async ({ script, ticks, frames, seed }) => {
    const w = window, v = w.vrPoker, out = { samples: [], notes: [] };
    const made = await v.makeTake({ preset: "night.later", seed, script, ticks });
    await v.loadTake(made.text);
    let scene = w.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const isLens = (r) => String(r.getRenderTarget()?.texture?.name ?? "").startsWith("shop.print.picture.");
    for (const frame of frames) {
      const wasAfter = scene.onAfterRender, wasBefore = scene.onBeforeRender;
      const before = w.vrPokerShop.printPictures();
      let from = null, mid = null, end = null, eye = null, eyes = 0;
      scene.onBeforeRender = function (...a) {
        if (from === null && !isLens(a[0])) from = performance.now();
        return wasBefore.apply(this, a);
      };
      // The drawer takes the scene's onAfterRender over this one while a lens's draw waits and calls this one first
      // (src/shop/printpicture3d.ts): so this runs at the end of the eye's draw, before the lens's draw is begun, and
      // again at the end of the lens's own draw.
      scene.onAfterRender = function (...a) {
        const r = a[0], ret = wasAfter.apply(this, a);
        if (isLens(r)) { if (end === null) { r.getContext().finish(); end = performance.now(); } return ret; }
        eyes++;
        if (mid === null) { r.getContext().finish(); mid = performance.now(); eye = { calls: r.info.render.calls, triangles: r.info.render.triangles }; }
        return ret;
      };
      try { await v.still("eyes", frame); } finally { if (scene.onAfterRender !== wasAfter) scene.onAfterRender = wasAfter; scene.onBeforeRender = wasBefore; }
      const after = w.vrPokerShop.printPictures();
      const world = v.state();
      out.samples.push({ eyeMs: mid - from, hookMs: end === null ? 0 : end - mid, frameMs: (end ?? mid) - from, eye, eyes, tick: world?.tick ?? null, lensDraws: after.lensDraws - before.lensDraws, lensCost: after.lensCost, lensView: after.lensView ?? null });
    }
    return out;
  }, { script, ticks, frames: SNAPS.map((t) => (t + 2) / PER), seed: cfg.seed });
  const med = (xs) => { const a = [...xs].sort((p, q) => p - q); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };
  const f = (x) => x.toFixed(1);
  for (const [i, s] of r.samples.entries()) log(`MEASURED [${label}, ${night}, ${tier}] snap ${i + 1}: tick ${s.tick}, the eye's draws of the still ${s.eyes}, the lens's draws made in it ${s.lensDraws}; the eye's draw ${s.eye.calls} draws and ${s.eye.triangles} triangles ${f(s.eyeMs)} ms; from the eye's draw's end to the lens's draw's end, ${s.lensCost ? `${s.lensCost.calls} draws and ${s.lensCost.triangles} triangles` : "none"} ${f(s.hookMs)} ms${s.lensView ? ` of which the reading of the lens's view ${s.lensView.ms.toFixed(2)} ms, ${s.lensView.leftOut} shapes left out` : ""}; the frame ${f(s.frameMs)} ms`);
  const ok = r.samples.filter((s) => s.lensDraws === 1), later = ok.slice(1);
  log(`MEASURED [${label}, ${night}, ${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] ${ok.length} of ${r.samples.length} snaps' frames made one lens's draw; over the ${later.length} after the first, ON THIS MACHINE (software drawing; a headset's time is UNKNOWN): the frame median ${f(med(later.map((s) => s.frameMs)))} ms (least ${f(Math.min(...later.map((s) => s.frameMs)))}, most ${f(Math.max(...later.map((s) => s.frameMs)))}); the eye's draw median ${f(med(later.map((s) => s.eyeMs)))} ms; the lens's draw with its reading median ${f(med(later.map((s) => s.hookMs)))} ms (least ${f(Math.min(...later.map((s) => s.hookMs)))}, most ${f(Math.max(...later.map((s) => s.hookMs)))})${later[0]?.lensView ? `; the reading median ${med(later.map((s) => s.lensView.ms)).toFixed(2)} ms (most ${Math.max(...later.map((s) => s.lensView.ms)).toFixed(2)})` : ""}`);
} finally { await close(); }
log("DONE");
