#!/usr/bin/env node
// drawb6281.mjs (B6281 (3)): drawb6270.mjs (the still of 8:28 AM: the same page, eye, preset, seed, head file by route, the same lines drive the face) with
// two things more, in ONE process: (a) after the plain still, Sal's shape weights are read from the page's own head mesh (every weight that is not 0);
// (b) then a SECOND still of the same world at the same tick with the lower row (_PART 2, the triangles whose three points are all of it, lowstrip.py's
// rule) drawn over in one flat colour: a second mesh on the head that shares its points, its shapes and its weights' own array, drawn after it, so the
// head's own mesh, material and every other thing of the page are as they were. The weights are read again after it. Nothing of the game's files is
// touched. The px of the flat colour are counted by lines_px.py: the px that differ between the two stills.
//   node pipeline/mouth/drawb6281.mjs --head <file.glb> --preset <name> --out <dir> [--tier rough] [--size 1080] [--zoom 6]
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
if (!flag("head") || !flag("preset") || !flag("out")) { console.error("usage: --head <file.glb> --preset <name> --out <dir> [--tier rough] [--size 1080] [--zoom 6]"); process.exit(2); }
const HEAD = resolve(flag("head")), PRESET = flag("preset"), OUT = resolve(flag("out")), TIER = flag("tier", "rough"), SIZE = Number(flag("size", "1080")), TIMES = Number(flag("zoom", "6"));
mkdirSync(OUT, { recursive: true });
const MAN = "Sal", LINE = "F1.03", SEAT_EYE = [0, 1.25, 0.898], MOUTH = [0, 1.20, -0.859], seatFov = 70;
const fov = (2 * Math.atan(Math.tan((seatFov * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const cam = { from: SEAT_EYE, aim: MOUTH, fov };
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
const body = readFileSync(HEAD), sha = createHash("sha256").update(body).digest("hex");
const partFromFile = (() => { const n = body.readUInt32LE(12), g = JSON.parse(body.subarray(20, 20 + n).toString("utf8")), bin0 = 28 + n; const m = g.meshes.find((x) => x.extras?.targetNames);
  const acc = g.accessors[m.primitives[0].attributes._PART], v = g.bufferViews[acc.bufferView], off = bin0 + (v.byteOffset || 0) + (acc.byteOffset || 0), st = v.byteStride || 4;
  return Array.from({ length: acc.count }, (_, i) => Math.round(body.readFloatLE(off + i * st))); })();
const name = `sal_${TIER}_seat${TIMES}_laugh`, file = `${OUT}/${name}.png`, printFile = `${OUT}/${name}.preset.json`;
const print = { asked: { preset: PRESET, tier: TIER, seed: 1987, width: SIZE, height: SIZE, head: { file: HEAD, bytes: body.length, sha256: sha }, eye: SEAT_EYE, aim: MOUTH, fovDegrees: Number(fov.toFixed(3)), zoomOfTheSeats70: TIMES, line: LINE, face: "laugh, the peak (tick 60 after its start)" } };
const notes = []; let soundAsks = 0, headAsks = 0; const headPaths = []; let code = 0;

const { page, close } = await openPage({ width: SIZE, height: SIZE, tier: TIER, seed: 1987, query: { preset: PRESET } });
try {
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") notes.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.route("**/audio/*/voice/*.json", (route) => { soundAsks += 1; return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }); });
  await page.route(`**/${MAN.toLowerCase()}-head.${TIER === "rough" ? "rough" : "film"}.glb*`, (route) => { headAsks += 1; headPaths.push(new URL(route.request().url()).pathname); return route.fulfill({ status: 200, contentType: "model/gltf-binary", body }); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(() => window.vrPoker.step(60));
  // the page's own word, before the draw lays its hand on the world
  print.page = await page.evaluate(() => {
    const flat = (o) => { const out = {}; if (!o || typeof o !== "object") return out;
      for (const [k, v] of Object.entries(o)) {
        if (v === null || ["number", "string", "boolean"].includes(typeof v)) out[k] = v;
        else if (Array.isArray(v)) out[k] = v.length <= 8 && v.every((x) => x === null || typeof x !== "object") ? v : `[${v.length} items]`;
        else if (typeof v === "object") out[k] = `{${Object.keys(v).length} keys}`;
      } return out; };
    const i = window.vrPoker.info(), w = window.vrPoker.state();
    return { address: location.search,
      info: { preset: i.preset, seed: i.seed, mode: i.mode, page: i.page, stub: i.stub, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets, game: i.game, take: i.take, format: i.format, captions: i.captions, presetsKnown: i.presets.length },
      world: { preset: w.preset, seed: w.seed, mode: w.mode, tick: w.tick, version: w.version },
      game: flat(w.game), room: flat(w.room), talk: flat(w.talk), things: flat(w.things),
      men: Object.fromEntries(Object.entries(w.men || {}).map(([k, m]) => [k, flat(m)])) };
  });
  print.pageNotes = [...notes];
  const same = print.page.info.preset === PRESET && print.page.world.preset === PRESET;
  print.presetIsThePages = same;
  if (!same) {
    code = 3; print.drawn = false;
    console.log(`THE DRAW'S PRESET IS NOT THE PAGE'S: asked ${PRESET}; the page's info says ${print.page.info.preset}; the world says ${print.page.world.preset}. Nothing drawn.`);
  } else {
    const drawStill = () => page.evaluate(({ man, lineId, cam, expr, look, T }) => {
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
    }, { man: MAN, lineId: LINE, cam, expr: "laugh", look: SEAT_EYE, T: null });
    // Sal's head in the page (the road of tests/faces.sal-smile-teeth-band.test.ts): its shapes' weights as the last draw left them
    const readHead = () => page.evaluate(() => {
      let root = window.vrPokerWorld?.lights?.group; if (!root) return { error: "the page holds no vrPokerWorld.lights.group" };
      while (root.parent) root = root.parent;
      const mount = root.getObjectByName("sal_head_mount"); if (!mount) return { error: "no sal_head_mount in the scene" };
      let head = null, heads = 0; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20 && !o.name.startsWith("b6281_")) { head = o; heads += 1; } });
      if (!head) return { error: "no head mesh with shapes under sal_head_mount" };
      const w = {}; for (const [k, i] of Object.entries(head.morphTargetDictionary)) { const v = head.morphTargetInfluences[i]; if (Math.abs(v) > 1e-6) w[k] = Number(v.toFixed(4)); }
      const hm = Array.isArray(head.material) ? head.material[0] : head.material;
      return { mesh: head.name, headMeshesUnderTheMount: heads, skinned: Boolean(head.isSkinnedMesh), shapes: Object.keys(head.morphTargetDictionary).length, points: head.geometry.attributes.position.count, indexCount: head.geometry.index ? head.geometry.index.count : null,
        attributes: Object.keys(head.geometry.attributes), material: hm.type, children: head.children.map((c) => c.name), weightsNotZero: Object.keys(w).length, weights: w };
    });
    const url = await drawStill();
    const png = pngOf(url); writeFileSync(file, png);
    print.drawn = true; print.still = { file, bytes: png.length, sha256: createHash("sha256").update(png).digest("hex"), scale: "as drawn, not scaled" };
    print.after = await page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men[man];
      return { infoPreset: i.preset, worldPreset: w.preset, tick: w.tick, action: m.action, actionSince: m.actionSince, ticksIntoTheLaugh: w.tick - m.actionSince, lineId: m.lineId, format: i.format, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets }; }, MAN);
    print.weightsAtThePlainStill = await readHead();
    print.paint = await page.evaluate(({ partFromFile }) => {
      let root = window.vrPokerWorld?.lights?.group; if (!root) return { error: "the page holds no vrPokerWorld.lights.group" };
      while (root.parent) root = root.parent;
      const mount = root.getObjectByName("sal_head_mount"); if (!mount) return { error: "no sal_head_mount in the scene" };
      let head = null; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) head = o; });
      if (!head) return { error: "no head mesh with shapes under sal_head_mount" };
      const g = head.geometry, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)); let part, from;
      if (key) { const a = g.attributes[key]; part = Array.from({ length: a.count }, (_, i) => Math.round(a.getX(i))); from = `the page's own attribute ${key}`; }
      else if (partFromFile.length === g.attributes.position.count) { part = partFromFile; from = "the file's _PART by point number (the page keeps no such attribute; the points' count is the file's)"; }
      else return { error: `the page keeps no part attribute and its points (${g.attributes.position.count}) are not the file's (${partFromFile.length})` };
      const idx = g.index, n = idx ? idx.count : g.attributes.position.count, tri = []; let all = 0;
      for (let t = 0; t + 2 < n; t += 3) { const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2; all += 1; if (part[a] === 2 && part[b] === 2 && part[c] === 2) tri.push(a, b, c); }
      if (!tri.length) return { error: "no triangle of part 2 found" };
      let Basic = null; root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor; });
      const hm = Array.isArray(head.material) ? head.material[0] : head.material; let mat, how;
      if (Basic) { mat = new Basic({ color: 0x00ff00 }); mat.toneMapped = false; mat.fog = false; how = "a MeshBasicMaterial of the page's own three, colour 0x00ff00, no light, not tone mapped"; }
      else { mat = hm.clone(); if (mat.color) mat.color.setRGB(0, 0, 0); if (mat.emissive) mat.emissive.setRGB(0, 1, 0); mat.emissiveIntensity = 1; mat.map = null; mat.emissiveMap = null; mat.normalMap = null; mat.vertexColors = false; mat.needsUpdate = true;
        how = `a copy of the head's own ${hm.type} with its colour black and its glow 0x00ff00 (the page holds no MeshBasicMaterial)`; }
      mat.side = hm.side; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -1;
      const geo = new g.constructor(); for (const [k, a] of Object.entries(g.attributes)) geo.setAttribute(k, a);
      geo.morphAttributes = g.morphAttributes; geo.morphTargetsRelative = g.morphTargetsRelative; geo.setIndex(tri);
      const over = new head.constructor(geo, mat); over.name = "b6281_lower_row_flat"; over.morphTargetInfluences = head.morphTargetInfluences; over.morphTargetDictionary = head.morphTargetDictionary;
      over.renderOrder = head.renderOrder + 1; over.frustumCulled = false; if (head.isSkinnedMesh) over.bind(head.skeleton, head.bindMatrix);
      head.add(over);
      return { partsFrom: from, pointsOfPart2: part.filter((p) => p === 2).length, trianglesOfTheHead: all, trianglesPainted: tri.length / 3, material: how, polygonOffset: "-1, -1 (so the flat mesh wins over the row's own equal depth)", drawnAfterTheHead: true, headMaterial: hm.type, headSide: hm.side };
    }, { partFromFile });
    if (print.paint.error) { code = 5; console.log(`THE PAINT FAILED: ${print.paint.error}. No second still.`); }
    else {
      const url2 = await drawStill(); const png2 = pngOf(url2), file2 = `${OUT}/${name}.lowerrow_flat.png`; writeFileSync(file2, png2);
      print.paintedStill = { file: file2, bytes: png2.length, sha256: createHash("sha256").update(png2).digest("hex"), scale: "as drawn, not scaled" };
      print.weightsAtThePaintedStill = await readHead();
      print.afterThePaintedStill = await page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men[man]; return { infoPreset: i.preset, tick: w.tick, action: m.action, ticksIntoTheLaugh: w.tick - m.actionSince, lineId: m.lineId }; }, MAN);
    }
    print.theDrawsOwnHand = "not from the preset: the world's tick set to 1260, Sal's line F1.03 and action laugh from tick 1200, his look to the eye, the camera, the head file on the one tier, the answer to voice/*.json";
    if (print.after.infoPreset !== PRESET) { code = 3; console.log(`AFTER THE STILL the page's preset reads ${print.after.infoPreset}, asked ${PRESET}`); }
  }
  print.pageNotes = [...notes]; print.asks = { headFile: headAsks, headPaths, givenSha256: sha, voiceJson: soundAsks };
  if (!code && headAsks === 0) { code = 4; console.log("THE PAGE ASKED FOR NO HEAD FILE OF THAT TIER: the file handed was not drawn"); }
} finally {
  await close();
}
writeFileSync(printFile, JSON.stringify(print, null, 1) + "\n");
const p = print.page;
console.log(`asked: preset ${PRESET}, tier ${TIER}, seed 1987, ${SIZE} x ${SIZE}, eye ${SEAT_EYE}, aim ${MOUTH}, fov ${fov.toFixed(3)} degrees; head ${body.length} B sha256 ${sha}`);
if (p) {
  console.log(`the page: address ${p.address}`);
  console.log(`the page's info(): preset ${p.info.preset}, seed ${p.info.seed}, mode ${p.info.mode}, page ${p.info.page}, tier ${p.info.tier}, game ${JSON.stringify(p.info.game)}, take ${JSON.stringify(p.info.take)}, format ${JSON.stringify(p.info.format)}, captions ${p.info.captions}`);
  console.log(`the page's world: preset ${p.world.preset}, seed ${p.world.seed}, mode ${p.world.mode}, tick ${p.world.tick}`);
  console.log(`the world's game: ${JSON.stringify(p.game)}`);
  console.log(`the world's room: ${JSON.stringify(p.room)}`);
  console.log(`the men before the draw's hand: ${JSON.stringify(Object.fromEntries(Object.entries(p.men).map(([k, m]) => [k, { action: m.action, lineId: m.lineId, lookAt: m.lookAt, actionSince: m.actionSince }])))}`);
}
console.log(`the page's own notes (warnings and errors, ${print.pageNotes.length}): ${JSON.stringify(print.pageNotes.slice(0, 12))}`);
console.log(`asks: the head file ${headAsks} (${headPaths.join(", ")}), voice json ${soundAsks}`);
if (print.after) console.log(`after the still: ${JSON.stringify(print.after)}`);
if (print.still) console.log(`${print.still.file}: ${print.still.bytes} B, sha256 ${print.still.sha256}`);
if (print.weightsAtThePlainStill) console.log(`Sal's head at the plain still: ${JSON.stringify(print.weightsAtThePlainStill)}`);
if (print.paint) console.log(`the paint: ${JSON.stringify(print.paint)}`);
if (print.paintedStill) console.log(`${print.paintedStill.file}: ${print.paintedStill.bytes} B, sha256 ${print.paintedStill.sha256}`);
if (print.weightsAtThePaintedStill) console.log(`Sal's weights at the painted still: ${JSON.stringify(print.weightsAtThePaintedStill.weights)}; the same as at the plain still: ${JSON.stringify(print.weightsAtThePaintedStill.weights) === JSON.stringify(print.weightsAtThePlainStill.weights)}`);
if (print.afterThePaintedStill) console.log(`after the painted still: ${JSON.stringify(print.afterThePaintedStill)}`);
console.log(`the print: ${printFile}`);
process.exit(code);
