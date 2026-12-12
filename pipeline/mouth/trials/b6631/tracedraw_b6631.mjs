#!/usr/bin/env node
// tracedraw_b6631.mjs (B6631 (4); WORDS_b6631.md pushed first): tracedraw_b6596.mjs with the panes changed, as named in the words. ONE pane of c3 at
// the same instant: the head's triangles wholly of part 0 (skin) ALONE, drawn by the head's OWN mesh, OWN material and OWN program (the index of the
// head's geometry is swapped to the skin's triangles for the one still and put back), made to glow white by numbers of the material that are
// uniforms (colour 000000, emissive ffffff at 1, roughness 1, metalness 0, envMapIntensity 0; no needsUpdate, so no new program). Every other drawn
// thing under the scene is left out by its LAYER (mask 0), not by hiding it: the page's draw switches things on again before each still
// (src/ui/words3d.ts, src/ui/roughbatch.ts, src/scenes/table/draw.ts), and no line of src on the still's path writes a layer. No box, no pane mesh.
// Below, tracedraw_b6596.mjs's own header as it stood.
// tracedraw_b6596.mjs (B6596 (1); WORDS_b6596.md pushed first): tracedraw_b6554.mjs with the paint changed, as named in the words. Two panes of c3 at the
// same instant: (A) the head's triangles wholly of part 0 (skin) ALONE, flat white, no light, on black, through the page's own still (its 4 samples),
// the head material's own side, alpha test, transparency, blending and depth kept; (B) the same with both sides drawn. For a pane every other drawn
// thing under the scene's root is switched off for that one still and switched on again after it; a black box and a black background stand behind.
// After the panes the plain still is taken again and its bytes set beside the first plain. Below, tracedraw_b6554.mjs's own header as it stood.
// tracedraw_b6554.mjs (B6554 (2)(c), (4); WORDS_b6554.md pushed first): tracedraw_b6537.mjs with three things changed, each named in the words: ONE
// paint (SKIN3: skin triangles 1535, 3985, 1559); two stills (plain, SKIN3); the probe also prints the head's skin material and the draw order.
// The rest as tracedraw_b6537.mjs, a scratch copy of sheetdraw_b6374.mjs. ONE page, rough, ONE cell
// (c3_seat_l20). Changed against b6374's drawer, each named in the words: the scan asks frames 0 to --last (52); frame 0 is timed first and a line
// printed every 25 frames, and the drawer stops itself if the first frame's time forecasts over 900 s; the instant must be --wantframe, --wanttick,
// --wantjaw or nothing is drawn; four stills (plain, SHEET, SEAM, LINING), each b6374's own flat paint with the triangles of --sets (LINING: every
// triangle wholly of part 5); after the plain still the page PRINTS (sets nothing): any camera it holds, each draw under the head's mount with its
// matrixWorld, the head's weights to 9 digits, and for the rows of --sets the page's own place in the room and its px through an eye MADE from
// setCamera's arguments with the page's own matrix class (as the second mouth's builder's probe, his commit 49992fb1). Captions are looked for.
// Lays nothing; writes in --out alone.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
for (const n of ["preset", "line", "head", "tipmap", "rootpublic", "sound", "out", "sets"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
const PRESET = flag("preset"), LINE = flag("line"), LAST = Number(flag("last", "52")), OUT = resolve(flag("out")), ROOTPUBLIC = resolve(flag("rootpublic")), SOUND = resolve(flag("sound")), SIZE = 1080;
const WANT = { f: Number(flag("wantframe", "46")), tick: Number(flag("wanttick", "92")), jaw: Number(flag("wantjaw", "0.35537")) }, LIMIT = 900;
mkdirSync(OUT, { recursive: true });
const MAN = "Vince", TIER = "rough", SEAT = [0, 1.2, 0.9];
const SETS = JSON.parse(readFileSync(resolve(flag("sets")), "utf8"));
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const blobName = (b) => createHash("sha1").update(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b])).digest("hex");
const tipMap = Object.fromEntries(readFileSync(flag("tipmap"), "utf8").split("\n").filter(Boolean).map((l) => { const [blob, ...p] = l.trim().split(/\s+/); return [p.join(" "), blob]; }));
const HEAD = readFileSync(resolve(flag("head")));
const rec = { asked: { preset: PRESET, line: LINE, lastFrameAsked: LAST, want: WANT, man: MAN, tier: TIER, seed: 1987, width: SIZE, height: SIZE, seatEye: SEAT, headGiven: { file: resolve(flag("head")), bytes: HEAD.length, sha256: sha256(HEAD) }, setsGlbSha256: SETS.glbSha256 }, cells: [] };
const notes = [], sound = [], heads = []; const t0 = Date.now(); let code = 0, opened = null; const el = () => ((Date.now() - t0) / 1000).toFixed(1);
try {
  if (SETS.glbSha256 !== rec.asked.headGiven.sha256) throw new Error("the sets were not summed from the head given");
  opened = await openPage({ width: SIZE, height: SIZE, tier: TIER, seed: 1987, query: { preset: PRESET } });
  console.log(`[${el()} s] the page is open`);
  const page = opened.page;
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") notes.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.route("**/audio/*/voice/*.json", (route) => {
    const path = new URL(route.request().url()).pathname, want = tipMap[`public${path}`] ?? null;
    for (const [dir, from] of [[SOUND, "shared memory (read from the tip by git show)"], [ROOTPUBLIC, "the root clone's file"]]) { const file = `${dir}${path}`;
      if (want && existsSync(file)) { const b = readFileSync(file); if (blobName(b) === want) { sound.push({ path, answered: `the tip's bytes, from ${from}` }); return route.fulfill({ status: 200, contentType: "application/json", body: b }); } } }
    sound.push({ path, answered: "the page's own server" }); return route.continue();
  });
  await page.route("**/vince-head.rough.glb*", (route) => { heads.push(new URL(route.request().url()).pathname); return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: HEAD }); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  console.log(`[${el()} s] the page is ready`);
  rec.take = await page.evaluate(async ({ preset, line }) => { const t = await window.vrPoker.makeTake({ preset, line }); const l = await window.vrPoker.loadTake(t.text); return { sha256: t.sha256, ticks: t.ticks, loaded: l }; }, { preset: PRESET, line: LINE });
  rec.head = await page.evaluate(() => {
    let root = window.vrPokerWorld?.lights?.group; if (!root) return { error: "the page holds no vrPokerWorld.lights.group" };
    while (root.parent) root = root.parent;
    const mount = root.getObjectByName("vince_head_mount"); if (!mount) return { error: "no vince_head_mount in the scene" };
    let head = null, n = 0; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) { head = o; n += 1; } });
    if (!head) return { error: "no head mesh with shapes under vince_head_mount" };
    window.__b6537 = { head, root, mount };
    return { mesh: head.name, headMeshesUnderTheMount: n, skinned: Boolean(head.isSkinnedMesh), shapes: Object.keys(head.morphTargetDictionary).length, points: head.geometry.attributes.position.count, holdsJawOpen: "jawOpen" in head.morphTargetDictionary, material: (Array.isArray(head.material) ? head.material[0] : head.material).type };
  });
  if (rec.head.error) throw new Error(`the head: ${rec.head.error}`);
  if (!rec.head.holdsJawOpen) throw new Error("the page's head holds no shape jawOpen");
  if (rec.head.points !== SETS.rows) throw new Error(`the page's head holds ${rec.head.points} points, the file ${SETS.rows}`);
  // the instant, by b6374's rule; frame 0 timed first, a line every 25 frames
  const scan = [];
  for (let f = 0; f <= LAST; f++) { const tf = Date.now();
    scan.push(await page.evaluate(async ({ f, man }) => { await window.vrPoker.frame(f); const w = window.vrPoker.state(), m = w.men?.[man], h = window.__b6537.head;
      return { f, tick: w.tick, action: m?.action ?? null, variant: m?.variant ?? null, lineId: m?.lineId ?? null, jaw: Number(h.morphTargetInfluences[h.morphTargetDictionary.jawOpen].toFixed(5)) }; }, { f, man: MAN }));
    const dt = (Date.now() - tf) / 1000;
    if (f === 0) { const fc = (Date.now() - t0) / 1000 + dt * LAST; rec.firstFrame = { seconds: dt, forecastSeconds: Number(fc.toFixed(1)), limit: LIMIT };
      console.log(`[${el()} s] frame 0 timed first: ${dt.toFixed(2)} s; the run forecast by it ${fc.toFixed(0)} s (so far + ${LAST} frames at that time; the stills not counted); the limit ${LIMIT} s`);
      if (fc > LIMIT) throw new Error(`the first frame's time forecasts ${fc.toFixed(0)} s, over ${LIMIT}; nothing is drawn`); }
    else if (f % 25 === 0 || f === LAST) console.log(`[${el()} s] frame ${f} of ${LAST}: ${dt.toFixed(2)} s; ${JSON.stringify(scan[f])}`);
  }
  rec.scan = scan;
  const laugh = scan.filter((s) => s.action === "laugh"), said = scan.filter((s) => s.lineId === LINE), pool = laugh.length ? laugh : said;
  rec.instantRule = laugh.length ? `the action "laugh" (${laugh.length} frames)` : said.length ? `no frame with the action "laugh"; the line ${LINE} (${said.length} frames)` : null;
  if (!pool.length) throw new Error(`the page gives ${MAN} neither the action "laugh" nor the line ${LINE} in frames 0 to ${LAST}; nothing is drawn`);
  const best = pool.reduce((a, s) => (s.jaw > a.jaw ? s : a), pool[0]); rec.instant = best;
  rec.jawOfThePool = { least: Math.min(...pool.map((s) => s.jaw)), greatest: best.jaw, framesAtTheGreatest: pool.filter((s) => s.jaw === best.jaw).length, firstFrameOfThePool: pool[0].f, lastFrameOfThePool: pool[pool.length - 1].f };
  console.log(`[${el()} s] the instant ${JSON.stringify(best)}; wanted ${JSON.stringify(WANT)}`);
  if (best.f !== WANT.f || best.tick !== WANT.tick || best.jaw !== WANT.jaw) throw new Error(`the instant is not the one wanted (rt2); nothing is drawn`);
  rec.frame = await page.evaluate((f) => window.vrPoker.frame(f), best.f);
  // the paints (hidden) and the aim
  rec.setup = await page.evaluate(({ sets }) => {
    const { head, root } = window.__b6537, g = head.geometry, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)); if (!key) return { error: "the page keeps no part attribute" };
    const pa = g.attributes[key], pos = g.attributes.position, idx = g.index; if (!idx) return { error: "the page's head has no index" };
    const part = new Int32Array(pa.count); for (let i = 0; i < pa.count; i++) part[i] = Math.round(pa.getX(i));
    const seeds = {}; for (const [t, rows] of Object.entries(sets.seeds)) { const mine = [0, 1, 2].map((k) => idx.getX(3 * Number(t) + k)); seeds[t] = { page: mine, file: rows, same: JSON.stringify(mine) === JSON.stringify(rows) }; }
    if (!Object.values(seeds).every((s) => s.same)) return { error: `the page's triangles are not the file's: ${JSON.stringify(seeds)}` };
    const skin = []; for (let t = 0; t + 2 < idx.count; t += 3) { const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2); if (part[a] === 0 && part[b] === 0 && part[c] === 0) skin.push(a, b, c); }
    if (skin.length / 3 !== sets.skinTriangles) return { error: `the page's head holds ${skin.length / 3} triangles wholly of part 0, the file ${sets.skinTriangles}` };
    const tri = { own: skin };
    if (Array.isArray(head.material)) return { error: "the head wears more than one material" };
    const hm = head.material, K = window.__b6537; K.ownIndex = new idx.constructor(new idx.array.constructor(skin), 1); K.fullIndex = idx; K.notes = []; K.alone = {}; K.seen = {}; K.plains = 0;
    K.black = new hm.color.constructor(0x000000); const fog = root.fog ?? null;
    const paneInfo = { own: { mesh: head.name, material: hm.name, type: hm.type, ownIndexCount: K.ownIndex.count, ownIndexArray: K.ownIndex.array.constructor.name, fullIndexCount: idx.count, fullIndexArray: idx.array.constructor.name,
      colour: hm.color.getHexString(), emissive: hm.emissive.getHexString(), emissiveIntensity: hm.emissiveIntensity, roughness: hm.roughness, metalness: hm.metalness, envMapIntensity: hm.envMapIntensity ?? null, envMap: Boolean(hm.envMap),
      emissiveMap: Boolean(hm.emissiveMap), vertexColors: hm.vertexColors, toneMapped: hm.toneMapped, fogOnTheMaterial: hm.fog, materialVersion: hm.version, headLayersMask: head.layers.mask,
      sceneFog: fog ? { type: fog.isFogExp2 ? "FogExp2" : "Fog", near: fog.near ?? null, far: fog.far ?? null, density: fog.density ?? null, colour: fog.color.getHexString() } : null, sceneEnvironment: Boolean(root.environment) } };
    const boxNote = "none: no box and no pane mesh; the background alone is set black for the still";
    let sx = 0, sy = 0, sz = 0, n = 0; for (let i = 0; i < pos.count; i++) if (part[i] === 1 || part[i] === 2) { sx += pos.getX(i); sy += pos.getY(i); sz += pos.getZ(i); n += 1; }
    if (!n) return { error: "no row of part 1 or 2" };
    head.updateWorldMatrix(true, false);
    const V3 = head.position.constructor, mid = [sx / n, sy / n, sz / n], v = (x, y, z) => head.localToWorld(new V3(x, y, z));
    const aim = v(mid[0], mid[1], mid[2]);
    const r4 = (q) => [q.x, q.y, q.z].map((x) => Number(x.toFixed(4)));
    return { partsFrom: `the page's own attribute ${key}`, seeds, painted: Object.fromEntries(Object.entries(tri).map(([k, t]) => [k, t.length / 3])), headSide: hm.side, depthTest: true, panes: paneInfo, box: boxNote, rootIsScene: Boolean(root.isScene), aim: r4(aim), aimTo9: [aim.x, aim.y, aim.z].map((x) => Number(x.toPrecision(9))) };
  }, { sets: SETS });
  if (rec.setup.error) throw new Error(`the setup failed: ${rec.setup.error}`);
  console.log(`[${el()} s] the paints: ${JSON.stringify(rec.setup)}`);
  const still = (eye, fov, part) => page.evaluate(async ({ eye, aim, fov, part }) => { const k = window.__b6537, head = k.head, hm = head.material, g = head.geometry, own = part === "own", masks = [], seen = { calls: 0 };
    let bg = null, bgSet = false, was = null, fogWas = null; const b0 = head.onBeforeRender, a0 = head.onAfterRender, fog = k.root.fog ?? null;
    const glow = () => { hm.color.setRGB(0, 0, 0); hm.emissive.setRGB(1, 1, 1); hm.emissiveIntensity = 1; hm.roughness = 1; hm.metalness = 0; if ("envMapIntensity" in hm) hm.envMapIntensity = 0; };
    head.onBeforeRender = function (renderer, scene, camera, geometry, material) { if (b0) b0.apply(this, arguments); if (own) glow(); seen.calls += 1; seen.indexCountAtDraw = geometry.index ? geometry.index.count : null; seen.theHeadsOwnMaterialObject = material === hm;
      seen.cameraLayersMask = camera.layers.mask; seen.colourAtDraw = material.color.getHexString(); seen.emissiveAtDraw = material.emissive.getHexString(); seen.materialVersionAtDraw = material.version; };
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); try { const p = renderer.properties.get(material).currentProgram; if (!k.progs) k.progs = [];
        if (p && !k.progs.includes(p)) k.progs.push(p); const key = p ? String(p.cacheKey) : "";
        seen.program = p ? { id: p.id, name: p.name, usedTimes: p.usedTimes, cacheKeyLength: key.length, cacheKeySum: [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7), objectNumberInThisRun: k.progs.indexOf(p) + 1 } : null;
        seen.programsOfTheRenderer = renderer.info.programs ? renderer.info.programs.length : null; seen.callsOfTheRenderSoFar = renderer.info.render.calls; } catch (e) { seen.program = { error: String(e) }; } };
    if (own) { was = { color: hm.color.clone(), emissive: hm.emissive.clone(), emissiveIntensity: hm.emissiveIntensity, roughness: hm.roughness, metalness: hm.metalness, envMapIntensity: hm.envMapIntensity, version: hm.version };
      k.root.traverse((o) => { if (o === head) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) masks.push([o, o.layers.mask]); });
      for (const [o] of masks) o.layers.mask = 0; g.setIndex(k.ownIndex); glow();
      if (fog) { fogWas = { near: fog.near, far: fog.far, density: fog.density }; if (fog.isFogExp2) fog.density = 0; else { fog.near = 1e8; fog.far = 2e8; } }
      if (k.root.isScene) { bg = k.root.background; k.root.background = k.black; bgSet = true; } }
    window.vrPoker.setCamera(eye, aim, fov); let url = null;
    try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; }
    finally { head.onBeforeRender = b0; head.onAfterRender = a0;
      if (own) { let later = 0, laterOn = 0; k.root.traverse((o) => { if (o === head) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) { later += 1; if (o.layers.mask !== 0) laterOn += 1; } });
        seen.atTheEndOfTheStill = { colour: hm.color.getHexString(), emissive: hm.emissive.getHexString(), theIndexIsTheSkins: g.index === k.ownIndex, materialVersion: hm.version };
        g.setIndex(k.fullIndex); hm.color.copy(was.color); hm.emissive.copy(was.emissive); hm.emissiveIntensity = was.emissiveIntensity; hm.roughness = was.roughness; hm.metalness = was.metalness; if ("envMapIntensity" in hm) hm.envMapIntensity = was.envMapIntensity;
        if (fogWas) { if (fog.isFogExp2) fog.density = fogWas.density; else { fog.near = fogWas.near; fog.far = fogWas.far; } }
        for (const [o, m] of masks) o.layers.mask = m; if (bgSet) k.root.background = bg;
        k.alone[part] = { leftOutByLayer: masks.length, drawnThingsUnderTheSceneAfterTheStill: later, ofThemWithALayerOn: laterOn, fogStilled: Boolean(fogWas), backgroundSet: bgSet, backgroundWas: bg ? (bg.isColor ? `a colour ${bg.getHexString()}` : bg.isTexture ? "a texture" : typeof bg) : String(bg),
          theIndexIsBack: g.index === k.fullIndex, materialVersionBefore: was.version, materialVersionAfter: hm.version, colourBack: hm.color.getHexString(), emissiveBack: hm.emissive.getHexString() }; }
      k.plains += own ? 0 : 1; k.seen[own ? "own" : `plain${k.plains}`] = seen; }
    return url; }, { eye, aim: rec.setup.aim, fov, part });
  const readHead = () => page.evaluate(() => { const h = window.__b6537.head, w = {}; for (const [k, i] of Object.entries(h.morphTargetDictionary)) { const v = h.morphTargetInfluences[i]; if (Math.abs(v) > 1e-6) w[k] = Number(v.toFixed(4)); } return w; });
  const A = rec.setup.aim, add = (p, q, k) => p.map((x, i) => Number((x + k * q[i]).toFixed(4))), nrm = (p) => { const l = Math.hypot(...p); return p.map((x) => x / l); };
  const f = nrm(A.map((x, i) => x - SEAT[i])), r = nrm([-f[2], 0, f[0]]);
  const C = { key: "c3_seat_l20", eye: add(SEAT, r, -0.2), fov: 70 }; rec.eye = C.eye;
  const base = `${OUT}/${C.key}`, ts = Date.now(), a = pngOf(await still(C.eye, C.fov, 0)); writeFileSync(`${base}.png`, a); const wa = await readHead();
  console.log(`[${el()} s] the plain still: ${((Date.now() - ts) / 1000).toFixed(2)} s; sha256 ${sha256(a).slice(0, 16)}; the eye ${JSON.stringify(C.eye)}`);
  // the probe: after the plain still, the eye already set; it reads and prints, sets nothing
  rec.probe = await page.evaluate(({ rows, eye, aim, fov, size }) => {
    const { head, root, mount } = window.__b6537, p9 = (q) => Number(Number(q).toPrecision(9)), out = { cameras: [], draws: [], points: [] };
    const seen = new Set(), note = (o, where) => { if (o && typeof o === "object" && o.isCamera && !seen.has(o)) { seen.add(o); o.updateMatrixWorld?.(true); out.cameras.push({ where, type: o.type, fov: o.fov, aspect: o.aspect, near: o.near, far: o.far, projectionMatrix: Array.from(o.projectionMatrix.elements).map(p9), matrixWorld: Array.from(o.matrixWorld.elements).map(p9) }); } };
    root.traverse((o) => note(o, `under the root (${o.name || o.type})`));
    for (const [nm, src] of [["window.vrPoker", window.vrPoker], ["window.vrPokerWorld", window.vrPokerWorld]]) { if (!src) continue;
      for (const k of Object.keys(src)) { let v = null; try { v = src[k]; } catch { v = null; } note(v, `${nm}.${k}`);
        if (v && typeof v === "object" && !v.isObject3D) for (const k2 of Object.keys(v).slice(0, 60)) { let v2 = null; try { v2 = v[k2]; } catch { v2 = null; } note(v2, `${nm}.${k}.${k2}`); } } }
    out.hooks = { vrPoker: Object.keys(window.vrPoker || {}), vrPokerWorld: Object.keys(window.vrPokerWorld || {}), window: Object.keys(window).filter((k) => /three|world|poker|camera|caption/i.test(k)) };
    const M4 = head.matrixWorld.constructor, V3 = head.position.constructor, e = new V3(eye[0], eye[1], eye[2]), t = new V3(aim[0], aim[1], aim[2]);
    const mw = new M4().lookAt(e, t, new V3(0, 1, 0)).setPosition(e), mwi = mw.clone().invert(), near = 0.05, far = 100, top = near * Math.tan((fov * Math.PI) / 360), pm = new M4().makePerspective(-top, top, top, -top, near, far);
    out.made = { how: "MADE from setCamera's arguments with the page's own matrix class (lookAt, up 0 1 0; makePerspective, aspect 1, near 0.05, far 100)", eye, aim, fov, size, projectionMatrix: Array.from(pm.elements).map(p9), matrixWorld: Array.from(mw.elements).map(p9) };
    mount.traverse((o) => { if (!o.isMesh) return; o.updateWorldMatrix(true, false); const d = o.morphTargetDictionary, inf = o.morphTargetInfluences ?? [];
      out.draws.push({ name: o.name, under: o.parent?.name ?? null, points: o.geometry.attributes.position.count, bones: o.isSkinnedMesh ? o.skeleton.bones.length : 0, relative: Boolean(o.geometry.morphTargetsRelative), shapes: d ? Object.keys(d).length : 0, visible: o.visible,
        weights: d ? Object.fromEntries(Object.entries(d).filter(([, i]) => inf[i]).map(([k, i]) => [k, p9(inf[i])])) : {}, matrixWorld: Array.from(o.matrixWorld.elements).map(p9) }); });
    const g = head.geometry, mp = g.morphAttributes?.position, inf = head.morphTargetInfluences, v = new V3(), d = new V3(), b = new V3();
    for (const i of rows) { v.fromBufferAttribute(g.attributes.position, i); b.copy(v);
      if (mp && inf) for (let k = 0; k < mp.length; k++) { const w = inf[k]; if (!w) continue; d.fromBufferAttribute(mp[k], i); if (!g.morphTargetsRelative) d.sub(b); v.addScaledVector(d, w); }
      v.applyMatrix4(head.matrixWorld); const room = [p9(v.x), p9(v.y), p9(v.z)]; v.applyMatrix4(mwi).applyMatrix4(pm);
      out.points.push({ row: i, room, px: [Number((((v.x + 1) * size) / 2).toFixed(4)), Number((((1 - v.y) * size) / 2).toFixed(4))], depth: Number(v.z.toFixed(7)) }); }
    const hm = Array.isArray(head.material) ? head.material[0] : head.material, fnInfo = (fn) => (fn ? { length: String(fn).length, head: String(fn).replace(/\s+/g, " ").slice(0, 200) } : null);
    out.material = { isArray: Array.isArray(head.material), count: Array.isArray(head.material) ? head.material.length : 1, type: hm.type, name: hm.name, side: hm.side, depthWrite: hm.depthWrite, depthTest: hm.depthTest, depthFunc: hm.depthFunc, alphaTest: hm.alphaTest, transparent: hm.transparent, opacity: hm.opacity,
      alphaToCoverage: hm.alphaToCoverage ?? null, alphaHash: hm.alphaHash ?? null, blending: hm.blending, colorWrite: hm.colorWrite, polygonOffset: hm.polygonOffset, polygonOffsetFactor: hm.polygonOffsetFactor, polygonOffsetUnits: hm.polygonOffsetUnits, vertexColors: hm.vertexColors, flatShading: hm.flatShading,
      visible: hm.visible, wireframe: hm.wireframe, displacementMap: Boolean(hm.displacementMap), displacementScale: hm.displacementScale ?? null, alphaMap: Boolean(hm.alphaMap), map: Boolean(hm.map), defines: hm.defines ?? null, onBeforeCompile: fnInfo(hm.onBeforeCompile),
      cacheKey: (() => { try { return String(hm.customProgramCacheKey()).slice(0, 300); } catch (e) { return `failed: ${e}`; } })(), userData: Object.keys(hm.userData || {}) };
    { const gq = head.geometry, pk = Object.keys(gq.attributes).find((k) => /^_?part$/i.test(k)), pa = gq.attributes[pk], ix = gq.index, kinds = {};
      for (let t = 0; t + 2 < ix.count; t += 3) { const a = Math.round(pa.getX(ix.getX(t))), b = Math.round(pa.getX(ix.getX(t + 1))), c = Math.round(pa.getX(ix.getX(t + 2))), k = a === b && b === c ? a : -2, n = t / 3; const q = (kinds[k] ??= { triangles: 0, least: n, greatest: n }); q.triangles += 1; q.greatest = n; }
      const others = []; mount.traverse((o) => { if (!o.isMesh) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; others.push({ name: o.name, renderOrder: o.renderOrder, visible: o.visible, material: m.type, side: m.side, transparent: m.transparent, depthWrite: m.depthWrite, depthTest: m.depthTest, alphaTest: m.alphaTest }); });
      out.order = { headRenderOrder: head.renderOrder, drawsOfTheHead: 1, groups: gq.groups.map((q) => ({ start: q.start, count: q.count, materialIndex: q.materialIndex })), drawRange: { start: gq.drawRange.start, count: Number.isFinite(gq.drawRange.count) ? gq.drawRange.count : "Infinity" }, indexCount: ix.count,
        trianglesAKindByNumberInTheOneDraw: kinds, layersMask: head.layers.mask, frustumCulled: head.frustumCulled, customDepthMaterial: Boolean(head.customDepthMaterial), onBeforeRender: fnInfo(head.onBeforeRender), meshesUnderTheMount: others }; }
    const cap = []; for (const n of document.querySelectorAll("*")) { const id = `${n.id || ""} ${typeof n.className === "string" ? n.className : ""}`; if (/caption|subtitle/i.test(id)) cap.push({ tag: n.tagName, id: id.trim().slice(0, 60), text: (n.textContent || "").slice(0, 80), display: getComputedStyle(n).display }); }
    out.captions = { elementsNamedCaptionOrSubtitle: cap.slice(0, 8), count: cap.length, canvases: document.querySelectorAll("canvas").length, stateTalk: JSON.stringify(window.vrPoker.state().talk ?? null).slice(0, 400) };
    return out;
  }, { rows: SETS.probeRows, eye: C.eye, aim: rec.setup.aim, fov: C.fov, size: SIZE });
  writeFileSync(`${OUT}/probe.json`, JSON.stringify(rec.probe, null, 1) + "\n");
  console.log(`[${el()} s] the head's material: ${JSON.stringify(rec.probe.material)}`); console.log(`[${el()} s] the draw order: ${JSON.stringify(rec.probe.order)}`);
  console.log(`[${el()} s] the probe: cameras found ${rec.probe.cameras.length}; draws ${rec.probe.draws.length}; points ${rec.probe.points.length}; captions ${JSON.stringify(rec.probe.captions)}`);
  const paints = {};
  for (const k of ["own"]) { const b = pngOf(await still(C.eye, C.fov, k)); writeFileSync(`${base}.${k}.png`, b); paints[k] = { file: `${base}.${k}.png`, sha256: sha256(b), triangles: rec.setup.painted[k] }; console.log(`[${el()} s] the ${k} still: sha256 ${sha256(b).slice(0, 16)}`); }
  const wb = await readHead();
  const a2 = pngOf(await still(C.eye, C.fov, 0)); writeFileSync(`${base}.again.png`, a2); rec.plainAgain = { sha256: sha256(a2), theSameBytesAsThePlain: sha256(a2) === sha256(a) };
  rec.alone = await page.evaluate(() => ({ panes: window.__b6537.alone, notes: window.__b6537.notes, seen: window.__b6537.seen }));
  console.log(`[${el()} s] the plain again: ${JSON.stringify(rec.plainAgain)}; the panes alone: ${JSON.stringify(rec.alone)}`);
  rec.cells.push({ key: C.key, eye: C.eye, fovDegrees: C.fov, plain: `${base}.png`, plainSha256: sha256(a), paints, weightsAfterThePlain: wa, weightsAfterTheLastPaintTheSame: JSON.stringify(wa) === JSON.stringify(wb) });
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the trace drawer: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}; the head: ${JSON.stringify(rec.head)}`);
console.log(`  the instant's rule: ${rec.instantRule}; the instant ${JSON.stringify(rec.instant)}; jawOpen over the rule's frames ${JSON.stringify(rec.jawOfThePool)}`);
console.log(`  the cell: ${JSON.stringify(rec.cells[0] ?? null)}`);
console.log(`  head asks ${heads.length}; sound asks ${sound.length}, with the tip's bytes ${sound.filter((s) => s.answered.startsWith("the tip's")).length}; the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 6))}`);
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
