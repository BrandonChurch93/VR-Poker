#!/usr/bin/env node
// eyeread_b6676.mjs (B6676 (1), size (E3) of EYE_b6667.md; WORDS_b6676.md pushed first). depthbits_b6660.mjs with the lines of the eye's read added.
// ONE page, rough, no make, nothing copied into a tree: at frame 46 (tick 92, jaw 0.35537) THREE plain stills are asked of the page (c2_seat_r20,
// c3_seat_l20, c4_draws_seat), and while the page draws the head in each (the head's onAfterRender, put back after each) the drawer READS from the
// camera three hands to that draw: its matrixWorld, matrixWorldInverse, projectionMatrix, position, up, fov, aspect, near, far, zoom, view offset;
// and from the head its matrixWorld and modelViewMatrix as set for that draw; and the viewport and the px ratio. After each still, in the page and
// with those matrices alone, the px of b6537's probe rows (--rows) are summed by the READ eye and by the eye MADE from setCamera's arguments
// (lookAt, up 0 1 0, makePerspective, aspect 1, near 0.05, far 100, as before), and set side by side. b6660's depth reads stay as they stood.
// It sets no material, no layer, no geometry, no light. The run stops by the clock at 400 s (B6676 (1)). Below, depthbits_b6660.mjs's own header.
// depthbits_b6660.mjs (B6660 (2); WORDS_b6660.md pushed first). ONE page, rough, no make, nothing written to a tree: at frame 46 (tick 92, jaw 0.35537)
// ONE plain still of c3_seat_l20 is asked of the page, and while the page draws the head in it (the head's onAfterRender, put back after) the drawer
// READS from the renderer's own WebGL2 context what the bound framebuffer holds: DEPTH_BITS, STENCIL_BITS, SAMPLES; its depth, stencil and first
// colour attachments (getFramebufferAttachmentParameter); and, where an attachment is a renderbuffer, its internal format, depth size, samples and
// size (getRenderbufferParameter; the renderbuffer binding is read first and put back). ADDED reads of the same kind, named in the words: the depth
// state at that draw (getParameter, isEnabled), the near and far of the camera the page hands to that draw with the two depth terms of its
// projection, the renderer's two depth switches, and the context's own attributes and name. It sets no material, no layer, no geometry, no light.
// The page, the head by route, the scan (frame 0 timed first, a line every 25 frames) and the instant's rule are tracedraw_b6631.mjs's own lines 24
// to 92 as they stood, but for: the page's lib is imported by its path (--pagelib) so that no file is copied into the clone; the run stops by the
// clock at 600 s (B6660) and not by frame 0's time, which in b6631 said 660 s for a run of 240 s. Writes in --out alone (shared memory).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
for (const n of ["preset", "line", "head", "tipmap", "rootpublic", "sound", "out", "sets", "pagelib", "rows", "b6374"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
const { openPage, pngOf } = await import(pathToFileURL(resolve(flag("pagelib"))).href);   // the tip's own tools/lib/page.mjs, in the scratch clone; nothing is copied into a tree
const PRESET = flag("preset"), LINE = flag("line"), LAST = Number(flag("last", "52")), OUT = resolve(flag("out")), ROOTPUBLIC = resolve(flag("rootpublic")), SOUND = resolve(flag("sound")), SIZE = 1080;
const WANT = { f: Number(flag("wantframe", "46")), tick: Number(flag("wanttick", "92")), jaw: Number(flag("wantjaw", "0.35537")) }, LIMIT = 400, AIMWANT = [-0.7625, 1.225, 0.072];
mkdirSync(OUT, { recursive: true });
const MAN = "Vince", TIER = "rough", SEAT = [0, 1.2, 0.9];
const SETS = JSON.parse(readFileSync(resolve(flag("sets")), "utf8"));
const ROWS = JSON.parse(readFileSync(resolve(flag("rows")), "utf8")).points.map((p) => ({ row: p.row, px: p.px })), OLD = JSON.parse(readFileSync(resolve(flag("b6374")), "utf8")).cells;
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
    if (f === 0) { const fc = (Date.now() - t0) / 1000 + dt * LAST; rec.firstFrame = { seconds: dt, endIfEveryFrameTookAsLong: Number(fc.toFixed(1)), limit: LIMIT };
      console.log(`[${el()} s] frame 0 timed first: ${dt.toFixed(2)} s; if every frame took as long the scan would end at ${fc.toFixed(0)} s (b6631: 12.25 s, 660 s so said, the whole run 240 s); the run stops by the clock at ${LIMIT} s`); }
    if ((Date.now() - t0) / 1000 > LIMIT - 45) throw new Error(`the clock passed ${LIMIT - 45} s in the scan at frame ${f}; nothing is read`);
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
  rec.setup = await page.evaluate(() => { const { head } = window.__b6537, g = head.geometry, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)); if (!key) return { error: "the page keeps no part attribute" };
    const pa = g.attributes[key], pos = g.attributes.position; let sx = 0, sy = 0, sz = 0, n = 0;
    for (let i = 0; i < pa.count; i++) { const p = Math.round(pa.getX(i)); if (p === 1 || p === 2) { sx += pos.getX(i); sy += pos.getY(i); sz += pos.getZ(i); n += 1; } }
    if (!n) return { error: "no row of part 1 or 2" }; head.updateWorldMatrix(true, false);
    const V3 = head.position.constructor, aim = head.localToWorld(new V3(sx / n, sy / n, sz / n));
    return { aim: [aim.x, aim.y, aim.z].map((x) => Number(x.toFixed(4))), rowsOfParts1And2: n }; });
  if (rec.setup.error) throw new Error(`the setup failed: ${rec.setup.error}`);
  if (JSON.stringify(rec.setup.aim) !== JSON.stringify(AIMWANT)) throw new Error(`the aim ${JSON.stringify(rec.setup.aim)} is not ${JSON.stringify(AIMWANT)}; nothing is read`);
  const A = rec.setup.aim, add = (p, q, k) => p.map((x, i) => Number((x + k * q[i]).toFixed(4))), nrm = (p) => { const l = Math.hypot(...p); return p.map((x) => x / l); };
  const f = nrm(A.map((x, i) => x - SEAT[i])), r = nrm([-f[2], 0, f[0]]);
  const CELLS = [{ key: "c2_seat_r20", eye: add(SEAT, r, 0.2), fov: 70, want: [0.1471, 1.2, 0.7645] }, { key: "c3_seat_l20", eye: add(SEAT, r, -0.2), fov: 70, want: [-0.1471, 1.2, 1.0355] }, { key: "c4_draws_seat", eye: [0, 1.25, 0.898], fov: 70, want: [0, 1.25, 0.898] }];
  for (const C of CELLS) if (JSON.stringify(C.eye) !== JSON.stringify(C.want)) throw new Error(`the eye of ${C.key} ${JSON.stringify(C.eye)} is not ${JSON.stringify(C.want)}; nothing is read`);
  rec.depth = {}; rec.eyeRead = {};
  for (const C of CELLS) {
  const ts = Date.now(), got = await page.evaluate(async ({ eye, aim, fov, rows, size }) => { const k = window.__b6537, head = k.head, a0 = head.onAfterRender, draws = []; let count = 0, context = null, held = null;
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); count += 1; if (draws.length >= 6) return; const d = { n: count }; draws.push(d);
      try { const gl = renderer.getContext(), P = (x) => gl.getParameter(x);
        const NAME = (v) => { for (const q of ["DEPTH_COMPONENT16", "DEPTH_COMPONENT24", "DEPTH_COMPONENT32F", "DEPTH24_STENCIL8", "DEPTH32F_STENCIL8", "RGBA16F", "RGBA8", "RGBA32F", "R11F_G11F_B10F", "RENDERBUFFER", "TEXTURE", "NONE", "UNSIGNED_NORMALIZED", "SIGNED_NORMALIZED", "FLOAT", "INT", "UNSIGNED_INT", "NEVER", "LESS", "EQUAL", "LEQUAL", "GREATER", "NOTEQUAL", "GEQUAL", "ALWAYS", "BACK", "FRONT", "CW", "CCW"]) if (gl[q] === v) return `${q} (${v})`; return v; };
        d.glErrorBefore = gl.getError();
        if (!held) { const p9 = (x) => Number(Number(x).toPrecision(9)), M = (m) => Array.from(m.elements).map(p9);
          held = { w: camera.matrixWorld.clone(), wi: camera.matrixWorldInverse.clone(), pm: camera.projectionMatrix.clone(), hw: head.matrixWorld.clone(), mv: head.modelViewMatrix.clone() };
          d.eye = { matrixWorld: M(camera.matrixWorld), matrixWorldInverse: M(camera.matrixWorldInverse), projectionMatrix: M(camera.projectionMatrix), position: camera.position.toArray().map(p9), up: camera.up.toArray().map(p9), fov: camera.fov, aspect: camera.aspect, near: camera.near, far: camera.far, zoom: camera.zoom,
            view: camera.view ? JSON.parse(JSON.stringify(camera.view)) : null, filmOffset: camera.filmOffset ?? null, underAParent: camera.parent ? (camera.parent.name || camera.parent.type) : null, headMatrixWorld: M(head.matrixWorld), headModelViewMatrix: M(head.modelViewMatrix), pixelRatio: renderer.getPixelRatio() }; }
        const fb = P(gl.DRAW_FRAMEBUFFER_BINDING);
        d.bound = { aFramebufferIsBoundForDrawing: fb !== null, theReadOneIsTheSame: P(gl.READ_FRAMEBUFFER_BINDING) === fb };
        d.ofTheBoundFramebuffer = { DEPTH_BITS: P(gl.DEPTH_BITS), STENCIL_BITS: P(gl.STENCIL_BITS), SAMPLES: P(gl.SAMPLES), SAMPLE_BUFFERS: P(gl.SAMPLE_BUFFERS), viewport: Array.from(P(gl.VIEWPORT)) };
        d.depthState = { test: gl.isEnabled(gl.DEPTH_TEST), func: NAME(P(gl.DEPTH_FUNC)), write: P(gl.DEPTH_WRITEMASK), range: Array.from(P(gl.DEPTH_RANGE)), clearValue: P(gl.DEPTH_CLEAR_VALUE), polygonOffsetFill: gl.isEnabled(gl.POLYGON_OFFSET_FILL), polygonOffsetFactor: P(gl.POLYGON_OFFSET_FACTOR), polygonOffsetUnits: P(gl.POLYGON_OFFSET_UNITS),
          alphaToCoverage: gl.isEnabled(gl.SAMPLE_ALPHA_TO_COVERAGE), cullFace: gl.isEnabled(gl.CULL_FACE), cullFaceMode: NAME(P(gl.CULL_FACE_MODE)), frontFace: NAME(P(gl.FRONT_FACE)) };
        let depthObj = null; d.attachments = {};
        if (fb) for (const [nm, att] of [["depth", gl.DEPTH_ATTACHMENT], ["stencil", gl.STENCIL_ATTACHMENT], ["colour0", gl.COLOR_ATTACHMENT0]]) {
          const F = (p) => gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, att, p), type = F(gl.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE), o = { kind: NAME(type) }; d.attachments[nm] = o;
          if (type === gl.NONE) continue;
          const obj = F(gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME);
          if (nm === "depth") { depthObj = obj; o.depthSize = F(gl.FRAMEBUFFER_ATTACHMENT_DEPTH_SIZE); o.componentType = NAME(F(gl.FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE)); }
          if (nm === "stencil") o.stencilSize = F(gl.FRAMEBUFFER_ATTACHMENT_STENCIL_SIZE);
          if (nm === "colour0") { o.redSize = F(gl.FRAMEBUFFER_ATTACHMENT_RED_SIZE); o.componentType = NAME(F(gl.FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE)); }
          if (type === gl.RENDERBUFFER) { const prev = P(gl.RENDERBUFFER_BINDING), R = (p) => gl.getRenderbufferParameter(gl.RENDERBUFFER, p); gl.bindRenderbuffer(gl.RENDERBUFFER, obj);
            o.renderbuffer = { internalFormat: NAME(R(gl.RENDERBUFFER_INTERNAL_FORMAT)), depthSize: R(gl.RENDERBUFFER_DEPTH_SIZE), stencilSize: R(gl.RENDERBUFFER_STENCIL_SIZE), samples: R(gl.RENDERBUFFER_SAMPLES), width: R(gl.RENDERBUFFER_WIDTH), height: R(gl.RENDERBUFFER_HEIGHT) };
            gl.bindRenderbuffer(gl.RENDERBUFFER, prev); o.theRenderbufferBindingPutBack = P(gl.RENDERBUFFER_BINDING) === prev; } }
        const t = renderer.getRenderTarget(); d.target = t ? { width: t.width, height: t.height, samples: t.samples, depthBuffer: t.depthBuffer, stencilBuffer: t.stencilBuffer, depthTexture: Boolean(t.depthTexture), textureType: t.texture?.type ?? null, textureFormat: t.texture?.format ?? null } : null;
        if (t) { const rp = renderer.properties.get(t); d.threeHolds = { keys: Object.keys(rp).filter((q) => q.startsWith("__webgl")), theBoundIsItsMultisampledFramebuffer: rp.__webglMultisampledFramebuffer === fb, theBoundIsItsPlainFramebuffer: rp.__webglFramebuffer === fb, theDepthAttachmentIsItsDepthRenderbuffer: depthObj !== null && rp.__webglDepthRenderbuffer === depthObj }; }
        const pe = camera.projectionMatrix.elements; d.camera = { type: camera.type, near: camera.near, far: camera.far, projection10: Number(pe[10].toPrecision(9)), projection14: Number(pe[14].toPrecision(9)), reversedDepth: camera.reversedDepth ?? null };
        d.renderer = { logarithmicDepthBuffer: renderer.capabilities.logarithmicDepthBuffer ?? null, reversedDepthBuffer: renderer.capabilities.reversedDepthBuffer ?? null, maxSamples: renderer.capabilities.maxSamples ?? null };
        if (!context) { const ca = gl.getContextAttributes(); let un = null; try { const x = gl.getExtension("WEBGL_debug_renderer_info"); un = x ? P(x.UNMASKED_RENDERER_WEBGL) : null; } catch { un = null; }
          context = { version: P(gl.VERSION), renderer: P(gl.RENDERER), unmaskedRenderer: un, attributes: ca ? { depth: ca.depth, stencil: ca.stencil, antialias: ca.antialias, alpha: ca.alpha } : null, drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight] }; }
        d.glErrorAfter = gl.getError();
      } catch (e) { d.error = String(e).slice(0, 300); } };
    window.vrPoker.setCamera(eye, aim, fov); let url = null;
    try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; } finally { head.onAfterRender = a0; }
    let eyeRead = null;
    if (held) { const M4 = head.matrixWorld.constructor, V3 = head.position.constructor, e = new V3(eye[0], eye[1], eye[2]), t = new V3(aim[0], aim[1], aim[2]);
      const mw = new M4().lookAt(e, t, new V3(0, 1, 0)).setPosition(e), mwi = mw.clone().invert(), near = 0.05, far = 100, top = near * Math.tan((fov * Math.PI) / 360), pm = new M4().makePerspective(-top, top, top, -top, near, far);
      const gap = (a, b, skip = []) => { let g = 0; for (let i = 0; i < 16; i++) if (!skip.includes(i)) g = Math.max(g, Math.abs(a.elements[i] - b.elements[i])); return g; };
      const g = head.geometry, mp = g.morphAttributes?.position, inf = head.morphTargetInfluences, v = new V3(), dd = new V3(), b = new V3(), pts = []; let worst = 0, worstRow = null, sum = 0;
      for (const i of rows) { v.fromBufferAttribute(g.attributes.position, i); b.copy(v);
        if (mp && inf) for (let q = 0; q < mp.length; q++) { const w = inf[q]; if (!w) continue; dd.fromBufferAttribute(mp[q], i); if (!g.morphTargetsRelative) dd.sub(b); v.addScaledVector(dd, w); }
        v.applyMatrix4(held.hw); const a1 = v.clone().applyMatrix4(held.wi).applyMatrix4(held.pm), a2 = v.clone().applyMatrix4(mwi).applyMatrix4(pm);
        const p1 = [((a1.x + 1) * size) / 2, ((1 - a1.y) * size) / 2], p2 = [((a2.x + 1) * size) / 2, ((1 - a2.y) * size) / 2], apart = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); sum += apart; if (apart > worst || worstRow === null) { worst = apart; worstRow = i; }
        pts.push({ row: i, read: p1.map((x) => Number(x.toFixed(4))), made: p2.map((x) => Number(x.toFixed(4))), apart: Number(apart.toExponential(3)) }); }
      eyeRead = { made: { how: "MADE from setCamera's arguments with the page's own matrix class (lookAt, up 0 1 0; makePerspective, aspect 1, near 0.05, far 100)", matrixWorld: Array.from(mw.elements), projectionMatrix: Array.from(pm.elements) },
        positionApart: [held.w.elements[12] - eye[0], held.w.elements[13] - eye[1], held.w.elements[14] - eye[2]], matrixWorldGreatestApart: gap(held.w, mw), projectionGreatestApartBut10And14: gap(held.pm, pm, [10, 14]),
        modelViewGreatestApartFromInverseTimesHead: gap(held.mv, held.wi.clone().multiply(held.hw)), rows: rows.length, pxGreatestApart: worst, pxGreatestApartRow: worstRow, pxMeanApart: rows.length ? sum / rows.length : null, points: pts }; }
    return { url, draws, count, context, eyeRead, theHookIsBack: head.onAfterRender === a0 }; }, { eye: C.eye, aim: A, fov: C.fov, rows: ROWS.map((q) => q.row), size: SIZE });
  const a = pngOf(got.url); writeFileSync(`${OUT}/${C.key}.png`, a);
  const old = OLD.find((q) => q.key === C.key)?.plainSha256 ?? null, er = got.eyeRead, d1 = got.draws[0] ?? {};
  let vsOld = null; if (er && C.key === "c3_seat_l20") { let g = 0; er.points.forEach((p, i) => { g = Math.max(g, Math.hypot(p.made[0] - ROWS[i].px[0], p.made[1] - ROWS[i].px[1])); }); vsOld = g; }
  rec.depth[C.key] = { drawsOfTheHeadInTheStill: got.count, theHookIsBack: got.theHookIsBack, context: got.context, draws: got.draws }; rec.eyeRead[C.key] = er;
  rec.cells.push({ key: C.key, eye: C.eye, fovDegrees: C.fov, plain: `${OUT}/${C.key}.png`, plainSha256: sha256(a), b6374sPlainSha256: old, theSameBytesAsB6374sPlain: old === null ? null : old === sha256(a) });
  console.log(`[${el()} s] ${C.key}: the plain still ${((Date.now() - ts) / 1000).toFixed(2)} s; sha256 ${sha256(a).slice(0, 16)} (b6374's plain ${old ? old.slice(0, 16) : "not held"}: ${old === null ? "not told" : old === sha256(a) ? "the same" : "NOT the same"}); the eye given ${JSON.stringify(C.eye)}; the head drawn ${got.count} time(s); the hook back ${got.theHookIsBack}`);
  console.log(`[${el()} s] THE EYE READ ${C.key}: ${JSON.stringify(d1.eye ?? null)}; the viewport ${JSON.stringify(d1.ofTheBoundFramebuffer?.viewport ?? null)}${d1.error ? `; THE HOOK FAILED: ${d1.error}` : ""}`);
  console.log(`[${el()} s] THE READ EYE BESIDE THE MADE ${C.key}: ${er ? JSON.stringify({ positionApart: er.positionApart, matrixWorldGreatestApart: er.matrixWorldGreatestApart, projectionGreatestApartBut10And14: er.projectionGreatestApartBut10And14, modelViewGreatestApartFromInverseTimesHead: er.modelViewGreatestApartFromInverseTimesHead, rows: er.rows, pxGreatestApart: er.pxGreatestApart, pxGreatestApartRow: er.pxGreatestApartRow, pxMeanApart: er.pxMeanApart, thisRunsMadePxAgainstB6537sPrintGreatestApart: vsOld }) : "nothing held"}`);
  console.log(`[${el()} s] the depth read again ${C.key}: ${JSON.stringify({ ofTheBoundFramebuffer: d1.ofTheBoundFramebuffer ?? null, depth: d1.attachments?.depth ?? null, glErrorBefore: d1.glErrorBefore, glErrorAfter: d1.glErrorAfter })}`);
  }
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the eye read: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}; the head: ${JSON.stringify(rec.head)}`);
console.log(`  the instant's rule: ${rec.instantRule}; the instant ${JSON.stringify(rec.instant)}; jawOpen over the rule's frames ${JSON.stringify(rec.jawOfThePool)}`);
console.log(`  the cell: ${JSON.stringify(rec.cells[0] ?? null)}`);
console.log(`  head asks ${heads.length}; sound asks ${sound.length}, with the tip's bytes ${sound.filter((s) => s.answered.startsWith("the tip's")).length}; the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 6))}`);
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
