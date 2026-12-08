// (B3787 (a): --headpo <factors>: the offset by slope on the head's own material, no part, no new draw, one still a factor; --also <lens,...>: every still at those lenses too, same aim.)
// far_why.mjs: far_frame_man.mjs with the prints and the one-change draws of B3746 (3): the switches of the head's material as the page compiled it; --alpha1; --samples0; --split <skin's triangles>,<all triangles> [--polyoffsets 0,1,2] (B3776).
// far_frame_man.mjs: far_frame.mjs with --man Vince|Sal|Donnie (B3571 (5): the row for all three men); the rest as below.
// A frame of the engine's own night with a head file of Vince's given to the page in place of the tier's (lead's B2956 (3)).
// far_frame.sh copies this into the scratch worktree's pipeline/mouth and runs it there:
//   node pipeline/mouth/far_frame.mjs --tier film --head <file.glb> --seed 2 --tick 3998 --preset night.open --w 1280 --h 720
//        --from 0,1.25,0.898 --at 625,520 --fovs 13.3,70 --out <dir>
// The page opens the preset's night with the seed and is stepped to the tick by the engine's own step: nothing of the men's
// state is set by hand and the line's sound and face files are the tree's. The eye stands at --from (the seat's) and is aimed
// so that the point the world's state names as Vince's mouth falls on the px --at of the first lens named (chosen so that
// the boxes of lip_crest_lit.json hold the mouth as they do on the laugh's still); the other lenses keep that aim.
// What the page says of Vince at the tick, and the aim, go to <dir>/<tier>.back.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const nums = (t) => t.split(",").map(Number);
const MAN = flag("man", "Vince"); const man = MAN.toLowerCase(); const tier = flag("tier", "film"); const HEAD = flag("head"); const seed = Number(flag("seed")); const tick = Number(flag("tick")); const OUT = resolve(flag("out"));
const W = Number(flag("w", "1280")); const H = Number(flag("h", "720")); const from = nums(flag("from")); const at = nums(flag("at")); const fovs = nums(flag("fovs"));
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Where a point falls in the picture of an eye at `from` aimed at `aim`, upright lens `fov` degrees. */
const px = (p, aim, fov) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
/** The aim that lays the point on the px wanted. */
const aimFor = (p, want, fov) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim, fov); const D = Math.hypot(...sub(p, from)); const k = (Math.tan((fov * Math.PI) / 360) * D) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - want[0]) * k - u[j] * (got[1] - want[1]) * k); } return aim; };
mkdirSync(OUT, { recursive: true });
const { page, close } = await openPage({ width: W, height: H, tier, seed, query: { preset: flag("preset", "night.open") } });
try {
  const body = readFileSync(resolve(HEAD));
  await page.route(`**/${man}-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  // B3746 (3): before the page's own scripts run, a listener for three's own 'observe' events (every Scene and the renderer say themselves to
  // __THREE_DEVTOOLS__ when they are made), so that the page's materials can be read; and, with --samples0, the page's 4-sample target is made with 0.
  await page.addInitScript((s0) => { window.__seen = []; const t = new EventTarget(); t.addEventListener("observe", (e) => window.__seen.push(e.detail)); window.__THREE_DEVTOOLS__ = t;
    window.__rbs = []; const o = WebGL2RenderingContext.prototype.renderbufferStorageMultisample; WebGL2RenderingContext.prototype.renderbufferStorageMultisample = function (tg, n, f, w, h) { window.__rbs.push([n, f, w, h]); return o.call(this, tg, s0 ? 0 : n, f, w, h); }; }, argv.includes("--samples0"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const back = await page.evaluate(({ tick, MAN }) => {
    const start = window.vrPoker.state().tick; window.vrPoker.step(tick - start);
    const w = window.vrPoker.state(); const m = w.men[MAN];
    return { startedAtTick: start, tick: w.tick, seed: w.seed, lineId: m.lineId, lastLineId: m.lastLineId ?? null, lineSince: m.lineSince, lineUntil: m.lineUntil, action: m.action, actionSince: m.actionSince, actionUntil: m.actionUntil, lookAt: m.lookAt, mouth: m.mouth, head: m.head, speaking: w.talk.speaking.map((l) => ({ lineId: l.lineId, speaker: l.speaker, what: l.what, startTick: l.startTick, endTick: l.endTick })) };
  }, { tick, MAN });
  const aim = aimFor(back.mouth, at, fovs[0]).map((v) => Math.round(v * 1e5) / 1e5);
  Object.assign(back, { eye: from, aim, mouthPointFallsAtPx: Object.fromEntries(fovs.map((f) => [String(f), px(back.mouth, aim, f).map((v) => Math.round(v * 10) / 10)])) });
  writeFileSync(`${OUT}/${tier}.back.json`, JSON.stringify(back, null, 1));
  const shot = async (tag) => { const url = await page.evaluate((c) => { window.vrPoker.setCamera(c.from, c.aim, c.fov); return window.vrPoker.still("eyes"); }, { from, aim, fov: fovs[0] });
    const file = `${OUT}/${man}_${tier}_cam${fovs[0]}_${tag}.png`; writeFileSync(file, pngOf(url)); console.log(file);
    for (const fv of flag("also") ? nums(flag("also")) : []) { const u2 = await page.evaluate((c) => { window.vrPoker.setCamera(c.from, c.aim, c.fov); return window.vrPoker.still("eyes"); }, { from, aim, fov: fv }); const f2 = `${OUT}/${man}_${tier}_cam${fv}_${tag}.png`; writeFileSync(f2, pngOf(u2)); console.log(f2); } };
  await shot(argv.includes("--samples0") ? "samples0" : "base");
  // the switches of every drawn thing that carries the head's _part mark, as the page holds them and as its program was compiled
  const sw = await page.evaluate(() => { const out = []; const rend = window.__seen.find((x) => x && x.isWebGLRenderer); const gl = rend ? rend.getContext() : null;
    for (const sc of window.__seen.filter((x) => x && x.isScene)) sc.traverse((m) => { if (!m.isMesh || !m.geometry || !m.geometry.attributes) return; const at = Object.keys(m.geometry.attributes); if (!at.some((k) => k.toLowerCase() === "_part")) return;
      let vis = true; const names = []; for (let p = m; p; p = p.parent) { vis = vis && p.visible; names.push(p.name || p.type); }
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) { const pp = rend ? rend.properties.get(mat) : null; const prog = pp && pp.currentProgram ? pp.currentProgram : null; let defs = null;
        if (prog && gl) { const src = gl.getShaderSource(prog.fragmentShader) || ""; defs = { ALPHA_TO_COVERAGE: /#define ALPHA_TO_COVERAGE/.test(src), USE_ALPHAHASH: /#define USE_ALPHAHASH/.test(src), USE_ALPHATEST: /#define USE_ALPHATEST/.test(src), ALPHATEST: /#define ALPHATEST/.test(src), OPAQUE: /#define OPAQUE/.test(src), USE_MAP: /#define USE_MAP\b/.test(src), USE_ALPHAMAP: /#define USE_ALPHAMAP/.test(src), USE_COLOR: /#define USE_COLOR\b/.test(src), USE_COLOR_ALPHA: /#define USE_COLOR_ALPHA/.test(src), wordDiscardInTheText: /\bdiscard\b/.test(src.split("void main")[1] || ""), wordFragDepthInTheText: /gl_FragDepth\s*=/.test(src), USE_LOGDEPTHBUF: /#define USE_LOGDEPTHBUF/.test(src), USE_LOGARITHMIC_DEPTH_BUFFER: /#define USE_LOGARITHMIC_DEPTH_BUFFER/.test(src), NUM_CLIPPING_PLANES: (src.match(/#define NUM_CLIPPING_PLANES (\d+)/) || [])[1] || null, UNION_CLIPPING_PLANES: (src.match(/#define UNION_CLIPPING_PLANES (\d+)/) || [])[1] || null, lastLines: src.trim().split("\n").slice(-4).join(" | ").slice(0, 300) }; }
        out.push({ path: names.slice(0, 5).join(" < "), visibleWithParents: vis, renderOrder: m.renderOrder, skinned: !!m.isSkinnedMesh, attributes: at.join(","), indexCount: m.geometry.index ? m.geometry.index.count : null, groups: m.geometry.groups.length, drawRange: [m.geometry.drawRange.start, m.geometry.drawRange.count],
          material: { type: mat.type, name: mat.name, alphaToCoverage: mat.alphaToCoverage, alphaTest: mat.alphaTest, alphaHash: mat.alphaHash, transparent: mat.transparent, opacity: mat.opacity, depthWrite: mat.depthWrite, depthTest: mat.depthTest, depthFunc: mat.depthFunc, side: mat.side, colorWrite: mat.colorWrite, vertexColors: mat.vertexColors, blending: mat.blending, premultipliedAlpha: mat.premultipliedAlpha, polygonOffset: mat.polygonOffset, map: mat.map ? { format: mat.map.format, w: mat.map.image && mat.map.image.width, h: mat.map.image && mat.map.image.height, premultiplyAlpha: mat.map.premultiplyAlpha } : null, alphaMap: !!mat.alphaMap, ownOnBeforeCompile: String(mat.onBeforeCompile).length > 30 }, compiled: defs }); } });
    return { scenes: window.__seen.filter((x) => x && x.isScene).length, renderer: !!rend, multisampleStoresAskedOfGL: window.__rbs, things: out }; });
  writeFileSync(`${OUT}/switches.json`, JSON.stringify(sw, null, 1)); console.log(JSON.stringify(sw));
  if (argv.includes("--alpha1")) { // one change: the alpha of every such material's last written colour is 1 (and alphaToCoverage off if it was on)
    const did = await page.evaluate(() => { let n = 0; for (const sc of window.__seen.filter((x) => x && x.isScene)) sc.traverse((m) => { if (!m.isMesh || !m.geometry || !Object.keys(m.geometry.attributes || {}).some((k) => k.toLowerCase() === "_part")) return;
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) { if (mat.__a1) continue; mat.__a1 = true; n++; mat.alphaToCoverage = false; const was = mat.onBeforeCompile;
        mat.onBeforeCompile = function (sh, r) { was.call(this, sh, r); const i = sh.fragmentShader.lastIndexOf("}"); sh.fragmentShader = sh.fragmentShader.slice(0, i) + "\n\tgl_FragColor.a = 1.0;\n}" + sh.fragmentShader.slice(i + 1); };
        const key = mat.customProgramCacheKey; mat.customProgramCacheKey = function () { return key.call(this) + "|alpha1"; }; mat.needsUpdate = true; } }); return n; });
    console.log(`alpha1: ${did} materials changed`); await shot("alpha1");
    const after = await page.evaluate(() => { const rend = window.__seen.find((x) => x && x.isWebGLRenderer); const gl = rend.getContext(); const out = []; for (const sc of window.__seen.filter((x) => x && x.isScene)) sc.traverse((m) => { if (!m.isMesh || !m.geometry || !Object.keys(m.geometry.attributes || {}).some((k) => k.toLowerCase() === "_part")) return; for (const mat of Array.isArray(m.material) ? m.material : [m.material]) { const pp = rend.properties.get(mat); const src = pp && pp.currentProgram ? gl.getShaderSource(pp.currentProgram.fragmentShader) : ""; out.push(src.trim().split("\n").slice(-3).join(" | ").slice(0, 200)); } }); return out; });
    console.log("alpha1: the compiled last lines now: " + JSON.stringify(after));
  }
  if (flag("split")) { // B3776: the head's one draw parted in two by index range (skin's triangles first, pieceafter.py's order), the second range with a copy of the material; then that copy's polygonOffset by slope, one factor a still
    const [skinT, totT] = nums(flag("split"));
    for (const f of nums(flag("polyoffsets", "0,1,2"))) { const did = await page.evaluate(({ skinT, totT, f }) => { const out = []; for (const sc of window.__seen.filter((x) => x && x.isScene)) sc.traverse((m) => { if (!m.isMesh || !m.geometry || !m.geometry.index || m.geometry.index.count !== totT * 3 || !Object.keys(m.geometry.attributes).some((k) => k.toLowerCase() === "_part")) return;
        if (!Array.isArray(m.material)) { const a = m.material; const b = a.clone(); b.onBeforeCompile = a.onBeforeCompile; b.customProgramCacheKey = a.customProgramCacheKey; b.userData = a.userData; b.name = a.name + "|piece"; m.geometry.clearGroups(); m.geometry.addGroup(0, skinT * 3, 0); m.geometry.addGroup(skinT * 3, (totT - skinT) * 3, 1); m.material = [a, b]; }
        const b = m.material[1]; b.polygonOffset = f !== 0; b.polygonOffsetFactor = f; b.polygonOffsetUnits = 0; out.push({ mesh: m.name, materials: m.material.map((x) => `${x.type} ${x.name} polygonOffset ${x.polygonOffset} factor ${x.polygonOffsetFactor} units ${x.polygonOffsetUnits}`), groups: m.geometry.groups }); }); return out; }, { skinT, totT, f });
      console.log(`split po${f}: ` + JSON.stringify(did)); await shot(`split_po${f}`); }
  }
  if (flag("headpo")) { // B3787 (a): no new draw: the offset by slope on the head's own material(s) as the page holds them (every drawn thing with the _part mark), units 0, one factor a still
    for (const f of nums(flag("headpo"))) { const did = await page.evaluate(({ f }) => { const out = []; for (const sc of window.__seen.filter((x) => x && x.isScene)) sc.traverse((m) => { if (!m.isMesh || m.name !== "head" || !m.geometry || !Object.keys(m.geometry.attributes).some((k) => k.toLowerCase() === "_part")) return; // the hands carry a _part mark too: the heads alone, all three men's
        for (const x of Array.isArray(m.material) ? m.material : [m.material]) { x.polygonOffset = f !== 0; x.polygonOffsetFactor = f; x.polygonOffsetUnits = 0; out.push({ mesh: m.name, material: `${x.type} ${x.name} polygonOffset ${x.polygonOffset} factor ${x.polygonOffsetFactor} units ${x.polygonOffsetUnits}`, groups: m.geometry.groups.length, triangles: m.geometry.index ? m.geometry.index.count / 3 : null }); } }); return out; }, { f });
      console.log(`headpo${f}: ` + JSON.stringify(did)); await shot(`headpo${f}`); }
  }
  console.log(JSON.stringify(back));
} finally {
  await close();
}
