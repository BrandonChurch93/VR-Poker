// laugh_cut.mjs: the close still of Vince's rest or laugh, as the mouth's builder's proofb29.mjs lays it, with the
// light's parts switched one at a time (lead's B4738 (3), B4776). A scratch tool of the head's builder: it is copied
// into a scratch worktree of the game (pipeline/mouth/laugh_cut.mjs) and run there; no file of the game is changed.
//
//   node pipeline/mouth/laugh_cut.mjs --tier film|rough --head <glb> --faces laugh[,rest] --line C6.21
//        --preset hand.before-draw --w 1280 --h 720 --cam fromX,fromY,fromZ,aimX,aimY,aimZ,fov --out <folder>
//        [--shadows on|off] [--cut none|flat] [--mouthbox on|off] [--normals on|off] [--mengrade on|off]
//
// THE FACE: the block that lays the laugh (the world's tick, the line spoken, the man's action, where he looks) is
// the one of proofb29.mjs (sha256 1f6c3531f12a462a...), word for word, so that a still with every switch at its
// first value is the still that drawer draws. The run checks nothing of that itself: draw both and count.
// --shadows off: the drawers' shadow pass is turned off (as far_frame.mjs does it) before the still.
// --cut flat: every material of the node head (not the eyeballs, not the stick) gives its colour as the px, with no
//   light at all (outgoingLight = diffuseColor.rgb, after the page's own patches of the shader have run: the skin's
//   grade of src/world/lights.ts changes diffuseColor and so stands IN the flat colour; what the page lays over the
//   whole picture after the head is drawn stays on it).
// --mouthbox off: in the head's shaders the light's mouth box (the ellipsoid of src/world/lights.ts in which the
//   skin's grade and the felt's bounce are kept off) is taken out: the two terms that read it are set to "outside the
//   box" everywhere (grade and bounce on everywhere). The run counts the shaders in which each term was found and
//   stops if a shader of a patched material holds neither.
// --normals off: the normals' picture of the head's materials is laid with no weight (normalScale 0, 0): the light
//   reads the file's stored normals alone. The run says how many materials held such a picture and stops at none.
// --mengrade off (lead's B4831 (4)): the page is opened with its own word mengrade=0, by which src/world/lights.ts
//   leaves the men's skin grade off; nothing in the page is patched for it. The run stops if the game's tree's
//   src/world/lights.ts does not name that word; the back.json says how many of its lines do.
// Each still's file: <out>/vince_<tier>_cam_<face>.png; <out>/<tier>.back.json says what was switched and counted.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const tier = flag("tier", "film"); const HEAD = flag("head"); const OUT = resolve(flag("out")); const FACES = flag("faces", "laugh").split(",");
const shadows = flag("shadows", "on"); const cut = flag("cut", "none"); const mouthbox = flag("mouthbox", "on"); const normals = flag("normals", "on"); const LINE = flag("line", "C6.21"); const mengrade = flag("mengrade", "on");
const c = flag("cam").split(",").map(Number); const cam = { from: c.slice(0, 3), aim: c.slice(3, 6), fov: c[6] };
if (!["on", "off"].includes(shadows) || !["none", "flat"].includes(cut) || !["on", "off"].includes(mouthbox) || !["on", "off"].includes(normals)) throw new Error("--shadows on|off, --cut none|flat, --mouthbox on|off, --normals on|off");
if (!["on", "off"].includes(mengrade)) throw new Error("--mengrade on|off");
const gradeLines = readFileSync("src/world/lights.ts", "utf8").split("\n").filter((l) => /["']mengrade["']/.test(l)).length;
if (mengrade === "off" && !gradeLines) throw new Error("the game's src/world/lights.ts names no word mengrade: the grade cannot be left off by the page's own word");
const SEAT_EYE = [0, 1.25, 0.898];
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
const lay = (expr) => ({ man: "Vince", lineId: LINE, cam, expr, look: SEAT_EYE, T: null });
// proofb29.mjs's block, word for word
const draw = ({ man, lineId, cam, expr, look, T }) => {
  const w = window.vrPoker.state();
  const baseTick = 1200;
  w.tick = baseTick + (T ?? 60);
  w.talk.speaking.length = 0;
  const m = w.men[man];
  m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0;
  m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
  const endTick = baseTick + 240;
  if (expr === "laugh") {
    w.talk.speaking.push({ lineId, speaker: man, what: "cue", startTick: baseTick, endTick, cutTick: null, momentId: null });
    m.lineId = lineId; m.lastLineId = lineId; m.lineSince = baseTick; m.lineUntil = endTick;
    m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
  } else if (expr === "smile") {
    m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
  }
  m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look;
  m.lookSince = baseTick - 120;
  window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
  return window.vrPoker.still("eyes");
};
mkdirSync(OUT, { recursive: true });
const { page, close } = await openPage({ width: Number(flag("w", "1280")), height: Number(flag("h", "720")), tier, seed: 1987, query: mengrade === "off" ? { preset: flag("preset", "night.open"), mengrade: "0" } : { preset: flag("preset", "night.open") } });
try {
  const patch = cut !== "none" || mouthbox === "off" || normals === "off"; const switched = shadows === "off" || patch;
  await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
  if (switched) await page.addInitScript(() => {
    const seen = []; window.__cutRenderers = seen; window.__cutLast = null; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
    t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; seen.push(o); const d = o.render;
      o.render = function (s, c) { if (s && s.isScene && s.getObjectByName("vince_head")) window.__cutLast = s; return d.call(this, s, c); }; });
  });
  const body = readFileSync(resolve(HEAD));
  await page.route(`**/vince-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(() => window.vrPoker.step(60));
  const back = { tier, head: HEAD, faces: FACES, line: LINE, cam, shadows, cut, mouthbox, normals, mengrade, linesOfTheGamesLightsThatNameTheWordMengrade: gradeLines };
  if (shadows === "off") {
    back.drawersWithTheShadowPassTurnedOff = await page.evaluate(() => { const r = window.__cutRenderers || []; for (const x of r) { x.shadowMap.enabled = false; x.shadowMap.needsUpdate = true; } return r.length; });
    if (!back.drawersWithTheShadowPassTurnedOff) throw new Error("the page gave no drawer to turn the shadow pass off on");
  }
  if (patch) {
    await page.evaluate(draw, lay(FACES[0]));
    back.laid = await page.evaluate(({ cut, mouthbox, normals }) => {
      const scene = window.__cutLast; if (!scene) throw new Error("no draw held the node vince_head");
      const hn = scene.getObjectByName("vince_head").getObjectByName("head"); const meshes = []; const notIts = new Set(); hn.traverse((o) => { if (/^(eyeball_|toothpick)/.test(o.name)) o.traverse((q) => notIts.add(q)); }); hn.traverse((o) => { if (o.isMesh && !notIts.has(o)) meshes.push(o); });
      window.__cut = { shaders: 0, flatHits: 0, flatMiss: 0, boxGrade: 0, boxBounce: 0, boxNeither: 0, normalsPicturesLaidWithNoWeight: 0 }; const done = new Set(); const rows = [];
      const G = "1.0 - smoothstep(0.75, 1.15, length(sgMouthD))"; const B = "smoothstep(0.75, 1.15, length(hfMouthD))"; const A = "#include <opaque_fragment>";
      for (const me of meshes) for (const m of [].concat(me.material)) {
        if (done.has(m)) continue; done.add(m); const was = m.onBeforeCompile; const key = m.customProgramCacheKey;
        rows.push({ mesh: me.name, material: m.name, type: m.type, patchedByThePage: typeof was === "function" && was.toString().length > 40 });
        if (normals === "off" && m.normalMap && m.normalScale) { rows[rows.length - 1].normalScaleBefore = [m.normalScale.x, m.normalScale.y]; m.normalScale.set(0, 0); window.__cut.normalsPicturesLaidWithNoWeight++; }
        if (cut === "none" && mouthbox === "on") continue;
        m.onBeforeCompile = function (shader, r) { if (was) was.call(this, shader, r); let fs = shader.fragmentShader; window.__cut.shaders++;
          if (mouthbox === "off") { const g = fs.includes(G), b = fs.includes(B); if (g) { fs = fs.split(G).join("0.0"); window.__cut.boxGrade++; } if (b) { fs = fs.split(B).join("1.0"); window.__cut.boxBounce++; } if (!g && !b) window.__cut.boxNeither++; }
          if (cut === "flat") { if (fs.includes(A)) { fs = fs.replace(A, "outgoingLight = diffuseColor.rgb;\n" + A); window.__cut.flatHits++; } else window.__cut.flatMiss++; }
          shader.fragmentShader = fs; };
        m.customProgramCacheKey = function () { return (key ? key.call(this) : "") + "|laughCut:" + cut + ":" + mouthbox; }; m.needsUpdate = true; }
      return { meshes: meshes.length, materials: rows };
    }, { cut, mouthbox, normals });
    if (!back.laid.materials.length) throw new Error("the node head holds no material");
  }
  for (const face of FACES) {
    const url = await page.evaluate(draw, lay(face));
    const file = `${OUT}/vince_${tier}_cam_${face}.png`; writeFileSync(file, pngOf(url)); console.log(file);
    if (shadows === "off" && await page.evaluate(() => window.__cutRenderers.some((x) => x.shadowMap.enabled))) throw new Error("a drawer's shadow pass stands on after the still");
  }
  if (patch) {
    back.counted = await page.evaluate(() => window.__cut);
    if ((cut !== "none" || mouthbox === "off") && !back.counted.shaders) throw new Error("no shader of the head was compiled anew after the switch");
    if (normals === "off" && !back.counted.normalsPicturesLaidWithNoWeight) throw new Error("no material of the head held a normals' picture");
    if (cut === "flat" && (!back.counted.flatHits || back.counted.flatMiss)) throw new Error("the flat colour was not laid in every shader of the head: " + JSON.stringify(back.counted));
    if (mouthbox === "off" && !(back.counted.boxGrade + back.counted.boxBounce)) throw new Error("no shader of the head held a term of the mouth box: " + JSON.stringify(back.counted));
  }
  writeFileSync(`${OUT}/${tier}.back.json`, JSON.stringify(back, null, 1)); console.log(JSON.stringify(back));
} finally {
  await close();
}
