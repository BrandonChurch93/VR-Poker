// Scratch for the rim's row (B4863 (2)): stills as drawn / without the sheets / bare, and the px over the rail's top ring.
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const tier = process.argv[2] ?? "rough";
const ticks = (process.argv[3] ?? "950,1500").split(",").map(Number);
const tag = process.argv[4] ?? "stands";
const HEIGHTS = [0, 1, 2, 3, 4, 5, 6].map((i) => 1.25 + ((2.3 - 1.25) * (i + 0.5)) / 7);
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
const t0 = Date.now();
const out = await page.evaluate(async ({ ticks, HEIGHTS }) => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  const was = scene.onBeforeRender;
  const res = [];
  for (const tick of ticks) {
    const frame = tick / 2;
    let lens = null;
    scene.onBeforeRender = function (...a) { if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { world: Array.from(a[2].matrixWorld.elements), unproject: Array.from(a[2].projectionMatrixInverse.elements) }; return was.apply(this, a); };
    const all = await v.still("eyes", frame);
    let taken = 0;
    scene.onBeforeRender = function (...a) {
      scene.traverse((o) => {
        if (o.name !== "shop.flare.pieces" || !o.isMesh) return;
        const g = o.geometry, n = g.drawRange.count / 6, p = g.attributes.position, s = g.attributes.aSize, c = g.attributes.aColor;
        let k = 0;
        for (let i = 0; i < n; i++) {
          const y = p.getY(i * 4) + o.position.y;
          if (s.getX(i * 4) >= 2.6 * 0.75 - 1e-4 && HEIGHTS.some((h) => Math.abs(h - y) < 1e-4)) { k++; for (let q = 0; q < 4; q++) c.setW(i * 4 + q, 0); }
        }
        c.needsUpdate = true; taken = k;
      });
      return was.apply(this, a);
    };
    const noHaze = await v.still("eyes", frame);
    scene.onBeforeRender = was;
    const hid = [];
    scene.traverse((o) => { let p = o, of = false; while (p) { if (typeof p.name === "string" && p.name.startsWith("shop.flare")) of = true; p = p.parent; } if (of && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) { hid.push([o, o.layers.mask]); o.layers.mask = 0; } });
    const bare = await v.still("eyes", frame);
    let rails = 0;
    scene.traverse((o) => { if (o.isMesh && (o.name === "tablerail" || o.name === "tablerailtape")) { rails++; hid.push([o, o.layers.mask]); o.layers.mask = 0; } });
    const noRail = await v.still("eyes", frame);
    for (const [o, m] of hid) o.layers.mask = m;
    const fp = scene.getObjectByName("shop.flare.pieces"); const u = fp && fp.material.uniforms;
    res.push({ tick, taken, rails, lens, ringN: u && u.ringN ? u.ringN.value : null, span: u && u.ringSpan ? [u.ringSpan.value.x, u.ringSpan.value.y] : null, ask: u && u.ask ? u.ask.value + fp.position.y : null, topY: u ? u.top.value.y + fp.position.y : null, urls: [all, noHaze, bare, noRail] });
  }
  return res;
}, { ticks, HEIGHTS });
await close();
for (const r of out) {
  ["all", "nohaze", "bare", "norail"].forEach((n, i) => writeFileSync(`/dev/shm/edge/rim.${tag}.${tier}.${r.tick}.${n}.png`, pngOf(r.urls[i])));
  writeFileSync(`/dev/shm/edge/rim.${tag}.${tier}.${r.tick}.lens.json`, JSON.stringify(r.lens));
  console.log(`${tag} ${tier} tick ${r.tick}: sheets taken out ${r.taken}, rail meshes left out ${r.rails}; the round asked at level ${r.ask}, the top at ${r.topY}; the ring ${r.ringN} points, chords from ${r.span && r.span[0]} to ${r.span && r.span[1]} m out`);
}
console.log(`${tier} seconds ${((Date.now() - t0) / 1000).toFixed(1)}`);
