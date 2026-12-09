// SCRATCH PRINT, NO BAR, NO ROW (the lead's B5226 (3)(c)): the camera's 6 kept prints at rest, FROM THE SEAT, on
// both tiers: where each print's top face and the pile's near edge lie in px through the still's own camera
// (view "eyes", 1360 by 765), and a still of each tier kept in /dev/shm/gp. The night is night.later seed 1987,
// the camera bought and shot 7 times by the script of tests/shop.printrest.test.ts. No src line is changed.
import { writeFileSync, appendFileSync } from "node:fs";
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const TREE = process.argv[2] ?? "tree";
const SIZE = { width: 1360, height: 765 };
const HZ = cfg.clock.tickHz, EVERY = Math.round(cfg.shop.cameraRechargeSeconds * HZ) + 30;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const script = [{ tick: 30, presses: ["shop.buy:camera"] }];
for (let i = 0; i < 7; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
const TICKS = 600 + 7 * EVERY + 300;
const FRAME = Math.floor(TICKS / (HZ / cfg.clock.captureFps));
const OUT = "/dev/shm/gp";
const log = (s) => { console.log(s); appendFileSync(`${OUT}/pile.${TREE}.txt`, s + "\n"); };
for (const tier of ["film", "rough"]) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: 1987, query: { preset: "night.later" } });
  try {
    const r = await page.evaluate(async ({ script, ticks, frame }) => {
      const w = window, v = w.vrPoker;
      const made = await v.makeTake({ preset: "night.later", seed: 1987, script, ticks });
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      let lens = null;
      const was = scene.onBeforeRender;
      scene.onBeforeRender = function (...a) { if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements), at: [a[2].matrixWorld.elements[12], a[2].matrixWorld.elements[13], a[2].matrixWorld.elements[14]] }; return was.apply(this, a); };
      const url = await v.still("eyes", frame);
      scene.onBeforeRender = was;
      const s = v.state();
      const list = (s?.things?.list ?? []).filter((t) => t && t.where !== "away");
      const pick = (t) => ({ id: t.id, kind: t.kind, where: t.where, p: [...t.p], q: Array.isArray(t.q) ? [...t.q] : null, asleep: t.asleep });
      const img = new Image(); img.src = url; await img.decode();
      return { url, w: img.naturalWidth, h: img.naturalHeight, lens, tick: s?.tick ?? null, prints: list.filter((t) => t.kind === "print").map(pick), camera: list.filter((t) => t.data?.item === "camera").map(pick), glass: list.filter((t) => t.id === "glass.You").map(pick) };
    }, { script, ticks: TICKS, frame: FRAME });
    writeFileSync(`${OUT}/pile.${TREE}.${tier}.png`, pngOf(r.url));
    const through = (m, p) => [0, 1, 2, 3].map((k) => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k] * p[3]);
    const px = (at) => { const q = through(r.lens.projection, through(r.lens.inverse, [at[0], at[1], at[2], 1])); return [((q[0] / q[3] + 1) / 2) * r.w, ((1 - q[1] / q[3]) / 2) * r.h]; };
    const rot = (q, v) => { if (!q) return v; const [x, y, z, w] = q; const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)]; };
    const HALF = [0.044, 0.00025, 0.0535];
    const corner = (t, sx, sy, sz) => { const d = rot(t.q, [sx * HALF[0], sy * HALF[1], sz * HALF[2]]); return px([t.p[0] + d[0], t.p[1] + d[1], t.p[2] + d[2]]); };
    const prints = [...r.prints].sort((a, b) => a.p[1] - b.p[1]);
    const f = (p) => p.map((x) => x.toFixed(1)).join(",");
    const area = (poly) => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
    log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] tree ${TREE}, night.later seed 1987, the still of frame ${FRAME} (tick ${r.tick}) ${r.w}x${r.h}, kept as ${OUT}/pile.${TREE}.${tier}.png; the lens at ${r.lens.at.map((x) => x.toFixed(4)).join(" ")}; the camera ${r.camera.map((t) => `${t.where} ${t.p.map((x) => x.toFixed(4)).join(" ")}`).join("; ") || "not in the room"}; glass.You ${r.glass.map((t) => `${t.p.map((x) => x.toFixed(4)).join(" ")} at px ${f(px(t.p))}`).join("; ")}; prints kept ${prints.length}`);
    if (prints.length) {
      const top = prints[prints.length - 1];
      const topPoly = [corner(top, -1, 1, -1), corner(top, 1, 1, -1), corner(top, 1, 1, 1), corner(top, -1, 1, 1)];
      for (const t of prints) {
        const poly = [corner(t, -1, 1, -1), corner(t, 1, 1, -1), corner(t, 1, 1, 1), corner(t, -1, 1, 1)];
        const off = Math.max(...poly.map((p, i) => Math.hypot(p[0] - topPoly[i][0], p[1] - topPoly[i][1])));
        log(`PRINT [${tier}] ${t.id} ${t.where} ${t.p.map((x) => x.toFixed(4)).join(" ")}${t.q ? ` q ${t.q.map((x) => x.toFixed(3)).join(" ")}` : ""}: its top face in px ${poly.map(f).join(" | ")} (${area(poly).toFixed(0)} px); its corners at most ${off.toFixed(2)} px from the top print's`);
      }
      // The pile's edges: for each of the four sides, from the lowest print's under edge to the top print's upper edge, in px.
      const low = prints[0];
      const sides = [["toward +z", [-1, 1], [1, 1]], ["toward -z", [-1, -1], [1, -1]], ["toward +x", [1, -1], [1, 1]], ["toward -x", [-1, -1], [-1, 1]]];
      for (const [name, a, b] of sides) {
        const tall = [a, b].map(([sx, sz]) => { const up = corner(top, sx, 1, sz), dn = corner(low, sx, -1, sz); return Math.hypot(up[0] - dn[0], up[1] - dn[1]); });
        const far = Math.hypot(...[0, 1, 2].map((k) => (top.p[k] + rot(top.q, [((a[0] + b[0]) / 2) * HALF[0], 0, ((a[1] + b[1]) / 2) * HALF[2]])[k]) - r.lens.at[k]));
        log(`PRINT [${tier}] the pile's edge ${name}: from the lowest print's under side to the top print's upper side ${tall.map((x) => x.toFixed(2)).join(" and ")} px at its two ends (${((top.p[1] + HALF[1] - (low.p[1] - HALF[1])) * 1000).toFixed(2)} mm of paper), ${(far * 1000).toFixed(0)} mm from the lens`);
      }
    }
  } finally { await close(); }
}
log("DONE");
