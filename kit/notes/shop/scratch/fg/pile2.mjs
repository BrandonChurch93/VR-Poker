// SCRATCH PRINT, NO BAR, NO ROW (the lead's B5226 (3)(c), after Mail 187): the camera's kept prints at rest FROM THE
// SEAT with the made-up player's right hand drawn and not drawn (its meshes' layers put out for one draw, its
// shadow with it): the px of the top print's own outline that the hand changes, the right hand's finger ends in
// the room, and a still of each. night.later seed 1987, the script of tests/shop.printrest.test.ts. No src line
// is changed.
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
const log = (s) => { console.log(s); appendFileSync(`${OUT}/pile2.${TREE}.txt`, s + "\n"); };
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
      scene.onBeforeRender = function (...a) { if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements) }; return was.apply(this, a); };
      const withHand = await v.still("eyes", frame);
      scene.onBeforeRender = was;
      const hand = scene.getObjectByName("hands.built.right");
      const ends = [];
      hand.traverse((o) => { if (o.isBone && /tip$|^wrist$|distal$/.test(o.name)) { o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; ends.push({ name: o.name, p: [e[12], e[13], e[14]] }); } });
      const put = []; let meshes = 0;
      hand.traverse((o) => { put.push([o, o.layers.mask]); if (o.isMesh) meshes++; o.layers.mask = 0; });
      const noHand = await v.still("eyes", frame);
      for (const [o, m] of put) o.layers.mask = m;
      const s = v.state();
      const list = (s?.things?.list ?? []).filter((t) => t && t.where !== "away");
      const pick = (t) => ({ id: t.id, p: [...t.p], q: Array.isArray(t.q) ? [...t.q] : null });
      const data = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext("2d"); g.drawImage(img, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; };
      const A = await data(withHand), B = await data(noHand);
      const prints = list.filter((t) => t.kind === "print").map(pick).sort((a, b) => a.p[1] - b.p[1]);
      const top = prints[prints.length - 1];
      const through = (m, p) => [0, 1, 2, 3].map((k) => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k] * p[3]);
      const px = (at) => { const q = through(lens.projection, through(lens.inverse, [at[0], at[1], at[2], 1])); return [((q[0] / q[3] + 1) / 2) * A.w, ((1 - q[1] / q[3]) / 2) * A.h]; };
      const poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => px([top.p[0] + sx * 0.044, top.p[1] + 0.00025, top.p[2] + sz * 0.0535]));
      const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
      let all = 0, changed = 0, changedMuch = 0; const sumA = [0, 0, 0], sumB = [0, 0, 0]; let leastB = [255, 255, 255], mostB = [0, 0, 0];
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        if (!inside(x + 0.5, y + 0.5)) continue;
        all++;
        const i = (y * A.w + x) * 4; let most = 0;
        for (let k = 0; k < 3; k++) { most = Math.max(most, Math.abs(A.d[i + k] - B.d[i + k])); sumA[k] += A.d[i + k]; sumB[k] += B.d[i + k]; leastB[k] = Math.min(leastB[k], B.d[i + k]); mostB[k] = Math.max(mostB[k], B.d[i + k]); }
        if (most > 2) changed++;
        if (most > 24) changedMuch++;
      }
      return { withHand, noHand, w: A.w, h: A.h, tick: s?.tick ?? null, wrist: s?.hands?.right?.wrist?.p ?? null, autoplay: s?.hands?.autoplay ?? null, ends, meshes, prints: prints.length, top, poly, all, changed, changedMuch, meanA: sumA.map((x) => x / all), meanB: sumB.map((x) => x / all), leastB, mostB, px: ends.map((e) => px(e.p)) };
    }, { script, ticks: TICKS, frame: FRAME });
    writeFileSync(`${OUT}/pile2.${TREE}.${tier}.hand.png`, pngOf(r.withHand));
    writeFileSync(`${OUT}/pile2.${TREE}.${tier}.nohand.png`, pngOf(r.noHand));
    const f = (p, n = 1) => p.map((x) => x.toFixed(n)).join(n > 1 ? " " : ",");
    log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] tree ${TREE}, night.later seed 1987, frame ${FRAME} (tick ${r.tick}) ${r.w}x${r.h}; prints kept ${r.prints}; the top print ${r.top.id} at ${f(r.top.p, 4)}, its upper face in px ${r.poly.map((p) => f(p)).join(" | ")}; the right wrist at ${r.wrist ? f(r.wrist, 4) : "?"}, hands.autoplay ${r.autoplay}; the right hand's meshes put out for the second draw: ${r.meshes}`);
    log(`PRINT [${tier}] px of the top print's upper face: ${r.all}; changed by the hand's being drawn (any channel by more than 2): ${r.changed} (${(r.changed / r.all).toFixed(3)}); by more than 24: ${r.changedMuch} (${(r.changedMuch / r.all).toFixed(3)}); mean RGB with the hand ${f(r.meanA, 1).replace(/,/g, " ")}; with no hand ${f(r.meanB, 1).replace(/,/g, " ")} (least ${r.leastB.join(" ")}, most ${r.mostB.join(" ")})`);
    const x0 = r.top.p[0] - 0.044, x1 = r.top.p[0] + 0.044, z0 = r.top.p[2] - 0.0535, z1 = r.top.p[2] + 0.0535, topY = r.top.p[1] + 0.00025;
    for (let i = 0; i < r.ends.length; i++) { const e = r.ends[i]; const over = e.p[0] >= x0 && e.p[0] <= x1 && e.p[2] >= z0 && e.p[2] <= z1; log(`PRINT [${tier}] right ${e.name} at ${f(e.p, 4)} (px ${f(r.px[i])}): ${over ? `OVER the pile's outline, its middle ${((e.p[1] - topY) * 1000).toFixed(1)} mm above the top print's upper side` : "not over the pile's outline"}`); }
  } finally { await close(); }
}
log("DONE");
