// ddraw_b7552.mjs (B7552 (5); WORDS_b7552.md pushed first; cdraw_b7543.mjs copied and changed by hand in four places: this line; the wrap hung before OFF; the fourth still HEADS ALONE; the wrap's rows taken at each still).
// FOUR stills: OFF; ON as b7419 made it; HEADS ALONE (ON, and the wrap sets a mesh's range past its end where the shadow camera is a top light's and the mesh is no head or eyeball, and where it is the lamp's and the mesh is one); BACK.
// The wrap: every mesh's own onBeforeShadow and onAfterShadow are wrapped in the page; between them the renderer's own calls and triangles are read, and which shadow camera asked. No line under src; no file of /tmp/b7419 changed.
// cdraw_b7543.mjs (B7543 (4); WORDS_b7543.md pushed first; written by mk_b7543.py from fdraw_b7529.mjs by content). ONE page of --tier rough, ONE cell (the seat's own eye), three stills:
// OFF (as it stands); ON (the mark __b7419cast set, every head and eyeball mesh made to cast, frame 46 asked again); BACK (all put back). Round each still the renderer's draws and triangles
// are counted by a counter hung in the page on the renderer's own info.update and shadowMap.render and taken off after the still. The head is the one --head names. Lays nothing; writes in --out alone.
// ldraw_b7251.mjs (B7251 (3); WORDS_b7251.md pushed first; written by mk_b7251.py from idraw_b7118.mjs by content). ONE page of --tier (rough or film),
// Vince, night.first, C6.21, seed 1987, 1080 x 1080; frame 46 asked ONCE and directly; two cells (the seat's own eye at 70 degrees; the draws' eye close,
// 13.313 degrees); five stills: c1 plain, c1 lift, c5 plain, c5 lift, c1 plain again. The lift is b7118's own text: part 5's points take the colour of
// part 4's first point in the page's own colour array for that still alone; the colour put back and checked. Lays nothing; writes in --out alone.
//   node ldraw_b7251.mjs --pagelib <page.mjs> --tier <rough|film> --preset night.first --line C6.21 --head <file> --tipmap <file> --rootpublic <dir> --sound <dir> --out <dir>
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
for (const n of ["preset", "line", "head", "tipmap", "rootpublic", "sound", "out", "pagelib", "tier"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
const { openPage, pngOf } = await import(pathToFileURL(resolve(flag("pagelib"))).href);   // the tip's own tools/lib/page.mjs, in the scratch clone
const LIMIT = 300, LIMITREAD = 300, LIMITTHEN = 300, WITHINSTANT = argv.includes("--withinstant");
const PRESET = flag("preset"), LINE = flag("line"), LAST = Number(flag("last", "52")), OUT = resolve(flag("out")), ROOTPUBLIC = resolve(flag("rootpublic")), SOUND = resolve(flag("sound")), SIZE = 1080;
mkdirSync(OUT, { recursive: true });
const MAN = "Vince", TIER = flag("tier"), EYE = [0, 1.25, 0.898], SEAT = [0, 1.2, 0.9];
const PARTS = [[1, "upper teeth"], [2, "lower teeth"], [3, "tongue"], [4, "gums"], [5, "lining"]];
const closeFov = (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / 6) * 180) / Math.PI;
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const blobName = (b) => createHash("sha1").update(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b])).digest("hex");
const tipMap = Object.fromEntries(readFileSync(flag("tipmap"), "utf8").split("\n").filter(Boolean).map((l) => { const [blob, ...p] = l.trim().split(/\s+/); return [p.join(" "), blob]; }));
const HEAD = readFileSync(resolve(flag("head")));
const rec = { asked: { preset: PRESET, line: LINE, lastFrameAsked: LAST, man: MAN, tier: TIER, seed: 1987, width: SIZE, height: SIZE, seatEye: SEAT, drawsEye: EYE, closeFovDegrees: Number(closeFov.toFixed(3)), headGiven: { file: resolve(flag("head")), bytes: HEAD.length, sha256: sha256(HEAD) } }, cells: [] };
const notes = [], sound = [], heads = []; const t0 = Date.now(); let code = 0, opened = null; const el = () => ((Date.now() - t0) / 1000).toFixed(0);
process.on("SIGTERM", () => { try { rec.error = `ended from outside (SIGTERM) at ${el()} s; the print holds what was taken to then`; rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
  writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n"); console.log(`ENDED FROM OUTSIDE at ${el()} s: the print is written with ${rec.cells.length} cells, ${(rec.hooked || []).length} reads, frame 20 ${rec.then ? "read" : "not read"}`); } finally { process.exit(8); } });
try {
  opened = await openPage({ width: SIZE, height: SIZE, tier: TIER, seed: 1987, query: { preset: PRESET } });
  const page = opened.page;
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") notes.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.route("**/audio/*/voice/*.json", (route) => {
    const path = new URL(route.request().url()).pathname, want = tipMap[`public${path}`] ?? null;
    for (const [dir, from] of [[SOUND, "shared memory (read from the tip by git show)"], [ROOTPUBLIC, "the root clone's file"]]) { const file = `${dir}${path}`;
      if (want && existsSync(file)) { const b = readFileSync(file); if (blobName(b) === want) { sound.push({ path, answered: `the tip's bytes, from ${from}` }); return route.fulfill({ status: 200, contentType: "application/json", body: b }); } } }
    sound.push({ path, answered: "the page's own server" }); return route.continue();
  });
  await page.route(`**/vince-head.${TIER}.glb*`, (route) => { heads.push(new URL(route.request().url()).pathname); return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: HEAD }); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  rec.take = await page.evaluate(async ({ preset, line }) => { const t = await window.vrPoker.makeTake({ preset, line }); const l = await window.vrPoker.loadTake(t.text); return { sha256: t.sha256, ticks: t.ticks, loaded: l }; }, { preset: PRESET, line: LINE });
  // the head
  rec.head = await page.evaluate(() => {
    let root = window.vrPokerWorld?.lights?.group; if (!root) return { error: "the page holds no vrPokerWorld.lights.group" };
    while (root.parent) root = root.parent;
    const mount = root.getObjectByName("vince_head_mount"); if (!mount) return { error: "no vince_head_mount in the scene" };
    let head = null, n = 0; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) { head = o; n += 1; } });
    if (!head) return { error: "no head mesh with shapes under vince_head_mount" };
    window.__b6374 = { head, root };
    return { mesh: head.name, headMeshesUnderTheMount: n, skinned: Boolean(head.isSkinnedMesh), shapes: Object.keys(head.morphTargetDictionary).length, points: head.geometry.attributes.position.count, holdsJawOpen: "jawOpen" in head.morphTargetDictionary, material: (Array.isArray(head.material) ? head.material[0] : head.material).type };
  });
  if (rec.head.error) throw new Error(`the head: ${rec.head.error}`);
  if (!rec.head.holdsJawOpen) throw new Error("the page's head holds no shape jawOpen");
  // ---- B7251: frame 46 asked directly ----
  rec.frame = await page.evaluate((f) => window.vrPoker.frame(f), 46);
  const readAt = () => page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men?.[man];
    return { infoPreset: i.preset, worldPreset: w.preset, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets, worldTick: w.tick, action: m?.action, variant: m?.variant, actionSince: m?.actionSince, actionUntil: m?.actionUntil, lineId: m?.lineId ?? null, lastLineId: m?.lastLineId ?? null,
      speaking: (w.talk?.speaking ?? []).map((s) => ({ lineId: s.lineId, speaker: s.speaker, startTick: s.startTick, endTick: s.endTick })) }; }, MAN);
  rec.at = await readAt();
  rec.jawAt46 = await page.evaluate(() => { const h = window.__b6374.head; return Number(h.morphTargetInfluences[h.morphTargetDictionary.jawOpen].toFixed(5)); });
  console.log(`[${el()} s] frame 46 asked directly: ${JSON.stringify(rec.frame)}; action ${rec.at.action}, tick ${rec.at.worldTick}, tier ${rec.at.tier}; jawOpen ${rec.jawAt46} (the walk of b7118: 0.35537)`);
  if (rec.at.action !== "laugh" || rec.at.worldTick !== 92) throw new Error(`at frame 46 by the direct ask the action is ${rec.at.action} at tick ${rec.at.worldTick}; not the laugh at tick 92; nothing is drawn`);
  if (rec.at.tier !== TIER) throw new Error(`the page says tier ${rec.at.tier}; ${TIER} was asked; nothing is drawn`);
  rec.setup = await page.evaluate(({ parts }) => {
    const { head, root } = window.__b6374, g = head.geometry, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)); if (!key) return { error: "the page keeps no part attribute" };
    const pa = g.attributes[key], pos = g.attributes.position, idx = g.index, cnt = idx ? idx.count : pos.count, part = new Int32Array(pa.count), rows = {};
    for (let i = 0; i < pa.count; i++) { part[i] = Math.round(pa.getX(i)); rows[part[i]] = (rows[part[i]] || 0) + 1; }
    const tri = {}, tris = {}; let all = 0, mixed = 0, mixedWithTheMouth = 0; for (const [k] of parts) tri[k] = [];
    for (let t = 0; t + 2 < cnt; t += 3) { const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2; all += 1;
      if (part[a] === part[b] && part[b] === part[c]) { tris[part[a]] = (tris[part[a]] || 0) + 1; if (tri[part[a]]) tri[part[a]].push(a, b, c); }
      else { mixed += 1; if ([part[a], part[b], part[c]].some((p) => p >= 1 && p <= 5)) mixedWithTheMouth += 1; } }
    let Basic = null; root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor; });
    if (!Basic) return { error: "the page's scene holds no MeshBasicMaterial to take the class from" };
    const hm = Array.isArray(head.material) ? head.material[0] : head.material, over = {};
    for (const [k] of parts) { if (!tri[k].length) continue;
      const mat = new Basic({ color: 0x00ff00 }); mat.toneMapped = false; mat.fog = false; mat.side = hm.side; mat.polygonOffset = false;
      const geo = new g.constructor(); for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, a);
      geo.morphAttributes = g.morphAttributes; geo.morphTargetsRelative = g.morphTargetsRelative; geo.setIndex(tri[k]);
      const o = new head.constructor(geo, mat); o.name = `b6374_part_${k}_flat`; o.morphTargetInfluences = head.morphTargetInfluences; o.morphTargetDictionary = head.morphTargetDictionary;
      o.renderOrder = head.renderOrder + 1; o.frustumCulled = false; if (head.isSkinnedMesh) o.bind(head.skeleton, head.bindMatrix); o.visible = false; head.add(o); over[k] = o; }
    window.__b6374.over = over;
    let sx = 0, sy = 0, sz = 0, n = 0; for (let i = 0; i < pos.count; i++) if (part[i] === 1 || part[i] === 2) { sx += pos.getX(i); sy += pos.getY(i); sz += pos.getZ(i); n += 1; }
    if (!n) return { error: "no row of part 1 or 2" };
    head.updateWorldMatrix(true, false);
    const V3 = head.position.constructor, mid = [sx / n, sy / n, sz / n], v = (x, y, z) => head.localToWorld(new V3(x, y, z));
    const aim = v(mid[0], mid[1], mid[2]), ahead = v(mid[0], mid[1], mid[2] + 1).sub(aim), scale = ahead.length(); ahead.normalize();
    const r4 = (q) => [q.x, q.y, q.z].map((x) => Number(x.toFixed(4))), deg = (r) => Number(((r * 180) / Math.PI).toFixed(2));
    return { partsFrom: `the page's own attribute ${key}`, rowsAPart: rows, trianglesOfTheHead: all, trianglesAPart: tris, trianglesOfMixedParts: mixed, ofThoseWithARowOfParts1To5: mixedWithTheMouth, painted: Object.fromEntries(Object.entries(tri).map(([k, t]) => [k, t.length / 3])),
      material: "a MeshBasicMaterial of the page's own three, colour 0x00ff00, no light, not tone mapped, no polygon offset, the head's own side", headSide: hm.side, depthTest: true,
      middleOfParts1And2AtRestInTheHeadsFrame: mid.map((x) => Number(x.toFixed(5))), aim: r4(aim), headScaleInTheRoom: Number(scale.toFixed(4)), headForward: { vector: r4(ahead), turnDegrees: deg(Math.atan2(ahead.x, ahead.z)), pitchDegrees: deg(Math.asin(Math.max(-1, Math.min(1, ahead.y)))) } };
  }, { parts: PARTS });
  if (rec.setup.error) throw new Error(`the setup failed: ${rec.setup.error}`);
  const still = (eye, fov, part) => page.evaluate(({ eye, aim, fov, part }) => { const k = window.__b6374; for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = k.head.morphTargetInfluences; } if (part && k.over[part]) k.over[part].visible = true;
    window.vrPoker.setCamera(eye, aim, fov); const url = window.vrPoker.still("eyes"); for (const o of Object.values(k.over)) o.visible = false; return url; }, { eye, aim: rec.setup.aim, fov, part });
  const readHead = () => page.evaluate(() => { const h = window.__b6374.head, w = {}; for (const [k, i] of Object.entries(h.morphTargetDictionary)) { const v = h.morphTargetInfluences[i]; if (Math.abs(v) > 1e-6) w[k] = Number(v.toFixed(4)); } return w; });
  const A = rec.setup.aim, add = (p, q, k) => p.map((x, i) => Number((x + k * q[i]).toFixed(4))), nrm = (p) => { const l = Math.hypot(...p); return p.map((x) => x / l); };
  const f = nrm(A.map((x, i) => x - SEAT[i])), r = nrm([-f[2], 0, f[0]]); rec.seatRight = r.map((x) => Number(x.toFixed(4)));
  const dist = (e) => Number(Math.hypot(...A.map((x, i) => x - e[i])).toFixed(4));
  // ---- B7529: ONE cell, three stills: as it stands, the shadow, back; the head's program read after each ----
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  const lights = () => page.evaluate(() => { const root = window.__b6374.root, rd = (n) => { const l = root.getObjectByName(n); return l ? { name: n, casts: l.castShadow, strength: Number(l.intensity.toFixed(4)), mapDrawn: Boolean(l.shadow && l.shadow.map) } : { name: n, error: "not in the scene" }; };
    const cast = {}; root.traverse((o) => { if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) { const k = `${o.name} casts ${o.castShadow}, its own word ${JSON.stringify(o.userData.castShadow)}`; cast[k] = (cast[k] || 0) + 1; } });
    return { mark: globalThis.__b7419cast === true, lights: ["world.light.lamp", "world.light.man-top-sal", "world.light.man-top-vince", "world.light.man-top-donnie"].map(rd), headsAndEyeballs: cast }; });
  const setShadow = (on) => page.evaluate(async (on) => { const k = window.__b6374, root = k.root; let n = 0;
    if (on) { k.b7419 = []; root.traverse((o) => { if (o.isMesh && (o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) { k.b7419.push({ o, cast: o.castShadow, had: Object.prototype.hasOwnProperty.call(o.userData, "castShadow"), word: o.userData.castShadow }); o.castShadow = true; delete o.userData.castShadow; n += 1; } }); globalThis.__b7419cast = true; }
    else { globalThis.__b7419cast = false; for (const m of k.b7419 || []) { m.o.castShadow = m.cast; if (m.had) m.o.userData.castShadow = m.word; n += 1; } k.b7419 = []; }
    const frame = await window.vrPoker.frame(46); return { meshes: n, frame }; }, on);
  rec.hook = await page.evaluate(() => { const k = window.__b6374, head = k.head, root = k.root, on = [];
    const hang = (o, what) => { const prev = o.onBeforeRender; o.onBeforeRender = function (r, ...rest) { if (r && r.properties && typeof r.getContext === "function") { k.b7493renderer = r; k.b7493handed = (k.b7493handed || 0) + 1; } return typeof prev === "function" ? prev.call(this, r, ...rest) : undefined; }; on.push(what); };
    hang(head, "the head's own call before it is drawn"); if (root.isScene) hang(root, "the scene's own call before it is drawn");
    return { hungOn: on, rootIsScene: root.isScene === true }; });
  console.log(`[${el()} s] the listeners for the renderer: ${JSON.stringify(rec.hook)}`);
  const prog = (label) => page.evaluate((label) => { const k = window.__b6374, head = k.head, root = k.root, mats = Array.isArray(head.material) ? head.material : [head.material];
    let tagMs = null; root.traverse((o) => { if (o.userData && o.userData.headFeltTagMs !== undefined) tagMs = o.userData.headFeltTagMs; });
    return { label, mark: globalThis.__b7493one === true, headFeltTagMs: tagMs, rendererHanded: k.b7493handed || 0, materialsOfTheHead: mats.length, materials: mats.map((m) => { let key; try { key = String(m.customProgramCacheKey()); } catch (e) { key = `error: ${String(e).slice(0, 120)}`; }
      const o = { name: m.name, type: m.type, version: m.version, ownKey: Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey"), keyLetters: key.length, keyNamesHeadSkinV3Vince: /headSkinV3:vince/.test(key), key: key.slice(0, 300), ownCompile: Object.prototype.hasOwnProperty.call(m, "onBeforeCompile") };
      const r = k.b7493renderer; if (!r) { o.program = "NOT READ: the page handed the drawer no renderer"; return o; }
      try { const p = r.properties.get(m), cp = p && p.currentProgram, gl = r.getContext(); if (!cp) { o.program = "NOT READ: the material holds no current program"; return o; }
        const fs = gl.getShaderSource(cp.fragmentShader) || "", vs = gl.getShaderSource(cp.vertexShader) || "", mm = fs.match(/float vmScale = mix\(1\.0, ([0-9.]+), step\(0\.99, vMouthInside\)\)/), ck = String(cp.cacheKey);
        o.program = { id: cp.id, usedTimes: cp.usedTimes, programsHeldByTheMaterial: p.programs && typeof p.programs.size === "number" ? p.programs.size : null, programsOfTheRenderer: r.info && r.info.programs ? r.info.programs.length : null,
          cacheKeyLetters: ck.length, cacheKeyNamesHeadSkinV3Vince: /headSkinV3:vince/.test(ck),
          fragmentLetters: fs.length, holdsTheBlocksMark: fs.includes("/* world.lights:headSkinLight */"), holdsVmScale: fs.includes("vmScale"), numberInTheMix: mm ? mm[1] : null, timesVmScaleMultiplies: (fs.match(/\*= vmScale;/g) || []).length,
          holdsLightsFragmentEndsOwnWords: fs.includes("world.lights:headSkinLight"), vertexLetters: vs.length, vertexHoldsThePartsTest: vs.includes("vMouthInside = (_part > 2.5 && _part < 5.5) ? 1.0 : 0.0") }; }
      catch (e) { o.program = `NOT READ: ${String(e).slice(0, 200)}`; }
      return o; }) }; }, label);
  // ---- B7543: the renderer's counts round each still; the 9 meshes' triangles once ----
  const countOn = () => page.evaluate(() => { const k = window.__b6374, r = k.b7493renderer; if (!r) return { error: "the page handed the drawer no renderer" };
    const c = k.b7543 = { update: r.info.update, shadowRender: r.shadowMap.render, inShadow: false, all: { calls: 0, triangles: 0, other: 0 }, shadow: { calls: 0, triangles: 0, other: 0 }, passes: [], frame0: r.info.render.frame, autoReset: r.info.autoReset, raw0: { calls: r.info.render.calls, triangles: r.info.render.triangles } };
    r.info.update = function (count, mode, instanceCount) { const t = mode === 4 ? instanceCount * (count / 3) : 0; c.all.calls += 1; c.all.triangles += t; if (mode !== 4) c.all.other += 1; if (c.inShadow) { c.shadow.calls += 1; c.shadow.triangles += t; if (mode !== 4) c.shadow.other += 1; } return c.update.call(this, count, mode, instanceCount); };
    r.shadowMap.render = function (lights, scene, camera) { const a0 = c.all.calls, t0 = c.all.triangles; c.inShadow = true; try { return c.shadowRender.call(this, lights, scene, camera); } finally { c.inShadow = false; c.passes.push({ lightsGiven: Array.isArray(lights) ? lights.length : null, names: Array.isArray(lights) ? lights.map((l) => l.name) : null, draws: c.all.calls - a0, triangles: Math.round(c.all.triangles - t0) }); } };
    return { autoReset: c.autoReset, theRenderersOwnBefore: c.raw0 }; });
  const countOff = () => page.evaluate(() => { const k = window.__b6374, r = k.b7493renderer, c = k.b7543; if (!r || !c) return { error: "no renderer handed or no count begun" };
    r.info.update = c.update; r.shadowMap.render = c.shadowRender; delete k.b7543; const i = r.info.render; let own = {};
    try { const inf = window.vrPoker.info(); for (const [n, v] of Object.entries(inf)) if (v && typeof v === "object" && !Array.isArray(v) && ("calls" in v || "perSample" in v || "whole" in v || "draws" in v)) own[n] = v; } catch (e) { own = { error: String(e).slice(0, 120) }; }
    return { draws: c.all.calls, triangles: Math.round(c.all.triangles), drawsNotOfTriangles: c.all.other, inTheShadowPasses: { draws: c.shadow.calls, triangles: Math.round(c.shadow.triangles), notOfTriangles: c.shadow.other }, outsideTheShadowPasses: { draws: c.all.calls - c.shadow.calls, triangles: Math.round(c.all.triangles - c.shadow.triangles) },
      shadowPasses: c.passes, drawsOfTheScene: i.frame - c.frame0, theRenderersOwn: { calls: i.calls, triangles: i.triangles, points: i.points, lines: i.lines, autoReset: r.info.autoReset }, held: { geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs ? r.info.programs.length : null }, thePagesOwn: own }; });
  // ---- B7552: the wrap's rows, taken and emptied; the casters as the page holds them ----
  const wrapTake = () => page.evaluate(() => { const W = window.__b6374.b7552; if (!W) return { error: "no wrap hung" }; const rows = W.rows, cuts = W.cuts; W.rows = {}; W.cuts = 0; return { mode: W.mode, cutsByTheWrap: cuts, rows }; });
  const casters = () => page.evaluate(() => { const k = window.__b6374, W = k.b7552, out = {}; k.root.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine) || !o.castShadow) return; const g = o.geometry, n = g.index ? g.index.count : g.attributes.position.count, key = `${W.ownerOf(o)}|${o.name || o.type}`;
    const row = { triangles: Math.round(n / 3), range: [g.drawRange.start, Number.isFinite(g.drawRange.count) ? g.drawRange.count : "all"], culled: o.frustumCulled, skinned: o.isSkinnedMesh === true, instances: o.isInstancedMesh ? o.count : null, visible: o.visible }; if (out[key]) { out[key].more = (out[key].more || 1) + 1; } else out[key] = row; }); return out; });
  const one = async (key, file) => { const ts = Date.now(), before = await wrapTake(), c0 = await countOn(), url = await still(SEAT, 70, null), c = await countOff(), w = await wrapTake(), s = save(file, url), l = await lights(), p = await prog(key), cs = await casters();
    console.log(`[${el()} s] ${key}: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${s.slice(0, 16)}; THE COUNTS: ${JSON.stringify(c)}; begun ${JSON.stringify(c0)}; BY MAP AND MESH: ${JSON.stringify(w)}; ${JSON.stringify(l)}`);
    rec.cells.push({ key, frame: 46, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees", eye: SEAT, fovDegrees: 70, file: `${OUT}/${file}`, sha256: s, counts: c, countBegun: c0, byMapAndMesh: w, rowsBeforeTheStill: before, castersAfter: cs, after: l, program: p, weights: await readHead(), at: await readAt() }); return s; };
  rec.handed = await page.evaluate(async () => { const f = await window.vrPoker.frame(46); return { frame: f, rendererHanded: window.__b6374.b7493handed || 0, renderer: Boolean(window.__b6374.b7493renderer) }; }); console.log(`[${el()} s] frame 46 asked once more so the page hands the renderer: ${JSON.stringify(rec.handed)}`);
  rec.nine = await page.evaluate(() => { const root = window.__b6374.root, out = []; let casters = 0, meshes = 0; root.traverse((o) => { if (!o.isMesh) return; meshes += 1; if (o.castShadow) casters += 1; if (!(o.name === "head" || /^eyeball_[LR](_\d+)?$/.test(o.name))) return;
      let own = null; for (let c = o; c && !own; c = c.parent) if (/\.built$/.test(c.name)) own = c.name; const g = o.geometry, n = g.index ? g.index.count : g.attributes.position.count;
      out.push({ name: o.name, of: own, triangles: n / 3, points: g.attributes.position.count, drawRange: [g.drawRange.start, Number.isFinite(g.drawRange.count) ? g.drawRange.count : "all"], casts: o.castShadow, culled: o.frustumCulled, skinned: o.isSkinnedMesh === true, shapes: g.morphAttributes && g.morphAttributes.position ? g.morphAttributes.position.length : 0 }); });
    return { meshesInTheScene: meshes, meshesThatCast: casters, the9: out, trianglesOfThe9: out.reduce((s, m) => s + m.triangles, 0) }; }); console.log(`[${el()} s] the 9 meshes as the page holds them: ${JSON.stringify(rec.nine)}`);
  rec.wrap = await page.evaluate(() => { const k = window.__b6374, root = k.root, r = k.b7493renderer; if (!r) return { error: "the page handed the drawer no renderer" };
    const W = k.b7552 = { mode: null, rows: {}, pend: null, cams: new Map(), wrapped: 0, cuts: 0 }, names = {};
    for (const n of ["world.light.lamp", "world.light.man-top-sal", "world.light.man-top-vince", "world.light.man-top-donnie"]) { const l = root.getObjectByName(n); names[n] = Boolean(l && l.shadow && l.shadow.camera); if (names[n]) W.cams.set(l.shadow.camera, n.replace("world.light.", "")); }
    const isHE = (n) => n === "head" || /^eyeball_[LR](_\d+)?$/.test(n);
    W.ownerOf = (o) => { const path = []; for (let c = o; c; c = c.parent) { if (/\.built$/.test(c.name)) return c.name; if (c.name.startsWith("every ") && c.parent && c.parent.name === "table") return "table"; if (c !== o && c.name) path.push(c.name); } return path.length ? `${path[path.length - 1]}>${path[0]}` : "no named parent"; };
    root.traverse((o) => { if (!o.isMesh && !o.isPoints && !o.isLine) return; const ob = o.onBeforeShadow, oa = o.onAfterShadow, owner = W.ownerOf(o), he = isHE(o.name); let kept = null;
      o.onBeforeShadow = function (rn, object, camera, shadowCamera, geometry, depthMaterial, group) { if (typeof ob === "function") ob.call(this, rn, object, camera, shadowCamera, geometry, depthMaterial, group);
        const map = W.cams.get(shadowCamera) || "another camera"; let cut = false;
        if (W.mode === "heads" && ((map.startsWith("man-top-") && !he) || (map === "lamp" && he))) { kept = [geometry, geometry.drawRange.start, geometry.drawRange.count]; geometry.setDrawRange((geometry.index ? geometry.index.count : geometry.attributes.position.count) + 3, 0); cut = true; W.cuts += 1; }
        W.pend = { key: `${map}|${owner}|${o.name || o.type}`, calls: rn.info.render.calls, triangles: rn.info.render.triangles, cut }; };
      o.onAfterShadow = function (rn, object, camera, shadowCamera, geometry, depthMaterial, group) { const p = W.pend; W.pend = null;
        if (p) { const row = W.rows[p.key] || (W.rows[p.key] = { asks: 0, draws: 0, triangles: 0, cutByTheWrap: 0 }); row.asks += 1; row.draws += rn.info.render.calls - p.calls; row.triangles += rn.info.render.triangles - p.triangles; if (p.cut) row.cutByTheWrap += 1; }
        if (kept) { kept[0].setDrawRange(kept[1], kept[2]); kept = null; }
        if (typeof oa === "function") oa.call(this, rn, object, camera, shadowCamera, geometry, depthMaterial, group); };
      W.wrapped += 1; });
    return { wrapped: W.wrapped, shadowCamerasFound: names }; });
  console.log(`[${el()} s] the wrap hung on every mesh's own shadow hooks: ${JSON.stringify(rec.wrap)}`);
  if (rec.wrap.error) throw new Error(`the wrap: ${rec.wrap.error}`);
  const s1 = await one("1 as it stands", `${TIER}_f46_c1_seat.plain.png`);
  rec.shadowOn = await setShadow(true); console.log(`[${el()} s] the mark set, the heads and eyeballs made to cast, frame 46 asked again: ${JSON.stringify(rec.shadowOn)}; ${JSON.stringify(await lights())}`);
  const s2 = await one("2 the shadow", `${TIER}_f46_c1_seat.shadow.png`);
  rec.headsAloneOn = await page.evaluate(async () => { window.__b6374.b7552.mode = "heads"; return { mode: window.__b6374.b7552.mode, frame: await window.vrPoker.frame(46) }; }); console.log(`[${el()} s] HEADS ALONE: the wrap's mode set, frame 46 asked again: ${JSON.stringify(rec.headsAloneOn)}`);
  const sh = await one("3 heads alone", `${TIER}_f46_c1_seat.heads.png`);
  rec.headsAloneOff = await page.evaluate(() => { window.__b6374.b7552.mode = null; return { mode: window.__b6374.b7552.mode }; });
  rec.shadowOff = await setShadow(false); console.log(`[${el()} s] the mark and the casting put back, frame 46 asked again: ${JSON.stringify(rec.shadowOff)}; ${JSON.stringify(await lights())}`);
  const s3 = await one("4 back", `${TIER}_f46_c1_seat.plain_again.png`);
  rec.same = { still2AsStill1: s2 === s1, stillHeadsAloneAsStill2: sh === s2, stillBackAsStill1: s3 === s1 }; console.log(`[${el()} s] the bytes: ${JSON.stringify(rec.same)}`);
  rec.atTheEnd = await readAt();
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
rec.checks = { headAsks: heads.length, headSha256: rec.asked.headGiven.sha256.slice(0, 16), cells: rec.cells.length, same: rec.same || null, soundAsks: sound.length, soundWithTheTipsBytes: sound.filter((s) => s.answered.startsWith("the tip's")).length, notesThatAreErrors: notes.filter((n) => n.startsWith("error")).length };
writeFileSync(`${OUT}/print_${TIER}.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the shadow's drawer, ${TIER}: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the site built: ${JSON.stringify(opened && opened.site ? { dir: opened.site.dir, sha256: opened.site.sha256, files: opened.site.files, bytes: opened.site.bytes, seconds: opened.site.seconds } : null)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}`);
console.log(`  the head: ${JSON.stringify(rec.head)}`);
console.log(`  frame given ${JSON.stringify(rec.frame)}; at the frame: ${JSON.stringify(rec.at)}; jawOpen ${rec.jawAt46}; at the end: ${JSON.stringify(rec.atTheEnd)}`);
console.log(`  the aim: ${JSON.stringify(rec.setup && rec.setup.aim)}; rows a part: ${JSON.stringify(rec.setup && rec.setup.rowsAPart)}`);
console.log(`  the cells: ${JSON.stringify(rec.cells.map((c) => ({ key: c.key, sha256: c.sha256.slice(0, 16) })))}`);
console.log(`  checks: ${JSON.stringify(rec.checks)}`);
console.log(`  sound asks not answered with the tip's bytes: ${JSON.stringify(sound.filter((s) => !s.answered.startsWith("the tip's")).map((s) => s.path))}`);
console.log(`  the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 8))}`);
console.log(`the print: ${OUT}/print_${TIER}.json`);
process.exit(code);
