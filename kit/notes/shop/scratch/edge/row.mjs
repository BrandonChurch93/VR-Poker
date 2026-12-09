// Scratch for the level edge's row (B4642): the haze's share by row over the cloth, at chosen ticks.
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const tier = process.argv[2] ?? "rough";
const ticks = (process.argv[3] ?? "950").split(",").map(Number);
const save = process.argv[4] === "save";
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
  const pxOf = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; };
  for (const tick of ticks) {
    const frame = tick / 2;
    const all = await v.still("eyes", frame);
    const row = v.state()?.shop?.flare ?? null;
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
    for (const [o, m] of hid) o.layers.mask = m;
    const A = await pxOf(all), N = await pxOf(noHaze), B = await pxOf(bare);
    const W = A.w, H = A.h;
    const green = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) green[i] = B.d[i * 4 + 1] > B.d[i * 4] ? 1 : 0;
    const cloth = new Uint8Array(W * H);
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { let ok = 1; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) if (!green[(y + dy) * W + x + dx]) { ok = 0; break; } cloth[y * W + x] = ok; }
    const rows = [];
    for (let y = 0; y < H - 1; y++) {
      let n = 0; const s = [0, 0, 0]; const sh = [0, 0, 0];
      for (let x = 0; x < W; x++) {
        const i = y * W + x, j = i + W;
        if (!cloth[i] || !cloth[j]) continue;
        n++;
        for (let c = 0; c < 3; c++) { const a = A.d[i * 4 + c] - N.d[i * 4 + c], b = A.d[j * 4 + c] - N.d[j * 4 + c]; s[c] += a - b; sh[c] += a; }
      }
      rows.push({ y, n, step: s.map((q) => (n ? q / n : 0)), share: sh.map((q) => (n ? q / n : 0)) });
    }
    res.push({ tick, flare: row, taken, W, H, rows, urls: [all, noHaze, bare] });
  }
  return res;
}, { ticks, HEIGHTS });
await close();
for (const r of out) {
  if (save) ["all", "nohaze", "bare"].forEach((n, i) => writeFileSync(`/dev/shm/edge/row.${tier}.${r.tick}.${n}.png`, pngOf(r.urls[i])));
  const widest = Math.max(...r.rows.map((q) => q.n));
  const f = (v) => v.map((q) => (q >= 0 ? "+" : "") + q.toFixed(2)).join(" ");
  console.log(`${tier} tick ${r.tick}: flare ${JSON.stringify(r.flare)}; haze pieces taken out ${r.taken}; ${r.W}x${r.H}; widest cloth row pair ${widest} px`);
  for (const least of [1, 20, 100, Math.round(widest / 2)]) {
    const rows = r.rows.filter((q) => q.n >= least);
    const worst = [0, 1, 2].map((c) => rows.reduce((b, q) => (Math.abs(q.step[c]) > Math.abs(b.step[c]) ? q : b), rows[0]));
    console.log(`  rows of at least ${least} cloth px (${rows.length} row pairs, y ${rows[0].y}..${rows[rows.length - 1].y}): greatest step R ${worst[0].step[0].toFixed(2)} (rows ${worst[0].y}/${worst[0].y + 1}, ${worst[0].n} px), G ${worst[1].step[1].toFixed(2)} (rows ${worst[1].y}/${worst[1].y + 1}), B ${worst[2].step[2].toFixed(2)} (rows ${worst[2].y}/${worst[2].y + 1})`);
  }
  const top = [...r.rows].filter((q) => q.n >= 100).sort((a, b) => Math.abs(b.step[0]) - Math.abs(a.step[0])).slice(0, 6);
  console.log("  six greatest R steps (>= 100 px): " + top.map((q) => `y${q.y} n${q.n} [${f(q.step)}] share [${f(q.share)}]`).join(" | "));
}
console.log(`${tier} seconds ${((Date.now() - t0) / 1000).toFixed(1)}`);
