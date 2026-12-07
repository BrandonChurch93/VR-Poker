// B2444 (1): what the seconds of one film still are made of. One page, one take, one frame; only numbers leave
// the page and no picture is written. No file of the tree is changed: every switch is set on the page's own
// objects and put back.
// First line: the renderer's name as the browser reports it (WEBGL_debug_renderer_info).
// Two ways, so one can be held against the other:
//  (a) by parts, in one still: the renderer's own `render` and its shadow map's own `render` are wrapped, and
//      after each part `gl.finish()` is called so the part's drawing is done before the clock is read. Each
//      light's map is timed from its shadow's own `updateMatrices` (called once at the start of that light's
//      pass) to the next. The canvas's `toDataURL` (the PNG) is timed too. What is left of the still is the
//      page's own work between the draws (every system's draw() for every sample, the paint, the counts).
//      Whether finish() waits is read from the last readPixels of the still: if the parts' sum is the still
//      and that readPixels takes next to nothing, it waited.
//  (b) by leaving out, a whole still each, no hook inside the still: as it is; the maps not drawn again
//      (shadowMap.autoUpdate false: the old maps are still read by every px); no light casts (castShadow held
//      false on each casting light, so no map is drawn and no px reads one; read twice, since the first still
//      makes new programs); the post off (the renderer's draws of the sampler's own quad scene are skipped: the
//      16 sums and the grade); then the same at half the size and at a quarter (vrPoker.setFormat).
//   node <this> [--tier film] [--preset hand.whole] [--frame 1500] [--size 1280x720] [--view room.v1] --out file.json
import { resolve } from "node:path";
import { writeFileSync, appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frame = Number(a.flag("frame", "1500"));
const seed = Number(a.flag("seed", String(cfg.seed)));
const out = resolve(a.flag("out", "out/work/still_parts.json"));
// --sync finish | read: how a part's drawing is made to end before the clock is read. `read` reads one px of the
// framebuffer bound at that moment in the format the browser names for it; an error of it is counted.
const syncBy = a.flag("sync", "finish");
// --only-parts: the still by parts at each size and nothing else.
const onlyParts = process.argv.includes("--only-parts");
// --own-only: with --only-parts, at the first size alone: one more still by parts in which each man's top light's
// map holds his own head and body and nothing else (every other shape left out of that map in its own shadow
// hooks, the draw range set past its end and put back, as caster_maps.mjs does it), then the still by parts as
// it is once more. So the seconds of each top map with and without the others are read on the same page.
const ownOnly = process.argv.includes("--own-only");
const { page, close } = await openPage({ width, height, tier, seed, query: { preset } });
try {
  const t0 = Date.now();
  await page.exposeFunction("stillPartsLine", (line, url) => {
    if (url) line.sha256 = createHash("sha256").update(Buffer.from(url.slice(url.indexOf(",") + 1), "base64")).digest("hex");
    console.log(JSON.stringify(line));
    appendFileSync(out + ".lines", JSON.stringify(line) + "\n");
  });
  const got = await page.evaluate(async ({ seed, PRESET, view, frame, width, height, syncBy, onlyParts, ownOnly }) => {
    const v = window.vrPoker;
    if (v.ready) await v.ready;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    let renderer = null;
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) { renderer ??= given[0]; return sceneBefore.apply(this, given); };
    const lines = [];
    const say = async (line, url) => { lines.push(line); await window.stillPartsLine(line, url); };
    const r1 = (x) => Math.round(x * 10) / 10;
    // The first still: it meets the renderer and makes the programs.
    let t1 = performance.now();
    const urlW = v.still(view, frame);
    const msW = performance.now() - t1;
    scene.onBeforeRender = sceneBefore;
    if (!renderer) return { error: "the scene's hook was not called" };
    const gl = renderer.getContext();
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = {
      renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null,
      vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null,
      rendererMasked: gl.getParameter(gl.RENDERER), version: gl.getParameter(gl.VERSION), shading: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      cores: navigator.hardwareConcurrency, agent: navigator.userAgent,
    };
    await say({ what: "the renderer's name", ...name });
    const casting = []; let transmissive = 0, shapes = 0;
    scene.traverse((o) => {
      if (o.isLight && o.castShadow && o.shadow) casting.push(o);
      if (o.isMesh && o.visible) { shapes++; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.transmission > 0) { transmissive++; break; } }
    });
    const lightLine = (l) => ({ name: l.name || l.type, map: l.shadow.mapSize.x, type: l.type });
    await say({ what: "first still (makes the programs)", size: `${width}x${height}`, ms: Math.round(msW), stats: v.stats(), castingLights: casting.map(lightLine), shapesSeen: shapes, shapesWithTransmission: transmissive, shadowType: renderer.shadowMap.type }, urlW);
    // The canvas's PNG, timed in every still from here on.
    const canvas = renderer.domElement; let pngMs = 0;
    canvas.toDataURL = function (...given) { const t = performance.now(); const u = HTMLCanvasElement.prototype.toDataURL.apply(this, given); pngMs += performance.now() - t; return u; };
    const whole = async (what, size, extra = {}) => {
      pngMs = 0;
      const t = performance.now();
      const url = v.still(view, frame);
      const ms = performance.now() - t;
      const s = v.stats();
      const line = { what, size, ms: Math.round(ms), pngMs: r1(pngMs), draws: s.calls, triangles: s.triangles, samples: s.samples, ...extra };
      await say(line, url);
      return { ms, url, line };
    };
    // (a) by parts, in one still.
    const parts = async (what, size) => {
      const sm = renderer.shadowMap; const smRender = sm.render; const rRender = renderer.render; const glRead = gl.readPixels;
      const calls = []; let cur = null, readMs = 0, reads = 0, syncs = 0; const syncErrors = {}; const formats = {};
      const f32 = new Float32Array(4), u16 = new Uint16Array(4), u8 = new Uint8Array(4), u32 = new Uint32Array(4);
      const finish = () => {
        if (syncBy !== "read") { gl.finish(); return; }
        const f = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT), ty = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);
        const buf = ty === gl.FLOAT ? f32 : ty === gl.HALF_FLOAT || ty === gl.UNSIGNED_SHORT ? u16 : ty === gl.UNSIGNED_INT ? u32 : u8;
        glRead.call(gl, 0, 0, 1, 1, f, ty, buf); syncs++;
        const k = `${f}/${ty}`; formats[k] = (formats[k] ?? 0) + 1;
        const e = gl.getError(); if (e) syncErrors[e] = (syncErrors[e] ?? 0) + 1;
      };
      const lightOf = new Map(); const undo = [];
      const close = () => { if (cur && cur.open) { finish(); const n = performance.now(); cur.byLight[cur.open] = (cur.byLight[cur.open] ?? 0) + (n - cur.mark); cur.passes++; cur.open = null; cur.mark = n; } };
      for (const l of casting) {
        const sh = l.shadow; const had = Object.prototype.hasOwnProperty.call(sh, "updateMatrices"); const u0 = sh.updateMatrices;
        sh.updateMatrices = function (...given) { if (cur) { close(); finish(); cur.mark = performance.now(); cur.open = l.name || l.type; } return u0.apply(this, given); };
        undo.push(() => { if (had) sh.updateMatrices = u0; else delete sh.updateMatrices; });
      }
      sm.render = function (...given) {
        if (!cur) return smRender.apply(this, given);
        finish(); const t = performance.now(); cur.mark = t;
        const r = smRender.apply(this, given);
        close(); finish();
        cur.shadowMs += performance.now() - t;
        return r;
      };
      renderer.render = function (sc, cam) {
        finish();
        const t = performance.now();
        cur = { game: sc === scene, shadowMs: 0, byLight: {}, passes: 0, open: null, mark: t };
        const r = rRender.call(this, sc, cam);
        finish();
        cur.ms = performance.now() - t;
        calls.push(cur); cur = null;
        return r;
      };
      gl.readPixels = function (...given) { const t = performance.now(); const r = glRead.apply(this, given); readMs += performance.now() - t; reads++; return r; };
      pngMs = 0;
      const t = performance.now();
      const url = v.still(view, frame);
      const ms = performance.now() - t;
      const s = v.stats();
      sm.render = smRender; renderer.render = rRender; delete gl.readPixels; for (const u of undo) u();
      const game = calls.filter((c) => c.game), quads = calls.filter((c) => !c.game);
      const sum = (list, f) => list.reduce((n, c) => n + f(c), 0);
      const shadowMs = sum(game, (c) => c.shadowMs), gameMs = sum(game, (c) => c.ms), quadMs = sum(quads, (c) => c.ms);
      const byLight = {}; for (const c of game) for (const [k, x] of Object.entries(c.byLight)) byLight[k] = (byLight[k] ?? 0) + x;
      const share = (x) => r1((100 * x) / ms);
      const sorted = (list) => [...list].sort((p, q) => p - q);
      const spread = (list) => { const q = sorted(list); return q.length ? { least: r1(q[0]), middle: r1(q[Math.floor(q.length / 2)]), most: r1(q[q.length - 1]) } : null; };
      const line = {
        what, size, syncBy, syncs, syncErrors, syncFormats: formats, ms: Math.round(ms), draws: s.calls, triangles: s.triangles, samples: s.samples,
        passesOfTheGame: game.length, shadowMapPasses: sum(game, (c) => c.passes), quadDraws: quads.length,
        parts: {
          shadowMaps: { ms: Math.round(shadowMs), share: share(shadowMs), byLight: Object.fromEntries(Object.entries(byLight).map(([k, x]) => [k, { ms: Math.round(x), share: share(x) }])) },
          picturePasses: { ms: Math.round(gameMs - shadowMs), share: share(gameMs - shadowMs) },
          post: { ms: Math.round(quadMs), share: share(quadMs), each: quads.map((c) => r1(c.ms)) },
          png: { ms: r1(pngMs), share: share(pngMs) },
          lastReadPixels: { ms: r1(readMs), reads, share: share(readMs) },
          thePagesOwnWorkBetween: { ms: Math.round(ms - gameMs - quadMs - pngMs - readMs), share: share(ms - gameMs - quadMs - pngMs - readMs) },
        },
        aPassOfTheGame: spread(game.map((c) => c.ms)), itsShadowMaps: spread(game.map((c) => c.shadowMs)), itsPicture: spread(game.map((c) => c.ms - c.shadowMs)),
        eachPassMs: game.map((c) => Math.round(c.ms)),
      };
      await say(line, url);
      return { ms, url, line };
    };
    const sizeNow = `${width}x${height}`;
    const A = await whole("as it is", sizeNow);
    const P = await parts(`by parts (${syncBy} after each part)`, sizeNow);
    if (onlyParts && ownOnly) {
      const path = (o) => { const q = []; for (let x = o; x && x !== scene; x = x.parent) q.unshift(x.name || x.type); return q.join("/"); };
      const whoOf = new Map(); for (const l of casting) { const m = /man-top-(\w+)/.exec(l.name || ""); if (m) whoOf.set(l.shadow.camera, m[1]); }
      let on = false, left = 0; const undo = [];
      scene.traverse((o) => {
        if (!(o.isMesh || o.isPoints || o.isLine)) return;
        const pth = path(o);
        const hadB = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), b0 = o.onBeforeShadow;
        const hadA = Object.prototype.hasOwnProperty.call(o, "onAfterShadow"), a0 = o.onAfterShadow;
        let kept = null;
        o.onBeforeShadow = function (...given) {
          const given0 = b0.apply(this, given);
          const who = on ? whoOf.get(given[3]) : undefined;
          if (who && !pth.includes(`${who}.built/`)) {
            const g = given[4] ?? o.geometry; kept = [g, g.drawRange.start, g.drawRange.count];
            g.setDrawRange((g.index ? g.index.count : g.attributes.position.count) + 3, 0); left++;
          }
          return given0;
        };
        o.onAfterShadow = function (...given) { if (kept) { kept[0].setDrawRange(kept[1], kept[2]); kept = null; } return a0.apply(this, given); };
        undo.push(() => { if (hadB) o.onBeforeShadow = b0; else delete o.onBeforeShadow; if (hadA) o.onAfterShadow = a0; else delete o.onAfterShadow; });
      });
      const P0 = await parts(`by parts (${syncBy} after each part), the hooks on and leaving nothing out`, sizeNow);
      on = true; left = 0;
      const L = await parts(`by parts (${syncBy} after each part), each top map holding its own man's head and body only`, sizeNow);
      const leftOut = left;
      const L2 = await parts(`by parts (${syncBy} after each part), each top map holding its own man's head and body only, again`, sizeNow);
      on = false;
      const P2 = await parts(`by parts (${syncBy} after each part), the hooks on and leaving nothing out, again`, sizeNow);
      for (const u of undo) u();
      delete canvas.toDataURL;
      return { name, lines, sizes: [], leftOutDraws: leftOut, sameBytes: { partsAsA: P.url === A.url, hooksOnAsA: P0.url === A.url, ownOnlyAsA: L.url === A.url, ownOnlyAgainAsA: L2.url === A.url, againAsA: P2.url === A.url, firstAsA: urlW === A.url } };
    }
    if (onlyParts) {
      const sizes = [];
      for (const [w, h] of [[width / 2, height / 2], [width / 4, height / 4]]) {
        const f = v.setFormat(w, h); const sz = `${f.width}x${f.height}`;
        const first = await whole("as it is, first at this size", sz);
        const p = await parts(`by parts (${syncBy} after each part)`, sz);
        sizes.push({ size: sz, firstMs: Math.round(first.ms), partsMs: Math.round(p.ms) });
      }
      v.setFormat(width, height);
      delete canvas.toDataURL;
      return { name, lines, sizes, sameBytes: { partsAsA: P.url === A.url, firstAsA: urlW === A.url } };
    }
    // (b) by leaving out.
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
    const S1 = await whole("the maps not drawn again (old maps still read)", sizeNow);
    renderer.shadowMap.autoUpdate = true;
    const hold = (off) => { for (const l of casting) { if (off) Object.defineProperty(l, "castShadow", { get: () => false, set: () => {}, configurable: true, enumerable: true }); else { delete l.castShadow; l.castShadow = true; } } };
    hold(true);
    const S2a = await whole("no light casts, first (makes new programs)", sizeNow);
    const S2 = await whole("no light casts, second", sizeNow);
    hold(false);
    const rRender = renderer.render; let skipped = 0;
    renderer.render = function (sc, cam) { if (sc !== scene) { skipped++; return undefined; } return rRender.call(this, sc, cam); };
    const N = await whole("the post off (the 16 sums and the grade not drawn)", sizeNow);
    renderer.render = rRender;
    const back = await whole("as it is, again (first after the switches; may make programs)", sizeNow, { quadDrawsSkippedBefore: skipped });
    const A2 = await whole("as it is, again", sizeNow);
    // Half and a quarter.
    const sizes = [];
    for (const [w, h] of [[width / 2, height / 2], [width / 4, height / 4]]) {
      const f = v.setFormat(w, h); const sz = `${f.width}x${f.height}`;
      const first = await whole("as it is, first at this size", sz);
      const second = await whole("as it is", sz);
      const p = await parts(`by parts (${syncBy} after each part)`, sz);
      renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
      const s1 = await whole("the maps not drawn again (old maps still read)", sz);
      renderer.shadowMap.autoUpdate = true;
      sizes.push({ size: sz, firstMs: Math.round(first.ms), ms: Math.round(second.ms), partsMs: Math.round(p.ms), mapsNotDrawnMs: Math.round(s1.ms) });
    }
    v.setFormat(width, height);
    const end = await whole("as it is, at the end", sizeNow);
    delete canvas.toDataURL;
    return {
      name, lines, sizes,
      sameBytes: { partsAsA: P.url === A.url, againAsA: A2.url === A.url, endAsA: end.url === A.url, firstAsA: urlW === A.url, postOffAsA: N.url === A.url, mapsNotDrawnAsA: S1.url === A.url, noCastAsA: S2.url === A.url, backAsA: back.url === A.url, noCastFirstAsSecond: S2a.url === S2.url },
    };
  }, { seed, PRESET: preset, view, frame, width, height, syncBy, onlyParts, ownOnly });
  if (got.error) throw new Error(got.error);
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frame, seed };
  writeFileSync(out, JSON.stringify(got, null, 1));
  console.log(JSON.stringify({ done: true, ms: got.ms, sameBytes: got.sameBytes, sizes: got.sizes }));
} finally { await close(); }
