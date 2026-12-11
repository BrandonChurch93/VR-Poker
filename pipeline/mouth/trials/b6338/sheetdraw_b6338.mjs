#!/usr/bin/env node
// sheetdraw_b6338.mjs (B6338 (2), (3); WORDS_b6338.md pushed first): sheetdraw_b6320.mjs with ONE change of method: the paint's polygon offset is
// set at each still (0, 0 or -1, -1). ONE process, ONE page: rough with the tip's own rough head, at the page's own instant (--preset, --line,
// --frame). 8 cells, each three stills (plain; the lower row painted at offset 0, 0; painted at offset -1, -1 as the control): the draws' eye close
// and from the seat at weight 0; the seat's eye and that eye moved 0.20 m right, 0.20 m left, 0.15 m up, 0.15 m down, at 70 degrees, weight 0, each
// aimed at the lower row's middle; and the draws' eye close at weight 1 as the tool's control.
//   node pipeline/mouth/sheetdraw_b6338.mjs --preset night.first --line F1.03 --frame 124 --tipmap <file> --rootpublic <dir> --sound <dir> --out <dir>
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
for (const n of ["preset", "line", "tipmap", "rootpublic", "sound", "out"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
const PRESET = flag("preset"), LINE = flag("line"), FRAME = Number(flag("frame", "124")), OUT = resolve(flag("out")), ROOTPUBLIC = resolve(flag("rootpublic")), SOUND = resolve(flag("sound")), SIZE = 1080;
mkdirSync(OUT, { recursive: true });
const MAN = "Sal", EYE = [0, 1.25, 0.898], P0 = [0.00103, -0.09362, 0.01467], WEIGHTS = [0, 1], SEAT = [0, 1.2, 0.9];
const closeFov = (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / 6) * 180) / Math.PI;
const VIEWS = [{ key: "close", fov: closeFov, what: "close: 13.313 degrees, the seat's 70 at 6 times" }, { key: "seat", fov: 70, what: "from the seat: 70 degrees" }];
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const blobName = (b) => createHash("sha1").update(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b])).digest("hex");
const tipMap = Object.fromEntries(readFileSync(flag("tipmap"), "utf8").split("\n").filter(Boolean).map((l) => { const [blob, ...p] = l.trim().split(/\s+/); return [p.join(" "), blob]; }));
const PAGES = [
  { key: "rough_tip", tier: "rough", head: null, wantSha: "b59581fc", label: "rough, the tip's own head b59581fc" },
];
const print = { asked: { preset: PRESET, line: LINE, frame: FRAME, seed: 1987, width: SIZE, height: SIZE, eye: EYE, lowerRowMiddleInTheHeadsFrame: P0, closeFovDegrees: Number(closeFov.toFixed(3)), weights: WEIGHTS, seatEye: SEAT, offsets: ["0, 0", "-1, -1"] }, pages: {} };
let code = 0;

