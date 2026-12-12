#!/usr/bin/env node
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
  // ---- B6724 (3): read A (the depth the page gives the named triangle at its px) with read C (the gl calls of one painted still) riding on it ----
  const B97 = JSON.parse(readFileSync(resolve(flag("b6697")), "utf8")), R2 = readFileSync(resolve(flag("r2")), "utf8").split(/(?=CELL \d:)/).slice(1);
  const skinOf = (n) => { const m = /the skin's depth at the px's middle and its 4 places, m: ([0-9.]+),/.exec(R2[n - 1] ?? ""); if (!m) throw new Error(`r2.out holds no skin's depth for cell ${n}`); return Number(m[1]); };
  const STEPS = 9, WIN = 22, GROW = 4, r6 = (v) => Number(v.toFixed(6)), bits = (m) => [m & 16384 ? "COLOR" : null, m & 256 ? "DEPTH" : null, m & 1024 ? "STENCIL" : null].filter(Boolean).join("|") || String(m);
  rec.before = await page.evaluate(() => { const k = window.__b6537; return { childrenOfTheHead: k.head.children.length, childrenOfTheRoot: k.root.children.length }; });
  const shot = (C, spec) => page.evaluate(async ({ eye, aim, fov, spec }) => { const k = window.__b6537, head = k.head, g = head.geometry, hm = Array.isArray(head.material) ? head.material[0] : head.material;
    if (!k.Basic) { let Basic = null; k.root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor; }); k.Basic = Basic; }
    if (!k.Basic) return { error: "the page's scene holds no MeshBasicMaterial to take the class from" };
    const mk = (color) => { const mat = new k.Basic({ color }); mat.toneMapped = false; mat.fog = false; mat.polygonOffset = false; return mat; };
    if (!k.tri) { const mat = mk(0x00ff00); mat.side = hm.side;   // b6374's own paint, as b6697 made it
      const geo = new g.constructor(); for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, a); geo.morphAttributes = g.morphAttributes; geo.morphTargetsRelative = g.morphTargetsRelative;
      const o = new head.constructor(geo, mat); o.name = "b6724_triangle"; o.morphTargetInfluences = head.morphTargetInfluences; o.morphTargetDictionary = head.morphTargetDictionary;
      o.renderOrder = head.renderOrder + 2; o.frustumCulled = false; if (head.isSkinnedMesh) o.bind(head.skeleton, head.bindMatrix); o.visible = false; head.add(o); k.tri = o; }
    if (!k.pane) { const mat = mk(0x000000); mat.side = 2; mat.depthTest = true; mat.depthFunc = 1; mat.depthWrite = true;   // black, both sides, depth ALWAYS, depth written
      const o = new head.constructor(new g.constructor(), mat); o.name = "b6724_pane"; o.renderOrder = head.renderOrder + 1; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; k.root.add(o); k.pane = o; }
    const tri = k.tri, pane = k.pane; tri.visible = false; pane.visible = false;
    if (spec.tri) { tri.geometry.setIndex(spec.tri); tri.material.depthFunc = spec.triFunc; tri.material.depthWrite = spec.triFunc === 3; tri.visible = true; }
    if (spec.panes.length) { if (!k.cam) return { error: "no camera was kept from the plain still" };
      const pe = k.cam.projectionMatrix.elements, P0 = pe[0], P5 = pe[5], W = spec.W, pos = [], idx = [];   // the pane's rows are in the camera's own frame: its matrixWorld is set to the camera's before its draw
      spec.panes.forEach((q, i) => { const xa = ((2 * q.x0) / W - 1) * q.d / P0, xb = ((2 * (q.x1 + 1)) / W - 1) * q.d / P0, yt = (1 - (2 * q.y0) / W) * q.d / P5, yb = (1 - (2 * (q.y1 + 1)) / W) * q.d / P5;
        pos.push(xa, yb, -q.d, xb, yb, -q.d, xb, yt, -q.d, xa, yt, -q.d); idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3); });
      const geo = new g.constructor(); geo.setAttribute("position", new g.attributes.position.constructor(new Float32Array(pos), 3)); geo.setIndex(idx);
      const was = pane.geometry; pane.geometry = geo; if (was && was.dispose) was.dispose(); pane.visible = true; }
    const seq = [], reads = {}, calls = [], wrapped = [], fbs = [], a0 = head.onAfterRender; let gl = null, off = null;
    const fid = (f) => { if (f === null) return "the canvas"; let i = fbs.indexOf(f); if (i < 0) { fbs.push(f); i = fbs.length - 1; } return `fb${i}`; };
    const sum = (a) => a.map((v) => (v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" || typeof v === "string" ? v : v instanceof WebGLFramebuffer ? fid(v) : ArrayBuffer.isView(v) || Array.isArray(v) ? Array.from(v).slice(0, 4) : Object.prototype.toString.call(v)));
    const state = (renderer, obj, material) => { try { const G = renderer.getContext(); return { fb: fid(G.getParameter(G.DRAW_FRAMEBUFFER_BINDING)), depthTest: G.isEnabled(G.DEPTH_TEST), depthFunc: G.getParameter(G.DEPTH_FUNC), depthWrite: G.getParameter(G.DEPTH_WRITEMASK), blend: G.isEnabled(G.BLEND), cullFace: G.isEnabled(G.CULL_FACE),
        colorMask: Array.from(G.getParameter(G.COLOR_WRITEMASK)), materialDepthFunc: material.depthFunc, materialDepthWrite: material.depthWrite, materialSide: material.side, renderOrder: obj.renderOrder, modelView: Array.from(obj.modelViewMatrix.elements).map((v) => Number(v.toPrecision(9))) }; } catch (e) { return { error: String(e).slice(0, 200) }; } };
    const stamp = (renderer, what) => { let f = "not read"; try { const G = renderer.getContext(); f = fid(G.getParameter(G.DRAW_FRAMEBUFFER_BINDING)); } catch (e) { f = "not read"; } calls.push([`DRAW ${what}`, [f]]); };
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); k.cam = camera; k.renderer = renderer; seq.push("head"); stamp(renderer, "head"); if (spec.hook && !reads.head) reads.head = state(renderer, this, material); };
    pane.onBeforeRender = function (renderer, scene, camera) { this.matrixWorld.copy(camera.matrixWorld); };
    pane.onAfterRender = function (renderer, scene, camera, geometry, material) { seq.push("pane"); stamp(renderer, "pane"); if (spec.hook && !reads.pane) reads.pane = state(renderer, this, material); };
    tri.onAfterRender = function (renderer, scene, camera, geometry, material) { seq.push("triangle"); stamp(renderer, "triangle"); if (spec.hook && !reads.triangle) reads.triangle = state(renderer, this, material); };
    if (spec.wrap && k.renderer) { try { gl = k.renderer.getContext();
        for (const n of ["clear", "clearBufferfv", "clearBufferiv", "clearBufferuiv", "clearBufferfi", "bindFramebuffer", "blitFramebuffer", "invalidateFramebuffer", "depthMask", "depthFunc"]) if (typeof gl[n] === "function") { const orig = gl[n]; gl[n] = function (...a) { try { calls.push([n, sum(a)]); } catch (e) { calls.push([n, ["not read"]]); } return orig.apply(this, a); }; wrapped.push(n); } } catch (e) { calls.push(["the wrap failed", [String(e).slice(0, 200)]]); } }
    window.vrPoker.setCamera(eye, aim, fov); let url = null;
    try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; }
    finally { head.onAfterRender = a0; tri.visible = false; pane.visible = false; tri.onAfterRender = function () {}; pane.onAfterRender = function () {}; pane.onBeforeRender = function () {};
      if (gl) { for (const n of wrapped) delete gl[n]; off = wrapped.every((n) => !Object.prototype.hasOwnProperty.call(gl, n)); } }
    return { url, seq, reads, calls, wrapped, wrapsTakenOff: off, theHookIsBack: head.onAfterRender === a0, proj: k.cam ? Array.from(k.cam.projectionMatrix.elements) : null }; }, { eye: C.eye, aim: A, fov: C.fov, spec });
  rec.cams = {}; const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  for (const C of CELLS) { const R = (rec.cams[C.key] = { eye: C.eye, stills: {}, cells: [] }), old = OLD.find((q) => q.key === C.key);
    const cells = B97.cams[C.key].cells.filter((c) => c.named).map((c) => ({ n: c.n, x: c.x, y: c.y, part: c.part, t: c.named.t, rows: c.named.rows, lay: c.named.inTheLaysNearSet, skin: skinOf(c.n), steps: [] }));
    for (const q of cells) { if (JSON.stringify(rec.lists.rows[q.t]) !== JSON.stringify(q.rows)) throw new Error(`triangle ${q.t}: the page's rows are not b6697's`); if (!q.lay) throw new Error(`triangle ${q.t}: the lay holds no numbers of it`); }
    const TRI = cells.flatMap((q) => q.rows);
    const take = async (name, spec) => { const ts = Date.now(), got = await shot(C, { W: SIZE, tri: null, triFunc: 3, panes: [], hook: false, wrap: false, ...spec }); if (got.error) throw new Error(got.error); const png = pngOf(got.url); writeFileSync(`${OUT}/${C.key}.${name}.png`, png); const im = decode(png);
      R.stills[name] = { file: `${OUT}/${C.key}.${name}.png`, sha256: sha256(png), seconds: Number(((Date.now() - ts) / 1000).toFixed(2)), order: got.seq, theHookIsBack: got.theHookIsBack };
      if ((Date.now() - t0) / 1000 > LIMIT - 12) throw new Error(`the clock passed ${LIMIT - 12} s after the still ${C.key} ${name}; the rest is not drawn`);
      return { got, im }; };
    const plain = await take("plain", {}); R.thePlainIsB6374s = old.plainSha256 === R.stills.plain.sha256; R.proj = plain.got.proj;
    console.log(`[${el()} s] ${C.key}: the plain still ${R.stills.plain.seconds} s; sha256 ${R.stills.plain.sha256.slice(0, 16)} (b6374's plain ${old.plainSha256.slice(0, 16)}: ${R.thePlainIsB6374s ? "the same" : "NOT the same"}); calls ${JSON.stringify(plain.got.seq)}; the hook back ${plain.got.theHookIsBack}; the page's projection [0] ${R.proj?.[0]}, [5] ${R.proj?.[5]}, [8] ${R.proj?.[8]}, [9] ${R.proj?.[9]}`);
    if (!R.thePlainIsB6374s) throw new Error(`the plain still of ${C.key} is not b6374's: the run is not read as a result (B6724 (4))`);
    // the footprint: the named triangle(s) alone, depth ALWAYS, no depth write
    const al = await take("always", { tri: TRI, triFunc: 1, hook: true }); R.stills.always.pxThatDifferFromThePlain = al.im.differ(plain.im); R.alwaysReads = al.got.reads;
    console.log(`[${el()} s] ${C.key}: the still ALWAYS ${R.stills.always.seconds} s; ${cells.length} triangle(s) in green; px that differ from the plain ${R.stills.always.pxThatDifferFromThePlain}; calls ${JSON.stringify(al.got.seq)}; the hook back ${al.got.theHookIsBack}; at the triangle's draw ${JSON.stringify({ ...al.got.reads.triangle, modelView: undefined })}`);
    const f97 = B97.cams[C.key].stills?.alone?.file, alone97 = f97 && existsSync(f97) ? decode(readFileSync(f97)) : null;
    for (const q of cells) { const fp = []; for (let y = q.y - WIN; y <= q.y + WIN; y++) for (let x = q.x - WIN; x <= q.x + WIN; x++) if (!same(al.im.px(x, y), plain.im.px(x, y))) fp.push([x, y]);
      const xs = fp.map((p) => p[0]).concat([q.x]), ys = fp.map((p) => p[1]).concat([q.y]);
      q.footprint = fp; q.cellInFootprint = fp.some((p) => p[0] === q.x && p[1] === q.y); q.box = { x0: Math.min(...xs) - GROW, y0: Math.min(...ys) - GROW, x1: Math.max(...xs) + GROW, y1: Math.max(...ys) + GROW };
      q.plainPx = plain.im.px(q.x, q.y); q.alwaysPx = al.im.px(q.x, q.y); q.lequalPx97 = alone97 ? alone97.px(q.x, q.y) : null; q.alwaysIsTheLequalBytes = q.lequalPx97 ? same(q.alwaysPx, q.lequalPx97) : null;
      q.near = Math.min(...q.lay.depthM); q.far = Math.max(...q.lay.depthM); q.lo = q.skin - 0.016; q.hi = q.far + 0.004; q.lo0 = q.lo; q.hi0 = q.hi;
      console.log(`[${el()} s] CELL ${q.n} ${C.key} px (${q.x}, ${q.y}) triangle ${q.t}: under ALWAYS its footprint within ${WIN} px of the px is ${fp.length} px ${JSON.stringify(fp.slice(0, 40))}; the cell's px in it: ${q.cellInFootprint}; at the px plain ${JSON.stringify(q.plainPx)}, ALWAYS ${JSON.stringify(q.alwaysPx)}, b6697's alone (LEQUAL) ${JSON.stringify(q.lequalPx97)}: ${q.alwaysIsTheLequalBytes ? "the same bytes" : "NOT the same"}; the pane's box ${JSON.stringify(q.box)}; by the lay: skin ${q.skin}, corners ${q.near} to ${q.far} m; the halving from ${r6(q.lo)} to ${r6(q.hi)} m`); }
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i].box, b = cells[j].box; if (a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1) { cells[i].overlaps = (cells[i].overlaps ?? []).concat([cells[j].n]); cells[j].overlaps = (cells[j].overlaps ?? []).concat([cells[i].n]); console.log(`[${el()} s] ${C.key}: THE PANES OF CELLS ${cells[i].n} AND ${cells[j].n} OVERLAP; where they do, the later one is the one drawn`); } }
    // the halving in depth: the pane (ALWAYS, depth written) at d, then the triangle (LEQUAL); the px shows green if and only if the page gives the triangle a depth at or before d at a sample of the px
    for (let s = 0; s < STEPS; s++) { for (const q of cells) q.d = (q.lo + q.hi) / 2;
      const st = await take(`step${s}`, { tri: TRI, triFunc: 3, panes: cells.map((q) => ({ ...q.box, d: q.d })), hook: s === 0, wrap: s === 0 });
      if (s === 0) { R.hook = st.got.reads; R.glCalls = st.got.calls; R.wrapped = st.got.wrapped; R.wrapsTakenOff = st.got.wrapsTakenOff; writeFileSync(`${OUT}/${C.key}.glcalls.json`, JSON.stringify(st.got.calls) + "\n");
        const cs = st.got.calls, iH = cs.findIndex((c) => c[0] === "DRAW head"), iT = cs.findIndex((c) => c[0] === "DRAW triangle"), isClear = (c) => c[0].startsWith("clear"), show = (c) => (c[0] === "clear" ? `clear(${bits(c[1][0])})` : `${c[0]}(${c[1].map((v) => JSON.stringify(v)).join(", ")})`);
        const before = iH >= 0 ? cs.slice(0, iH) : [], between = iH >= 0 && iT > iH ? cs.slice(iH + 1, iT) : null, after = iT >= 0 ? cs.slice(iT + 1) : [];
        R.readC = { lines: cs.length, headAt: iH, triangleAt: iT, clearsBeforeTheHead: before.filter(isClear).length, bindFramebufferBeforeTheHead: before.filter((c) => c[0] === "bindFramebuffer").length, between: between ? between.map(show) : null, clearsBetween: between ? between.filter(isClear).length : null, bindFramebufferBetween: between ? between.filter((c) => c[0] === "bindFramebuffer").length : null, clearsAfter: after.filter(isClear).length, wrapped: st.got.wrapped, wrapsTakenOff: st.got.wrapsTakenOff };
        console.log(`[${el()} s] READ C ${C.key} (step 0): wrapped ${JSON.stringify(st.got.wrapped)}; taken off after the still: ${st.got.wrapsTakenOff}; ${cs.length} lines; the head's draw is line ${iH}, the triangle's line ${iT}; before the head's draw: ${R.readC.clearsBeforeTheHead} clear(s), ${R.readC.bindFramebufferBeforeTheHead} bindFramebuffer; BETWEEN the head's draw and the triangle's: ${between ? JSON.stringify(between.map(show)) : "not read"} (clears ${R.readC.clearsBetween}, bindFramebuffer ${R.readC.bindFramebufferBetween}); after the triangle's draw: ${R.readC.clearsAfter} clear(s)`);
        console.log(`[${el()} s] READ C ${C.key} the list in order (${cs.length <= 80 ? "whole" : "the first 80; the whole is in the file"}): ${JSON.stringify(cs.slice(0, 80).map(show))}`);
        console.log(`[${el()} s] THE HOOK ${C.key} (step 0): at the head's draw ${JSON.stringify({ ...st.got.reads.head, modelView: undefined })}; at the pane's ${JSON.stringify(st.got.reads.pane)}; at the triangle's ${JSON.stringify({ ...st.got.reads.triangle, modelView: undefined })}`); }
      const parts = [];
      for (const q of cells) { const tally = new Map(), b = q.box; let n = 0;
        for (let y = b.y0 + 1; y <= b.y1 - 1; y++) for (let x = b.x0 + 1; x <= b.x1 - 1; x++) { const key = st.im.px(x, y).join(","); tally.set(key, (tally.get(key) ?? 0) + 1); n += 1; }
        const paneKey = [...tally.entries()].sort((u, v) => v[1] - u[1])[0][0], others = [];
        for (let y = b.y0 + 1; y <= b.y1 - 1; y++) for (let x = b.x0 + 1; x <= b.x1 - 1; x++) if (st.im.px(x, y).join(",") !== paneKey && !(x === q.x && y === q.y)) others.push([x, y, ...st.im.px(x, y)]);
        const cellPx = st.im.px(q.x, q.y), green = cellPx.join(",") !== paneKey;
        q.steps.push({ s, dM: r6(q.d), mmBeforeTheNearestCorner: Number(((q.near - q.d) * 1000).toFixed(2)), mmBehindTheLaysSkin: Number(((q.d - q.skin) * 1000).toFixed(2)), paneColour: paneKey, innerPx: n, cellPx, theCellsPxIsNotThePanes: green, otherInnerPxNotThePanes: others.length, theFirstOfThem: others.slice(0, 12) });
        parts.push(`cell ${q.n} d ${r6(q.d)} m (${((q.near - q.d) * 1000).toFixed(2)} mm before the nearest corner): px ${JSON.stringify(cellPx)}, pane ${paneKey}: ${green ? "GREEN SHOWS" : "the pane's colour"}; other inner px not the pane's ${others.length}`);
        if (green) q.hi = q.d; else q.lo = q.d; }
      console.log(`[${el()} s] ${C.key}: step ${s} ${R.stills[`step${s}`].seconds} s; calls ${JSON.stringify(st.got.seq)}; the hook back ${st.got.theHookIsBack}; ${parts.join(" | ")}`); }
    for (const q of cells) { const greens = q.steps.filter((z) => z.theCellsPxIsNotThePanes), b5 = greens.filter((z) => z.mmBeforeTheNearestCorner >= 5);
      const cell = { n: q.n, x: q.x, y: q.y, part: q.part, triangle: q.t, rows: q.rows, laysSkinM: q.skin, laysCornersM: [q.near, q.far], footprintPx: q.footprint.length, footprint: q.footprint, theCellsPxInTheFootprint: q.cellInFootprint, plainPx: q.plainPx, alwaysPx: q.alwaysPx, b6697sAlonePx: q.lequalPx97, alwaysIsTheLequalBytes: q.alwaysIsTheLequalBytes, box: q.box, overlaps: q.overlaps ?? [],
        halvingFromM: [r6(q.lo0), r6(q.hi0)], endsBetweenM: [r6(q.lo), r6(q.hi)], stepsWithGreen: greens.length, steps: q.steps,
        a1: q.footprint.length >= 4 && q.footprint.length <= 30 && q.cellInFootprint, a2: b5.length > 0, a3: b5.length > 0 ? b5.every((z) => z.otherInnerPxNotThePanes === 0) : null,
        nearestLevelWithGreenM: greens.length ? Math.min(...greens.map((z) => z.dM)) : null, farthestLevelWithoutGreenM: q.steps.some((z) => !z.theCellsPxIsNotThePanes) ? Math.max(...q.steps.filter((z) => !z.theCellsPxIsNotThePanes).map((z) => z.dM)) : null };
      R.cells.push(cell);
      console.log(`[${el()} s] CELL ${q.n} RESULT ${C.key} px (${q.x}, ${q.y}) triangle ${q.t}: green in ${greens.length} of ${STEPS} steps (${q.steps.map((z) => (z.theCellsPxIsNotThePanes ? 1 : 0)).join("")}, step 0 first); the nearest level with green ${cell.nearestLevelWithGreenM} m, the farthest without ${cell.farthestLevelWithoutGreenM} m; the lay: skin ${q.skin}, corners ${q.near} to ${q.far} m; so the nearest level with green is ${cell.nearestLevelWithGreenM === null ? "none" : ((q.near - cell.nearestLevelWithGreenM) * 1000).toFixed(2) + " mm before the nearest corner and " + ((cell.nearestLevelWithGreenM - q.skin) * 1000).toFixed(2) + " mm behind the lay's skin"}; (a1) ${cell.a1}, (a2) ${cell.a2}, (a3) ${cell.a3}`); }
  }
  const allCells = Object.values(rec.cams).flatMap((c) => c.cells);
  rec.forecast = { a1: allCells.filter((c) => c.a1).length, a2: allCells.filter((c) => c.a2).length, a3: allCells.filter((c) => c.a3 === true).length, cells: allCells.length };
  console.log(`[${el()} s] THE FORECAST: (a1) footprint 4 to 30 px and the cell's px in it: ${rec.forecast.a1} of ${rec.forecast.cells} (forecast 6 of 6); (a2) green with the pane 5 mm or more before the nearest corner: ${rec.forecast.a2} of ${rec.forecast.cells} (forecast 4 or more); (a3) and no other inner px not the pane's at those levels: ${rec.forecast.a3} of ${rec.forecast.cells} (forecast 4 or more)`);
  rec.atTheEnd = await page.evaluate(() => { const k = window.__b6537; if (k.tri) k.head.remove(k.tri); if (k.pane) k.root.remove(k.pane); return { childrenOfTheHead: k.head.children.length, childrenOfTheRoot: k.root.children.length }; });
  console.log(`[${el()} s] the triangle and the pane taken off: ${JSON.stringify(rec.atTheEnd)}; before ${JSON.stringify(rec.before)}`);
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(`${OUT}/print.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the depth panes: ${rec.seconds} s; cameras ${Object.keys(rec.cams ?? {}).length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}; the head: ${JSON.stringify(rec.head)}`);
console.log(`  the instant's rule: ${rec.instantRule}; the instant ${JSON.stringify(rec.instant)}; jawOpen over the rule's frames ${JSON.stringify(rec.jawOfThePool)}`);
console.log(`  head asks ${heads.length}; sound asks ${sound.length}, with the tip's bytes ${sound.filter((s) => s.answered.startsWith("the tip's")).length}; the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 6))}`);
console.log(`the print: ${OUT}/print.json`);
process.exit(code);
