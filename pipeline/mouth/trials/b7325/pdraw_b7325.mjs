// pdraw_b7325.mjs (B7325 (2); WORDS_b7325.md pushed first; written by mk_b7325.py from fdraw_b7311.mjs by content). ONE page, ONE cell (the seat's own eye), two stills:
// the plain (the control), then ONE still with the eight flat pieces (parts 0 to 7) shown at once, each in its own flat colour; pieces hidden and colours put back, and checked.
// No point colour touched. Lays nothing; writes in --out alone. The lines below are fdraw_b7311.mjs's own but for the PARTS line and the tail.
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
const PARTS = [[0, "skin"], [1, "upper teeth"], [2, "lower teeth"], [3, "tongue"], [4, "gums"], [5, "lining"], [6, "hair"], [7, "brow"]];  // B7325: eight flat pieces, not five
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
  const liftStill5 = (eye, fov, rgb) => page.evaluate(({ eye, aim, fov, rgb }) => { const k = window.__b6374, head = k.head, g = head.geometry, key = Object.keys(g.attributes).find((n) => /^_?part$/i.test(n)), pa = g.attributes[key], ca = g.attributes.color; if (!pa || !ca || ca.isInterleavedBufferAttribute || !ca.array) return { url: null, error: "the head's geometry holds no part attribute or no plain colour attribute", attributes: Object.keys(g.attributes) }; for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; } const n = ca.itemSize, old = ca.array.slice(), seen = { 4: {}, 5: {} }; let from = -1, set = 0, url = null, error = null; for (let i = 0; i < pa.count; i++) { const p = Math.round(pa.getX(i)); if (p === 4 || p === 5) { const c = Array.from(old.subarray(n * i, n * i + n)).join(" "); seen[p][c] = (seen[p][c] || 0) + 1; if (p === 4 && from < 0) from = i; } } if (ca.array.constructor.name !== "Uint8Array" || !ca.normalized || (n !== 3 && n !== 4)) return { url: null, error: "the colour array is not Uint8, normalized, of 3 or 4 a point" }; const to = n === 4 ? [rgb[0], rgb[1], rgb[2], 255] : [rgb[0], rgb[1], rgb[2]]; try { for (let i = 0; i < pa.count; i++) if (Math.round(pa.getX(i)) === 5) { for (let j = 0; j < n; j++) ca.array[n * i + j] = to[j]; set += 1; } ca.needsUpdate = true; window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } catch (e) { error = String(e && e.stack ? e.stack : e).slice(0, 400); } finally { ca.array.set(old); ca.needsUpdate = true; } let same = true; for (let i = 0; i < old.length; i++) if (ca.array[i] !== old[i]) { same = false; break; } return { url, error, colourAttribute: { itemSize: n, normalized: ca.normalized, array: ca.array.constructor.name, count: ca.count }, coloursOfPart4: seen[4], coloursOfPart5: seen[5], setTo: to, fromPoint: from, pointsSet: set, theColourIsBack: same }; }, { eye, aim: rec.setup.aim, fov, rgb });
  // ---- B7325: ONE cell, two stills: the plain (the control), then all eight flat pieces shown at once, each in its own colour; frame 46 asked ONCE ----
  const FLAT = { 0: 0xff0000, 1: 0x00ff00, 2: 0x0000ff, 3: 0xff00ff, 4: 0xffff00, 5: 0x00ffff, 6: 0xffffff, 7: 0xff8000 }, CONTROL = { film: "cf80c7d9a17622e5", rough: "9da0ca59754e210a" }[TIER];
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  const paintAll = (eye, fov) => page.evaluate(({ eye, aim, fov, flat }) => { const k = window.__b6374, old = {}, shown = {}; let url = null, error = null;
    try { for (const [p, o] of Object.entries(k.over)) { o.morphTargetInfluences = k.head.morphTargetInfluences; old[p] = o.material.color.clone(); if (flat[p] !== undefined) { o.material.color.setHex(flat[p]); o.visible = true; shown[p] = o.material.color.getHexString(); } }
      window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } catch (e) { error = String(e && e.stack ? e.stack : e).slice(0, 400); }
    finally { for (const [p, o] of Object.entries(k.over)) { o.visible = false; if (old[p]) o.material.color.copy(old[p]); } }
    return { url, error, pieces: Object.keys(k.over).length, shown, hiddenAndColoursBack: Object.entries(k.over).every(([p, o]) => !o.visible && old[p] && o.material.color.equals(old[p])), coloursAfter: Object.fromEntries(Object.entries(k.over).map(([p, o]) => [p, o.material.color.getHexString()])) }; }, { eye, aim: rec.setup.aim, fov, flat: FLAT });
  { const ts = Date.now(), pf = `${TIER}_f46_c1_seat.plain.png`;
    const ps = save(pf, await still(SEAT, 70, null)); console.log(`[${el()} s] c1_seat plain: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${ps.slice(0, 16)}; the control's ${CONTROL}: ${ps.slice(0, 16) === CONTROL} (no stop either way)`);
    rec.control = { file: `${OUT}/${pf}`, sha256: ps, wanted: CONTROL, theControlsBytes: ps.slice(0, 16) === CONTROL };
    const tl = Date.now(), qf = `${TIER}_f46_c1_seat.parts.png`, pw = await paintAll(SEAT, 70); if (!pw.url) throw new Error(`the painted still: ${pw.error}`);
    const qs = save(qf, pw.url); delete pw.url; console.log(`[${el()} s] c1_seat all parts flat: ${((Date.now() - tl) / 1000).toFixed(1)} s; sha256 ${qs.slice(0, 16)}; pieces ${pw.pieces}; shown ${JSON.stringify(pw.shown)}; hidden and colours back ${pw.hiddenAndColoursBack}; error ${pw.error || "none"}; triangles painted ${JSON.stringify(rec.setup.painted)}`);
    rec.painted = { file: `${OUT}/${qf}`, sha256: qs, read: pw, weightsAfter: await readHead() }; }
  rec.atTheEnd = await readAt();
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
rec.checks = { headAsks: heads.length, headSha256: rec.asked.headGiven.sha256.slice(0, 16), cells: rec.cells.length, coloursBack: rec.cells.every((c) => c.liftRead.theColourIsBack === true), plainAgainTheSame: rec.plainAgain ? rec.plainAgain.theSameBytesAsThePlain : null,
  soundAsks: sound.length, soundWithTheTipsBytes: sound.filter((s) => s.answered.startsWith("the tip's")).length, notesThatAreErrors: notes.filter((n) => n.startsWith("error")).length };
