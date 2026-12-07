// B1765 (3): the rough frame's time with Sal's head alone in the lamp's pass against out.
// A reading: nothing in the tree is opened for writing; the page is the tree's own page.
//   node <this> --frames 950,960,970 --n 30 --out file.json     (from the repository's top)
// At each frame, n times in turn: every head and eyeball shape out of the lamp's pass, then Sal's `head` alone
// in it. Two clocks for each draw:
//   render: from the scene's onBeforeRender to its onAfterRender, one pixel read back (gl.readPixels) before
//           the first clock and before the second, so that the software GL has ended the work before it and
//           the frame's own work when the clock is read (gl.finish() does not wait in this browser: MEASURED,
//           it gave 4 ms a frame). It holds the lamp's pass and the main pass of the frame;
//   still:  the whole vrPoker.still() call (the step to the frame, the draw and the PNG of the canvas).
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const frames = a.flag("frames", "950,960,970").split(",").map(Number);
const n = Number(a.flag("n", "30"));
const out = a.flag("out", "");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const { page, close } = await openPage({ width, height, tier: "rough", seed: cfg.seed, query: { preset: "hand.whole", headsCast: "1" } });
try {
  const rows = [];
  await page.evaluate(async ({ seed }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.whole", seed });
    await v.loadTake(t.text);
    v.still("room.v1", 0);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const S = (window.__ht = { scene, game: scene.getObjectByName("the game"), t0: 0, sum: 0, renders: 0 });
    const one = new Uint8Array(4);
    const wait = (r) => { const gl = r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); };
    scene.onBeforeRender = (r) => { if (S.renders === 0) { wait(r); S.t0 = performance.now(); } };
    scene.onAfterRender = (r) => { wait(r); S.renders++; S.sum = performance.now() - S.t0; };
  }, { seed: cfg.seed });
  for (const f of frames) {
    const got = await page.evaluate(({ f, n }) => {
      const v = window.vrPoker;
      const S = window.__ht;
      const heads = [];
      let salHead = null;
      const walk = (o, under, man) => {
        const m = /^(sal|vince|donnie)_head_mount$/.exec(o.name);
        const u = under || !!m;
        const who = m ? m[1] : man;
        if (u && o.isMesh && o.castShadow && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) {
          heads.push(o);
          if (who === "sal" && o.name === "head") salHead = o;
        }
        for (const c of o.children) walk(c, u, who);
      };
      walk(S.game, false, "");
      const one = (inPass) => {
        for (const o of heads) o.castShadow = false;
        if (inPass) salHead.castShadow = true;
        S.renders = 0; S.sum = 0;
        const t = performance.now();
        const url = v.still("room.v1", f);
        const still = performance.now() - t;
        const st = v.stats();
        return { render: S.sum, renders: S.renders, still, calls: st.calls, triangles: st.triangles, len: url.length };
      };
      one(false); one(true); one(false); one(true); // warm
      const outs = [], ins = [];
      for (let i = 0; i < n; i++) { outs.push(one(false)); ins.push(one(true)); }
      for (const o of heads) o.castShadow = true;
      return { frame: f, shapes: heads.length, sal: !!salHead, outs, ins };
    }, { f, n });
    const med = (xs) => { const s = [...xs].sort((p, q) => p - q); return (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2; };
    const row = {
      frame: f, shapes: got.shapes, n,
      renderOut: med(got.outs.map((r) => r.render)), renderIn: med(got.ins.map((r) => r.render)),
      stillOut: med(got.outs.map((r) => r.still)), stillIn: med(got.ins.map((r) => r.still)),
      renderOutMinMax: [Math.min(...got.outs.map((r) => r.render)), Math.max(...got.outs.map((r) => r.render))],
      renderInMinMax: [Math.min(...got.ins.map((r) => r.render)), Math.max(...got.ins.map((r) => r.render))],
      rendersPerStill: [...new Set([...got.outs, ...got.ins].map((r) => r.renders))],
      callsOut: [...new Set(got.outs.map((r) => r.calls))], callsIn: [...new Set(got.ins.map((r) => r.calls))],
      trianglesOut: [...new Set(got.outs.map((r) => r.triangles))], trianglesIn: [...new Set(got.ins.map((r) => r.triangles))],
      pairsInSlower: got.outs.filter((r, i) => got.ins[i].render > r.render).length,
      raw: got,
    };
    rows.push(row);
    const { raw, ...say } = row;
    console.log(JSON.stringify(say));
  }
  if (out) writeFileSync(out, JSON.stringify(rows));
} finally {
  await close();
}
