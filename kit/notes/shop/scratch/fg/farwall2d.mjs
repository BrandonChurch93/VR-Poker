// (farwall2d, after the light's builder's mail of 1:17 PM MT (his B5271 (3) print: with layers.mask = 0 on
// world.light.flare the far wall still moved 0.10 Lum when the light's intensity was set to 0): draw L is draw 1
// with the light's intensity ALSO set to 0 before every render, so that the two baselines are said side by side on
// the wall, the ceiling, the cloth and the stick's box. And three more forecasts: the glare at half its size, the
// haze's colour at an eighth, the haze's colour at a quarter with the glare at half.)
// (farwall2c, THE FORECASTS for the haze's bars, the lead's B5294 (3), 1:14 PM MT, Dec 9: the haze's COLOUR darkened
// with its alpha kept (a haze that is seen and adds less light), the glare made smaller (its size set to a share of
// its own before every render), and the two together; with the film numbers of the glare out, the haze and the
// glare out, and both shapes out on the right draw with no flare. A forecast is a draw by this tool with numbers
// of the shapes changed in the page; no src line is changed and nothing is built.)
// (farwall2b, second tool's error mended: farwall2.mjs set the baked level to 0 once in a draw; a film draw renders
// the scene 16 times and the room sets the level again before each, so on film it was out in 1 render of 16. Here
// it is set before every render and the sets are counted.)
// (farwall2b: the haze at half and at a quarter drawn again, the ALPHA ALONE scaled; farwall2.mjs scaled the
// colour with it, the tool's error, so its draws 5 and 6 are not to be used.)
// SCRATCH PRINT, NO BAR, NO ROW, SECOND (after the lead's B5269 (2), 12:39 PM MT, Dec 9: the draw with no flare is
// the same tick with the glare, the pieces, world.light.flare AND the light's baked flare level all out; the baked
// level is the uniform uFlareLevel of the room's baked materials, set to 0 for the draw in the scene's
// onBeforeRender and put back). Added: the haze sheets at half and at a quarter of their alpha, the haze and the
// glare out together, the baked level alone out, and a box over the stick (40 px to either side of the end, 20 to
// 220 px above it) for the smoke near the stick. First print (Mail 191): what the shop's own flare shapes add to the picture on a far-wall box, a ceiling box and the cloth ring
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
const log = (s) => { console.log(s); appendFileSync(`${OUT}/farwall2d.${TREE}.txt`, s + "\n"); };
const DRAWS = [
  { name: "0 as drawn", hide: [], pieces: null },
  { name: "1 NO FLARE BY B5269 (2) (shop.flare.glare, shop.flare.pieces, world.light.flare and the baked flare level all out)", hide: ["glare", "pieces", "light"], pieces: null, baked: 0 },
  { name: "L NO FLARE as draw 1 AND world.light.flare's intensity set to 0 before every render", hide: ["glare", "pieces", "light"], pieces: null, baked: 0, lightOut: true },
  { name: "m the glare at half its size", hide: [], pieces: null, glare: 0.5 },
  { name: "e the haze's colour at an eighth, its alpha kept", hide: [], pieces: "haze", keep: 1, colour: 0.125 },
  { name: "f the haze's colour at a quarter (alpha kept) and the glare at half its size", hide: [], pieces: "haze", keep: 1, colour: 0.25, glare: 0.5 },
  { name: "j the haze's colour at an eighth (alpha kept) and the glare at half its size", hide: [], pieces: "haze", keep: 1, colour: 0.125, glare: 0.5 },
  { name: "n the haze out and the glare at half its size", hide: [], pieces: "haze", glare: 0.5 },
];
for (const tier of (process.argv[3] ?? "rough,film").split(",")) {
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
        const bakedSeen = [], bakedWas = []; const alphaWas = new Map(); const glareWas = new Map(); const lightWas = new Map();
        const was = scene.onBeforeRender;
        scene.onBeforeRender = function (...a) {
          census.renders++;
          if (mesh) {
            const geo = mesh.geometry, n = Math.round(geo.drawRange.count / 6), colour = geo.getAttribute("aColor"), size = geo.getAttribute("aSize");
            if (census.n === 0) { census.n = n; for (let k = 0; k < n; k++) { const c = kindOf(geo, k); census[c]++; census.sizes.push(`${c} ${size.getX(k * 4).toFixed(3)} m a ${colour.getW(k * 4).toFixed(3)}`); } }
            if (spec.pieces) { const keep = spec.keep ?? 0; let cut = 0; for (let k = 0; k < n; k++) if (kindOf(geo, k) === spec.pieces) { for (let c = 0; c < 4; c++) { const v4 = k * 4 + c; if (!alphaWas.has(v4)) alphaWas.set(v4, [colour.getX(v4), colour.getY(v4), colour.getZ(v4), colour.getW(v4)]); const w4 = alphaWas.get(v4), kc = spec.colour ?? 1; if (keep === 0) colour.setXYZW(v4, 0, 0, 0, 0); else colour.setXYZW(v4, w4[0] * kc, w4[1] * kc, w4[2] * kc, w4[3] * keep); } cut++; } colour.needsUpdate = true; census.cut = cut; }
          }
          if (spec.glare !== undefined) scene.traverse((o) => { if (o.name === "shop.flare.glare" && o.isSprite) { if (!glareWas.has(o)) glareWas.set(o, [o.scale.x, o.scale.y]); const g2 = glareWas.get(o); o.scale.set(g2[0] * spec.glare, g2[1] * spec.glare, 1); o.updateMatrix(); o.updateMatrixWorld(true); census.glare = `${g2[0].toFixed(3)} m to ${(g2[0] * spec.glare).toFixed(3)} m, opacity ${o.material.opacity.toFixed(4)}`; } });
          if (spec.lightOut) scene.traverse((o) => { if (o.isLight && o.name === "world.light.flare") { if (!lightWas.has(o)) lightWas.set(o, o.intensity); if (o.intensity !== 0) census.lightSets = (census.lightSets ?? 0) + 1; census.lightWas = lightWas.get(o); o.intensity = 0; } });
          if (spec.baked !== undefined) {
            scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { const u = m && m.uniforms && m.uniforms.uFlareLevel; if (u && !bakedSeen.includes(u)) { bakedSeen.push(u); bakedWas.push(u.value); } if (u) { if (u.value !== spec.baked) census.bakedSets = (census.bakedSets ?? 0) + 1; u.value = spec.baked; } } });
            census.baked = bakedSeen.length; census.bakedWas = bakedWas.slice();
          }
          return was.apply(this, a);
        };
        const url = await v.still("eyes", frame);
        scene.onBeforeRender = was;
        bakedSeen.forEach((u, i) => { u.value = bakedWas[i]; }); for (const [o, g2] of glareWas) o.scale.set(g2[0], g2[1], 1); for (const [o, i2] of lightWas) o.intensity = i2;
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
      log(`DREW [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s, the draw ${((Date.now() - t) / 1000).toFixed(1)} s] ${spec.name}: left out ${r.left.join(", ") || "no shape or light"}; pieces in the shape ${r.census.n} (haze ${r.census.haze}, puffs ${r.census.puff}, pool ${r.census.pool}, glow core sparks ${r.census.bright}); pieces changed ${r.census.cut}${spec.keep !== undefined ? ` (kept at ${spec.keep} of their alpha, ${spec.colour ?? 1} of their colour)` : ""}; the glare ${r.census.glare ?? "as it is"}; the light's intensity set to 0 ${r.census.lightSets ?? 0} times (it was ${r.census.lightWas ?? "not touched"}); baked flare levels set to ${spec.baked ?? "nothing"}: ${r.census.baked ?? 0} set ${r.census.bakedSets ?? 0} times in the draw's renders (they were ${(r.census.bakedWas ?? []).map((x) => x.toFixed(4)).join(" ") || "none"}); renders of the scene in the draw ${r.census.renders}`);
      if (spec.name.startsWith("0")) log(`MEASURED [${tier}] the pieces as drawn: ${r.census.sizes.join("; ")}; the drawer's last: ${JSON.stringify(r.tip)}`);
    }
    const W = reads[0].w, base = reads[1].rgb;
    const at = (rgb, x, y, ch) => rgb[(y * W + x) * 3 + ch];
    const lum = (rgb, x, y) => 0.2126 * at(rgb, x, y, 0) + 0.7152 * at(rgb, x, y, 1) + 0.0722 * at(rgb, x, y, 2);
    const END = { x: 830, y: 555 };
    const green = (x, y) => at(base, x, y, 1) > at(base, x, y, 0);
    const cloth = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!green(x + dx, y + dy)) return false; return true; };
    const boxes = { "the far wall (850,120)-(1050,260)": [], "the ceiling (480,10)-(880,80)": [], "the cloth ring 25 to 55 px about 830,555": [], "over the stick (790,335)-(870,535)": [] };
    for (let y = 335; y <= 535; y++) for (let x = 790; x <= 870; x++) boxes["over the stick (790,335)-(870,535)"].push([x, y]);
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
      const [wall, ceil, cl, st] = Object.keys(boxes).map((k) => rise[spec.name[0]][k]);
      const d = (k, i) => (spec.name[0] === "0" || spec.name[0] === "1" ? "" : ` (${(rise[spec.name[0]][k] - rise["0"][k] >= 0 ? "+" : "") + (rise[spec.name[0]][k] - rise["0"][k]).toFixed(2)} against as drawn)`);
      const ks = Object.keys(boxes);
      let moved = 0, movedOver = 0; for (let y = 0; y < reads[0].h; y++) for (let x = 0; x < W; x++) { const dl = Math.abs(lum(rgb, x, y) - lum(reads[0].rgb, x, y)); if (dl >= 2) moved++; if (dl >= 2 && x >= 790 && x <= 870 && y >= 335 && y <= 535) movedOver++; }
      log(`PRINT [${tier}] ${spec.name}: px of the whole frame whose Lum is 2 levels or more from as drawn: ${moved} of ${W * reads[0].h}, ${(moved / (W * reads[0].h)).toFixed(4)}; in the box over the stick ${movedOver} of 16281`);
      log(`PRINT [${tier}] ${spec.name}: mean Lum over no flare: the far wall ${wall >= 0 ? "+" : ""}${wall.toFixed(2)}${d(ks[0])}; the ceiling ${ceil >= 0 ? "+" : ""}${ceil.toFixed(2)}${d(ks[1])}; the cloth ring ${cl >= 0 ? "+" : ""}${cl.toFixed(2)}${d(ks[2])}; over the stick ${st >= 0 ? "+" : ""}${st.toFixed(2)}${d(ks[3])}; cloth over wall ${wall > 0.005 ? (cl / wall).toFixed(2) : "no rise on the wall"}; R over 240 in the cloth ring ${share(rgb, ring)} of ${ring.length}, ${(share(rgb, ring) / ring.length).toFixed(3)}`);
    }
    const by = (c) => reads.find((r) => r.spec.name[0] === c);
    for (const [p, q, what] of [["f", "n", "WHAT THE HAZE AT A QUARTER OF ITS COLOUR MOVES (draw f against draw n, the same with the haze out)"], ["j", "n", "WHAT THE HAZE AT AN EIGHTH OF ITS COLOUR MOVES (draw j against draw n)"], ["m", "n", "WHAT TODAY'S HAZE MOVES under the glare at half (draw m against draw n)"]]) {
      const A = by(p), B = by(q); if (!A || !B) continue;
      let moved = 0, over = 0, wallMoved = 0, sum = 0;
      for (let y = 0; y < reads[0].h; y++) for (let x = 0; x < W; x++) { const dl = lum(A.rgb, x, y) - lum(B.rgb, x, y); if (Math.abs(dl) >= 2) { moved++; if (x >= 790 && x <= 870 && y >= 335 && y <= 535) over++; if (x >= 850 && x <= 1050 && y >= 120 && y <= 260) wallMoved++; } if (x >= 850 && x <= 1050 && y >= 120 && y <= 260) sum += dl; }
      log(`PRINT [${tier}] ${what}: px of the whole frame 2 levels or more apart ${moved} of ${W * reads[0].h}, ${(moved / (W * reads[0].h)).toFixed(4)}; in the box over the stick ${over} of 16281; in the far wall's box ${wallMoved} of 28341, the wall's mean Lum ${(sum / 28341 >= 0 ? "+" : "") + (sum / 28341).toFixed(2)}`);
    }
  } finally { await close(); }
}
log("DONE");
