// A frame of the engine's own night with a head file of Vince's given to the page in place of the tier's (lead's B2956 (3)).
// far_frame.sh copies this into the scratch worktree's pipeline/mouth and runs it there:
//   node pipeline/mouth/far_frame.mjs --tier film --head <file.glb> --seed 2 --tick 3998 --preset night.open --w 1280 --h 720
//        --from 0,1.25,0.898 --at 625,520 --fovs 13.3,70 --out <dir> [--shadows off]
// The page opens the preset's night with the seed and is stepped to the tick by the engine's own step: nothing of the men's
// state is set by hand and the line's sound and face files are the tree's. The eye stands at --from (the seat's) and is aimed
// so that the point the world's state names as Vince's mouth falls on the px --at of the first lens named (chosen so that
// the boxes of lip_crest_lit.json hold the mouth as they do on the laugh's still); the other lenses keep that aim.
// What the page says of Vince at the tick, and the aim, go to <dir>/<tier>.back.json.
// --shadows off (lead's B3447 (4) d, the print with the shadows off): the page's own drawer is taken as the page makes it (by
// the hook three.js gives its tools) and its shadow pass is turned off before the stills, so no light lays a shadow; nothing in
// the tree is touched, every light keeps its place, colour and strength. <tier>.back.json says "shadows": "off" and how many
// drawers were turned; the run stops if there was none or if a drawer's shadow pass stands on after a still.
// --cut flat | oneSided | twoSided (lead's B3575 (4), the cause cut by parts, one draw each): after the page stands at the
// tick the materials of every mesh of the node "head" under "vince_head" (the skin and the mouth's pieces, one mesh in a pair's file and one a colour in the paint's; not the eyeballs, not the toothpick) are changed in the page alone, no file of the tree is touched.
//   flat: after the page's own patch of the material, the light that leaves each px is set to the px's own paint (the file's
//     colour times its picture): no lamp, no shadow, no fill and no facing has a say on the head's mesh; the page's tone and
//     grade after that stay. The run stops if the shader's place for it was not found.
//   oneSided / twoSided: the material's side is set to three.js's front side or both sides (the shadow the mesh casts
//     follows by three.js's own rule for that side). <tier>.back.json says the side each material had before.
// The light's mouth box (mouthBox in src/world/lights.ts) is not a thing this tool turns: the back.json says how many lines
// of the tree's src/world/lights.ts name it (0 on the heads' commit b09bcdfe: that tree has none).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const nums = (t) => t.split(",").map(Number);
const tier = flag("tier", "film"); const HEAD = flag("head"); const seed = Number(flag("seed")); const tick = Number(flag("tick")); const OUT = resolve(flag("out"));
const shadows = flag("shadows", "on"); const cut = flag("cut", "none"); const W = Number(flag("w", "1280")); const H = Number(flag("h", "720")); const from = nums(flag("from")); const at = nums(flag("at")); const fovs = nums(flag("fovs"));
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Where a point falls in the picture of an eye at `from` aimed at `aim`, upright lens `fov` degrees. */
const px = (p, aim, fov) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
/** The aim that lays the point on the px wanted. */
const aimFor = (p, want, fov) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim, fov); const D = Math.hypot(...sub(p, from)); const k = (Math.tan((fov * Math.PI) / 360) * D) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - want[0]) * k - u[j] * (got[1] - want[1]) * k); } return aim; };
mkdirSync(OUT, { recursive: true });
const { page, close } = await openPage({ width: W, height: H, tier, seed, query: { preset: flag("preset", "night.open") } });
try {
  if (!["none", "flat", "oneSided", "twoSided"].includes(cut)) throw new Error("--cut is flat, oneSided or twoSided");
  if (shadows === "off" || cut !== "none") await page.addInitScript(() => {
    const seen = []; window.__farFrameRenderers = seen; window.__farFrameLast = null; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
    t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; seen.push(o); const draw = o.render;
      o.render = function (s, c) { if (s && s.isScene && s.getObjectByName("vince_head")) window.__farFrameLast = s; return draw.call(this, s, c); }; });
  });
  const body = readFileSync(resolve(HEAD));
  await page.route(`**/vince-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const back = await page.evaluate((tick) => {
    const start = window.vrPoker.state().tick; window.vrPoker.step(tick - start);
    const w = window.vrPoker.state(); const m = w.men.Vince;
    return { startedAtTick: start, tick: w.tick, seed: w.seed, lineId: m.lineId, lastLineId: m.lastLineId ?? null, lineSince: m.lineSince, lineUntil: m.lineUntil, action: m.action, actionSince: m.actionSince, actionUntil: m.actionUntil, lookAt: m.lookAt, mouth: m.mouth, head: m.head, speaking: w.talk.speaking.map((l) => ({ lineId: l.lineId, speaker: l.speaker, what: l.what, startTick: l.startTick, endTick: l.endTick })) };
  }, tick);
  const aim = aimFor(back.mouth, at, fovs[0]).map((v) => Math.round(v * 1e5) / 1e5);
  Object.assign(back, { shadows, eye: from, aim, mouthPointFallsAtPx: Object.fromEntries(fovs.map((f) => [String(f), px(back.mouth, aim, f).map((v) => Math.round(v * 10) / 10)])) });
  if (shadows === "off") {
    back.drawersWithTheShadowPassTurnedOff = await page.evaluate(() => { const r = window.__farFrameRenderers || []; for (const x of r) { x.shadowMap.enabled = false; x.shadowMap.needsUpdate = true; } return r.length; });
    if (!back.drawersWithTheShadowPassTurnedOff) throw new Error("the page gave no drawer to turn the shadow pass off on");
  }
  back.cut = cut; back.linesOfTheTreesLightsThatNameAMouthBox = readFileSync("src/world/lights.ts", "utf8").split("\n").filter((l) => /mouthBox/i.test(l)).length;
  if (cut !== "none") {
    await page.evaluate((c) => { window.vrPoker.setCamera(c.from, c.aim, c.fov); window.vrPoker.still("eyes"); }, { from, aim, fov: fovs[0] });
    back.cutLaid = await page.evaluate((cut) => {
      const scene = window.__farFrameLast; if (!scene) throw new Error("no draw held the node vince_head");
      const hn = scene.getObjectByName("vince_head").getObjectByName("head"); const meshes = []; const notIts = new Set(); hn.traverse((o) => { if (/^(eyeball_|toothpick)/.test(o.name)) o.traverse((q) => notIts.add(q)); }); hn.traverse((o) => { if (o.isMesh && !notIts.has(o)) meshes.push(o); });
      window.__farFrameCut = { hits: 0, miss: 0 }; const done = new Set(); const rows = [];
      for (const me of meshes) for (const m of [].concat(me.material)) {
        if (done.has(m)) continue; done.add(m); const row = { mesh: me.name, material: m.name, type: m.type, sideBefore: m.side, patchedByThePage: typeof m.onBeforeCompile === "function" && m.onBeforeCompile.toString().length > 40 };
        if (cut === "oneSided") m.side = 0; else if (cut === "twoSided") m.side = 2;
        else { const was = m.onBeforeCompile; const key = m.customProgramCacheKey;
          m.onBeforeCompile = function (shader, r) { if (was) was.call(this, shader, r); const A = "#include <opaque_fragment>";
            if (shader.fragmentShader.includes(A)) { shader.fragmentShader = shader.fragmentShader.replace(A, "outgoingLight = diffuseColor.rgb;\n" + A); window.__farFrameCut.hits++; } else window.__farFrameCut.miss++; };
          m.customProgramCacheKey = function () { return (key ? key.call(this) : "") + "|farFrameFlat"; }; }
        row.sideAfter = m.side; m.needsUpdate = true; rows.push(row); }
      return { meshes: meshes.length, materials: rows, sides: "three.js: 0 front, 1 back, 2 both" };
    }, cut);
    if (!back.cutLaid.materials.length) throw new Error("the node head holds no material");
  }
  writeFileSync(`${OUT}/${tier}.back.json`, JSON.stringify(back, null, 1));
  for (const fov of fovs) {
    const url = await page.evaluate((c) => { window.vrPoker.setCamera(c.from, c.aim, c.fov); return window.vrPoker.still("eyes"); }, { from, aim, fov });
    const file = `${OUT}/vince_${tier}_cam${fov}.png`; writeFileSync(file, pngOf(url)); console.log(file);
    if (shadows === "off" && await page.evaluate(() => window.__farFrameRenderers.some((x) => x.shadowMap.enabled))) throw new Error("a drawer's shadow pass stands on after the still");
  }
  if (cut === "flat") { back.flatShaders = await page.evaluate(() => window.__farFrameCut); writeFileSync(`${OUT}/${tier}.back.json`, JSON.stringify(back, null, 1)); if (!back.flatShaders.hits || back.flatShaders.miss) throw new Error("the flat light was not laid in every shader of the head: " + JSON.stringify(back.flatShaders)); }
  console.log(JSON.stringify(back));
} finally {
  await close();
}
