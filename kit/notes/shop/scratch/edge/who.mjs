// Scratch (B5099 (3)): which shape draws the pale px beside the rail's outline. Shapes are masked out by halves.
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const tier = process.argv[2] ?? "rough";
const tick = Number(process.argv[3] ?? 1200);
const X = Number(process.argv[4] ?? 1072), Y = Number(process.argv[5] ?? 606);
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
const out = await page.evaluate(async ({ tick, X, Y }) => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  const frame = tick / 2;
  const pxOf = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0); return Array.from(g.getImageData(X, Y, 1, 1).data.slice(0, 3)); };
  const drawn = (o) => o.isMesh || o.isSprite || o.isPoints || o.isLine;
  const chain = (o) => { const n = []; let p = o; while (p) { n.push(p.name || p.type); p = p.parent; } return n.slice(0, 6).join(" < "); };
  const off = [];
  scene.traverse((o) => { let p = o, of = false; while (p) { if (typeof p.name === "string" && p.name.startsWith("shop.flare")) of = true; p = p.parent; } if (drawn(o) && (of || o.name === "tablerail" || o.name === "tablerailtape")) { off.push([o, o.layers.mask]); o.layers.mask = 0; } });
  const base = await pxOf(await v.still("eyes", frame));
  let list = [];
  scene.traverse((o) => { let vis = true, p = o; while (p) { if (!p.visible) vis = false; p = p.parent; } if (drawn(o) && vis && o.layers.mask !== 0) list.push(o); });
  const total = list.length;
  const steps = [];
  const differs = (a, b) => a.some((x, i) => x !== b[i]);
  while (list.length > 1) {
    const half = list.slice(0, Math.ceil(list.length / 2)), rest = list.slice(half.length);
    const masks = half.map((o) => o.layers.mask); half.forEach((o) => { o.layers.mask = 0; });
    const px = await pxOf(await v.still("eyes", frame));
    half.forEach((o, i) => { o.layers.mask = masks[i]; });
    const ch = differs(px, base);
    steps.push({ n: half.length, px, changed: ch });
    list = ch ? half : rest;
  }
  const one = list[0]; const m = one.layers.mask; one.layers.mask = 0;
  const url = await v.still("eyes", frame); const after = await pxOf(url);
  one.layers.mask = m;
  for (const [o, k] of off) o.layers.mask = k;
  const mats = [].concat(one.material || []).map((x) => `${x.name || "(no name)"} [${x.type}]`);
  return { total, base, after, steps, name: one.name, type: one.type, chain: chain(one), mats, url };
}, { tick, X, Y });
await close();
writeFileSync(`/dev/shm/edge/rim.who.${tier}.${tick}.png`, pngOf(out.url));
delete out.url;
console.log(JSON.stringify(out));