for (const P of PAGES) {
  const rec = { label: P.label, tier: P.tier, cells: [] }; print.pages[P.key] = rec;
  const notes = [], sound = [], heads = [], pending = []; const t0 = Date.now();
  let opened = null;
  try {
    opened = await openPage({ width: SIZE, height: SIZE, tier: P.tier, seed: 1987, query: { preset: PRESET } });
    const page = opened.page;
    page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") notes.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
    page.on("response", (r) => { const path = new URL(r.url()).pathname; if (!/sal-head\.[a-z]+\.glb/.test(path)) return;
      pending.push(r.body().then((b) => heads.push({ path, status: r.status(), bytes: b.length, sha256: sha256(b) })).catch((e) => heads.push({ path, status: r.status(), error: String(e).slice(0, 120) }))); });
    await page.route("**/audio/*/voice/*.json", (route) => {
      const path = new URL(route.request().url()).pathname, want = tipMap[`public${path}`] ?? null;
      for (const [dir, from] of [[SOUND, "shared memory (read from the tip by git show)"], [ROOTPUBLIC, "the root clone's file"]]) { const file = `${dir}${path}`;
        if (want && existsSync(file)) { const b = readFileSync(file); if (blobName(b) === want) { sound.push({ path, answered: `the tip's bytes, from ${from}` }); return route.fulfill({ status: 200, contentType: "application/json", body: b }); } } }
      sound.push({ path, answered: "the page's own server" }); return route.continue();
    });
    if (P.head) await page.route(`**/${MAN.toLowerCase()}-head.${P.tier}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: P.head }));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    rec.take = await page.evaluate(async ({ preset, line }) => { const t = await window.vrPoker.makeTake({ preset, line }); const l = await window.vrPoker.loadTake(t.text); return { sha256: t.sha256, ticks: t.ticks, loaded: l }; }, { preset: PRESET, line: LINE });
    rec.frame = await page.evaluate((f) => window.vrPoker.frame(f), FRAME);
    rec.at = await page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men?.[man];
      return { infoPreset: i.preset, worldPreset: w.preset, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets, worldTick: w.tick, action: m?.action, variant: m?.variant, actionSince: m?.actionSince, actionUntil: m?.actionUntil, lineId: m?.lineId ?? null }; }, MAN);
    // the head, the hold's hook, the paint (hidden), the aim and the head's turn
    rec.setup = await page.evaluate(({ P0, eye }) => {
      let root = window.vrPokerWorld?.lights?.group; if (!root) return { error: "the page holds no vrPokerWorld.lights.group" };
      while (root.parent) root = root.parent;
      const mount = root.getObjectByName("sal_head_mount"); if (!mount) return { error: "no sal_head_mount in the scene" };
      let head = null, n = 0; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) { head = o; n += 1; } });
      if (!head) return { error: "no head mesh with shapes under sal_head_mount" };
      const at = head.morphTargetDictionary.sal_laughLowerRow; if (at === undefined) return { error: "the page's head holds no shape sal_laughLowerRow" };
      const g = head.geometry, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)); if (!key) return { error: "the page keeps no part attribute" };
      const pa = g.attributes[key], idx = g.index, cnt = idx ? idx.count : g.attributes.position.count, tri = []; let all = 0, p2 = 0;
      for (let i = 0; i < pa.count; i++) if (Math.round(pa.getX(i)) === 2) p2 += 1;
      for (let t = 0; t + 2 < cnt; t += 3) { const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2; all += 1; if (Math.round(pa.getX(a)) === 2 && Math.round(pa.getX(b)) === 2 && Math.round(pa.getX(c)) === 2) tri.push(a, b, c); }
      if (!tri.length) return { error: "no triangle of part 2 found" };
      let Basic = null; root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor; });
      const hm = Array.isArray(head.material) ? head.material[0] : head.material; let mat, how;
      if (Basic) { mat = new Basic({ color: 0x00ff00 }); mat.toneMapped = false; mat.fog = false; how = "a MeshBasicMaterial of the page's own three, colour 0x00ff00, no light, not tone mapped"; }
      else { mat = hm.clone(); if (mat.color) mat.color.setRGB(0, 0, 0); if (mat.emissive) mat.emissive.setRGB(0, 1, 0); mat.emissiveIntensity = 1; mat.map = null; mat.emissiveMap = null; mat.normalMap = null; mat.vertexColors = false; mat.needsUpdate = true; how = `a copy of the head's own ${hm.type}, colour black, glow 0x00ff00`; }
      mat.side = hm.side; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -1;
      const geo = new g.constructor(); for (const [k, a] of Object.entries(g.attributes)) geo.setAttribute(k, a);
      geo.morphAttributes = g.morphAttributes; geo.morphTargetsRelative = g.morphTargetsRelative; geo.setIndex(tri);
      const over = new head.constructor(geo, mat); over.name = "b6320_lower_row_flat"; over.morphTargetInfluences = head.morphTargetInfluences; over.morphTargetDictionary = head.morphTargetDictionary;
      over.renderOrder = head.renderOrder + 1; over.frustumCulled = false; if (head.isSkinnedMesh) over.bind(head.skeleton, head.bindMatrix);
      over.visible = false; head.add(over);
      const hold = { w: 0 }, was = head.onBeforeRender;
      head.onBeforeRender = function (...a) { this.morphTargetInfluences[at] = hold.w; return was ? was.apply(this, a) : undefined; };
      window.__b6320 = { head, over, hold, at };
      head.updateWorldMatrix(true, false);
      const V3 = head.position.constructor, v = (x, y, z) => head.localToWorld(new V3(x, y, z));
      const aim = v(P0[0], P0[1], P0[2]), ahead = v(P0[0], P0[1], P0[2] + 1).sub(aim), scale = ahead.length(); ahead.normalize();
      const up = v(P0[0], P0[1] + 1, P0[2]).sub(aim).normalize();
      const e = new V3(eye[0], eye[1], eye[2]), line = e.clone().sub(aim), dist = line.length(); line.normalize();
      const deg = (r) => Number(((r * 180) / Math.PI).toFixed(2)), r4 = (q) => [q.x, q.y, q.z].map((x) => Number(x.toFixed(4)));
      const turn = (q) => deg(Math.atan2(q.x, q.z)), pitch = (q) => deg(Math.asin(Math.max(-1, Math.min(1, q.y))));
      return { mesh: head.name, headMeshesUnderTheMount: n, skinned: Boolean(head.isSkinnedMesh), shapes: Object.keys(head.morphTargetDictionary).length, points: g.attributes.position.count, lowerRowShapeIndex: at,
        paint: { partsFrom: `the page's own attribute ${key}`, pointsOfPart2: p2, trianglesOfTheHead: all, trianglesPainted: tri.length / 3, material: how, polygonOffset: "set at each still: 0, 0 or -1, -1", depthTest: mat.depthTest, headMaterial: hm.type },
        aim: r4(aim), headScaleInTheRoom: Number(scale.toFixed(4)),
        headForward: { vector: r4(ahead), turnDegrees: turn(ahead), pitchDegrees: pitch(ahead) }, headUp: r4(up),
        lineFromTheMouthToTheEye: { vector: r4(line), turnDegrees: turn(line), pitchDegrees: pitch(line), metres: Number(dist.toFixed(4)) },
        angleBetweenTheHeadsForwardAndTheLineDegrees: deg(Math.acos(Math.max(-1, Math.min(1, ahead.dot(line))))),
        turnOfTheHeadFromTheLineDegrees: Number((turn(ahead) - turn(line)).toFixed(2)), pitchOfTheHeadFromTheLineDegrees: Number((pitch(ahead) - pitch(line)).toFixed(2)) };
    }, { P0, eye: EYE });
    if (rec.setup.error) throw new Error(`the setup failed: ${rec.setup.error}`);
    const still = (eye, fov, painted, off, w) => page.evaluate(({ eye, aim, fov, painted, off, w }) => { const k = window.__b6320, m = k.over.material; k.hold.w = w; m.polygonOffset = off !== 0; m.polygonOffsetFactor = off; m.polygonOffsetUnits = off; k.over.visible = painted; window.vrPoker.setCamera(eye, aim, fov); const url = window.vrPoker.still("eyes"); k.over.visible = false; return url; }, { eye, aim: rec.setup.aim, fov, painted, off, w });
    const readHead = () => page.evaluate(() => { const h = window.__b6320.head, w = {}; for (const [k, i] of Object.entries(h.morphTargetDictionary)) { const v = h.morphTargetInfluences[i]; if (Math.abs(v) > 1e-6) w[k] = Number(v.toFixed(4)); } return w; });
    const A = rec.setup.aim, add = (p, q, k) => p.map((x, i) => Number((x + k * q[i]).toFixed(4))), nrm = (p) => { const l = Math.hypot(...p); return p.map((x) => x / l); };
    const f = nrm(A.map((x, i) => x - SEAT[i])), r = nrm([f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0]);
    const CELLS = [
      { key: "c1_draws_close", view: "close", eye: EYE, fov: closeFov, w: 0, what: "the draws' eye, close 13.313 degrees, weight 0" },
      { key: "c2_draws_seat", view: "seat", eye: EYE, fov: 70, w: 0, what: "the draws' eye, 70 degrees, weight 0" },
      { key: "c3_seat", view: "seat", eye: SEAT, fov: 70, w: 0, what: "the seat's eye (0, 1.20, 0.90), 70 degrees, weight 0" },
      { key: "c4_seat_r20", view: "seat", eye: add(SEAT, r, 0.2), fov: 70, w: 0, what: "the seat's eye 0.20 m to the right, 70 degrees, weight 0" },
      { key: "c5_seat_l20", view: "seat", eye: add(SEAT, r, -0.2), fov: 70, w: 0, what: "the seat's eye 0.20 m to the left, 70 degrees, weight 0" },
      { key: "c6_seat_u15", view: "seat", eye: add(SEAT, [0, 1, 0], 0.15), fov: 70, w: 0, what: "the seat's eye 0.15 m up, 70 degrees, weight 0" },
      { key: "c7_seat_d15", view: "seat", eye: add(SEAT, [0, 1, 0], -0.15), fov: 70, w: 0, what: "the seat's eye 0.15 m down, 70 degrees, weight 0" },
      { key: "c8_draws_close_w1", view: "close", eye: EYE, fov: closeFov, w: 1, what: "the draws' eye, close 13.313 degrees, weight 1 (the tool's control)" },
    ];
    rec.seatRight = r.map((x) => Number(x.toFixed(4)));
    for (const C of CELLS) {
      const base = `${OUT}/${C.key}`;
      const a = pngOf(await still(C.eye, C.fov, false, 0, C.w)); writeFileSync(`${base}.png`, a); const wa = await readHead();
      const b = pngOf(await still(C.eye, C.fov, true, 0, C.w)); writeFileSync(`${base}.paint00.png`, b);
      const c = pngOf(await still(C.eye, C.fov, true, -1, C.w)); writeFileSync(`${base}.paint11.png`, c); const wb = await readHead();
      rec.cells.push({ key: C.key, weight: C.w, view: C.view, what: C.what, eye: C.eye, fovDegrees: Number(C.fov.toFixed(3)), plain: `${base}.png`, plainSha256: sha256(a), paint: `${base}.paint00.png`, paintSha256: sha256(b), paintOffsetMinus1: `${base}.paint11.png`, paintOffsetMinus1Sha256: sha256(c), weightsAfterThePlain: wa, weightsAfterThePaintTheSame: JSON.stringify(wa) === JSON.stringify(wb) });
    }
    rec.atTheEnd = await page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men?.[man]; return { infoPreset: i.preset, worldTick: w.tick, action: m?.action, actionSince: m?.actionSince, lineId: m?.lineId ?? null }; }, MAN);
    await Promise.all(pending);
  } catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
  finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
  rec.heads = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
  // the page's own word on itself
  const others = (c) => { const o = { ...c.weightsAfterThePlain }; delete o.sal_laughLowerRow; return JSON.stringify(o); };
  rec.checks = { headGiven: heads.map((h) => `${h.path} ${h.status} ${h.bytes} B ${String(h.sha256).slice(0, 8)}`), headIsTheNamed: (() => { const mine = heads.filter((h) => h.path.includes(`.${P.tier}.glb`)); return mine.length === 1 && String(mine[0].sha256).startsWith(P.wantSha); })(),
    otherWeightsTheSameInEveryCell: rec.cells.length > 0 && rec.cells.every((c) => others(c) === others(rec.cells[0])), lowerRowReadsTheHold: rec.cells.every((c) => Math.abs((c.weightsAfterThePlain.sal_laughLowerRow ?? 0) - c.weight) < 1e-6),
    paintLeftTheWeights: rec.cells.every((c) => c.weightsAfterThePaintTheSame), soundAsks: sound.length, soundWithTheTipsBytes: sound.filter((s) => s.answered.startsWith("the tip's")).length };
  if (rec.error) console.log(`PAGE ${P.key} FAILED: ${rec.error}`);
  console.log(`== ${P.key}: ${P.label}; ${rec.seconds} s; cells ${rec.cells.length}`);
  console.log(`  the take: ${JSON.stringify(rec.take)}; frame ${JSON.stringify(rec.frame)}`);
  console.log(`  at the frame: ${JSON.stringify(rec.at)}; at the end: ${JSON.stringify(rec.atTheEnd)}`);
  console.log(`  the head and the paint: ${JSON.stringify(rec.setup ? { mesh: rec.setup.mesh, skinned: rec.setup.skinned, shapes: rec.setup.shapes, points: rec.setup.points, paint: rec.setup.paint } : null)}`);
  console.log(`  the aim ${JSON.stringify(rec.setup?.aim)}; the head's scale in the room ${rec.setup?.headScaleInTheRoom}; the head's forward ${JSON.stringify(rec.setup?.headForward)}; the line from the mouth to the eye ${JSON.stringify(rec.setup?.lineFromTheMouthToTheEye)}; the angle between ${rec.setup?.angleBetweenTheHeadsForwardAndTheLineDegrees}; the head's turn from the line ${rec.setup?.turnOfTheHeadFromTheLineDegrees}, pitch ${rec.setup?.pitchOfTheHeadFromTheLineDegrees}`);
  console.log(`  checks: ${JSON.stringify(rec.checks)}`);
  console.log(`  the eyes: ${JSON.stringify(rec.cells.map((c) => [c.key, c.eye]))}; the seat's right ${JSON.stringify(rec.seatRight)}`);
  console.log(`  sound asks not answered with the tip's bytes: ${JSON.stringify(sound.filter((s) => !s.answered.startsWith("the tip's")).map((s) => s.path))}; from shared memory ${sound.filter((s) => s.answered.includes("shared memory")).length}`);
  console.log(`  the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 6))}`);
  writeFileSync(`${OUT}/print.json`, JSON.stringify(print, null, 1) + "\n");
}
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
