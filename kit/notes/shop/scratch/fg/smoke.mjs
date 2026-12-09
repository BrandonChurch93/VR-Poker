// The trial of B5338 (a), its bars H1 to H8 of kit/notes/shop/FLARE-HAZE-BARS.md, read from the seat.
// Usage: node farwall2e.mjs <before|after> [rough,film]. "before" is run on the tree with no src line changed and
// keeps its px in /dev/shm/gp/fw2e; "after" is run on the trial's tree and reads them against its own.
// Draws at tick 950 of gag.use.flare.strike, 1360x765 from the seat: 0 as drawn; 1 no flare by B5269 (2);
// n the haze out; g the haze and the glare out; p the puffs out. Then t: tick 60 of the same take as drawn
// (before the strike); l: night.later with "lamp.chain" pressed on tick 300, tick 600 as drawn (no flare struck).
// A shape is left out by giving it no layer; a piece by its alpha set to 0 before every render. No src line is
// changed by this tool. Lum = 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px.
import { appendFileSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const MODE = "stand";
const TAKE = "gag.use.flare.strike", TICK = 950, SIZE = { width: 1360, height: 765 };
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const OUT = "/dev/shm/gp/smoke";
const log = (s) => { console.log(s); appendFileSync(`${OUT}/smoke.txt`, s + "\n"); };
const FLARE = [
  { k: "t", name: "t tick 60, before the strike, as drawn", hide: [], pieces: null, tick: 60 },
  { k: "ts", name: "ts tick 60, before the strike, world.smoke.sheets and world.smoke.threads out", hide: ["smoke"], pieces: null, tick: 60 },
  { k: "0", name: "0 tick 950 as drawn", hide: [], pieces: null },
  { k: "1", name: "1 tick 950 no flare by B5269 (2)", hide: ["glare", "pieces", "light"], pieces: null, baked: 0 },
  { k: "n", name: "n tick 950 the haze alone out", hide: [], pieces: "haze" },
  { k: "g", name: "g tick 950 the haze and the glare out", hide: ["glare"], pieces: "haze" },
  { k: "s", name: "s tick 950 world.smoke.sheets and world.smoke.threads out", hide: ["smoke"], pieces: null },
];
for (const tier of (process.argv[2] ?? "rough,film").split(",")) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: TAKE } });
  try {
    const loadTake = (args) => page.evaluate(async (a) => {
      const w = window, v = w.vrPoker;
      const made = await v.makeTake(a);
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      w.__fw = { scene };
    }, args);
    const draw = async (spec) => {
      const t = Date.now();
      const r = await page.evaluate(async ({ frame, spec }) => {
        const g = window.__fw, v = window.vrPoker, scene = g.scene;
        const is = { glare: (o) => o.name === "shop.flare.glare" && (o.isMesh || o.isSprite), pieces: (o) => o.name === "shop.flare.pieces" && o.isMesh, light: (o) => o.isLight && o.name === "world.light.flare", smoke: (o) => o.isMesh && (o.name === "world.smoke.sheets" || o.name === "world.smoke.threads") };
        const saved = []; const left = [];
        scene.traverse((o) => { for (const k of spec.hide) if (is[k](o)) { saved.push([o, o.layers.mask]); o.layers.mask = 0; left.push(o.name); } });
        let mesh = null, glares = 0, shapes = 0; scene.traverse((o) => { if (is.pieces(o)) { mesh = o; shapes++; } if (is.glare(o)) glares++; });
        const census = { haze: 0, puff: 0, pool: 0, bright: 0, n: 0, cut: 0, renders: 0, glares, shapes, hazeRows: [] };
        const kindOf = (geo, k) => { const kind = geo.getAttribute("aKind"), thin = geo.getAttribute("aThin"); const v4 = k * 4; if (thin.getX(v4) > 0.5) return "haze"; if (kind.getX(v4) > 0.5) return "puff"; if (kind.getZ(v4) > 0.5) return "pool"; return "bright"; };
        const bakedSeen = [], bakedWas = []; const was = scene.onBeforeRender; let rnd = null, keep = true, kept = null, keptOf = null;
        scene.onBeforeRender = function (...a) {
          census.renders++;
          if (!rnd) { rnd = a[0]; keep = rnd.info.autoReset; rnd.info.autoReset = false; rnd.info.reset(); }
          if (mesh) {
            const geo = mesh.geometry, n = Math.round(geo.drawRange.count / 6), colour = geo.getAttribute("aColor");
            if (census.n === 0) { census.n = n; for (let k = 0; k < n; k++) { const c = kindOf(geo, k); census[c]++; if (c === "haze" && census.hazeRows.length < 2) census.hazeRows.push([colour.getX(k * 4), colour.getY(k * 4), colour.getZ(k * 4), colour.getW(k * 4)].map((x) => x.toFixed(4)).join(" ")); } }
            if (spec.pieces) { if (!kept) { kept = colour.array.slice(); keptOf = colour; } let cut = 0; for (let k = 0; k < n; k++) if (kindOf(geo, k) === spec.pieces) { for (let c = 0; c < 4; c++) colour.setXYZW(k * 4 + c, 0, 0, 0, 0); cut++; } colour.needsUpdate = true; census.cut = cut; }
          }
          scene.traverse((o) => { if (o.name === "shop.flare.glare" && o.isSprite) census.glare = `${o.scale.x.toFixed(3)} m, opacity ${o.material.opacity.toFixed(4)}, seen ${o.visible}`; });
          if (spec.baked !== undefined) {
            scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { const u = m && m.uniforms && m.uniforms.uFlareLevel; if (u && !bakedSeen.includes(u)) { bakedSeen.push(u); bakedWas.push(u.value); } if (u) { if (u.value !== spec.baked) census.bakedSets = (census.bakedSets ?? 0) + 1; u.value = spec.baked; } } });
          }
          return was.apply(this, a);
        };
        // The renderer's count is set to nothing in the first render's hook (which runs before the renderer's own
        // reset) and left to add up over every render of the still.
        const url = await v.still("eyes", frame);
        if (rnd) { census.calls = rnd.info.render.calls; census.tris = rnd.info.render.triangles; rnd.info.autoReset = keep; }
        scene.onBeforeRender = was;
        if (kept) { keptOf.array.set(kept); keptOf.needsUpdate = true; }
        bakedSeen.forEach((u, i) => { u.value = bakedWas[i]; });
        for (const [o, m] of saved) o.layers.mask = m;
        const s = v.state();
        census.tick = s?.tick ?? null; census.lamp = window.vrPokerWorld?.room?.lamp ? `on ${window.vrPokerWorld.room.lamp.on} level ${Number(window.vrPokerWorld.room.lamp.level).toFixed(3)}` : (s?.room?.lamp ? `on ${s.room.lamp.on} level ${Number(s.room.lamp.level).toFixed(3)}` : "not read");
        census.flare = s?.shop?.flare ? JSON.stringify(s.shop.flare) : "no flare row";
        const im = new Image(); im.src = url; await im.decode();
        const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        const rgb = new Uint8Array(c.width * c.height * 3);
        for (let i = 0; i < c.width * c.height; i++) { rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; }
        let b = ""; for (let i = 0; i < rgb.length; i += 0x8000) b += String.fromCharCode(...rgb.subarray(i, i + 0x8000));
        return { w: c.width, h: c.height, b64: btoa(b), url: spec.keepPng ? url : null, left, census };
      }, { frame: (spec.tick ?? TICK) / PER, spec: { ...spec, keepPng: spec.k === "0" || spec.k === "t" } });
      const rgb = Buffer.from(r.b64, "base64");
      writeFileSync(`${OUT}/${MODE}.${tier}.${spec.k}.rgb`, rgb);
      if (r.url) writeFileSync(`${OUT}/${MODE}.${tier}.${spec.k}.png`, Buffer.from(r.url.split(",")[1], "base64"));
      const c = r.census;
      log(`DREW [${MODE}, ${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s, the draw ${((Date.now() - t) / 1000).toFixed(1)} s] ${spec.name}: ${r.w}x${r.h}, tick ${c.tick}; left out ${r.left.join(", ") || "no shape or light"}; shapes named shop.flare.pieces ${c.shapes}, named shop.flare.glare ${c.glares}; pieces in the shape ${c.n} (haze ${c.haze}, puffs ${c.puff}, pool ${c.pool}, glow core sparks ${c.bright}); pieces set to nothing ${c.cut}; the first two haze sheets' r g b a ${c.hazeRows.join(" | ") || "none"}; the glare ${c.glare ?? "not in the scene"}; the baked level set to 0 ${c.bakedSets ?? 0} times; renders ${c.renders}, the renderer's count over them ${c.calls} draws, ${c.tris} triangles; the lamp ${c.lamp}; the flare's row ${c.flare}`);
      return { spec, rgb, w: r.w, h: r.h, census: c };
    };
    await loadTake({ preset: TAKE, seed: cfg.seed });
    const reads = {};
    for (const spec of FLARE) await draw(spec);
    log(`KEPT [${tier}] in ${OUT}`);
  } finally {
    await close();
  }
}
log("DONE");
