// SCRATCH PRINT, NO BAR, NO ROW (the shop's default of Mail 190, after the light's builder's mail of 12:05 PM MT,
// Dec 9): what the shop's own flare shapes add to the picture on a far-wall box, a ceiling box and the cloth ring
// about the burning end, BY THE SHOP'S PARTS, one left out at a time. The take, tick, size and view of row (c) of
// tests/shop.flareglow.browser.test.ts (gag.use.flare.strike, tick 950, 1360 by 765, "eyes"). A whole shape is
// left out by giving it no layer of the camera's for that draw; a piece of shop.flare.pieces by setting its alpha
// to 0 in the scene's onBeforeRender (before three.js sends the shape's numbers up), the pieces told apart by
// their own numbers: thins = haze; the smoke picture and not thinning = puff; the spot picture lying = pool; the
// spot picture, adding, not lying = glow, core and sparks. Lum here is 0.2126 R + 0.7152 G + 0.0722 B of the
// still's 8-bit px (the shop's own choice; the light's builder's Lum is not known to be the same).
// No src line is changed. Writes /dev/shm/gp.
import { appendFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const TREE = process.argv[2] ?? "tree";
const TAKE = "gag.use.flare.strike", TICK = 950, SIZE = { width: 1360, height: 765 };
const FRAME = TICK / (cfg.clock.tickHz / cfg.clock.captureFps);
const OUT = "/dev/shm/gp";
const log = (s) => { console.log(s); appendFileSync(`${OUT}/farwall.${TREE}.txt`, s + "\n"); };
const DRAWS = [
  { name: "0 as drawn", hide: [], pieces: null },
  { name: "1 NO FLARE OF THE SHOP'S OR THE WORLD'S LIGHT (shop.flare.glare, shop.flare.pieces and world.light.flare left out; the light's baked level left as it is)", hide: ["glare", "pieces", "light"], pieces: null },
  { name: "2 shop.flare.glare left out", hide: ["glare"], pieces: null },
  { name: "3 shop.flare.pieces left out whole", hide: ["pieces"], pieces: null },
  { name: "4 the haze sheets of the pieces left out", hide: [], pieces: "haze" },
  { name: "5 the smoke puffs of the pieces left out", hide: [], pieces: "puff" },
  { name: "6 the pool of the pieces left out", hide: [], pieces: "pool" },
  { name: "7 the glow, core and sparks of the pieces left out", hide: [], pieces: "bright" },
  { name: "8 both shapes of the shop's left out (the world's light kept)", hide: ["glare", "pieces"], pieces: null },
  { name: "9 world.light.flare left out (both shapes kept)", hide: ["light"], pieces: null },
];
for (const tier of ["rough", "film"]) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: TAKE } });
  try {
    await page.evaluate(async ({ seed, take }) => {
      const w = window, v = w.vrPoker;
      const made = await v.makeTake({ preset: take, seed });
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      w.__fw = { scene };
    }, { seed: cfg.seed, take: TAKE });
    const reads = [];
    for (const spec of DRAWS) {
      const t = Date.now();
      const r = await page.evaluate(async ({ frame, spec }) => {
        const g = window.__fw, v = window.vrPoker, scene = g.scene;
        const is = { glare: (o) => o.name === "shop.flare.glare" && (o.isMesh || o.isSprite), pieces: (o) => o.name === "shop.flare.pieces" && o.isMesh, light: (o) => o.isLight && o.name === "world.light.flare" };
        const saved = []; const left = [];
        scene.traverse((o) => { for (const k of spec.hide) if (is[k](o)) { saved.push([o, o.layers.mask]); o.layers.mask = 0; left.push(o.name); } });
        let mesh = null; scene.traverse((o) => { if (is.pieces(o)) mesh = o; });
        const census = { haze: 0, puff: 0, pool: 0, bright: 0, n: 0, cut: 0, renders: 0, sizes: [] };
        const kindOf = (geo, k) => { const kind = geo.getAttribute("aKind"), thin = geo.getAttribute("aThin"); const v4 = k * 4; if (thin.getX(v4) > 0.5) return "haze"; if (kind.getX(v4) > 0.5) return "puff"; if (kind.getZ(v4) > 0.5) return "pool"; return "bright"; };
        const was = scene.onBeforeRender;
        scene.onBeforeRender = function (...a) {
          census.renders++;
          if (mesh) {
            const geo = mesh.geometry, n = Math.round(geo.drawRange.count / 6), colour = geo.getAttribute("aColor"), size = geo.getAttribute("aSize");
            if (census.n === 0) { census.n = n; for (let k = 0; k < n; k++) { const c = kindOf(geo, k); census[c]++; census.sizes.push(`${c} ${size.getX(k * 4).toFixed(3)} m a ${colour.getW(k * 4).toFixed(3)}`); } }
            if (spec.pieces) { let cut = 0; for (let k = 0; k < n; k++) if (kindOf(geo, k) === spec.pieces) { for (let c = 0; c < 4; c++) colour.setXYZW(k * 4 + c, 0, 0, 0, 0); cut++; } colour.needsUpdate = true; census.cut = cut; }
          }
          return was.apply(this, a);
        };
        const url = await v.still("eyes", frame);
        scene.onBeforeRender = was;
        for (const [o, m] of saved) o.layers.mask = m;
        const im = new Image(); im.src = url; await im.decode();
        const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        const rgb = new Uint8Array(c.width * c.height * 3);
        for (let i = 0; i < c.width * c.height; i++) { rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; }
        let s = ""; for (let i = 0; i < rgb.length; i += 0x8000) s += String.fromCharCode(...rgb.subarray(i, i + 0x8000));
        const tip = window.vrPokerShop && typeof window.vrPokerShop.flare === "function" ? window.vrPokerShop.flare() : null;
        return { w: c.width, h: c.height, b64: btoa(s), left, census, tip };
      }, { frame: FRAME, spec });
      const rgb = Buffer.from(r.b64, "base64");
      reads.push({ spec, rgb, w: r.w, h: r.h, census: r.census, left: r.left, tip: r.tip });
      log(`DREW [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s, the draw ${((Date.now() - t) / 1000).toFixed(1)} s] ${spec.name}: left out ${r.left.join(", ") || "no shape or light"}; pieces in the shape ${r.census.n} (haze ${r.census.haze}, puffs ${r.census.puff}, pool ${r.census.pool}, glow core sparks ${r.census.bright}); pieces set to nothing ${r.census.cut}; renders of the scene in the draw ${r.census.renders}`);
      if (spec.name.startsWith("0")) log(`MEASURED [${tier}] the pieces as drawn: ${r.census.sizes.join("; ")}; the drawer's last: ${JSON.stringify(r.tip)}`);
    }
    const W = reads[0].w, base = reads[1].rgb;
    const at = (rgb, x, y, ch) => rgb[(y * W + x) * 3 + ch];
    const lum = (rgb, x, y) => 0.2126 * at(rgb, x, y, 0) + 0.7152 * at(rgb, x, y, 1) + 0.0722 * at(rgb, x, y, 2);
    const END = { x: 830, y: 555 };
    const green = (x, y) => at(base, x, y, 1) > at(base, x, y, 0);
    const cloth = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!green(x + dx, y + dy)) return false; return true; };
    const boxes = { "the far wall (850,120)-(1050,260)": [], "the ceiling (480,10)-(880,80)": [], "the cloth ring 25 to 55 px about 830,555": [] };
    for (let y = 120; y <= 260; y++) for (let x = 850; x <= 1050; x++) boxes["the far wall (850,120)-(1050,260)"].push([x, y]);
    for (let y = 10; y <= 80; y++) for (let x = 480; x <= 880; x++) boxes["the ceiling (480,10)-(880,80)"].push([x, y]);
    for (let y = END.y - 55; y <= END.y + 55; y++) for (let x = END.x - 55; x <= END.x + 55; x++) { const far = Math.hypot(x - END.x, y - END.y); if (far >= 25 && far <= 55 && cloth(x, y)) boxes["the cloth ring 25 to 55 px about 830,555"].push([x, y]); }
    const mean = (rgb, px) => px.reduce((s, [x, y]) => s + lum(rgb, x, y), 0) / px.length;
    const share = (rgb, px) => px.filter(([x, y]) => at(rgb, x, y, 0) > 240).length;
    log(`MEASURED [${tier}] ${W}x${reads[0].h}, ${TAKE}, tick ${TICK}; px read: ${Object.entries(boxes).map(([k, v]) => `${k} ${v.length}`).join("; ")}; mean Lum with no flare (draw 1): ${Object.entries(boxes).map(([k, v]) => `${k.split(" (")[0].split(" 25")[0]} ${mean(base, v).toFixed(2)}`).join("; ")}`);
    const rise = {};
    for (const { spec, rgb } of reads) {
      rise[spec.name[0]] = Object.fromEntries(Object.entries(boxes).map(([k, v]) => [k, mean(rgb, v) - mean(base, v)]));
      const ring = boxes["the cloth ring 25 to 55 px about 830,555"];
      const [wall, ceil, cl] = Object.keys(boxes).map((k) => rise[spec.name[0]][k]);
      const d = (k, i) => (spec.name[0] === "0" || spec.name[0] === "1" ? "" : ` (${(rise[spec.name[0]][k] - rise["0"][k] >= 0 ? "+" : "") + (rise[spec.name[0]][k] - rise["0"][k]).toFixed(2)} against as drawn)`);
      const ks = Object.keys(boxes);
      log(`PRINT [${tier}] ${spec.name}: mean Lum over no flare: the far wall ${wall >= 0 ? "+" : ""}${wall.toFixed(2)}${d(ks[0])}; the ceiling ${ceil >= 0 ? "+" : ""}${ceil.toFixed(2)}${d(ks[1])}; the cloth ring ${cl >= 0 ? "+" : ""}${cl.toFixed(2)}${d(ks[2])}; cloth over wall ${wall > 0.005 ? (cl / wall).toFixed(2) : "no rise on the wall"}; R over 240 in the cloth ring ${share(rgb, ring)} of ${ring.length}, ${(share(rgb, ring) / ring.length).toFixed(3)}`);
    }
  } finally { await close(); }
}
log("DONE");
