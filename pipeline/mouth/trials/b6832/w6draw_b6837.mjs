#!/usr/bin/env node
// w6draw_b6837.mjs (B6837 (4); WORDS_P_b6837.md pushed first): ctrldraw_b6803.mjs, its lines as they stood, taken by content, but for these:
//   a. the control cells (24 stills) and B6803's own read block are left out; the read `hooked` stands as it stood, with one line more that READS
//      the page's GL state and names at the head's draw (renderer, SUBPIXEL_BITS, SAMPLES, depth and cull state); nothing is set by it.
//   b. W6: at each cell of PLAN, after a plain still read by `hooked` (the camera's matrices for W9; the corners of the named triangles and of the
//      lay's skin faces by the page's own numbers for W8), one plain still is asked with the px's part LEFT OUT of the head's own list of
//      triangles, and one with each named triangle alone left out: for that one still the head's geometry is given a NEW index without those
//      triangles (setIndex of a new array; the page's own index object is not written to) and the page's own index object is put back after
//      (`theListIsBack`). No paint is shown in any still. Then one plain still more (`back`): its bytes are set beside the first plain's.
//      No src line, no file of the head: the list is changed in the page's memory for one still and put back.
//   c. the bound is ended from outside (the chain's timeout); the drawer begins no cell past 330 s; ended from outside it writes its print.
//   d. the print holds `plan`, `w6`, `left`, `frames`.
// ctrldraw_b6803.mjs (B6803 (2); WORDS_D_b6803.md pushed first): countdraw_b6777.mjs, its lines as they stood but for these six (A to F):
//   A. --withinstant lifts the refusal of the instant among --frames (one clause of one line). Nothing else of the count is changed: the frame is
//      asked again as at any named frame, change 6 stands, the stills are made by the same lines. So frame 46's counts are this drawer's control.
//   B. AFTER every control still is taken (no control still is drawn with a hook on the head): at each cell of --readcells one more plain still is
//      asked, and while the page draws the head in it (the head's onAfterRender, put back after; kread_b6754.mjs's way) it is READ, nothing set: the
//      mesh's 68 weights by name as numbers; the bound program's morphTargetInfluences[0..67], morphTargetBaseInfluence, modelViewMatrix and
//      projectionMatrix (getUniform); the head's matrixWorld and modelViewMatrix; the camera's matrices; and for each triangle of --tris its three
//      rows from the page's own index, their places in the page's own position attribute, moved by the page's own shapes and weights, and carried
//      through the page's own matrices to px and to metres before the eye. The still is written and its sha256 set beside the control's plain's.
//   C. then --thenframe is asked and ONE plain still at --thencell is read the same way with no triangle (the head's matrixWorld and weights there).
//   D. the lead's bound for this run is 330 s by the wall (B6813), ended from outside (the chain's timeout). Under it the drawer's own stops: no
//      cell is begun past 310 s (the count drawer: 560 s; a cell forecast 17.2 s); no read still is begun past 324 s and frame 20 is not asked
//      past 320 s: those are then left out and that is printed (`left`), the run is not failed for them.
//   E. the print holds `hooked`, `then` and `left`.
//   F. if the run is ended from outside (SIGTERM), the print is written with what was taken to then, a line says so, exit 8. Nothing is drawn by it.
//   The one clause lifted, by file and line: countdraw_b6777.mjs line 90, `F === best.f`; here line 108, `(F === best.f && !WITHINSTANT)`.
// countdraw_b6777.mjs (B6777 (2); WORDS_C_b6777.md pushed first): b6374's own drawer (sheetdraw_b6374.mjs), its lines as they stood but for these:
//   1. --frames a,b,c (one to three frames, each a frame of the action "laugh" and none the instant): after the instant, the aim and the paints are
//      made AT THE INSTANT exactly as b6374 made them, the page is asked each named frame in turn and the cells are stilled at it. The aim and the
//      four eyes are therefore b6374's own, number for number; the aim is not made again at the other frames.
//   2. the cells are c1 to c4 (the close cell c5 is left out); the files and the cells' keys carry the frame (f15_c1_seat ...).
//   3. the page's lib is imported by its path (--pagelib), so no file is copied into the clone (as kread_b6754.mjs does).
//   4. the scan is 0 to --last (52 unless given), frame 0 timed first, a line every 25 frames (kread_b6754.mjs's lines); a line after each cell.
//   5. before each cell the clock is read: past 560 s no further still is taken, the print is written with what was taken, exit 7.
//   6. before every still each paint is given the head's own weights array again, and after each cell it is read whether each paint holds that
//      very array (b6374 never changed frame after making the paints; if the page makes a new array at a frame, a paint would else keep the old).
//   7. the weights check is by frame. Nothing else is changed; no weight, action, tick or look is set by hand.
// The words of b6374's own head follow as they stood:
// sheetdraw_b6374.mjs (B6374 (6); WORDS_b6374.md pushed first): the Vince drawer at the page's own instant. From sheetdraw_b6338.mjs. ONE page, rough.
// Nothing is set by hand: no weight, action, tick or look. The page makes its own take of --preset with --line (Vince's laugh row), the frames 0 to
// --last are asked one by one and Vince's action, line and his head's jawOpen weight read at each; the instant is the FIRST frame of the greatest
// jawOpen among the frames where the page gives Vince the action "laugh", or, if it gives it at none, among those where his line is --line; if
// neither, the tool stops with its print and draws nothing.
// The head: --head, given by route to the page's ask for vince-head.rough.glb (the tip's own blob written to shared memory; its sha256 printed).
// Five cells, 1080 x 1080, aimed at the middle of the rows of parts 1 and 2 at rest: the seat's eye, that eye 0.20 m right and left, the draws' eye at
// 70 degrees, and the draws' eye close (13.313 degrees). Six stills a cell: plain, then each of parts 1 to 5 painted flat at offset 0, 0 (b6338's
// paint: the head's own geometry and weights, the triangles whose three rows are of that part). Lays nothing; writes in --out alone.
//   node pipeline/mouth/sheetdraw_b6374.mjs --preset night.first --line C6.21 --head <file> --tipmap <file> --rootpublic <dir> --sound <dir> --out <dir>
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
for (const n of ["preset", "line", "head", "tipmap", "rootpublic", "sound", "out", "pagelib", "frames"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
const { openPage, pngOf } = await import(pathToFileURL(resolve(flag("pagelib"))).href);   // the tip's own tools/lib/page.mjs, in the scratch clone
const FRAMES = flag("frames").split(",").map(Number), LIMIT = 330, LIMITREAD = 330, LIMITTHEN = 330, WITHINSTANT = argv.includes("--withinstant");
const PRESET = flag("preset"), LINE = flag("line"), LAST = Number(flag("last", "52")), OUT = resolve(flag("out")), ROOTPUBLIC = resolve(flag("rootpublic")), SOUND = resolve(flag("sound")), SIZE = 1080;
mkdirSync(OUT, { recursive: true });
const MAN = "Vince", TIER = "rough", EYE = [0, 1.25, 0.898], SEAT = [0, 1.2, 0.9];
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
  await page.route("**/vince-head.rough.glb*", (route) => { heads.push(new URL(route.request().url()).pathname); return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: HEAD }); });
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
  // the instant, by the words' rule
  const scan = [];
  for (let f = 0; f <= LAST; f++) { const tf = Date.now();
    scan.push(await page.evaluate(async ({ f, man }) => { await window.vrPoker.frame(f); const w = window.vrPoker.state(), m = w.men?.[man], h = window.__b6374.head;
      return { f, tick: w.tick, action: m?.action ?? null, variant: m?.variant ?? null, lineId: m?.lineId ?? null, jaw: Number(h.morphTargetInfluences[h.morphTargetDictionary.jawOpen].toFixed(5)) }; }, { f, man: MAN }));
    const dt = (Date.now() - tf) / 1000;
    if (f === 0) { rec.firstFrame = { seconds: dt, limit: LIMIT }; console.log(`[${el()} s] frame 0 timed first: ${dt.toFixed(2)} s (read K: 11.99 s, its whole run 289 s); no still is begun past ${LIMIT} s`); }
    else if (f % 25 === 0 || f === LAST) console.log(`[${el()} s] frame ${f} of ${LAST}: ${dt.toFixed(2)} s; ${JSON.stringify(scan[f])}`);
    if ((Date.now() - t0) / 1000 > LIMIT) throw new Error(`the clock passed ${LIMIT} s in the scan at frame ${f}; nothing is drawn`);
  }
  rec.scan = scan;
  const changes = []; let last = null; for (const s of scan) { const k = `${s.action}|${s.lineId}`; if (k !== last) { changes.push({ fromFrame: s.f, tick: s.tick, action: s.action, lineId: s.lineId }); last = k; } }
  rec.scanChanges = changes;
  const laugh = scan.filter((s) => s.action === "laugh"), said = scan.filter((s) => s.lineId === LINE), pool = laugh.length ? laugh : said;
  rec.instantRule = laugh.length ? `the action "laugh" (${laugh.length} frames)` : said.length ? `no frame with the action "laugh"; the line ${LINE} (${said.length} frames)` : null;
  if (!pool.length) throw new Error(`the page gives ${MAN} neither the action "laugh" nor the line ${LINE} in frames 0 to ${LAST}; nothing is drawn`);
  const best = pool.reduce((a, s) => (s.jaw > a.jaw ? s : a), pool[0]); rec.instant = best;
  rec.framesAsked = FRAMES;
  if (!FRAMES.length || FRAMES.length > 3 || new Set(FRAMES).size !== FRAMES.length || FRAMES.some((F) => !Number.isInteger(F) || F < 0 || F > LAST || (F === best.f && !WITHINSTANT) || scan[F].action !== "laugh"))
    throw new Error(`--frames ${JSON.stringify(FRAMES)}: one to three frames are wanted, each in 0 to ${LAST}, each a frame of the action "laugh", none the instant ${best.f}; nothing is drawn`);
  rec.jawOfThePool = { least: Math.min(...pool.map((s) => s.jaw)), greatest: best.jaw, framesAtTheGreatest: pool.filter((s) => s.jaw === best.jaw).length, firstFrameOfThePool: pool[0].f, lastFrameOfThePool: pool[pool.length - 1].f };
  rec.frame = await page.evaluate((f) => window.vrPoker.frame(f), best.f);
  const readAt = () => page.evaluate((man) => { const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men?.[man];
    return { infoPreset: i.preset, worldPreset: w.preset, tier: i.tier, sceneTier: i.sceneTier, assets: i.assets, worldTick: w.tick, action: m?.action, variant: m?.variant, actionSince: m?.actionSince, actionUntil: m?.actionUntil, lineId: m?.lineId ?? null, lastLineId: m?.lastLineId ?? null,
      speaking: (w.talk?.speaking ?? []).map((s) => ({ lineId: s.lineId, speaker: s.speaker, startTick: s.startTick, endTick: s.endTick })) }; }, MAN);
  rec.at = await readAt();
  // the paints (hidden) and the aim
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
  const CELLS = [
    { key: "c1_seat", view: "seat", eye: SEAT, fov: 70, what: "the seat's eye (0, 1.20, 0.90), 70 degrees" },
    { key: "c2_seat_r20", view: "seat", eye: add(SEAT, r, 0.2), fov: 70, what: "the seat's eye 0.20 m to the right, 70 degrees" },
    { key: "c3_seat_l20", view: "seat", eye: add(SEAT, r, -0.2), fov: 70, what: "the seat's eye 0.20 m to the left, 70 degrees" },
    { key: "c4_draws_seat", view: "seat", eye: EYE, fov: 70, what: "the draws' eye (0, 1.25, 0.898), 70 degrees" },
  ];
  const hooked = (eye, fov, tris) => page.evaluate(({ eye, aim, fov, tris, W }) => { const k = window.__b6374, head = k.head, a0 = head.onAfterRender, out = { tris: {}, drawsOfTheHead: 0 };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); out.drawsOfTheHead += 1; if (out.drawsOfTheHead > 1) return;
      try { const G = renderer.getContext(), prog = G.getParameter(G.CURRENT_PROGRAM), dict = this.morphTargetDictionary, infl = this.morphTargetInfluences;
        try { const dbg = G.getExtension("WEBGL_debug_renderer_info"); out.gl = { version: G.getParameter(G.VERSION), renderer: G.getParameter(G.RENDERER), unmasked: dbg ? G.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null, subpixelBits: G.getParameter(G.SUBPIXEL_BITS), samples: G.getParameter(G.SAMPLES), sampleBuffers: G.getParameter(G.SAMPLE_BUFFERS), depthBits: G.getParameter(G.DEPTH_BITS), aFramebufferIsBound: G.getParameter(G.FRAMEBUFFER_BINDING) !== null, depthFunc: G.getParameter(G.DEPTH_FUNC), LEQUAL: G.LEQUAL, depthMask: G.getParameter(G.DEPTH_WRITEMASK), depthTest: G.isEnabled(G.DEPTH_TEST), cullFace: G.isEnabled(G.CULL_FACE), cullMode: G.getParameter(G.CULL_FACE_MODE), BACK: G.BACK, frontFace: G.getParameter(G.FRONT_FACE), CCW: G.CCW, blend: G.isEnabled(G.BLEND), alphaToCoverage: G.isEnabled(G.SAMPLE_ALPHA_TO_COVERAGE), polygonOffset: G.isEnabled(G.POLYGON_OFFSET_FILL) }; } catch (e) { out.glError = String(e).slice(0, 160); }
        out.weightsCount = infl.length; out.dictionary = Object.assign({}, dict); out.weightsByName = Object.fromEntries(Object.keys(dict).map((n) => [n, infl[dict[n]]]));
        const uni = (n) => { try { const l = prog ? G.getUniformLocation(prog, n) : null; if (!l) return null; const v = G.getUniform(prog, l); return typeof v === "number" || typeof v === "boolean" ? v : Array.from(v); } catch (e) { return `error: ${String(e).slice(0, 80)}`; } };
        out.programWeights = Array.from({ length: infl.length }, (_, i) => uni(`morphTargetInfluences[${i}]`)); out.programBaseInfluence = uni("morphTargetBaseInfluence"); out.programModelView = uni("modelViewMatrix"); out.programProjection = uni("projectionMatrix");
        out.matrixWorld = Array.from(this.matrixWorld.elements); out.modelViewMatrix = Array.from(this.modelViewMatrix.elements); out.cameraWorld = Array.from(camera.matrixWorld.elements); out.cameraWorldInverse = Array.from(camera.matrixWorldInverse.elements); out.cameraProjection = Array.from(camera.projectionMatrix.elements);
        out.relative = geometry.morphTargetsRelative === true; out.geometryIsTheHeads = geometry === this.geometry; out.indexCount = geometry.index ? geometry.index.count : null; out.shapesInTheGeometry = (geometry.morphAttributes.position || []).length; out.viewport = Array.from(G.getParameter(G.VIEWPORT)); out.drawingBuffer = [G.drawingBufferWidth, G.drawingBufferHeight];
        const pos = geometry.attributes.position, mo = geometry.morphAttributes.position || [], ix = geometry.index, mw = this.matrixWorld.elements, mv = this.modelViewMatrix.elements, pr = camera.projectionMatrix.elements;
        const base = out.relative ? 1 : 1 - Array.from(infl).reduce((a, b) => a + b, 0); out.baseInfluenceByTheMesh = base;
        const m4 = (m, q) => [0, 1, 2, 3].map((r) => m[r] * q[0] + m[r + 4] * q[1] + m[r + 8] * q[2] + m[r + 12] * q[3]);
        for (const t of tris) { const corners = [];
          for (let c = 0; c < 3; c++) { const v = ix ? ix.getX(3 * t + c) : 3 * t + c, b = [pos.getX(v), pos.getY(v), pos.getZ(v)], p = [b[0] * base, b[1] * base, b[2] * base]; let shapesThatMoveIt = 0;
            for (let i = 0; i < mo.length; i++) { const w = infl[i]; if (!w) continue; const d = [mo[i].getX(v), mo[i].getY(v), mo[i].getZ(v)]; if (d[0] || d[1] || d[2]) shapesThatMoveIt += 1; p[0] += d[0] * w; p[1] += d[1] * w; p[2] += d[2] * w; }
            const q = [p[0], p[1], p[2], 1], world = m4(mw, q), view = m4(mv, q), clip = m4(pr, view);
            corners.push({ row: v, base: b, moved: p, shapesThatMoveIt, world: world.slice(0, 3), view: view.slice(0, 3), clip, px: [(clip[0] / clip[3] + 1) / 2 * W, (1 - clip[1] / clip[3]) / 2 * W], depthMetres: -view[2] }); }
          out.tris[t] = corners; }
      } catch (e) { out.error = String(e && e.stack ? e.stack : e).slice(0, 600); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } finally { head.onAfterRender = a0; }
    out.theHookIsBack = head.onAfterRender === a0; return { url, out }; }, { eye, aim: rec.setup.aim, fov, tris, W: SIZE });
  // ---- B6837 (4): W6 at the five px, with W8's one read and W9 ----
  const without = (eye, fov, tris, part) => page.evaluate(({ eye, aim, fov, tris, part }) => { const k = window.__b6374, head = k.head, g = head.geometry, old = g.index, key = Object.keys(g.attributes).find((n) => /^_?part$/i.test(n)), pa = g.attributes[key], a0 = head.onAfterRender;
    if (!old || !pa) return { url: null, error: "the head's geometry holds no index or no part attribute" };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const drop = new Set(tris), keep = []; let left = 0;
    for (let t = 0; 3 * t + 2 < old.count; t++) { const a = old.getX(3 * t), b = old.getX(3 * t + 1), c = old.getX(3 * t + 2);
      if (drop.has(t) || (part !== null && Math.round(pa.getX(a)) === part && Math.round(pa.getX(b)) === part && Math.round(pa.getX(c)) === part)) left += 1; else keep.push(a, b, c); }
    let url = null, draws = 0, error = null;
    try { g.setIndex(keep); head.onAfterRender = function () { if (a0) a0.apply(this, arguments); draws += 1; }; window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    catch (e) { error = String(e && e.stack ? e.stack : e).slice(0, 400); } finally { g.index = old; head.onAfterRender = a0; }
    return { url, leftOut: left, kept: keep.length / 3, trianglesOfTheList: old.count / 3, drawsOfTheHead: draws, error, theListIsBack: g.index === old, theHookIsBack: head.onAfterRender === a0 }; }, { eye, aim: rec.setup.aim, fov, tris, part });
  const PLAN = [
    { frame: 46, cell: "c2_seat_r20", px: [[504, 545]], parts: [5], tris: [9462], readtris: [9462, 3990, 3989] },
    { frame: 46, cell: "c3_seat_l20", px: [[497, 527], [502, 562], [528, 556]], parts: [5, 2], tris: [8765, 8772, 11358], readtris: [8765, 8772, 11358, 1535, 3985, 2556, 1559] },
    { frame: 20, cell: "c1_seat", px: [[472, 535]], parts: [5], tris: [], readtris: [1545, 3988, 1553, 3995, 4055] },
  ];
  rec.plan = PLAN; rec.w6 = []; rec.left = []; rec.frames = []; let cur = null;
  for (const P of PLAN) { const C = CELLS.find((c) => c.key === P.cell); if (!C) throw new Error(`the plan: no cell ${P.cell}`);
    if ((Date.now() - t0) / 1000 > LIMIT) { rec.left.push(`frame ${P.frame}, ${P.cell}: the clock passed ${LIMIT} s`); console.log(`[${el()} s] LEFT OUT: frame ${P.frame}, ${P.cell}: the clock passed ${LIMIT} s`); continue; }
    if (P.frame !== cur) { const given = await page.evaluate((f) => window.vrPoker.frame(f), P.frame), at = await readAt(); rec.frames.push({ f: P.frame, scan: scan[P.frame], given, at }); cur = P.frame;
      console.log(`[${el()} s] frame ${P.frame} asked: ${JSON.stringify(given)}; action ${at.action}, tick ${at.worldTick}`); }
    const base = `${OUT}/f${P.frame}_${P.cell}`, got = await hooked(C.eye, C.fov, P.readtris), plain = pngOf(got.url), ps = sha256(plain), outs = []; writeFileSync(`${base}.plain.png`, plain);
    for (const [part, tri] of [...P.parts.map((p) => [p, null]), ...P.tris.map((t) => [null, t])]) { const w = await without(C.eye, C.fov, tri === null ? [] : [tri], part), what = part !== null ? `part ${part} left out of the head's list` : `triangle ${tri} alone left out of the head's list`;
      if (!w.url) { outs.push({ what, part, tri, file: null, ...w }); continue; }
      const b = pngOf(w.url), file = `${base}.${part !== null ? `nopart${part}` : `notri${tri}`}.png`; writeFileSync(file, b); delete w.url; outs.push({ what, part, tri, file, sha256: sha256(b), theSameBytesAsThePlain: sha256(b) === ps, ...w }); }
    const back = pngOf(await still(C.eye, C.fov, 0)); writeFileSync(`${base}.back.png`, back);
    rec.w6.push({ key: `f${P.frame}_${P.cell}`, frame: P.frame, cell: P.cell, px: P.px, eye: C.eye, fovDegrees: C.fov, plain: `${base}.plain.png`, plainSha256: ps, read: got.out, outs, back: { file: `${base}.back.png`, sha256: sha256(back), theSameBytesAsThePlain: sha256(back) === ps } });
    console.log(`[${el()} s] frame ${P.frame}, ${P.cell}: ${2 + outs.filter((o) => o.file).length} stills; draws of the head at the plain ${got.out.drawsOfTheHead}, the hook back ${got.out.theHookIsBack}, error ${got.out.error || "none"}; left out [part or triangle, triangles left out, the list back, the bytes are the plain's, error]: ${JSON.stringify(outs.map((o) => [o.part ?? o.tri, o.leftOut, o.theListIsBack, o.theSameBytesAsThePlain ?? null, o.error]))}; the still after is the plain's bytes: ${sha256(back) === ps}`);
  }
  rec.atTheEnd = await readAt();
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
rec.checks = { headAsks: heads.length, headSha256: rec.asked.headGiven.sha256.slice(0, 16), weightsTheSameInEveryCellOfAFrame: rec.cells.length > 0 && rec.cells.every((c) => JSON.stringify(c.weightsAfterThePlain) === JSON.stringify(rec.cells.find((d) => d.frame === c.frame).weightsAfterThePlain)), paintsHeldTheHeadsOwnWeightsArrayInEveryCell: rec.cells.length > 0 && rec.cells.every((c) => c.paintsHoldTheHeadsOwnWeightsArray),
  paintLeftTheWeights: rec.cells.length > 0 && rec.cells.every((c) => c.weightsAfterTheLastPaintTheSame), soundAsks: sound.length, soundWithTheTipsBytes: sound.filter((s) => s.answered.startsWith("the tip's")).length, notesThatAreErrors: notes.filter((n) => n.startsWith("error")).length };
writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the Vince drawer: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}`);
console.log(`  the head: ${JSON.stringify(rec.head)}`);
console.log(`  Vince by frame, a row where his action or line changes (frames 0 to ${LAST}): ${JSON.stringify(rec.scanChanges)}`);
console.log(`  the instant's rule: ${rec.instantRule}; the instant ${JSON.stringify(rec.instant)}; jawOpen over the rule's frames ${JSON.stringify(rec.jawOfThePool)}`);
console.log(`  frame given ${JSON.stringify(rec.frame)}; at the frame: ${JSON.stringify(rec.at)}`);
console.log(`  the frames stilled: ${JSON.stringify(rec.frames)}`);
console.log(`  at the end: ${JSON.stringify(rec.atTheEnd)}`);
console.log(`  the paints and the aim: ${JSON.stringify(rec.setup)}`);
console.log(`  the weights at the instant (cell 1, after the plain still): ${JSON.stringify(rec.cells[0]?.weightsAfterThePlain)}`);
console.log(`  checks: ${JSON.stringify(rec.checks)}`);
console.log(`  the eyes: ${JSON.stringify(rec.cells.map((c) => [c.key, c.eye, c.metresToTheAim]))}; the seat's right ${JSON.stringify(rec.seatRight)}`);
console.log(`  sound asks not answered with the tip's bytes: ${JSON.stringify(sound.filter((s) => !s.answered.startsWith("the tip's")).map((s) => s.path))}; of ${LINE}: ${JSON.stringify(sound.filter((s) => s.path.includes(`/${LINE}.json`)))}`);
console.log(`  the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 8))}`);
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
