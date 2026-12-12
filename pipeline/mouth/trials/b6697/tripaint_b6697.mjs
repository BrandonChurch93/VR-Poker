#!/usr/bin/env node
// tripaint_b6697.mjs (B6697 (3) with B6696 (4); WORDS_b6697.md pushed first). eyeread_b6676.mjs's own lines 2 to the cameras' check stand below as they
// stood, but for: a flag --near added; zlib imported; the note in frame 0's line; and, after the head's bytes are read, a reader of png, the rule that
// reads a px and a --selftest that tries both by file on b6374's stills and opens no page. From the cameras on it is new: ONE page, rough, no make,
// nothing copied into a tree. At frame 46, at c2, c3 and c4 in turn: the plain still; TEN stills (the halves, B6706 (1)): in half b, with b6374's own
// green paint, every triangle of the camera's painted parts whose number in its part's own list (from the page, the head's order) holds bit b; then
// one still with the triangles so named alone in green. The pairs of colours of the first push are NOT used (the rule klass stays for --selftest
// alone); --near gives the cells and, for a named triangle, the lay's numbers. In half 0 the head's onAfterRender (put back after each still) and the paint's read the state, the bound
// program's matrices, weights and sources, and count the calls in order. It sets no light, no layer, no camera of its own, no material of the
// page's; the paints are taken off the head at the end. The run stops by the clock at 400 s. Writes in --out alone (shared memory).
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
import { inflateSync } from "node:zlib";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
for (const n of ["preset", "line", "head", "tipmap", "rootpublic", "sound", "out", "sets", "pagelib", "rows", "b6374", "near"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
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
// the reader of png (8 bits, RGB or RGBA, not interlaced) and the rule that reads a px (WORDS_b6697.md, the form, 4)
const NAMES = ["none", "red", "green", "blue", "yellow", "cyan", "magenta"];
const decode = (buf) => { let p = 8, w = 0, h = 0, bd = 0, ct = 0, il = 0; const idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), type = buf.toString("latin1", p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; il = d[12]; } else if (type === "IDAT") idat.push(d); else if (type === "IEND") break; p += 12 + len; }
  if (bd !== 8 || (ct !== 6 && ct !== 2) || il !== 0) throw new Error(`the png is not one this reader reads: depth ${bd}, type ${ct}, interlace ${il}`);
  const bpp = ct === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) { const ft = raw[y * (stride + 1)], s = y * (stride + 1) + 1, o = y * stride;
    for (let x = 0; x < stride; x++) { const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o + x - stride] : 0, c = x >= bpp && y ? out[o + x - stride - bpp] : 0; let pr = 0;
      if (ft === 1) pr = a; else if (ft === 2) pr = b; else if (ft === 3) pr = (a + b) >> 1; else if (ft === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } else if (ft !== 0) throw new Error(`the png holds a filter ${ft}`);
      out[o + x] = (raw[s + x] + pr) & 255; } }
  const px = (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]];
  return { w, h, bpp, px, differ: (other) => { let n = 0; for (let i = 0; i < out.length; i += bpp) if (out[i] !== other.out[i] || out[i + 1] !== other.out[i + 1] || out[i + 2] !== other.out[i + 2]) n += 1; return n; }, out }; };
const klass = (d) => { if (!d[0] && !d[1] && !d[2]) return { k: 0, g12: 0, g23: 0 }; const o = [0, 1, 2].sort((a, b) => d[b] - d[a]), g12 = d[o[0]] - d[o[1]], g23 = d[o[1]] - d[o[2]];
  if (g12 >= 20 && g12 >= 2 * g23) return { k: [1, 2, 3][o[0]], g12, g23 }; if (g23 >= 20 && g23 >= 2 * g12) return { k: [5, 6, 4][o[2]], g12, g23 }; return { k: null, g12, g23 }; };
