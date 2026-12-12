#!/usr/bin/env node
// skinpane_b6724.mjs (B6724 (7); WORDS_B_b6724.md pushed first): read B. depthpane_b6724.mjs's own lines 2 to 155 stand below as they stood (the page, the
// head by route, the scan with frame 0 timed first and a line every 25 frames, the instant's rule, the aim, the cameras' check, the reader of png, the
// index check and the parts' lists), taken by sed -n '2,155p'. From there it is new: ONE page, rough, no make, nothing copied into a tree. At frame 46, at
// c2, c3 and c4 in turn: the plain still (its sha256 must be b6374's, or the run stops and is not read as a result); then ELEVEN stills with the head drawn
// as it is and, about each of b6697's six px, a green pane of 9 x 9 px (the page's own MeshBasicMaterial class, both sides, depth LEQUAL, NO depth write)
// laid in the page's own camera's frame at view depth d and drawn after the head: three stills with the pane 4, 2 and 1 mm before the lay's skin, then
// eight stills, a halving between 8 mm before and 56 mm behind the lay's skin. The px is read as MOVED when its bytes are not the plain still's, and as
// holding the WHOLE colour when it has moved and its bytes are the most met colour of the pane's 49 inner px, that colour being met at 25 or more of them.
// No triangle is painted; no gl call is wrapped. In the first pane still of each camera the head's and the pane's onAfterRender read the state (after each
// draw call). The head's onAfterRender is put back after each still; the pane is taken off at the end. It sets no light, no layer, no camera of its own, no
// material of the page's. The run stops by the clock at 400 s. Writes in --out alone (shared memory). Below, depthpane_b6724.mjs's own header.
// depthpane_b6724.mjs (B6724 (3); WORDS_b6724.md pushed first): read A with read C riding on it. tripaint_b6697.mjs's own lines stand below as they stood up to
// the parts' own lists (the page, the head by route, the scan with frame 0 timed first and a line every 25 frames, the instant's rule, the aim, the cameras'
// check, the reader of png), but for two flags added (--b6697, --r2). From there it is new: ONE page, rough, no make, nothing copied into a tree. At frame 46,
// at c2, c3 and c4 in turn: the plain still (its sha256 must be b6374's, or the run stops and is not read as a result); one still of the triangle(s) b6697
// named, alone in green with depth ALWAYS and no depth write (the footprint); then NINE stills, a halving in depth: over each named triangle a black pane
// (the page's own MeshBasicMaterial class, both sides, depth ALWAYS, depth written) laid in the page's own camera's frame at view depth d over the footprint
// and 4 px more, drawn after the head; then the triangle in green with LEQUAL as b6697 drew it. The px is read as showing green when its bytes are not the
// pane's (the most met colour of the pane's inner px). In step 0 of each camera (read C) the context's clear, clearBuffer*, bindFramebuffer, blitFramebuffer,
// invalidateFramebuffer, depthMask and depthFunc are wrapped for that still alone and taken off after it; the three draws write their lines into the same
// list. The head's onAfterRender is put back after each still; the triangle and the pane are taken off at the end. It sets no light, no layer, no camera of
// its own, no material of the page's. The run stops by the clock at 400 s. Writes in --out alone (shared memory). Below, tripaint_b6697.mjs's own header.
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
for (const n of ["preset", "line", "head", "tipmap", "rootpublic", "sound", "out", "sets", "pagelib", "rows", "b6374", "near", "b6697", "r2"]) if (!flag(n)) { console.error(`usage: --${n} is wanted`); process.exit(2); }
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
  // ---- B6724 (7): read B (what depth the page's store holds at each of the six px when a pane is drawn after the head, set beside the lay's skin) ----
  const B97 = JSON.parse(readFileSync(resolve(flag("b6697")), "utf8")), R2 = readFileSync(resolve(flag("r2")), "utf8").split(/(?=CELL \d:)/).slice(1);
  const fiveOf = (n) => { const m = /the skin's depth at the px's middle and its 4 places, m: ([0-9., ]+)/.exec(R2[n - 1] ?? ""), v = m ? m[1].split(",").map((s) => Number(s.trim())).filter((x) => Number.isFinite(x) && x > 0) : [];
    if (v.length !== 5) throw new Error(`r2.out holds no five places of the skin for cell ${n}`); return v; };
  const AFILE = flag("a"), APRINT = AFILE && existsSync(resolve(AFILE)) ? JSON.parse(readFileSync(resolve(AFILE), "utf8")) : null;   // read A's own print, if it is there: its levels are set beside this read's, no more
  const aOf = (key, n) => { const c = APRINT?.cams?.[key]?.cells?.find((q) => q.n === n); return c ? { nearestLevelWithGreenM: c.nearestLevelWithGreenM, farthestLevelWithoutGreenM: c.farthestLevelWithoutGreenM } : null; };
  const HALF = 4, STEPS = 8, FIX = [4, 2, 1], NEARMM = 8, FARMM = 56, r6 = (v) => Number(v.toFixed(6)), mm = (v) => (v * 1000).toFixed(2);
  rec.before = await page.evaluate(() => { const k = window.__b6537; return { childrenOfTheHead: k.head.children.length, childrenOfTheRoot: k.root.children.length }; });
  const shot = (C, spec) => page.evaluate(async ({ eye, aim, fov, spec }) => { const k = window.__b6537, head = k.head, g = head.geometry;
    if (!k.Basic) { let Basic = null; k.root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor; }); k.Basic = Basic; }
    if (!k.Basic) return { error: "the page's scene holds no MeshBasicMaterial to take the class from" };
    if (!k.pane) { const mat = new k.Basic({ color: 0x00ff00 }); mat.toneMapped = false; mat.fog = false; mat.polygonOffset = false; mat.side = 2; mat.depthTest = true; mat.depthFunc = 3; mat.depthWrite = false;   // b6374's green, both sides, depth LEQUAL, no depth write
      const o = new head.constructor(new g.constructor(), mat); o.name = "b6724b_pane"; o.renderOrder = head.renderOrder + 1; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; k.root.add(o); k.pane = o; }
    const pane = k.pane; pane.visible = false;
    if (spec.panes.length) { if (!k.cam) return { error: "no camera was kept from the plain still" };
      const pe = k.cam.projectionMatrix.elements, P0 = pe[0], P5 = pe[5], W = spec.W, pos = [], idx = [];   // the pane's rows are in the camera's own frame: its matrixWorld is set to the camera's before its draw
      spec.panes.forEach((q, i) => { const xa = ((2 * q.x0) / W - 1) * q.d / P0, xb = ((2 * (q.x1 + 1)) / W - 1) * q.d / P0, yt = (1 - (2 * q.y0) / W) * q.d / P5, yb = (1 - (2 * (q.y1 + 1)) / W) * q.d / P5;
        pos.push(xa, yb, -q.d, xb, yb, -q.d, xb, yt, -q.d, xa, yt, -q.d); idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3); });
      const geo = new g.constructor(); geo.setAttribute("position", new g.attributes.position.constructor(new Float32Array(pos), 3)); geo.setIndex(idx);
      const was = pane.geometry; pane.geometry = geo; if (was && was.dispose) was.dispose(); pane.visible = true; }
    const seq = [], reads = {}, fbs = [], a0 = head.onAfterRender;
    const fid = (f) => { if (f === null) return "the canvas"; let i = fbs.indexOf(f); if (i < 0) { fbs.push(f); i = fbs.length - 1; } return `fb${i}`; };
    const state = (renderer, obj, material) => { try { const G = renderer.getContext(); return { fb: fid(G.getParameter(G.DRAW_FRAMEBUFFER_BINDING)), depthTest: G.isEnabled(G.DEPTH_TEST), depthFunc: G.getParameter(G.DEPTH_FUNC), depthWrite: G.getParameter(G.DEPTH_WRITEMASK), blend: G.isEnabled(G.BLEND), cullFace: G.isEnabled(G.CULL_FACE),
        colorMask: Array.from(G.getParameter(G.COLOR_WRITEMASK)), materialDepthFunc: material.depthFunc, materialDepthWrite: material.depthWrite, materialSide: material.side, renderOrder: obj.renderOrder, modelView: Array.from(obj.modelViewMatrix.elements).map((v) => Number(v.toPrecision(9))) }; } catch (e) { return { error: String(e).slice(0, 200) }; } };
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); k.cam = camera; seq.push("head"); if (spec.hook && !reads.head) reads.head = state(renderer, this, material); };
    pane.onBeforeRender = function (renderer, scene, camera) { this.matrixWorld.copy(camera.matrixWorld); };
    pane.onAfterRender = function (renderer, scene, camera, geometry, material) { seq.push("pane"); if (spec.hook && !reads.pane) reads.pane = state(renderer, this, material); };
    window.vrPoker.setCamera(eye, aim, fov); let url = null;
    try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; }
    finally { head.onAfterRender = a0; pane.visible = false; pane.onAfterRender = function () {}; pane.onBeforeRender = function () {}; }
    return { url, seq, reads, theHookIsBack: head.onAfterRender === a0, proj: k.cam ? Array.from(k.cam.projectionMatrix.elements) : null }; }, { eye: C.eye, aim: A, fov: C.fov, spec });
  rec.cams = {}; const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  for (const C of CELLS) { const R = (rec.cams[C.key] = { eye: C.eye, stills: {}, cells: [] }), old = OLD.find((q) => q.key === C.key);
    const cells = B97.cams[C.key].cells.filter((c) => c.named).map((c) => { const five = fiveOf(c.n);
      return { n: c.n, x: c.x, y: c.y, part: c.part, five, skin: five[0], least: Math.min(...five), most: Math.max(...five), box: { x0: c.x - HALF, y0: c.y - HALF, x1: c.x + HALF, y1: c.y + HALF }, a: aOf(C.key, c.n), fixed: [], steps: [] }; });
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i].box, b = cells[j].box; if (a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1) { cells[i].overlaps = (cells[i].overlaps ?? []).concat([cells[j].n]); cells[j].overlaps = (cells[j].overlaps ?? []).concat([cells[i].n]); console.log(`[${el()} s] ${C.key}: THE PANES OF CELLS ${cells[i].n} AND ${cells[j].n} OVERLAP`); } }
    const take = async (name, spec) => { const ts = Date.now(), got = await shot(C, { W: SIZE, panes: [], hook: false, ...spec }); if (got.error) throw new Error(got.error); const png = pngOf(got.url); writeFileSync(`${OUT}/${C.key}.${name}.png`, png); const im = decode(png);
      R.stills[name] = { file: `${OUT}/${C.key}.${name}.png`, sha256: sha256(png), seconds: Number(((Date.now() - ts) / 1000).toFixed(2)), order: got.seq, theHookIsBack: got.theHookIsBack };
      if ((Date.now() - t0) / 1000 > LIMIT - 12) throw new Error(`the clock passed ${LIMIT - 12} s after the still ${C.key} ${name}; the rest is not drawn`);
      return { got, im }; };
    const plain = await take("plain", {}); R.thePlainIsB6374s = old.plainSha256 === R.stills.plain.sha256; R.proj = plain.got.proj;
    console.log(`[${el()} s] ${C.key}: the plain still ${R.stills.plain.seconds} s; sha256 ${R.stills.plain.sha256.slice(0, 16)} (b6374's plain ${old.plainSha256.slice(0, 16)}: ${R.thePlainIsB6374s ? "the same" : "NOT the same"}); calls ${JSON.stringify(plain.got.seq)}; the hook back ${plain.got.theHookIsBack}; the page's projection [0] ${R.proj?.[0]}, [5] ${R.proj?.[5]}, [8] ${R.proj?.[8]}, [9] ${R.proj?.[9]}`);
    if (!R.thePlainIsB6374s) throw new Error(`the plain still of ${C.key} is not b6374's: the run is not read as a result (B6724 (4))`);
    for (const q of cells) { q.plainPx = plain.im.px(q.x, q.y); q.lo = q.skin - NEARMM / 1000; q.hi = q.skin + FARMM / 1000; q.lo0 = q.lo; q.hi0 = q.hi;
      console.log(`[${el()} s] CELL ${q.n} ${C.key} px (${q.x}, ${q.y}): plain ${JSON.stringify(q.plainPx)}; the pane's box ${JSON.stringify(q.box)} (9 x 9 px); by the lay the skin at the px's middle ${q.skin} m, its five places ${q.least} to ${q.most} m; the halving from ${r6(q.lo)} to ${r6(q.hi)} m${q.a ? `; read A's nearest level with green ${q.a.nearestLevelWithGreenM} m` : ""}`); }
    // one pane still read at one cell: has the px moved from the plain, and does it hold the whole colour
    const readAt = (st, q) => { const tally = new Map(), b = q.box; let n = 0, movedInner = 0;
      for (let y = b.y0 + 1; y <= b.y1 - 1; y++) for (let x = b.x0 + 1; x <= b.x1 - 1; x++) { const p = st.im.px(x, y), key = p.join(","); tally.set(key, (tally.get(key) ?? 0) + 1); n += 1; if (!same(p, plain.im.px(x, y))) movedInner += 1; }
      const top = [...tally.entries()].sort((u, v) => v[1] - u[1])[0], cellPx = st.im.px(q.x, q.y), moved = !same(cellPx, q.plainPx), whole = moved && cellPx.join(",") === top[0] && top[1] >= 25;
      return { dM: r6(q.d), mmBehindTheLaysSkin: Number(mm(q.d - q.skin)), cellPx, moved, whole, innerPx: n, innerPxMoved: movedInner, mostMetInnerColour: top[0], metAt: top[1], coloursOfTheInnerPx: tally.size }; };
    const line = (q, z) => `cell ${q.n} d ${z.dM} m (${z.mmBehindTheLaysSkin} mm behind the lay's skin): px ${JSON.stringify(z.cellPx)}: ${z.moved ? (z.whole ? "MOVED, the WHOLE colour" : "MOVED, not the whole colour") : "not moved"}; inner px moved ${z.innerPxMoved} of ${z.innerPx}; most met ${z.mostMetInnerColour} at ${z.metAt}`;
    // three stills with the pane 4, 2 and 1 mm before the lay's skin
    for (let i = 0; i < FIX.length; i++) { for (const q of cells) q.d = q.skin - FIX[i] / 1000;
      const name = `before${FIX[i]}mm`, st = await take(name, { panes: cells.map((q) => ({ ...q.box, d: q.d })), hook: i === 0 });
      if (i === 0) { R.hook = st.got.reads; console.log(`[${el()} s] THE HOOK ${C.key} (${name}): at the head's draw ${JSON.stringify({ ...st.got.reads.head, modelView: undefined })}; at the pane's ${JSON.stringify(st.got.reads.pane)}`); }
      const parts = []; for (const q of cells) { const z = { mmBefore: FIX[i], ...readAt(st, q) }; q.fixed.push(z); parts.push(line(q, z)); }
      console.log(`[${el()} s] ${C.key}: ${name} ${R.stills[name].seconds} s; calls ${JSON.stringify(st.got.seq)}; the hook back ${st.got.theHookIsBack}; ${parts.join(" | ")}`); }
    // the halving: the px moves if and only if the pane lies at or before what the store holds at a sample of the px; so a moved px sends the near end out to d
    for (let s = 0; s < STEPS; s++) { for (const q of cells) q.d = (q.lo + q.hi) / 2;
      const name = `step${s}`, st = await take(name, { panes: cells.map((q) => ({ ...q.box, d: q.d })) });
      const parts = []; for (const q of cells) { const z = { s, ...readAt(st, q) }; q.steps.push(z); parts.push(line(q, z)); if (z.moved) q.lo = q.d; else q.hi = q.d; }
      console.log(`[${el()} s] ${C.key}: ${name} ${R.stills[name].seconds} s; calls ${JSON.stringify(st.got.seq)}; the hook back ${st.got.theHookIsBack}; ${parts.join(" | ")}`); }
    for (const q of cells) { const movedN = q.steps.filter((z) => z.moved).length, bracketed = movedN > 0 && movedN < STEPS, allLevels = q.fixed.concat(q.steps);
      const wholeLevels = allLevels.filter((z) => z.whole).map((z) => z.dM), notWhole = allLevels.filter((z) => !z.whole).map((z) => z.dM);
      const cell = { n: q.n, x: q.x, y: q.y, part: q.part, plainPx: q.plainPx, box: q.box, overlaps: q.overlaps ?? [], laysSkinFiveM: q.five, halvingFromM: [r6(q.lo0), r6(q.hi0)], theFarthestSampleBetweenM: [r6(q.lo), r6(q.hi)], stepsMoved: movedN, bracketed,
        mmBehindTheLaysMiddle: [Number(mm(q.lo - q.skin)), Number(mm(q.hi - q.skin))], mmPastTheLaysFive: [Number(mm(q.lo - q.least)), Number(mm(q.hi - q.most))],
        b1: bracketed && q.lo >= q.least - 0.001 && q.hi <= q.most + 0.001, b2: q.fixed.find((z) => z.mmBefore === 4)?.whole === true,
        farthestLevelWithTheWholeColourM: wholeLevels.length ? Math.max(...wholeLevels) : null, nearestLevelWithoutTheWholeColourM: notWhole.length ? Math.min(...notWhole) : null, readA: q.a, fixed: q.fixed, steps: q.steps };
      R.cells.push(cell);
      console.log(`[${el()} s] CELL ${q.n} RESULT ${C.key} px (${q.x}, ${q.y}): moved in ${movedN} of ${STEPS} steps (${q.steps.map((z) => (z.moved ? 1 : 0)).join("")}, step 0 first); ${bracketed ? "" : "NOT BRACKETED: "}the farthest sample of the store at the px lies between ${cell.theFarthestSampleBetweenM[0]} and ${cell.theFarthestSampleBetweenM[1]} m, that is ${cell.mmBehindTheLaysMiddle[0]} to ${cell.mmBehindTheLaysMiddle[1]} mm behind the lay's skin at the px's middle (${q.skin} m); the lay's five places ${q.least} to ${q.most} m; the whole colour at 4, 2, 1 mm before: ${q.fixed.map((z) => (z.whole ? "yes" : z.moved ? "moved, not whole" : "not moved")).join(", ")}; the farthest level with the whole colour ${cell.farthestLevelWithTheWholeColourM} m, the nearest without ${cell.nearestLevelWithoutTheWholeColourM} m${q.a && q.a.nearestLevelWithGreenM !== null ? `; read A's nearest level with green ${q.a.nearestLevelWithGreenM} m is ${mm(q.lo - q.a.nearestLevelWithGreenM)} mm before this bracket's near end` : ""}; (b1) ${cell.b1}, (b2) ${cell.b2}`); }
  }
  const allCells = Object.values(rec.cams).flatMap((c) => c.cells);
  rec.forecast = { b1: allCells.filter((c) => c.b1).length, b2: allCells.filter((c) => c.b2).length, cells: allCells.length };
  console.log(`[${el()} s] THE FORECAST: (b1) the farthest sample bracketed within 1.0 mm of the lay's five places: ${rec.forecast.b1} of ${rec.forecast.cells} (forecast 5 or more); (b2) the whole colour with the pane 4 mm before the lay's skin: ${rec.forecast.b2} of ${rec.forecast.cells} (forecast 6 of 6)`);
  rec.atTheEnd = await page.evaluate(() => { const k = window.__b6537; if (k.pane) k.root.remove(k.pane); return { childrenOfTheHead: k.head.children.length, childrenOfTheRoot: k.root.children.length }; });
  console.log(`[${el()} s] the pane taken off: ${JSON.stringify(rec.atTheEnd)}; before ${JSON.stringify(rec.before)}`);
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the skin's panes: ${rec.seconds} s; cameras ${Object.keys(rec.cams ?? {}).length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}; the head: ${JSON.stringify(rec.head)}`);
console.log(`  the instant's rule: ${rec.instantRule}; the instant ${JSON.stringify(rec.instant)}; jawOpen over the rule's frames ${JSON.stringify(rec.jawOfThePool)}`);
console.log(`  head asks ${heads.length}; sound asks ${sound.length}, with the tip's bytes ${sound.filter((s) => s.answered.startsWith("the tip's")).length}; the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 6))}`);
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