writeFileSync(`${OUT}/print_${TIER}.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the lift's drawer, ${TIER}: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}`);
console.log(`  the head: ${JSON.stringify(rec.head)}`);
console.log(`  frame given ${JSON.stringify(rec.frame)}; at the frame: ${JSON.stringify(rec.at)}; jawOpen ${rec.jawAt46}; at the end: ${JSON.stringify(rec.atTheEnd)}`);
console.log(`  the aim: ${JSON.stringify(rec.setup && rec.setup.aim)}; rows a part: ${JSON.stringify(rec.setup && rec.setup.rowsAPart)}`);
console.log(`  the cells: ${JSON.stringify(rec.cells.map((c) => ({ key: c.key, plain: c.plainSha256.slice(0, 16), lift: c.liftSha256.slice(0, 16), same: c.liftTheSameBytesAsThePlain, pointsSet: c.liftRead.pointsSet, setTo: c.liftRead.setTo, coloursOfPart5: c.liftRead.coloursOfPart5, back: c.liftRead.theColourIsBack })))}`);
console.log(`  checks: ${JSON.stringify(rec.checks)}`);
console.log(`  sound asks not answered with the tip's bytes: ${JSON.stringify(sound.filter((s) => !s.answered.startsWith("the tip's")).map((s) => s.path))}`);
console.log(`  the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 8))}`);
console.log(`the print: ${OUT}/print_${TIER}.json`);
process.exit(code);