const told = (k) => (k.k === null ? "NOT TOLD" : NAMES[k.k]);
if (argv.includes("--selftest")) {   // by file, no page: the reader of png and the rule, tried on b6374's own stills at the six px (R1's print holds the bytes; each was painted green)
  for (const [key, x, y, P] of [["c2_seat_r20", 504, 545, 5], ["c3_seat_l20", 497, 527, 5], ["c3_seat_l20", 502, 562, 5], ["c3_seat_l20", 528, 556, 2], ["c3_seat_l20", 529, 526, 1], ["c4_draws_seat", 540, 566, 2]]) {
    const c = OLD.find((q) => q.key === key), A = decode(readFileSync(c.plain)), B = decode(readFileSync(c.parts[String(P)].file)), a = A.px(x, y), b = B.px(x, y), d = b.map((v, i) => v - a[i]), k = klass(d);
    console.log(`selftest | ${key} (${x}, ${y}) part ${P}: ${A.w} x ${A.h}, ${A.bpp} bytes a px; plain ${JSON.stringify(a)}; painted ${JSON.stringify(b)}; less ${JSON.stringify(d)}; gaps ${k.g12}, ${k.g23}; read: ${told(k)}; px of the still that differ from the plain ${B.differ(A)}`); }
  process.exit(0); }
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
      console.log(`[${el()} s] frame 0 timed first: ${dt.toFixed(2)} s; if every frame took as long the scan would end at ${fc.toFixed(0)} s (b6676: 13.91 s, 747 s so said, the whole run 240 s); the run stops by the clock at ${LIMIT} s`); }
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
  const NEARJ = JSON.parse(readFileSync(resolve(flag("near")), "utf8")), COL = [null, 0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0x00ffff, 0xff00ff];
  const all = Object.values(NEARJ.cams).flatMap((c) => c.cells.flatMap((q) => q.cands.map((k) => ({ t: k.t, rows: k.rows, part: q.part }))));
  rec.indexCheck = await page.evaluate((all) => { const { head } = window.__b6537, g = head.geometry, idx = g.index, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)), pa = g.attributes[key]; if (!idx) return { error: "the page's head has no index" };
    let bad = 0, badPart = 0; for (const q of all) for (let i = 0; i < 3; i++) { if (idx.getX(3 * q.t + i) !== q.rows[i]) bad += 1; if (Math.round(pa.getX(q.rows[i])) !== q.part) badPart += 1; }
    return { triangles: all.length, rowsNotTheFiles: bad, rowsNotOfThePart: badPart, indexCount: idx.count, childrenOfTheHeadBefore: head.children.length }; }, all);
  console.log(`[${el()} s] the near sets' triangles against the page's own index: ${JSON.stringify(rec.indexCheck)}`);
  if (rec.indexCheck.error || rec.indexCheck.rowsNotTheFiles || rec.indexCheck.rowsNotOfThePart) throw new Error(`the page's triangles are not the file's: ${JSON.stringify(rec.indexCheck)}; nothing is painted`);
  rec.lists = await page.evaluate(() => { const { head } = window.__b6537, g = head.geometry, idx = g.index, key = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k)), pa = g.attributes[key], tris = { 1: [], 2: [], 5: [] }, rows = {};
    for (let t = 0; 3 * t + 2 < idx.count; t++) { const a = idx.getX(3 * t), b = idx.getX(3 * t + 1), c = idx.getX(3 * t + 2), p = Math.round(pa.getX(a)); if (p === Math.round(pa.getX(b)) && p === Math.round(pa.getX(c)) && tris[p]) { tris[p].push(t); rows[t] = [a, b, c]; } }
    return { tris, rows }; });   // each part's whole triangles in the head's own order, as b6374 listed them
  console.log(`[${el()} s] the parts' own lists from the page: upper teeth ${rec.lists.tris[1].length}, lower teeth ${rec.lists.tris[2].length}, lining ${rec.lists.tris[5].length} whole triangles`);
  const BITS = 10; for (const p of [1, 2, 5]) if (rec.lists.tris[p].length + 1 >= 2 ** BITS || !rec.lists.tris[p].length) throw new Error(`part ${p} holds ${rec.lists.tris[p].length} triangles: ${BITS} halves do not tell them apart; nothing is painted`);
  const shot = (C, groups, hook) => page.evaluate(async ({ eye, aim, fov, groups, hook }) => { const k = window.__b6537, head = k.head, g = head.geometry, P = k.paint || (k.paint = []), hm = Array.isArray(head.material) ? head.material[0] : head.material;
    if (!k.Basic) { let Basic = null; k.root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor; }); k.Basic = Basic; }
    if (!k.Basic) return { error: "the page's scene holds no MeshBasicMaterial to take the class from" };
    while (P.length < groups.length) { const mat = new k.Basic({ color: 0x00ff00 }); mat.toneMapped = false; mat.fog = false; mat.side = hm.side; mat.polygonOffset = false;   // b6374's own paint, line for line
      const geo = new g.constructor(); for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, a);
      geo.morphAttributes = g.morphAttributes; geo.morphTargetsRelative = g.morphTargetsRelative;
      const o = new head.constructor(geo, mat); o.name = `b6697_paint_${P.length}`; o.morphTargetInfluences = head.morphTargetInfluences; o.morphTargetDictionary = head.morphTargetDictionary;
      o.renderOrder = head.renderOrder + 1; o.frustumCulled = false; if (head.isSkinnedMesh) o.bind(head.skeleton, head.bindMatrix); o.visible = false; head.add(o); P.push(o); }
    for (const o of P) o.visible = false;
    groups.forEach((G, i) => { const o = P[i]; o.material.color.setHex(G.color); o.geometry.setIndex(G.rows); o.visible = true; });
    const seq = [], reads = {}, a0 = head.onAfterRender; let headFb;
    const read = (renderer, obj, material) => { const d = {}; try { const gl = renderer.getContext(), Q = (x) => gl.getParameter(x);
        const NAME = (v) => { for (const q of ["NEVER", "LESS", "EQUAL", "LEQUAL", "GREATER", "NOTEQUAL", "GEQUAL", "ALWAYS", "BACK", "FRONT", "CW", "CCW", "ZERO", "ONE", "SRC_ALPHA", "ONE_MINUS_SRC_ALPHA", "FUNC_ADD"]) if (gl[q] === v) return `${q} (${v})`; return v; };
        d.glErrorBefore = gl.getError(); const fb = Q(gl.DRAW_FRAMEBUFFER_BINDING); if (obj === head) headFb = fb; d.aFramebufferIsBound = fb !== null; d.theFramebufferIsTheHeads = headFb === undefined ? null : fb === headFb;
        d.state = { depthTest: gl.isEnabled(gl.DEPTH_TEST), depthFunc: NAME(Q(gl.DEPTH_FUNC)), depthWrite: Q(gl.DEPTH_WRITEMASK), depthRange: Array.from(Q(gl.DEPTH_RANGE)), blend: gl.isEnabled(gl.BLEND), blendSrcRGB: NAME(Q(gl.BLEND_SRC_RGB)), blendDstRGB: NAME(Q(gl.BLEND_DST_RGB)), blendEquationRGB: NAME(Q(gl.BLEND_EQUATION_RGB)),
          colorMask: Array.from(Q(gl.COLOR_WRITEMASK)), cullFace: gl.isEnabled(gl.CULL_FACE), cullFaceMode: NAME(Q(gl.CULL_FACE_MODE)), frontFace: NAME(Q(gl.FRONT_FACE)), polygonOffsetFill: gl.isEnabled(gl.POLYGON_OFFSET_FILL), alphaToCoverage: gl.isEnabled(gl.SAMPLE_ALPHA_TO_COVERAGE), sampleCoverage: gl.isEnabled(gl.SAMPLE_COVERAGE),
          scissorTest: gl.isEnabled(gl.SCISSOR_TEST), stencilTest: gl.isEnabled(gl.STENCIL_TEST), rasterizerDiscard: gl.isEnabled(gl.RASTERIZER_DISCARD), viewport: Array.from(Q(gl.VIEWPORT)), samples: Q(gl.SAMPLES), depthBits: Q(gl.DEPTH_BITS) };
        const p = Q(gl.CURRENT_PROGRAM), U = (nm) => { const l = gl.getUniformLocation(p, nm); if (!l) return null; const v = gl.getUniform(p, l); return typeof v === "number" || typeof v === "boolean" ? v : Array.from(v); };
        d.uniforms = { modelViewMatrix: U("modelViewMatrix"), projectionMatrix: U("projectionMatrix"), modelMatrix: U("modelMatrix"), morphTargetBaseInfluence: U("morphTargetBaseInfluence"), morphTargetInfluences: [] };
        for (let i = 0; i < head.morphTargetInfluences.length; i++) d.uniforms.morphTargetInfluences.push(U(`morphTargetInfluences[${i}]`));
        d.sources = {}; for (const s of gl.getAttachedShaders(p) || []) d.sources[gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.VERTEX_SHADER ? "vertex" : "fragment"] = gl.getShaderSource(s);
        d.object = { name: obj.name, matrixWorld: Array.from(obj.matrixWorld.elements), modelViewMatrix: Array.from(obj.modelViewMatrix.elements), renderOrder: obj.renderOrder, parentIsTheHead: obj.parent === head, weightsAreTheHeadsOwnArray: obj.morphTargetInfluences === head.morphTargetInfluences,
          rowsAreTheHeadsOwn: obj.geometry.attributes.position === g.attributes.position, shapesAreTheHeadsOwn: obj.geometry.morphAttributes === g.morphAttributes, weightsNot0: Array.from(obj.morphTargetInfluences).filter((v) => v !== 0).length,
          material: { type: material.type, name: material.name, depthTest: material.depthTest, depthWrite: material.depthWrite, depthFunc: material.depthFunc, transparent: material.transparent, blending: material.blending, side: material.side, alphaTest: material.alphaTest, colorWrite: material.colorWrite, toneMapped: material.toneMapped, polygonOffset: material.polygonOffset, alphaToCoverage: material.alphaToCoverage, displacementMap: material.displacementMap ? "held" : null } };
        d.glErrorAfter = gl.getError(); } catch (e) { d.error = String(e).slice(0, 300); } return d; };
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); seq.push("head"); if (hook && !reads.head) reads.head = read(renderer, this, material); };
    P.forEach((o) => { o.onAfterRender = function (renderer, scene, camera, geometry, material) { seq.push(this.name); if (hook && !reads.paint) reads.paint = read(renderer, this, material); }; });
    window.vrPoker.setCamera(eye, aim, fov); let url = null;
    try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; } finally { head.onAfterRender = a0; for (const o of P) o.visible = false; }
    return { url, seq, reads, theHookIsBack: head.onAfterRender === a0, paintsMade: P.length }; }, { eye: C.eye, aim: A, fov: C.fov, groups, hook });
  const gapA = (a, b) => (Array.isArray(a) && Array.isArray(b) && a.length === b.length ? Math.max(...a.map((v, i) => Math.abs(v - b[i]))) : null);
  const lines = (s, re) => (s || "").split("\n").map((l) => l.trim()).filter((l) => re.test(l) && !l.startsWith("//")).map((l) => l.slice(0, 170));
  rec.cams = {}; let kept = false;
  for (const C of CELLS) { const N = NEARJ.cams[C.key], R = (rec.cams[C.key] = { eye: C.eye, stills: {}, cells: [] }), old = OLD.find((q) => q.key === C.key);
    const take = async (name, groups, hook) => { const ts = Date.now(), got = await shot(C, groups, hook); if (got.error) throw new Error(got.error); const png = pngOf(got.url); writeFileSync(`${OUT}/${C.key}.${name}.png`, png); const im = decode(png);
      R.stills[name] = { file: `${OUT}/${C.key}.${name}.png`, sha256: sha256(png), seconds: Number(((Date.now() - ts) / 1000).toFixed(2)), order: got.seq, theHookIsBack: got.theHookIsBack, paintsMade: got.paintsMade, painted: groups.map((G) => ({ colour: G.name, triangles: G.rows.length / 3 })) };
      if ((Date.now() - t0) / 1000 > LIMIT - 12) throw new Error(`the clock passed ${LIMIT - 12} s after the still ${C.key} ${name}; the rest is not drawn`);
      return { got, im }; };
    const PARTS = [...new Set(N.cells.map((q) => q.part))], num = {}; for (const p of PARTS) rec.lists.tris[p].forEach((t, k) => { num[t] = k + 1; });   // a triangle's number: its place in its part's list, from 1
    const mk = (b) => { const rows = []; let n = 0; for (const p of PARTS) for (const t of rec.lists.tris[p]) if ((num[t] >> b) & 1) { rows.push(...rec.lists.rows[t]); n += 1; } return [{ color: 0x00ff00, name: "green", rows }]; };
    const plain = await take("plain", [], false), oldPlain = decode(readFileSync(old.plain));
    console.log(`[${el()} s] ${C.key}: the plain still ${R.stills.plain.seconds} s; sha256 ${R.stills.plain.sha256.slice(0, 16)} (b6374's plain ${old.plainSha256.slice(0, 16)}: ${old.plainSha256 === R.stills.plain.sha256 ? "the same" : "NOT the same"}); the calls in order ${JSON.stringify(plain.got.seq)}; the hook back ${plain.got.theHookIsBack}`);
    const halves = [];
    for (let b = 0; b < BITS; b++) { const s = await take(`half${b}`, mk(b), b === 0); halves.push(s); R.stills[`half${b}`].pxThatDifferFromThePlain = s.im.differ(plain.im);
      console.log(`[${el()} s] ${C.key}: half ${b} (the triangles of ${JSON.stringify(PARTS)} whose number holds bit ${b}) ${R.stills[`half${b}`].seconds} s; painted ${JSON.stringify(R.stills[`half${b}`].painted)}; px that differ from the plain ${R.stills[`half${b}`].pxThatDifferFromThePlain}; calls ${JSON.stringify(s.got.seq)}; the hook back ${s.got.theHookIsBack}; at the cells ${JSON.stringify(N.cells.map((q) => s.im.px(q.x, q.y)))}`); }
    const s1 = halves[0];
    const hd = s1.got.reads.head ?? null, pt = s1.got.reads.paint ?? null, seq = s1.got.seq, firstPaint = seq.findIndex((x) => x !== "head");
    if (hd && pt) { const src = { headVertex: hd.sources?.vertex ?? "", headFragment: hd.sources?.fragment ?? "", paintVertex: pt.sources?.vertex ?? "", paintFragment: pt.sources?.fragment ?? "" };
      if (!kept) { for (const [n, s] of Object.entries(src)) writeFileSync(`${OUT}/${n}.glsl`, s); kept = true; }
      const wa = hd.uniforms.morphTargetInfluences, wb = pt.uniforms.morphTargetInfluences, both = wa.map((v, i) => [v, wb[i]]).filter(([a, b]) => a !== null && b !== null);
      R.hook = { order: seq, callsOfTheHead: seq.filter((x) => x === "head").length, everyPaintAfterTheHeadsLastCall: firstPaint > seq.lastIndexOf("head"), theFramebufferIsTheHeads: pt.theFramebufferIsTheHeads, headState: hd.state, paintState: pt.state, stateTheSame: JSON.stringify(hd.state) === JSON.stringify(pt.state),
        objectMatrixWorldApart: gapA(hd.object.matrixWorld, pt.object.matrixWorld), objectModelViewApart: gapA(hd.object.modelViewMatrix, pt.object.modelViewMatrix), uniformModelViewApart: gapA(hd.uniforms.modelViewMatrix, pt.uniforms.modelViewMatrix), uniformProjectionApart: gapA(hd.uniforms.projectionMatrix, pt.uniforms.projectionMatrix),
        uniformModelApart: gapA(hd.uniforms.modelMatrix, pt.uniforms.modelMatrix), uniformModelViewAgainstTheObjects: gapA(hd.uniforms.modelViewMatrix, hd.object.modelViewMatrix), baseInfluence: [hd.uniforms.morphTargetBaseInfluence, pt.uniforms.morphTargetBaseInfluence],
        weights: { asked: wa.length, heldByTheHeadsProgram: wa.filter((v) => v !== null).length, heldByThePaintsProgram: wb.filter((v) => v !== null).length, heldByBoth: both.length, greatestApart: both.length ? Math.max(...both.map(([a, b]) => Math.abs(a - b))) : null, not0InTheHeads: wa.filter((v) => v).length, not0InThePaints: wb.filter((v) => v).length },
        headObject: hd.object, paintObject: pt.object, glErrors: [hd.glErrorBefore, hd.glErrorAfter, pt.glErrorBefore, pt.glErrorAfter], hookErrors: [hd.error ?? null, pt.error ?? null],
        sources: Object.fromEntries(Object.entries(src).map(([n, s]) => [n, { bytes: s.length, sha256: sha256(Buffer.from(s)).slice(0, 16), defines: (s.match(/^#define\s+\w+/gm) || []).map((x) => x.replace(/^#define\s+/, "")), glPositionLines: lines(s, /gl_Position\s*[+\-*\/]?=/), transformedWritten: lines(s, /\btransformed\s*[+\-*\/]?=[^=]/), mvPositionWritten: lines(s, /\bmvPosition\s*[+\-*\/]?=[^=]/), discard: (s.match(/\bdiscard\b/g) || []).length, glFragDepth: (s.match(/gl_FragDepth/g) || []).length }])) };
      for (const o of [R.hook.headObject, R.hook.paintObject]) { o.matrixWorld = o.matrixWorld.map((v) => Number(v.toPrecision(9))); o.modelViewMatrix = o.modelViewMatrix.map((v) => Number(v.toPrecision(9))); }
      const H = R.hook; console.log(`[${el()} s] THE HOOK ${C.key}: the head called ${H.callsOfTheHead} time(s), every paint after it ${H.everyPaintAfterTheHeadsLastCall}; the same framebuffer ${H.theFramebufferIsTheHeads}; the state at the two draws the same ${H.stateTheSame}; at the head's ${JSON.stringify(H.headState)}; at the paint's ${JSON.stringify(H.paintState)}`);
      console.log(`[${el()} s] THE HOOK ${C.key}: apart, paint against head: objects' matrixWorld ${H.objectMatrixWorldApart}, modelViewMatrix ${H.objectModelViewApart}; in the two programs: modelViewMatrix ${H.uniformModelViewApart}, projectionMatrix ${H.uniformProjectionApart}, modelMatrix ${H.uniformModelApart}; the head's program against its object's modelViewMatrix ${H.uniformModelViewAgainstTheObjects}; base influence ${JSON.stringify(H.baseInfluence)}; weights ${JSON.stringify(H.weights)}; the paint ${JSON.stringify({ parentIsTheHead: pt.object.parentIsTheHead, weightsAreTheHeadsOwnArray: pt.object.weightsAreTheHeadsOwnArray, rowsAreTheHeadsOwn: pt.object.rowsAreTheHeadsOwn, shapesAreTheHeadsOwn: pt.object.shapesAreTheHeadsOwn, renderOrder: pt.object.renderOrder, material: pt.object.material })}; the head ${JSON.stringify({ renderOrder: hd.object.renderOrder, material: hd.object.material })}; gl errors ${JSON.stringify(H.glErrors)}; hook errors ${JSON.stringify(H.hookErrors)}`);
      for (const [n, s] of Object.entries(H.sources)) console.log(`[${el()} s] THE PROGRAM ${C.key} ${n}: ${s.bytes} bytes, sha256 ${s.sha256}; gl_Position ${JSON.stringify(s.glPositionLines)}; transformed written ${JSON.stringify(s.transformedWritten)}; mvPosition written ${JSON.stringify(s.mvPositionWritten)}; discard ${s.discard}, gl_FragDepth ${s.glFragDepth}; defines ${JSON.stringify(s.defines)}`);
    } else { R.hook = { error: `the hook held nothing: head ${Boolean(hd)}, paint ${Boolean(pt)}`, order: seq }; console.log(`[${el()} s] THE HOOK ${C.key}: ${R.hook.error}; the calls in order ${JSON.stringify(seq)}`); }
    const named = [];
    for (const q of N.cells) { const p0 = plain.im.px(q.x, q.y), vals = halves.map((s) => s.im.px(q.x, q.y)), moved = vals.map((v) => JSON.stringify(v) !== JSON.stringify(p0)), number = moved.reduce((a, m, b) => a + (m ? 2 ** b : 0), 0);
      const kinds = [...new Set(vals.filter((v, b) => moved[b]).map((v) => JSON.stringify(v)))], list = rec.lists.tris[q.part], t = number >= 1 && number <= list.length ? list[number - 1] : null, want = decode(readFileSync(old.parts[String(q.part)].file)).px(q.x, q.y);
      const one = t !== null && kinds.length === 1, lay = t === null ? null : q.cands.find((k) => k.t === t) ?? null;
      const why = one ? null : number === 0 ? "the px holds the plain's bytes in all ten stills" : kinds.length > 1 ? `where the px moves it takes ${kinds.length} values (${kinds.join(", ")}): more than one triangle shows there` : "a number no triangle of the part holds";
      const cell = { n: q.n, x: q.x, y: q.y, part: q.partName, plain: p0, thePlainIsB6374sAtThePx: JSON.stringify(oldPlain.px(q.x, q.y)) === JSON.stringify(p0), b6374sPaintedPx: want, pxInTheTenHalves: vals, moved: moved.map((m) => (m ? 1 : 0)), number, valuesWhereItMoves: kinds, theMovedValueIsB6374sPainted: kinds.length === 1 && kinds[0] === JSON.stringify(want),
        named: one ? { t, rows: rec.lists.rows[t], inTheLaysNearSet: lay } : null, namesNoOneTriangle: why };
      R.cells.push(cell); if (one) named.push({ q, k: { t, rows: rec.lists.rows[t] }, cell });
      console.log(`[${el()} s] CELL ${q.n} ${C.key} px (${q.x}, ${q.y}) ${q.partName}: plain ${JSON.stringify(p0)} (b6374's at the px: ${cell.thePlainIsB6374sAtThePx}); moved in the halves ${cell.moved.join("")} (half 0 first): number ${number}; values where it moves ${kinds.join(", ") || "none"} (b6374's painted px ${JSON.stringify(want)}: ${cell.theMovedValueIsB6374sPainted ? "the same" : "NOT the same"}); ` +
        (one ? `NAMED: triangle ${t} rows ${JSON.stringify(rec.lists.rows[t])}; ${lay ? `in the lay ${lay.distPx} px off, ${lay.leastHeightPx} px high, longest side ${lay.longestSidePx} px, ${lay.facing ? "facing" : "facing away"}, corners' depth ${JSON.stringify(lay.depthM)} m` : "NOT in the lay's near set (8 px, facing or thin; or beyond the 48 nearest)"}` : `NAMES NO ONE TRIANGLE: ${why}`)); }
    if (named.length) { const s3 = await take("alone", [{ color: 0x00ff00, name: "green", rows: named.flatMap((z) => z.k.rows) }], false); R.stills.alone.pxThatDifferFromThePlain = s3.im.differ(plain.im);
      console.log(`[${el()} s] ${C.key}: the still alone ${R.stills.alone.seconds} s; ${named.length} triangle(s) in green; px that differ from the plain ${R.stills.alone.pxThatDifferFromThePlain}; the hook back ${s3.got.theHookIsBack}`);
      for (const z of named) { const want = decode(readFileSync(old.parts[String(z.q.part)].file)).px(z.q.x, z.q.y), got = s3.im.px(z.q.x, z.q.y); let others = 0;
        for (let yy = z.q.y - 3; yy <= z.q.y + 3; yy++) for (let xx = z.q.x - 3; xx <= z.q.x + 3; xx++) if ((xx !== z.q.x || yy !== z.q.y) && JSON.stringify(s3.im.px(xx, yy)) !== JSON.stringify(plain.im.px(xx, yy))) others += 1;
        z.cell.alone = { px: got, b6374sPaintedPx: want, theSameBytes: JSON.stringify(got) === JSON.stringify(want), movedFromThePlain: JSON.stringify(got) !== JSON.stringify(z.cell.plain), otherPxOfThe7x7ThatDiffer: others };
        console.log(`[${el()} s] CELL ${z.q.n} ALONE: triangle ${z.k.t} alone in green puts ${JSON.stringify(got)} at the px; b6374's painted still of the whole part holds ${JSON.stringify(want)}: ${z.cell.alone.theSameBytes ? "THE SAME BYTES" : "NOT the same"}; other px of the 7 x 7 that differ from the plain ${others}`); } }
    else console.log(`[${el()} s] ${C.key}: no triangle named at this camera: no third still`);
  }
  rec.atTheEnd = await page.evaluate(() => { const k = window.__b6537, P = k.paint || []; for (const o of P) k.head.remove(o); return { paintsMade: P.length, childrenOfTheHeadAfter: k.head.children.length }; });
  console.log(`[${el()} s] the paints taken off the head: ${JSON.stringify(rec.atTheEnd)}; children of the head before ${rec.indexCheck.childrenOfTheHeadBefore}`);
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the triangles' paint: ${rec.seconds} s; cameras ${Object.keys(rec.cams ?? {}).length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}; the head: ${JSON.stringify(rec.head)}`);
console.log(`  the instant's rule: ${rec.instantRule}; the instant ${JSON.stringify(rec.instant)}; jawOpen over the rule's frames ${JSON.stringify(rec.jawOfThePool)}`);
console.log(`  head asks ${heads.length}; sound asks ${sound.length}, with the tip's bytes ${sound.filter((s) => s.answered.startsWith("the tip's")).length}; the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 6))}`);
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
