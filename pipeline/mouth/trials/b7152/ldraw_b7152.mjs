#!/usr/bin/env node
// ldraw_b7152.mjs (B7152 (4); WORDS_b7152.md pushed first): kdraw_b7138.mjs, its lines as they stood, written by mk_b7152.py, with this alone:
//   the plan's first depth read is with none left out (the base); then the halving over part 5's triangles (the set aside and the first half of the
//   candidates left out at each read; one face alone at the last, its still kept); the list read back after. 2 of its lines changed: 697, 716.
// kdraw_b7138.mjs (B7138 (2); WORDS_b7138.md pushed first): jdraw_b7118.mjs, its lines as they stood, written by mk_b7138.py, with this alone:
//   the plan is frame 20, c1_seat, px (472, 535); no colour still of one face; the depth read made twice: with [9586, 9690] left out together at its
//   still (kept as the read still), then with none; the head's list read back (count, sum, fnv) before and after each. 4 of its lines changed: 693, 694, 710, 713.
// jdraw_b7118.mjs (B7118 (3); WORDS_b7118.md pushed first): hdraw_b7101.mjs, its lines as they stood, written by mk_b7118.py, with this alone:
//   the plan is frame 20, c1_seat, px (472, 535); two colour stills (face 9586 alone out, face 9690 alone out); the depth read made three times:
//   with [9586] left out of the head's list at its still, with [9690], with none (the last two under `outs`). 3 of its lines changed: 691, 707, 710.
// hdraw_b7101.mjs (B7101 (1), C13; WORDS_C13_b7101.md pushed first): gdraw_b7058.mjs, its lines as they stood, written by mk_hdraw_b7101.py, with this alone:
//   the plan's tris is [8765]; the depth read is given that list and its own still is drawn with face 8765 left out of the head's list (setIndex of a
//   new array; the page's own index object put back after; `theListIsBack` under the depth read's out). 4 old lines changed: 266, 396, 688, 704.
// gdraw_b7058.mjs (B7058 (2), C8; WORDS_C8_b7058.md pushed first): fdraw_b7019.mjs, its lines as they stood, written by mk_gdraw_b7058.py, with this alone:
//   the plan is ONE cell: frame 46, c3_seat_l20, the px (497, 527) and (528, 556); no part and no triangle left out. Where the words below say
//   frame 20, c1 or (472, 535), read this plan. The words of fdraw_b7019.mjs follow as they stood:
// fdraw_b7019.mjs (B7019 (2); WORDS_b7019.md pushed first): edraw_b6984.mjs, its lines as they stood, written by mk_fdraw_b7019.py, with this alone:
//   1f.  ONE block more in the depth read's hook (`depthread`), after C5's block: C7. In the reader's SMALL buffer alone (32 by 32 px, its own
//        depth, the page's format and samples): four triangles of the reader's own over px (16, 16), each with a known slope of depth, written
//        with the mask true and the func ALWAYS (as the control 4a does), the px's depth cleared to 1 before each; after each the cover and each
//        sample's stored depth by the halving (mask false, LESS). The page's depth is not written. The print holds it under `depthRead.out.c7`.
//        No still more; no paint; no list changed.
// The words of edraw_b6984.mjs follow as they stood:
// edraw_b6984.mjs (B6984 (1); WORDS_C5_b6984.md pushed first): cdraw_b6956.mjs, its lines as they stood, written by mk_edraw_b6984.py, with this alone:
//   1e.  ONE block more in the depth read's hook (`depthread`), after the halving has ended, at the head's draw: C5. With the depth mask false
//        and the reader's own colour buffer alone: (a) a rect over the whole px at depth 0.9562, counted with no test (the cover) and with
//        the test LESS (the samples shown), at window px (472, 544) and the eight about it; (b) the same over each half and each quarter;
//        (c) each quarter at each halved sample's lo and hi; (d) the depth copied (blitFramebuffer, DEPTH, NEAREST, 5 by 5 px) to a one-sample
//        depth texture of the reader's own and read through a float buffer of the reader's own. It makes and deletes one texture, two
//        buffers, one renderbuffer, one program. The print holds it under `depthRead.out.c5`. No still more; no paint; no list changed.
// The words of cdraw_b6956.mjs follow as they stood:
// cdraw_b6956.mjs (B6956 (3); WORDS_b6956.md pushed first): gdraw_b6936.mjs, its lines as they stood, written by mk_cdraw_b6956.py, with these alone:
//   1".  one function more, `cornerread`, and ONE more still at the cell (the corner still), taken after the gpu still and before the still
//        after. In it the head alone carries a hook after its draw; at that hook the GPU's own face list is READ BACK and gl_Position of
//        every point is TAKEN with the head's own vertex text in a program of the read's own, by ONE draw of the points by point number with
//        RASTERIZER_DISCARD on. What the read sets on the GL and puts back: the current program, RASTERIZER_DISCARD, the buffer bound for
//        the take. It makes and deletes one program, two shaders, one buffer. No px is filled; no buffer, no texture of the page is written.
//   2".  after the still the face list is set against the page's own index array; the face list and the corners are handed out, written
//        beside the stills, and the face list's sha256 set against b6921's pushed print.
//   3".  the print's cell holds `cornerRead` beside `gpuRead`. NOT READ: gl_VertexID in the page's own draw. No paint, no list changed.
// The words of gdraw_b6936.mjs follow as they stood:
// gdraw_b6936.mjs (B6936 (3); WORDS_b6936.md step 2 pushed first): hdraw_b6921.mjs, its lines as they stood, written by mk_gdraw_b6936.py, with these alone:
//   1'.  one function more, `gpuread`, and ONE more still at the cell (the gpu still), taken after the with still and before the still after.
//        In it the head alone carries a hook after its draw; at that hook the GPU's own point buffer (the buffer the attribute `position`
//        is fed from) and each layer of the shapes' texture (the unit the uniform `morphTargetsTexture` names) are READ BACK. What the read
//        sets on the GL and puts back: the read framebuffer, the array buffer binding, the active texture unit, the pixel pack buffer
//        binding; it asks for EXT_color_buffer_float by name. It draws nothing, writes no buffer and no texture, sets nothing of the scene.
//   2'.  after the still the values are set by their bits against the arrays of the geometry drawn; the point buffer's bytes and the x, y, z
//        of the shapes whose weight is not 0 are handed out, written beside the stills, and their sha256 set against b6921's pushed print.
//   3'.  the print's cell holds `gpuRead` beside `withRead`. NOT READ: the face list on the GPU. No paint, no list changed, no src line.
// The words of hdraw_b6921.mjs follow as they stood:
// hdraw_b6921.mjs (B6921 (1); WORDS_b6921.md pushed first): wdraw_b6907.mjs, its lines as they stood, written by mk_hdraw_b6921.py, with these alone:
//   A.   one function more, `withwhat`, and ONE more still at the cell (the with still), taken after the watch still and before the still after.
//        In it the head alone carries a hook before and after its draw; at the hook after, what the page draws the head with is read and
//        nothing is set. After the still the arrays of the geometry drawn are handed out and written beside the stills.
//   B.   the print's cell holds `withRead` beside `watchRead`. No paint, no list changed, no src line, no file of the head.
// The words of wdraw_b6907.mjs follow as they stood:
// wdraw_b6907.mjs (B6907 (2); WORDS_b6907.md step 3 pushed first): ddraw_b6889.mjs, its lines as they stood, written by mk_wdraw_b6907.py, with these alone:
//   I.   one function more, `watch`, and ONE more still at the cell, taken after the read still and before the still after. In it every thing
//        under the head's root that can be drawn carries a hook before and after its draw; at each, where the bound buffer's depth is a
//        renderbuffer, the stored depth at the px's samples is read with the old lines (cover table, halving, mask false, state put back).
//   II.  the print's cell holds `watchRead` beside `depthRead`. No paint, no list changed, no src line, no file of the head.
// The words of ddraw_b6889.mjs follow as they stood:
// ddraw_b6889.mjs (B6889 (2); WORDS_b6889.md pushed first): w6draw_b6837.mjs, copied whole (cp), then changed by content in these places alone:
//   i.   the plan is ONE cell: frame 20, c1, the px (472, 535). The plan of B6837 stands in the file under the name PLAN_OF_B6837 and is not used; with no
//        part and no triangle in the plan, `without` is never called: no list of the head's is changed in this run.
//   ii.  three stills: the plain (read by `hooked`, as it stood), ONE still more with the new read `depthread` at the head's draw, and the plain after.
//   iii. `depthread` (the lines under "B6889 (2)"): while the page draws the head, in the page's own GL context, it READS the buffer the head is drawn in;
//        makes buffers, one program and one vertex list of the drawer's own; attaches the PAGE'S OWN depth renderbuffer beside a colour buffer of the
//        drawer's own (the depth mask is false in every draw there: the page's depth is tested against, never written); finds the sample places by cover;
//        reads the stored depth at each sample of the px, its 8 neighbours, and the same nine px mirrored top to bottom, by halving; a control in a small
//        buffer of the drawer's own; then every piece of GL state it set is put back and read again (`stateBack`). No src line, no file of the head.
//   iv.  the drawer begins no cell past 300 s (LIMIT); the bound is the chain's.
//   v.   the print's key `w6` holds the one cell; the read is under `depthRead`. The line "frame 20, c1_seat: 2 stills" counts the plain and the still
//        after; the read still is the line before it.
// The words of w6draw_b6837.mjs follow as they stood:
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
const FRAMES = flag("frames").split(",").map(Number), LIMIT = 300, LIMITREAD = 300, LIMITTHEN = 300, WITHINSTANT = argv.includes("--withinstant");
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
  // ---- B6889 (2): the page's stored depth at the px, each sample, and the sample places of the buffer that holds it ----
  const depthread = (eye, fov, px13, drop13, pxs = [px13, drop13 || []]) => page.evaluate(({ eye, aim, fov, pxs: [pxs, drop13] }) => { const k = window.__b6374, head = k.head, a0 = head.onAfterRender, out = { drawsOfTheHead: 0 }; const g13 = head.geometry, old13 = g13.index, set13 = new Set(drop13), keep13 = []; let left13 = 0; if (old13 && set13.size) for (let t = 0; 3 * t + 2 < old13.count; t++) { const a = old13.getX(3 * t), b = old13.getX(3 * t + 1), c = old13.getX(3 * t + 2); if (set13.has(t)) left13 += 1; else keep13.push(a, b, c); } out.leftOut = left13; out.kept = keep13.length / 3; out.trianglesOfTheList = old13 ? old13.count / 3 : null;
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    head.onAfterRender = function (renderer, scene, camera) { if (a0) a0.apply(this, arguments); out.drawsOfTheHead += 1; if (out.drawsOfTheHead > 1) return;
      const t0 = performance.now(), G = renderer.getContext(), P = (n) => G.getParameter(n);
      const CAPS = ["DEPTH_TEST", "CULL_FACE", "BLEND", "SCISSOR_TEST", "STENCIL_TEST", "DITHER", "SAMPLE_ALPHA_TO_COVERAGE", "SAMPLE_COVERAGE", "POLYGON_OFFSET_FILL", "RASTERIZER_DISCARD"];
      const KEYS = [["drawFramebuffer", G.DRAW_FRAMEBUFFER_BINDING], ["readFramebuffer", G.READ_FRAMEBUFFER_BINDING], ["renderbuffer", G.RENDERBUFFER_BINDING], ["program", G.CURRENT_PROGRAM], ["vertexArray", G.VERTEX_ARRAY_BINDING], ["arrayBuffer", G.ARRAY_BUFFER_BINDING],
        ["activeTexture", G.ACTIVE_TEXTURE], ["texture2D", G.TEXTURE_BINDING_2D], ["pixelPackBuffer", G.PIXEL_PACK_BUFFER_BINDING], ["viewport", G.VIEWPORT], ["scissorBox", G.SCISSOR_BOX], ["clearColor", G.COLOR_CLEAR_VALUE], ["colorMask", G.COLOR_WRITEMASK],
        ["depthMask", G.DEPTH_WRITEMASK], ["depthFunc", G.DEPTH_FUNC], ["depthRange", G.DEPTH_RANGE], ["packAlignment", G.PACK_ALIGNMENT]];
      const snap = () => { const s = {}; for (const [n, e] of KEYS) s[n] = P(e); for (const c of CAPS) s[c] = G.isEnabled(G[c]); return s; };
      const same = (a, b) => (a && typeof a === "object" && "length" in a ? Array.from(a).join() === Array.from(b || []).join() : a === b);
      const S = snap();
      out.stateAtTheDraw = Object.fromEntries(Object.entries(S).map(([n, v]) => [n, v && typeof v === "object" ? ("length" in v ? Array.from(v) : "an object") : v]));
      try {
        out.errorBefore = G.getError();
        // 1. the buffer the head is drawn in (read, nothing set)
        const F = S.drawFramebuffer; if (!F) throw new Error("no framebuffer is bound at the head's draw; not as measured; nothing is read");
        const att = (pt, what) => G.getFramebufferAttachmentParameter(G.DRAW_FRAMEBUFFER, pt, what), tn = (t) => (t === G.RENDERBUFFER ? "renderbuffer" : t === G.TEXTURE ? "texture" : t === G.NONE ? "none" : String(t));
        const dT = att(G.DEPTH_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE), sT = att(G.STENCIL_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE), cT = att(G.COLOR_ATTACHMENT0, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE);
        const dO = dT !== G.NONE ? att(G.DEPTH_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME) : null, sO = sT !== G.NONE ? att(G.STENCIL_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME) : null;
        const FMT = Object.fromEntries(["DEPTH_COMPONENT16", "DEPTH_COMPONENT24", "DEPTH_COMPONENT32F", "DEPTH24_STENCIL8", "DEPTH32F_STENCIL8", "DEPTH_STENCIL", "RGBA8", "RGBA16F", "RGBA32F", "SRGB8_ALPHA8", "RGB10_A2", "R11F_G11F_B10F", "RGB8"].map((n) => [G[n], n]));
        const rbInfo = (o) => { G.bindRenderbuffer(G.RENDERBUFFER, o); const q = (e) => G.getRenderbufferParameter(G.RENDERBUFFER, e), f = q(G.RENDERBUFFER_INTERNAL_FORMAT);
          return { format: f, formatName: FMT[f] || String(f), samples: q(G.RENDERBUFFER_SAMPLES), width: q(G.RENDERBUFFER_WIDTH), height: q(G.RENDERBUFFER_HEIGHT), depthBits: q(G.RENDERBUFFER_DEPTH_SIZE), stencilBits: q(G.RENDERBUFFER_STENCIL_SIZE) }; };
        out.buffer = { depth: tn(dT), stencil: tn(sT), color0: tn(cT), depthAndStencilAreOneObject: Boolean(dO) && dO === sO, samplesByGetParameter: P(G.SAMPLES), sampleBuffers: P(G.SAMPLE_BUFFERS) };
        out.capabilities = { logarithmicDepthBuffer: renderer.capabilities ? renderer.capabilities.logarithmicDepthBuffer ?? null : null, reverseDepthBuffer: renderer.capabilities ? renderer.capabilities.reverseDepthBuffer ?? null : null };
        const pr = camera.projectionMatrix.elements, metres = (d) => Number((pr[14] / (2 * d - 1 + pr[10])).toFixed(6)); out.cameraProjection = Array.from(pr); out.cameraWorld = Array.from(camera.matrixWorld.elements);
        if (cT === G.RENDERBUFFER) out.buffer.color0Info = rbInfo(att(G.COLOR_ATTACHMENT0, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME));
        if (dT !== G.RENDERBUFFER) throw new Error(`the page's depth at the head's draw is a ${tn(dT)}, not a renderbuffer; the samples are not read by this drawer`);
        const dI = rbInfo(dO); out.buffer.depthInfo = dI;
        const W = dI.width, H = dI.height, N = dI.samples, isDS = [G.DEPTH24_STENCIL8, G.DEPTH32F_STENCIL8, G.DEPTH_STENCIL].includes(dI.format);
        if (!(N > 0 && N <= 8)) throw new Error(`the page's depth renderbuffer holds ${N} samples; not as measured; the samples are not read`);
        // 2. the drawer's own buffers: M = a colour buffer of the drawer's with the PAGE'S OWN depth renderbuffer (depth never written: the mask is false); P = a small buffer of the drawer's own, the same format and samples
        const mkRb = (fmt, w, h, n) => { const r = G.createRenderbuffer(); G.bindRenderbuffer(G.RENDERBUFFER, r); if (n > 0) G.renderbufferStorageMultisample(G.RENDERBUFFER, n, fmt, w, h); else G.renderbufferStorage(G.RENDERBUFFER, fmt, w, h); return r; };
        const mkFb = (atts) => { const f = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, f); for (const [pt, rb] of atts) G.framebufferRenderbuffer(G.FRAMEBUFFER, pt, G.RENDERBUFFER, rb);
          const st = G.checkFramebufferStatus(G.FRAMEBUFFER); if (st !== G.FRAMEBUFFER_COMPLETE) throw new Error(`a buffer of the drawer's is not complete: ${st}`); return f; };
        const T = 32, fbM = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, W, H, N)], [dO === sO ? G.DEPTH_STENCIL_ATTACHMENT : G.DEPTH_ATTACHMENT, dO]]), fbMR = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, W, H, 0)]]);
        const fbP = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, T, T, N)], [isDS ? G.DEPTH_STENCIL_ATTACHMENT : G.DEPTH_ATTACHMENT, mkRb(dI.format === G.DEPTH_STENCIL ? G.DEPTH24_STENCIL8 : dI.format, T, T, N)]]), fbPR = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, T, T, 0)]]);
        const sh = (type, src) => { const s = G.createShader(type); G.shaderSource(s, src); G.compileShader(s); if (!G.getShaderParameter(s, G.COMPILE_STATUS)) throw new Error(`the drawer's shader: ${G.getShaderInfoLog(s)}`); return s; };
        const prog = G.createProgram(); G.attachShader(prog, sh(G.VERTEX_SHADER, "#version 300 es\nin vec3 p; uniform vec2 s; void main() { gl_Position = vec4(p.x * s.x - 1.0, p.y * s.y - 1.0, p.z * 2.0 - 1.0, 1.0); }"));
        G.attachShader(prog, sh(G.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; uniform vec4 c; out vec4 o; void main() { o = c; }")); G.bindAttribLocation(prog, 0, "p"); G.linkProgram(prog);
        if (!G.getProgramParameter(prog, G.LINK_STATUS)) throw new Error(`the drawer's program: ${G.getProgramInfoLog(prog)}`);
        const uS = G.getUniformLocation(prog, "s"), uC = G.getUniformLocation(prog, "c"), vao = G.createVertexArray(), buf = G.createBuffer();
        G.useProgram(prog); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, buf); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 3, G.FLOAT, false, 0, 0);
        for (const c of CAPS) G.disable(G[c]); G.enable(G.SCISSOR_TEST);
        G.colorMask(true, true, true, true); G.depthMask(false); G.depthRange(0, 1); G.pixelStorei(G.PACK_ALIGNMENT, 1); G.bindBuffer(G.PIXEL_PACK_BUFFER, null); G.clearColor(0, 0, 0, 0);
        let cur = null; const use = (fb, w, h) => { cur = fb; G.bindFramebuffer(G.FRAMEBUFFER, fb); G.viewport(0, 0, w, h); G.uniform2f(uS, 2 / w, 2 / h); };
        const E = 1 / 64, poly = (q, z) => [q[0], q[1], q[2], q[0], q[2], q[3]].flatMap((v) => [v[0] + E, v[1] + E, z]);   // E: every corner is given 1/64 px past its 1/16 place, so it lands on that place whether the page rounds a corner or cuts it
        const draw = (v, c) => { G.uniform4f(uC, c, 0, 0, 1); G.bufferData(G.ARRAY_BUFFER, new Float32Array(v), G.DYNAMIC_DRAW); G.drawArrays(G.TRIANGLES, 0, v.length / 3); };
        const wipe = (b) => { G.scissor(b[0], b[1], b[2], b[3]); G.clear(G.COLOR_BUFFER_BIT); };
        const read = (res, b) => { G.bindFramebuffer(G.DRAW_FRAMEBUFFER, res); G.blitFramebuffer(b[0], b[1], b[0] + b[2], b[1] + b[3], b[0], b[1], b[0] + b[2], b[1] + b[3], G.COLOR_BUFFER_BIT, G.NEAREST);
          G.bindFramebuffer(G.READ_FRAMEBUFFER, res); const px = new Uint8Array(4 * b[2] * b[3]); G.readPixels(b[0], b[1], b[2], b[3], G.RGBA, G.UNSIGNED_BYTE, px); G.bindFramebuffer(G.FRAMEBUFFER, cur); return px; };
        // 3. the sample places, by cover alone (no depth test): for each pair i, j of -1 to 16 the samples of the px (X, Y) that lie left of the line x = X + (i + 0.5) / 16 AND under the line y = Y + (j + 0.5) / 16
        //    (window places: x to the right, y UP). Corners of every polygon lie on 1/16 px; the two lines pass between the 1/16 places all through the px.
        const table = (res, X, Y) => { const b = [X, Y, 1, 1], rows = [], raw = new Set();
          for (let j = -1; j <= 16; j++) { let row = ""; for (let i = -1; i <= 16; i++) { wipe(b);
            draw(poly([[X - 8, Y - 8], [X + i / 16, Y - 8], [X + (i + 1) / 16, Y + 9], [X - 8, Y + 9]], 0.5), 1);
            draw(poly([[X - 8, Y + j / 16], [X + 9, Y + (j + 1) / 16], [X + 9, Y + 9], [X - 8, Y + 9]], 0.5), 0);
            const r = read(res, b)[0]; raw.add(r); row += String(Math.round((r * N) / 255)); } rows.push(row); }
          return { rows, raw: Array.from(raw).sort((x, y) => x - y) }; };
        const places = (t) => { const C = (i, j) => Number(t.rows[j + 1][i + 1]), list = []; for (let j = 0; j <= 16; j++) for (let i = 0; i <= 16; i++) { const d = C(i, j) - C(i - 1, j) - C(i, j - 1) + C(i - 1, j - 1);
          if (d !== 0) list.push({ node: [i, j], x: i / 16, yUp: j / 16, yDownAsInAStill: 1 - j / 16, samples: d }); } return list; };
        const rect = (q, X, Y, z) => { const x0 = X + Math.max(0, q.node[0] - 1) / 16, x1 = X + Math.min(16, q.node[0] + 1) / 16, y0 = Y + Math.max(0, q.node[1] - 1) / 16, y1 = Y + Math.min(16, q.node[1] + 1) / 16; return poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z); };
        const count1 = (res, X, Y, list) => { const b = [X, Y, 1, 1]; wipe(b); draw(list.flatMap((q) => rect(q, X, Y, 0.5)), 1); return Math.round((read(res, b)[0] * N) / 255); };
        use(fbP, T, T); const tP = table(fbPR, 16, 16), plP = places(tP);
        out.small = { size: T, px: [16, 16], table: tP.rows, raw: tP.raw, places: plP, eachRectAlone: plP.map((q) => count1(fbPR, 16, 16, [q])), allRects: count1(fbPR, 16, 16, plP) };
        const X0 = pxs[0][0], Y0 = H - 1 - pxs[0][1]; use(fbM, W, H); const tM = table(fbMR, X0, Y0), pl = places(tM);
        out.pages = { size: [W, H], px: [X0, Y0], table: tM.rows, raw: tM.raw, places: pl, eachRectAlone: pl.map((q) => count1(fbMR, X0, Y0, [q])), allRects: count1(fbMR, X0, Y0, pl), theSameTableAsTheSmallBuffers: tM.rows.join() === tP.rows.join() };
        if (pl.length !== N || pl.some((q) => q.samples !== 1) || out.pages.eachRectAlone.some((c) => c !== 1)) throw new Error("the sample places did not come as one place a sample, each alone in its rect; the depths are not read");
        // 4. a stored depth, by halving: a rect that holds ONE sample is drawn at a depth z with the test LESS and the depth mask FALSE; it shows where z < the stored depth. From 0 and 1 the span is halved to two neighbouring 32-bit numbers.
        const bisect = (res, list, q) => { const xs = list.map((p) => p[0]), ys = list.map((p) => p[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1];
          const lo = list.map(() => 0), hi = list.map(() => 1), done = list.map(() => false); let steps = 0;
          for (; steps < 48 && done.some((d) => !d); steps++) { const mid = list.map((_, n) => Math.fround((lo[n] + hi[n]) / 2)); wipe(b); draw(list.flatMap((p, n) => rect(q, p[0], p[1], mid[n])), 1); const got = read(res, b);
            list.forEach((p, n) => { if (done[n]) return; if (mid[n] === lo[n] || mid[n] === hi[n]) { done[n] = true; return; } if (got[4 * ((p[1] - b[1]) * b[2] + (p[0] - b[0]))] >= 32) lo[n] = mid[n]; else hi[n] = mid[n]; }); }
          return { steps, lo, hi }; };
        // 4a. the control, in the small buffer alone: a known depth is written at each sample, then read back by the halving
        use(fbP, T, T); G.enable(G.DEPTH_TEST); G.depthFunc(G.ALWAYS); G.depthMask(true); G.scissor(16, 16, 1, 1); G.clearBufferfv(G.DEPTH, 0, new Float32Array([1]));
        const zs = plP.map((_, s) => 0.25 + 0.125 * s); plP.forEach((q, s) => draw(rect(q, 16, 16, zs[s]), 1)); G.depthMask(false); G.depthFunc(G.LESS);
        out.small.control = { written: zs, read: plP.map((q) => { const r = bisect(fbPR, [[16, 16]], q); return { lo: r.lo[0], hi: r.hi[0], steps: r.steps }; }) };
        // 4b. the page's own stored depth: the px and its 8 neighbours at the row H - 1 - y (the still's row y, counted from the buffer's foot), and the same nine at the row y for a reader to set beside them
        use(fbM, W, H); G.enable(G.DEPTH_TEST); G.depthFunc(G.LESS); G.depthMask(false);
        const list = []; for (const [x, yDown] of pxs) for (const row of [H - 1 - yDown, yDown]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) list.push([x + dx, row + dy]);
        const by = pl.map((q) => { const r = bisect(fbMR, list, q); return { node: q.node, x: q.x, yUp: q.yUp, steps: r.steps, lo: r.lo, hi: r.hi, metresBeforeTheEye: r.hi.map(metres) }; });
        out.depth = { px: list, pxAreWindowPlacesYUp: true, theMaskWasFalse: P(G.DEPTH_WRITEMASK) === false, bySample: by };
        // ---- B6984 (1), C5: the stored depth at the nine px a second way, by counts; the depth mask stays false; the reader's own colour buffer alone ----
        try { const c5 = { z: 0.9562, px: list.slice(0, 9), regionsAreX0X1Y0Y1InThePxYUp: null, counts: [], falls: [] }; out.c5 = c5; use(fbM, W, H); G.depthFunc(G.LESS); G.depthMask(false);
          const REG = { whole: [0, 1, 0, 1], left: [0, 0.5, 0, 1], right: [0.5, 1, 0, 1], lower: [0, 1, 0, 0.5], upper: [0, 1, 0.5, 1], lowerLeft: [0, 0.5, 0, 0.5], lowerRight: [0.5, 1, 0, 0.5], upperLeft: [0, 0.5, 0.5, 1], upperRight: [0.5, 1, 0.5, 1] }; c5.regionsAreX0X1Y0Y1InThePxYUp = REG;
          const cnt = (X, Y, r, z, test) => { const b = [X, Y, 1, 1]; if (test) G.enable(G.DEPTH_TEST); else G.disable(G.DEPTH_TEST); wipe(b); draw(poly([[X + r[0], Y + r[2]], [X + r[1], Y + r[2]], [X + r[1], Y + r[3]], [X + r[0], Y + r[3]]], z), 1); const v = read(fbMR, b)[0]; return [Math.round((v * N) / 255), v]; };
          // (a), (b): each region at the one depth, with no test (the cover) and with the test LESS (the samples shown)
          c5.px.forEach((p) => { const row = { px: p, cover: {}, shown: {}, raw: {} }; for (const [name, r] of Object.entries(REG)) { const a = cnt(p[0], p[1], r, c5.z, false), s = cnt(p[0], p[1], r, c5.z, true); row.cover[name] = a[0]; row.shown[name] = s[0]; row.raw[name] = [a[1], s[1]]; } c5.counts.push(row); });
          c5.theMaskWasFalseAfterTheCounts = P(G.DEPTH_WRITEMASK) === false; c5.errorAfterTheCounts = G.getError();
          // (c): for each sample the halving read, each quarter at the halving's lo and at its hi; the quarter that falls by one holds that depth
          const Q = ["lowerLeft", "lowerRight", "upperLeft", "upperRight"];
          c5.px.forEach((p, n) => { by.forEach((s, k) => { const atLo = Q.map((q) => cnt(p[0], p[1], REG[q], s.lo[n], true)[0]), atHi = Q.map((q) => cnt(p[0], p[1], REG[q], s.hi[n], true)[0]); c5.falls.push({ px: p, sample: k, x: s.x, yUp: s.yUp, lo: s.lo[n], hi: s.hi[n], quarters: Q, atLo, atHi }); }); });
          c5.theMaskWasFalseAfterTheFalls = P(G.DEPTH_WRITEMASK) === false; c5.errorAfterTheFalls = G.getError();
          // (d): the depth copied to a one-sample depth texture of the reader's own (a box of 5 by 5 px), read through a float buffer of the reader's own
          try { const B = [X0 - 2, Y0 - 2, 5, 5], tex = G.createTexture(); G.bindTexture(G.TEXTURE_2D, tex); G.texStorage2D(G.TEXTURE_2D, 1, dI.format, W, H);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.NEAREST); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.NEAREST); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_COMPARE_MODE, G.NONE);
            const fbD = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, fbD); G.framebufferTexture2D(G.FRAMEBUFFER, G.DEPTH_ATTACHMENT, G.TEXTURE_2D, tex, 0); const stD = G.checkFramebufferStatus(G.FRAMEBUFFER);
            c5.copy = { box: B, rowsAreWindowRowsFromTheFoot: true, format: dI.formatName, depthBufferComplete: stD === G.FRAMEBUFFER_COMPLETE }; if (stD !== G.FRAMEBUFFER_COMPLETE) throw new Error(`the copy's depth buffer is not complete: ${stD}`);
            G.bindFramebuffer(G.READ_FRAMEBUFFER, fbM); G.bindFramebuffer(G.DRAW_FRAMEBUFFER, fbD); G.scissor(B[0], B[1], B[2], B[3]);
            G.blitFramebuffer(B[0], B[1], B[0] + B[2], B[1] + B[3], B[0], B[1], B[0] + B[2], B[1] + B[3], G.DEPTH_BUFFER_BIT, G.NEAREST); c5.copy.errorAfterTheCopy = G.getError(); c5.copy.theMaskWasFalseAtTheCopy = P(G.DEPTH_WRITEMASK) === false;
            c5.copy.floatBufferGiven = Boolean(G.getExtension("EXT_color_buffer_float"));
            const rbF = G.createRenderbuffer(); G.bindRenderbuffer(G.RENDERBUFFER, rbF); G.renderbufferStorage(G.RENDERBUFFER, G.RGBA32F, B[2], B[3]); const fbF = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, fbF); G.framebufferRenderbuffer(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.RENDERBUFFER, rbF);
            if (G.checkFramebufferStatus(G.FRAMEBUFFER) !== G.FRAMEBUFFER_COMPLETE) throw new Error("the copy's float buffer is not complete");
            const p2 = G.createProgram(); G.attachShader(p2, sh(G.VERTEX_SHADER, "#version 300 es\nin vec3 p; uniform vec2 s; void main() { gl_Position = vec4(p.x * s.x - 1.0, p.y * s.y - 1.0, 0.0, 1.0); }"));
            G.attachShader(p2, sh(G.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; precision highp sampler2D; uniform sampler2D d; uniform ivec2 at; out vec4 o; void main() { o = vec4(texelFetch(d, ivec2(gl_FragCoord.xy) + at, 0).r, 0.0, 0.0, 1.0); }")); G.bindAttribLocation(p2, 0, "p"); G.linkProgram(p2);
            if (!G.getProgramParameter(p2, G.LINK_STATUS)) throw new Error(`the copy's program: ${G.getProgramInfoLog(p2)}`);
            G.useProgram(p2); G.uniform2f(G.getUniformLocation(p2, "s"), 2 / B[2], 2 / B[3]); G.uniform2i(G.getUniformLocation(p2, "at"), B[0], B[1]); G.uniform1i(G.getUniformLocation(p2, "d"), S.activeTexture - G.TEXTURE0);
            G.viewport(0, 0, B[2], B[3]); G.disable(G.SCISSOR_TEST); G.disable(G.DEPTH_TEST);
            G.bufferData(G.ARRAY_BUFFER, new Float32Array([0, 0, 0, B[2], 0, 0, B[2], B[3], 0, 0, 0, 0, B[2], B[3], 0, 0, B[3], 0]), G.DYNAMIC_DRAW); G.drawArrays(G.TRIANGLES, 0, 6);
            const f = new Float32Array(4 * B[2] * B[3]); G.readPixels(0, 0, B[2], B[3], G.RGBA, G.FLOAT, f); c5.copy.errorAfterTheRead = G.getError();
            c5.copy.values = Array.from({ length: B[2] * B[3] }, (_, i) => f[4 * i]); c5.copy.metresBeforeTheEye = c5.copy.values.map((v) => (v > 0 && v < 1 ? metres(v) : null));
            G.useProgram(prog); G.enable(G.SCISSOR_TEST); G.deleteProgram(p2); G.bindFramebuffer(G.FRAMEBUFFER, null); G.deleteFramebuffer(fbF); G.deleteFramebuffer(fbD); G.deleteRenderbuffer(rbF); G.bindTexture(G.TEXTURE_2D, S.texture2D); G.deleteTexture(tex);
          } catch (e) { c5.copy = Object.assign(c5.copy || {}, { error: String(e && e.stack ? e.stack : e).slice(0, 400), glErrorAtTheCatch: G.getError() }); }
        } catch (e) { out.c5 = Object.assign(out.c5 || {}, { error: String(e && e.stack ? e.stack : e).slice(0, 400) }); }
        // ---- B7019 (2), C7: where the GL takes a sample's depth; the reader's small buffer alone (its own depth); the page's depth is not written ----
        try { const c7 = { px: [16, 16], z0: 0.25, zIs: "z0 + gx (x - 16) + gy (y - 16), corners in px, y up", draws: [] }; out.c7 = c7; const b7 = [16, 16, 1, 1], A = [[15, 15], [20, 15], [15, 20]], B = [[16.5, 15], [21.5, 15], [16.5, 20]];
          for (const [name, tri, gx, gy] of [["x", A, 0.125, 0], ["y", A, 0, 0.125], ["both", A, 0.125, 0.03125], ["edge", B, 0.125, 0]]) {
            use(fbP, T, T); G.enable(G.DEPTH_TEST); G.depthFunc(G.ALWAYS); G.depthMask(true); wipe(b7); G.clearBufferfv(G.DEPTH, 0, new Float32Array([1]));
            const v = tri.flatMap((p) => [p[0], p[1], c7.z0 + gx * (p[0] - 16) + gy * (p[1] - 16)]); draw(v, 1); G.depthMask(false); G.depthFunc(G.LESS);
            const raw = read(fbPR, b7)[0], row = { name, corners: tri, gx, gy, vertices: v, coverRaw: raw, cover: Math.round((raw * N) / 255), theMaskWasFalseAtTheRead: P(G.DEPTH_WRITEMASK) === false };
            row.read = plP.map((q) => { const r = bisect(fbPR, [b7.slice(0, 2)], q); return { node: q.node, x: q.x, yUp: q.yUp, lo: r.lo[0], hi: r.hi[0], steps: r.steps }; }); row.errorAfter = G.getError(); c7.draws.push(row); }
          G.depthMask(false); G.depthFunc(G.LESS); c7.theMaskWasFalseAtTheEnd = P(G.DEPTH_WRITEMASK) === false; c7.errorAtTheEnd = G.getError();
        } catch (e) { out.c7 = Object.assign(out.c7 || {}, { error: String(e && e.stack ? e.stack : e).slice(0, 400), glErrorAtTheCatch: G.getError() }); try { G.depthMask(false); G.depthFunc(G.LESS); } catch (e2) { /* the hook's own end puts the state back */ } }
        out.errorAtTheEnd = G.getError();
      } catch (e) { out.error = String(e && e.stack ? e.stack : e).slice(0, 600); }
      finally { try { G.bindFramebuffer(G.DRAW_FRAMEBUFFER, S.drawFramebuffer); G.bindFramebuffer(G.READ_FRAMEBUFFER, S.readFramebuffer); G.bindRenderbuffer(G.RENDERBUFFER, S.renderbuffer); G.useProgram(S.program); G.bindVertexArray(S.vertexArray); G.bindBuffer(G.ARRAY_BUFFER, S.arrayBuffer);
          G.activeTexture(S.activeTexture); G.bindTexture(G.TEXTURE_2D, S.texture2D); G.bindBuffer(G.PIXEL_PACK_BUFFER, S.pixelPackBuffer); G.viewport(...S.viewport); G.scissor(...S.scissorBox); G.clearColor(...S.clearColor); G.colorMask(...S.colorMask);
          G.depthMask(S.depthMask); G.depthFunc(S.depthFunc); G.depthRange(S.depthRange[0], S.depthRange[1]); G.pixelStorei(G.PACK_ALIGNMENT, S.packAlignment); for (const c of CAPS) { if (S[c]) G.enable(G[c]); else G.disable(G[c]); }
          const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); out.stateBack = { read: Object.keys(S).length, theSame: Object.keys(S).length - differ.length, differ }; out.errorAfterTheStateWasPutBack = G.getError();
        } catch (e) { out.restoreError = String(e && e.stack ? e.stack : e).slice(0, 300); } out.milliseconds = Math.round(performance.now() - t0); } };
    let url = null; try { if (left13) g13.setIndex(keep13); out.theListWasSet = g13.index !== old13; window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } finally { g13.index = old13; head.onAfterRender = a0; } out.theListIsBack = g13.index === old13;
    out.theHookIsBack = head.onAfterRender === a0; return { url, out }; }, { eye, aim: rec.setup.aim, fov, pxs });
  // ---- B6907 (2): the stored depth at the px's samples before and after EVERY draw of a thing under the head's root, each by the names the scene carries ----
  const watch = (eye, fov, pxs) => page.evaluate(({ eye, aim, fov, pxs }) => { const k = window.__b6374, head = k.head, out = { draws: [], buffers: [], calls: 0, reads: 0, stateNotBack: 0, glErrors: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    let root = head; while (root.parent) root = root.parent;
    const objs = []; root.traverse((o) => { if (o.isMesh || o.isLine || o.isPoints || o.isSprite) objs.push(o); });
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), olds = objs.map((o) => ({ hb: own(o, "onBeforeRender"), b: o.onBeforeRender, ha: own(o, "onAfterRender"), a: o.onAfterRender }));
    const path = (o) => { const p = []; for (let q = o; q; q = q.parent) p.push(q.name || `(${q.type})`); return p.reverse().join(" / "); };
    out.root = { type: root.type, name: root.name, children: root.children.length }; out.headIs = objs.indexOf(head);
    out.objects = objs.map((o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material, e = o.matrixWorld.elements;
      return { path: path(o), type: o.type, visible: o.visible, renderOrder: o.renderOrder, at: [e[12], e[13], e[14]], points: o.geometry && o.geometry.attributes && o.geometry.attributes.position ? o.geometry.attributes.position.count : null, instances: o.isInstancedMesh ? o.count : null,
        material: m ? { type: m.type, name: m.name, transparent: m.transparent, depthWrite: m.depthWrite, depthTest: m.depthTest, side: m.side, alphaTest: m.alphaTest, opacity: m.opacity } : null }; });
    const ctxs = new Map();
    const make = (renderer) => { const G = renderer.getContext(), P = (n) => G.getParameter(n);
        const CAPS = ["DEPTH_TEST", "CULL_FACE", "BLEND", "SCISSOR_TEST", "STENCIL_TEST", "DITHER", "SAMPLE_ALPHA_TO_COVERAGE", "SAMPLE_COVERAGE", "POLYGON_OFFSET_FILL", "RASTERIZER_DISCARD"];
        const KEYS = [["drawFramebuffer", G.DRAW_FRAMEBUFFER_BINDING], ["readFramebuffer", G.READ_FRAMEBUFFER_BINDING], ["renderbuffer", G.RENDERBUFFER_BINDING], ["program", G.CURRENT_PROGRAM], ["vertexArray", G.VERTEX_ARRAY_BINDING], ["arrayBuffer", G.ARRAY_BUFFER_BINDING],
        ["activeTexture", G.ACTIVE_TEXTURE], ["texture2D", G.TEXTURE_BINDING_2D], ["pixelPackBuffer", G.PIXEL_PACK_BUFFER_BINDING], ["viewport", G.VIEWPORT], ["scissorBox", G.SCISSOR_BOX], ["clearColor", G.COLOR_CLEAR_VALUE], ["colorMask", G.COLOR_WRITEMASK],
        ["depthMask", G.DEPTH_WRITEMASK], ["depthFunc", G.DEPTH_FUNC], ["depthRange", G.DEPTH_RANGE], ["packAlignment", G.PACK_ALIGNMENT]];
        const snap = () => { const s = {}; for (const [n, e] of KEYS) s[n] = P(e); for (const c of CAPS) s[c] = G.isEnabled(G[c]); return s; };
        const same = (a, b) => (a && typeof a === "object" && "length" in a ? Array.from(a).join() === Array.from(b || []).join() : a === b);
        const restore = (S) => {
          G.bindFramebuffer(G.DRAW_FRAMEBUFFER, S.drawFramebuffer); G.bindFramebuffer(G.READ_FRAMEBUFFER, S.readFramebuffer); G.bindRenderbuffer(G.RENDERBUFFER, S.renderbuffer); G.useProgram(S.program); G.bindVertexArray(S.vertexArray); G.bindBuffer(G.ARRAY_BUFFER, S.arrayBuffer);
          G.activeTexture(S.activeTexture); G.bindTexture(G.TEXTURE_2D, S.texture2D); G.bindBuffer(G.PIXEL_PACK_BUFFER, S.pixelPackBuffer); G.viewport(...S.viewport); G.scissor(...S.scissorBox); G.clearColor(...S.clearColor); G.colorMask(...S.colorMask);
          G.depthMask(S.depthMask); G.depthFunc(S.depthFunc); G.depthRange(S.depthRange[0], S.depthRange[1]); G.pixelStorei(G.PACK_ALIGNMENT, S.packAlignment); for (const c of CAPS) { if (S[c]) G.enable(G[c]); else G.disable(G[c]); }
        };
        const build = (dO, sO) => { G.bindRenderbuffer(G.RENDERBUFFER, dO); const g = (e) => G.getRenderbufferParameter(G.RENDERBUFFER, e);
          const info = { index: ctxs.size, format: g(G.RENDERBUFFER_INTERNAL_FORMAT), samples: g(G.RENDERBUFFER_SAMPLES), width: g(G.RENDERBUFFER_WIDTH), height: g(G.RENDERBUFFER_HEIGHT), depthAndStencilAreOneObject: Boolean(dO) && dO === sO }, c = { info, ok: false };
          const W = info.width, H = info.height, N = info.samples, X0 = pxs[0][0], Y0 = H - 1 - pxs[0][1];
          if (!(N > 0 && N <= 8) || !(X0 >= 8 && X0 < W - 9 && Y0 >= 8 && Y0 < H - 9)) { info.note = "not read: its samples or its size"; return c; }
          const mkRb = (fmt, w, h, n) => { const r = G.createRenderbuffer(); G.bindRenderbuffer(G.RENDERBUFFER, r); if (n > 0) G.renderbufferStorageMultisample(G.RENDERBUFFER, n, fmt, w, h); else G.renderbufferStorage(G.RENDERBUFFER, fmt, w, h); return r; };
          const mkFb = (atts) => { const f = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, f); for (const [pt, rb] of atts) G.framebufferRenderbuffer(G.FRAMEBUFFER, pt, G.RENDERBUFFER, rb);
          const st = G.checkFramebufferStatus(G.FRAMEBUFFER); if (st !== G.FRAMEBUFFER_COMPLETE) throw new Error(`a buffer of the drawer's is not complete: ${st}`); return f; };
          const fbM = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, W, H, N)], [dO === sO ? G.DEPTH_STENCIL_ATTACHMENT : G.DEPTH_ATTACHMENT, dO]]), fbMR = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, W, H, 0)]]);
          const sh = (type, src) => { const s = G.createShader(type); G.shaderSource(s, src); G.compileShader(s); if (!G.getShaderParameter(s, G.COMPILE_STATUS)) throw new Error(`the drawer's shader: ${G.getShaderInfoLog(s)}`); return s; };
          const prog = G.createProgram(); G.attachShader(prog, sh(G.VERTEX_SHADER, "#version 300 es\nin vec3 p; uniform vec2 s; void main() { gl_Position = vec4(p.x * s.x - 1.0, p.y * s.y - 1.0, p.z * 2.0 - 1.0, 1.0); }"));
          G.attachShader(prog, sh(G.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; uniform vec4 c; out vec4 o; void main() { o = c; }")); G.bindAttribLocation(prog, 0, "p"); G.linkProgram(prog);
          if (!G.getProgramParameter(prog, G.LINK_STATUS)) throw new Error(`the drawer's program: ${G.getProgramInfoLog(prog)}`);
          const uS = G.getUniformLocation(prog, "s"), uC = G.getUniformLocation(prog, "c"), vao = G.createVertexArray(), buf = G.createBuffer();
          G.useProgram(prog); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, buf); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 3, G.FLOAT, false, 0, 0);
          let cur = null; const use = (fb, w, h) => { cur = fb; G.bindFramebuffer(G.FRAMEBUFFER, fb); G.viewport(0, 0, w, h); G.uniform2f(uS, 2 / w, 2 / h); };
          const E = 1 / 64, poly = (q, z) => [q[0], q[1], q[2], q[0], q[2], q[3]].flatMap((v) => [v[0] + E, v[1] + E, z]);   // E: every corner is given 1/64 px past its 1/16 place, so it lands on that place whether the page rounds a corner or cuts it
          const draw = (v, c) => { G.uniform4f(uC, c, 0, 0, 1); G.bufferData(G.ARRAY_BUFFER, new Float32Array(v), G.DYNAMIC_DRAW); G.drawArrays(G.TRIANGLES, 0, v.length / 3); };
          const wipe = (b) => { G.scissor(b[0], b[1], b[2], b[3]); G.clear(G.COLOR_BUFFER_BIT); };
          const read = (res, b) => { G.bindFramebuffer(G.DRAW_FRAMEBUFFER, res); G.blitFramebuffer(b[0], b[1], b[0] + b[2], b[1] + b[3], b[0], b[1], b[0] + b[2], b[1] + b[3], G.COLOR_BUFFER_BIT, G.NEAREST);
          G.bindFramebuffer(G.READ_FRAMEBUFFER, res); const px = new Uint8Array(4 * b[2] * b[3]); G.readPixels(b[0], b[1], b[2], b[3], G.RGBA, G.UNSIGNED_BYTE, px); G.bindFramebuffer(G.FRAMEBUFFER, cur); return px; };
          const table = (res, X, Y) => { const b = [X, Y, 1, 1], rows = [], raw = new Set();
          for (let j = -1; j <= 16; j++) { let row = ""; for (let i = -1; i <= 16; i++) { wipe(b);
          draw(poly([[X - 8, Y - 8], [X + i / 16, Y - 8], [X + (i + 1) / 16, Y + 9], [X - 8, Y + 9]], 0.5), 1);
          draw(poly([[X - 8, Y + j / 16], [X + 9, Y + (j + 1) / 16], [X + 9, Y + 9], [X - 8, Y + 9]], 0.5), 0);
          const r = read(res, b)[0]; raw.add(r); row += String(Math.round((r * N) / 255)); } rows.push(row); }
          return { rows, raw: Array.from(raw).sort((x, y) => x - y) }; };
          const places = (t) => { const C = (i, j) => Number(t.rows[j + 1][i + 1]), list = []; for (let j = 0; j <= 16; j++) for (let i = 0; i <= 16; i++) { const d = C(i, j) - C(i - 1, j) - C(i, j - 1) + C(i - 1, j - 1);
          if (d !== 0) list.push({ node: [i, j], x: i / 16, yUp: j / 16, yDownAsInAStill: 1 - j / 16, samples: d }); } return list; };
          const rect = (q, X, Y, z) => { const x0 = X + Math.max(0, q.node[0] - 1) / 16, x1 = X + Math.min(16, q.node[0] + 1) / 16, y0 = Y + Math.max(0, q.node[1] - 1) / 16, y1 = Y + Math.min(16, q.node[1] + 1) / 16; return poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z); };
          const count1 = (res, X, Y, list) => { const b = [X, Y, 1, 1]; wipe(b); draw(list.flatMap((q) => rect(q, X, Y, 0.5)), 1); return Math.round((read(res, b)[0] * N) / 255); };
          const bisect = (res, list, q) => { const xs = list.map((p) => p[0]), ys = list.map((p) => p[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1];
          const lo = list.map(() => 0), hi = list.map(() => 1), done = list.map(() => false); let steps = 0;
          for (; steps < 48 && done.some((d) => !d); steps++) { const mid = list.map((_, n) => Math.fround((lo[n] + hi[n]) / 2)); wipe(b); draw(list.flatMap((p, n) => rect(q, p[0], p[1], mid[n])), 1); const got = read(res, b);
          list.forEach((p, n) => { if (done[n]) return; if (mid[n] === lo[n] || mid[n] === hi[n]) { done[n] = true; return; } if (got[4 * ((p[1] - b[1]) * b[2] + (p[0] - b[0]))] >= 32) lo[n] = mid[n]; else hi[n] = mid[n]; }); }
          return { steps, lo, hi }; };
          const enter = () => { G.useProgram(prog); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, buf);
            for (const c of CAPS) G.disable(G[c]); G.enable(G.SCISSOR_TEST);
            G.colorMask(true, true, true, true); G.depthMask(false); G.depthRange(0, 1); G.pixelStorei(G.PACK_ALIGNMENT, 1); G.bindBuffer(G.PIXEL_PACK_BUFFER, null); G.clearColor(0, 0, 0, 0);
            use(fbM, W, H); };
          enter(); const tM = table(fbMR, X0, Y0), pl = places(tM); info.px = [X0, Y0]; info.places = pl; info.eachRectAlone = pl.map((q) => count1(fbMR, X0, Y0, [q]));
          if (pl.length !== N || pl.some((q) => q.samples !== 1) || info.eachRectAlone.some((n) => n !== 1)) { info.note = "not read: the sample places did not come as one place a sample, each alone in its rect"; return c; }
          const lo = pl.map(() => 0), hi = pl.map(() => 1); let first = true;
          const probe = (q, z) => { wipe([X0, Y0, 1, 1]); draw(rect(q, X0, Y0, z), 1); return read(fbMR, [X0, Y0, 1, 1])[0] >= 32; };
          // the stored depth lies above lo and at or under hi. It is unchanged where a rect at lo still shows (lo < stored) and a rect at hi does not; else it is halved again from 0 and 1.
          c.read = () => { enter(); G.enable(G.DEPTH_TEST); G.depthFunc(G.LESS); G.depthMask(false); const changed = [];
            pl.forEach((q, s) => { if (!first && probe(q, lo[s]) && !probe(q, hi[s])) return; const r = bisect(fbMR, [[X0, Y0]], q); if (first || r.lo[0] !== lo[s] || r.hi[0] !== hi[s]) changed.push(s); lo[s] = r.lo[0]; hi[s] = r.hi[0]; });
            first = false; return { changed, lo: lo.slice(), hi: hi.slice() }; };
          c.ok = true; return c; };
        return { G, P, snap, same, restore, build }; };
    let kit = null;
    const visit = (when, i, renderer, camera) => { out.calls += 1; if (out.calls > 6000) return; if (!kit) kit = make(renderer); const { G, P, snap, same, restore, build } = kit;
      const rec = { when, o: i }; out.draws.push(rec);
      if (i === out.headIs && when === "after") { out.cameraProjection = Array.from(camera.projectionMatrix.elements); out.cameraWorld = Array.from(camera.matrixWorld.elements); }
      const F = P(G.DRAW_FRAMEBUFFER_BINDING); if (!F) { rec.buffer = "none bound"; return; }
      const att = (pt, what) => G.getFramebufferAttachmentParameter(G.DRAW_FRAMEBUFFER, pt, what), dT = att(G.DEPTH_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE);
      if (dT !== G.RENDERBUFFER) { rec.buffer = dT === G.TEXTURE ? "its depth is a texture" : "no depth"; return; }
      const dO = att(G.DEPTH_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME), sT = att(G.STENCIL_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE), sO = sT !== G.NONE ? att(G.STENCIL_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME) : null;
      if (!ctxs.has(dO) && ctxs.size >= 3) { rec.buffer = "a fourth depth renderbuffer; not read"; return; }
      const S = snap();
      try { let c = ctxs.get(dO);
        if (!c) { const index = ctxs.size; try { c = build(dO, sO); } catch (e) { c = { info: { index, note: `not read: ${String(e && e.stack ? e.stack : e).slice(0, 300)}` }, ok: false }; } ctxs.set(dO, c); out.buffers.push(c.info); }
        rec.buffer = c.info.index;
        if (c.ok) { const r = c.read(); out.reads += 1; rec.changed = r.changed; if (r.changed.length) { rec.lo = r.lo; rec.hi = r.hi; } const e = G.getError(); if (e) { out.glErrors += 1; rec.glError = e; } }
      } catch (e) { rec.error = String(e && e.stack ? e.stack : e).slice(0, 300); if (out.errors.length < 5) out.errors.push(rec.error); }
      finally { try { restore(S); const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); if (differ.length) { out.stateNotBack += 1; rec.differ = differ; } }
        catch (e) { rec.restoreError = String(e).slice(0, 200); if (out.errors.length < 5) out.errors.push(rec.restoreError); } } };
    objs.forEach((o, i) => { const b0 = o.onBeforeRender, a0 = o.onAfterRender;
      o.onBeforeRender = function (renderer, scene, camera) { if (b0) b0.apply(this, arguments); visit("before", i, renderer, camera); };
      o.onAfterRender = function (renderer, scene, camera) { if (a0) a0.apply(this, arguments); visit("after", i, renderer, camera); }; });
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { objs.forEach((o, i) => { if (olds[i].hb) o.onBeforeRender = olds[i].b; else delete o.onBeforeRender; if (olds[i].ha) o.onAfterRender = olds[i].a; else delete o.onAfterRender; }); }
    out.theHooksAreBack = objs.every((o, i) => own(o, "onBeforeRender") === olds[i].hb && o.onBeforeRender === olds[i].b && own(o, "onAfterRender") === olds[i].ha && o.onAfterRender === olds[i].a);
    return { url, out }; }, { eye, aim: rec.setup.aim, fov, pxs });
  // ---- B6921 (1): what the page draws the head with, read at the head's own draw; nothing is set ----
  const withwhat = (eye, fov) => page.evaluate(async ({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, out = { draws: [], more: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), old = { hb: own(head, "onBeforeRender"), b: head.onBeforeRender, ha: own(head, "onAfterRender"), a: head.onAfterRender };
    const arr = (m) => Array.from(m.elements), note = (e) => { if (out.errors.length < 12) out.errors.push(String(e && e.stack ? e.stack : e).slice(0, 300)); };
    const path = (o) => { const p = []; for (let q = o; q; q = q.parent) p.push(q.name || `(${q.type})`); return p.reverse().join(" / "); };
    const fin = (v) => (Number.isFinite(v) ? v : String(v));
    let before = null, kept = null;
    head.onBeforeRender = function (renderer) { if (old.b) old.b.apply(this, arguments);
      try { const i = renderer.info.render; before = { triangles: i.triangles, calls: i.calls, points: i.points, lines: i.lines }; } catch (e) { note(e); } };
    head.onAfterRender = function (renderer, scene, camera, geometry, material, group) { if (old.a) old.a.apply(this, arguments);
      if (out.draws.length >= 4) { out.more += 1; return; } const d = {}; out.draws.push(d); kept = geometry;
      let G = null, P = null; try { G = renderer.getContext(); P = (n) => G.getParameter(n); } catch (e) { note(e); }
      try { const i = renderer.info.render; d.counted = { before, after: { triangles: i.triangles, calls: i.calls, points: i.points, lines: i.lines } }; } catch (e) { note(e); }
      try { const w = {}; for (const [n, j] of Object.entries(this.morphTargetDictionary || {})) w[n] = this.morphTargetInfluences[j];
        d.head = { path: path(this), type: this.type, isSkinnedMesh: Boolean(this.isSkinnedMesh), matrixWorld: arr(this.matrixWorld), matrix: arr(this.matrix), modelViewMatrix: arr(this.modelViewMatrix), normalMatrix: Array.from(this.normalMatrix.elements),
          frustumCulled: this.frustumCulled, renderOrder: this.renderOrder, weights: w, weightsCount: (this.morphTargetInfluences || []).length }; } catch (e) { note(e); }
      try { d.camera = { type: camera.type, isArrayCamera: Boolean(camera.isArrayCamera), projectionMatrix: arr(camera.projectionMatrix), projectionMatrixInverse: arr(camera.projectionMatrixInverse), matrixWorld: arr(camera.matrixWorld), matrixWorldInverse: arr(camera.matrixWorldInverse),
          near: camera.near, far: camera.far, fov: camera.fov, aspect: camera.aspect, zoom: camera.zoom, view: camera.view ? JSON.parse(JSON.stringify(camera.view)) : null }; } catch (e) { note(e); }
      try { const at = {}; for (const [n, a] of Object.entries(geometry.attributes)) at[n] = { count: a.count, itemSize: a.itemSize, normalized: Boolean(a.normalized), array: a.array ? a.array.constructor.name : null, interleaved: Boolean(a.isInterleavedBufferAttribute) };
        const ma = {}; for (const [n, list] of Object.entries(geometry.morphAttributes || {})) ma[n] = list.length;
        d.geometry = { isTheHeads: geometry === this.geometry, uuid: geometry.uuid, name: geometry.name, attributes: at, index: geometry.index ? { count: geometry.index.count, array: geometry.index.array.constructor.name } : null,
          drawRange: { start: geometry.drawRange.start, count: fin(geometry.drawRange.count) }, groups: geometry.groups.length, group: group ? { start: group.start, count: fin(group.count), materialIndex: group.materialIndex } : null,
          morphTargetsRelative: geometry.morphTargetsRelative, morphAttributes: ma }; } catch (e) { note(e); }
      try { d.material = { type: material.type, name: material.name, isTheHeads: material === this.material, side: material.side, ownOnBeforeCompile: own(material, "onBeforeCompile"), onBeforeCompileLength: String(material.onBeforeCompile).length,
          defines: material.defines ? Object.keys(material.defines) : null, displacementMap: Boolean(material.displacementMap), displacementScale: material.displacementScale, displacementBias: material.displacementBias,
          polygonOffset: material.polygonOffset, polygonOffsetFactor: material.polygonOffsetFactor, polygonOffsetUnits: material.polygonOffsetUnits, wireframe: material.wireframe, flatShading: material.flatShading, depthFunc: material.depthFunc }; } catch (e) { note(e); }
      try { d.skeleton = this.skeleton ? { bones: this.skeleton.bones.map((b) => ({ name: b.name, matrixWorld: arr(b.matrixWorld) })), boneInverses: this.skeleton.boneInverses.map(arr), bindMatrix: arr(this.bindMatrix), bindMatrixInverse: arr(this.bindMatrixInverse), bindMode: this.bindMode } : null; } catch (e) { note(e); }
      try { d.gl = { viewport: Array.from(P(G.VIEWPORT)), scissorTest: G.isEnabled(G.SCISSOR_TEST), scissorBox: Array.from(P(G.SCISSOR_BOX)), depthRange: Array.from(P(G.DEPTH_RANGE)), depthFunc: P(G.DEPTH_FUNC), depthMask: P(G.DEPTH_WRITEMASK), depthTest: G.isEnabled(G.DEPTH_TEST),
          polygonOffsetFill: G.isEnabled(G.POLYGON_OFFSET_FILL), polygonOffsetFactor: P(G.POLYGON_OFFSET_FACTOR), polygonOffsetUnits: P(G.POLYGON_OFFSET_UNITS), cullFace: G.isEnabled(G.CULL_FACE), cullFaceMode: P(G.CULL_FACE_MODE), frontFace: P(G.FRONT_FACE),
          aBufferIsBound: Boolean(P(G.DRAW_FRAMEBUFFER_BINDING)) }; } catch (e) { note(e); }
      try { const prog = P(G.CURRENT_PROGRAM), u = []; d.aProgramIsCurrent = Boolean(prog);
        if (prog) { for (const s of G.getAttachedShaders(prog) || []) if (G.getShaderParameter(s, G.SHADER_TYPE) === G.VERTEX_SHADER) { const text = G.getShaderSource(s) || ""; d.vertexShader = { length: text.length, source: text }; }
          const n = G.getProgramParameter(prog, G.ACTIVE_UNIFORMS); d.uniformsActive = n;
          for (let j = 0; j < n && u.length < 900; j += 1) { const a = G.getActiveUniform(prog, j); if (!a) continue; const many = /\[0\]$/.test(a.name), stem = a.name.replace(/\[0\]$/, "");
            for (let e = 0; e < Math.min(a.size, 128); e += 1) { const nm = many ? `${stem}[${e}]` : a.name, loc = G.getUniformLocation(prog, nm); if (!loc) continue; const v = G.getUniform(prog, loc);
              u.push({ name: nm, type: a.type, value: v !== null && typeof v === "object" && v.length !== undefined ? Array.from(v) : (typeof v === "number" || typeof v === "boolean" ? v : String(v)) }); } }
          d.uniforms = u; } } catch (e) { note(e); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { if (old.hb) head.onBeforeRender = old.b; else delete head.onBeforeRender; if (old.ha) head.onAfterRender = old.a; else delete head.onAfterRender; }
    out.theHooksAreBack = own(head, "onBeforeRender") === old.hb && head.onBeforeRender === old.b && own(head, "onAfterRender") === old.ha && head.onAfterRender === old.a;
    // ---- after the still: the arrays of the geometry the head was drawn with (read through the attributes' own getters) ----
    const arrays = {}; let bytes = 0;
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    const f32 = (a) => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i += 1) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); } return f; };
    const put = (name, typed, keep) => { const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), r = { type: typed.constructor.name, length: typed.length, bytes: u8.length };
      if (keep && bytes + u8.length <= 7000000) { r.base64 = b64(u8); bytes += u8.length; } arrays[name] = r; };
    try { const g = kept || head.geometry; out.arraysAreOfTheGeometryDrawn = Boolean(kept); put("position", f32(g.attributes.position), true); if (g.index) put("index", g.index.array, true);
      const mp = (g.morphAttributes && g.morphAttributes.position) || [], names = Object.entries(head.morphTargetDictionary || {});
      for (let j = 0; j < mp.length; j += 1) { const nm = (names.find(([, i]) => i === j) || [`#${j}`])[0]; put(`shape ${nm}`, f32(mp[j]), Math.abs(head.morphTargetInfluences[j]) > 1e-9); }
    } catch (e) { note(e); }
    return { url, out, arrays }; }, { eye, aim: rec.setup.aim, fov });
  // ---- B6936 (3): the GPU's own point buffer and shapes' texture, read back at the head's own draw; nothing of the scene is set ----
  const gpuread = (eye, fov) => page.evaluate(({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, out = { draws: 0, more: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), old = { ha: own(head, "onAfterRender"), a: head.onAfterRender };
    const note = (e) => { if (out.errors.length < 12) out.errors.push(String(e && e.stack ? e.stack : e).slice(0, 300)); };
    const same = (a, b) => a === b || (a !== null && b !== null && typeof a === "object" && typeof b === "object" && a.length !== undefined && a.length === b.length && Array.prototype.every.call(a, (v, i) => v === b[i]));
    let kept = null, pointU8 = null, layers = null;
    head.onAfterRender = function (renderer, scene, camera, geometry) { if (old.a) old.a.apply(this, arguments); out.draws += 1; if (out.draws > 1) { out.more += 1; return; } kept = geometry;
      const t0 = performance.now(); let G = null; try { G = renderer.getContext(); } catch (e) { note(e); return; } const P = (n) => G.getParameter(n);
      const KEYS = [["readFramebuffer", G.READ_FRAMEBUFFER_BINDING], ["drawFramebuffer", G.DRAW_FRAMEBUFFER_BINDING], ["renderbuffer", G.RENDERBUFFER_BINDING], ["program", G.CURRENT_PROGRAM], ["vertexArray", G.VERTEX_ARRAY_BINDING], ["arrayBuffer", G.ARRAY_BUFFER_BINDING],
        ["activeTexture", G.ACTIVE_TEXTURE], ["texture2D", G.TEXTURE_BINDING_2D], ["texture2DArray", G.TEXTURE_BINDING_2D_ARRAY], ["pixelPackBuffer", G.PIXEL_PACK_BUFFER_BINDING], ["viewport", G.VIEWPORT], ["scissorBox", G.SCISSOR_BOX], ["colorMask", G.COLOR_WRITEMASK],
        ["depthMask", G.DEPTH_WRITEMASK], ["depthFunc", G.DEPTH_FUNC], ["packAlignment", G.PACK_ALIGNMENT], ["packRowLength", G.PACK_ROW_LENGTH], ["packSkipPixels", G.PACK_SKIP_PIXELS], ["packSkipRows", G.PACK_SKIP_ROWS]];
      const snap = () => { const s = {}; for (const [n, e] of KEYS) s[n] = P(e); return s; }; let S = null;
      try { S = snap(); const prog = S.program; out.aProgramIsCurrent = Boolean(prog); out.pack = { alignment: S.packAlignment, rowLength: S.packRowLength, skipPixels: S.packSkipPixels, skipRows: S.packSkipRows };
        out.extension = { name: "EXT_color_buffer_float", listed: (G.getSupportedExtensions() || []).includes("EXT_color_buffer_float"), given: Boolean(G.getExtension("EXT_color_buffer_float")) };
        // the point buffer: the buffer the attribute `position` is fed from, as the GL holds it
        const loc = G.getAttribLocation(prog, "position"), A = (n) => G.getVertexAttrib(loc, n), buf = loc >= 0 ? A(G.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING) : null;
        out.point = { location: loc, aBufferIsNamed: Boolean(buf) };
        if (loc >= 0) Object.assign(out.point, { enabled: A(G.VERTEX_ATTRIB_ARRAY_ENABLED), size: A(G.VERTEX_ATTRIB_ARRAY_SIZE), type: A(G.VERTEX_ATTRIB_ARRAY_TYPE), typeIsFLOAT: A(G.VERTEX_ATTRIB_ARRAY_TYPE) === G.FLOAT, normalized: A(G.VERTEX_ATTRIB_ARRAY_NORMALIZED),
          stride: A(G.VERTEX_ATTRIB_ARRAY_STRIDE), offset: G.getVertexAttribOffset(loc, G.VERTEX_ATTRIB_ARRAY_POINTER), divisor: A(G.VERTEX_ATTRIB_ARRAY_DIVISOR), integer: A(G.VERTEX_ATTRIB_ARRAY_INTEGER) });
        if (buf) { G.bindBuffer(G.ARRAY_BUFFER, buf); try { const size = G.getBufferParameter(G.ARRAY_BUFFER, G.BUFFER_SIZE); out.point.bufferBytes = size; out.point.usage = G.getBufferParameter(G.ARRAY_BUFFER, G.BUFFER_USAGE);
            const u8 = new Uint8Array(size); G.getBufferSubData(G.ARRAY_BUFFER, 0, u8); pointU8 = u8; } finally { G.bindBuffer(G.ARRAY_BUFFER, S.arrayBuffer); } }
        // the shapes' texture: the one bound at the unit the uniform names; each layer on a framebuffer of the read's own, read as RGBA floats
        const ul = G.getUniformLocation(prog, "morphTargetsTexture"), us = G.getUniformLocation(prog, "morphTargetsTextureSize");
        const unit = ul ? G.getUniform(prog, ul) : null, size = us ? Array.from(G.getUniform(prog, us)) : null, count = (this.morphTargetInfluences || []).length;
        out.texture = { unit, size, layersAsked: count, layersRead: 0, notComplete: [], aTextureIsBound: false };
        if (unit !== null && size && size[0] > 0 && size[1] > 0) { let tex = null; G.activeTexture(G.TEXTURE0 + unit); try { tex = P(G.TEXTURE_BINDING_2D_ARRAY); } finally { G.activeTexture(S.activeTexture); }
          out.texture.aTextureIsBound = Boolean(tex);
          if (tex) { if (S.pixelPackBuffer) G.bindBuffer(G.PIXEL_PACK_BUFFER, null); const fb = G.createFramebuffer(); G.bindFramebuffer(G.READ_FRAMEBUFFER, fb); const got = [];
            try { for (let j = 0; j < count; j += 1) { G.framebufferTextureLayer(G.READ_FRAMEBUFFER, G.COLOR_ATTACHMENT0, tex, 0, j); const st = G.checkFramebufferStatus(G.READ_FRAMEBUFFER);
                if (st !== G.FRAMEBUFFER_COMPLETE) { if (out.texture.notComplete.length < 8) out.texture.notComplete.push([j, st]); got.push(null); continue; }
                const f = new Float32Array(size[0] * size[1] * 4); G.readPixels(0, 0, size[0], size[1], G.RGBA, G.FLOAT, f); got.push(f); out.texture.layersRead += 1; } layers = got; }
            finally { G.bindFramebuffer(G.READ_FRAMEBUFFER, S.readFramebuffer); G.deleteFramebuffer(fb); if (S.pixelPackBuffer) G.bindBuffer(G.PIXEL_PACK_BUFFER, S.pixelPackBuffer); } } }
        out.errorAtTheEnd = G.getError();
      } catch (e) { note(e); }
      finally { try { if (S) { G.bindFramebuffer(G.READ_FRAMEBUFFER, S.readFramebuffer); G.bindBuffer(G.ARRAY_BUFFER, S.arrayBuffer); G.activeTexture(S.activeTexture); G.bindBuffer(G.PIXEL_PACK_BUFFER, S.pixelPackBuffer);
            const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); out.stateBack = { read: Object.keys(S).length, theSame: Object.keys(S).length - differ.length, differ }; out.errorAfterTheStateWasPutBack = G.getError(); }
        } catch (e) { note(e); } out.milliseconds = Math.round(performance.now() - t0); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { if (old.ha) head.onAfterRender = old.a; else delete head.onAfterRender; }
    out.theHookIsBack = own(head, "onAfterRender") === old.ha && head.onAfterRender === old.a;
    // ---- after the still: the GPU's values set, value by value (by their bits), against the arrays of the geometry the head was drawn with ----
    const arrays = {};
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    const f32 = (a) => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i += 1) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); } return f; };
    const bits = (f) => new Uint32Array(f.buffer, f.byteOffset, f.length);
    const put = (name, typed) => { const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength); arrays[name] = { type: typed.constructor.name, length: typed.length, bytes: u8.length, base64: b64(u8) }; };
    try { const g = kept || head.geometry; out.theGeometryIsTheOneDrawn = Boolean(kept); const pa = g.attributes.position, n = pa.count;
      out.geometry = { points: n, positionArray: pa.array ? pa.array.constructor.name : null, positionVersion: pa.version, shapes: ((g.morphAttributes && g.morphAttributes.position) || []).length, morphTargetsRelative: g.morphTargetsRelative };
      if (pointU8) { const want = f32(pa), wb = bits(want), whole = pointU8.byteLength - (pointU8.byteLength % 4), have = new Float32Array(pointU8.buffer, pointU8.byteOffset, whole / 4), hb = bits(have), m = Math.min(want.length, have.length);
        let differ = 0, first = null, greatest = 0; for (let i = 0; i < m; i += 1) if (wb[i] !== hb[i]) { differ += 1; if (first === null) first = { value: i, point: Math.floor(i / 3), theGpus: have[i], theGeometrys: want[i] }; const d = Math.abs(have[i] - want[i]); if (d > greatest) greatest = d; }
        out.pointSet = { valuesOfTheGeometry: want.length, valuesOfTheBuffer: have.length, set: m, differ, first, greatest }; put("position", pointU8); }
      const mp = (g.morphAttributes && g.morphAttributes.position) || [], names = Object.entries(head.morphTargetDictionary || {}), rows = []; let set = 0, differ = 0, wNot0 = 0, greatest = 0, first = null, handed = 0;
      if (layers) for (let j = 0; j < mp.length; j += 1) { const nm = (names.find(([, i]) => i === j) || [`#${j}`])[0], weight = head.morphTargetInfluences[j], f = layers[j]; if (!f) { rows.push({ j, name: nm, weight, read: false }); continue; }
        const want = f32(mp[j]), have = new Float32Array(3 * n); let w0 = 0; for (let v = 0; v < n; v += 1) { have[3 * v] = f[4 * v]; have[3 * v + 1] = f[4 * v + 1]; have[3 * v + 2] = f[4 * v + 2]; if (f[4 * v + 3] !== 0) w0 += 1; }
        const wb = bits(want), hb = bits(have); let d = 0, gr = 0; for (let i = 0; i < want.length; i += 1) if (wb[i] !== hb[i]) { d += 1; if (first === null) first = { layer: j, name: nm, value: i, point: Math.floor(i / 3), theGpus: have[i], theGeometrys: want[i] }; const q = Math.abs(have[i] - want[i]); if (q > gr) gr = q; }
        set += want.length; differ += d; wNot0 += w0; if (gr > greatest) greatest = gr; const keep = Math.abs(weight) > 1e-9; if (keep) { put(`shape ${nm}`, have); handed += 1; }
        rows.push({ j, name: nm, weight, read: true, values: want.length, differ: d, wNot0: w0, greatest: gr, handedOut: keep }); }
      out.shapesSet = { layersOfTheGeometry: mp.length, layersRead: layers ? layers.filter(Boolean).length : 0, set, differ, wNot0, greatest, first, handedOut: handed, rows };
    } catch (e) { note(e); }
    return { url, out, arrays }; }, { eye, aim: rec.setup.aim, fov });
  // ---- B6956 (3): the GPU's own face list read back, and gl_Position of every point taken with the head's own vertex text; nothing of the scene is set ----
  const cornerread = (eye, fov) => page.evaluate(({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, out = { draws: 0, more: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), old = { ha: own(head, "onAfterRender"), a: head.onAfterRender };
    const note = (e) => { if (out.errors.length < 12) out.errors.push(String(e && e.stack ? e.stack : e).slice(0, 300)); };
    const same = (a, b) => a === b || (a !== null && b !== null && typeof a === "object" && typeof b === "object" && a.length !== undefined && a.length === b.length && Array.prototype.every.call(a, (v, i) => v === b[i]));
    let kept = null, faceU8 = null, corners = null;
    head.onAfterRender = function (renderer, scene, camera, geometry) { if (old.a) old.a.apply(this, arguments); out.draws += 1; if (out.draws > 1) { out.more += 1; return; } kept = geometry;
      const t0 = performance.now(); let G = null; try { G = renderer.getContext(); } catch (e) { note(e); return; } const P = (n) => G.getParameter(n);
      const KEYS = [["readFramebuffer", G.READ_FRAMEBUFFER_BINDING], ["drawFramebuffer", G.DRAW_FRAMEBUFFER_BINDING], ["renderbuffer", G.RENDERBUFFER_BINDING], ["program", G.CURRENT_PROGRAM], ["vertexArray", G.VERTEX_ARRAY_BINDING], ["arrayBuffer", G.ARRAY_BUFFER_BINDING],
        ["elementBuffer", G.ELEMENT_ARRAY_BUFFER_BINDING], ["takeBuffer", G.TRANSFORM_FEEDBACK_BUFFER_BINDING], ["takeObject", G.TRANSFORM_FEEDBACK_BINDING], ["takeActive", G.TRANSFORM_FEEDBACK_ACTIVE], ["activeTexture", G.ACTIVE_TEXTURE], ["texture2D", G.TEXTURE_BINDING_2D],
        ["texture2DArray", G.TEXTURE_BINDING_2D_ARRAY], ["pixelPackBuffer", G.PIXEL_PACK_BUFFER_BINDING], ["viewport", G.VIEWPORT], ["scissorBox", G.SCISSOR_BOX], ["colorMask", G.COLOR_WRITEMASK], ["depthMask", G.DEPTH_WRITEMASK], ["depthFunc", G.DEPTH_FUNC]];
      const CAPS = ["RASTERIZER_DISCARD", "DEPTH_TEST", "CULL_FACE", "BLEND", "SCISSOR_TEST"];
      const snap = () => { const s = {}; for (const [n, e] of KEYS) s[n] = P(e); for (const c of CAPS) s[c] = G.isEnabled(G[c]); return s; }; let S = null, p2 = null, vs = null, fs = null, tfb = null;
      try { S = snap(); const prog = S.program; out.aProgramIsCurrent = Boolean(prog); const n = geometry.attributes.position.count;
        // the face list: the element buffer the current point lists name, as the GL holds it; no binding is changed
        out.face = { aBufferIsNamed: Boolean(S.elementBuffer) };
        if (S.elementBuffer) { const size = G.getBufferParameter(G.ELEMENT_ARRAY_BUFFER, G.BUFFER_SIZE); out.face.bufferBytes = size; out.face.usage = G.getBufferParameter(G.ELEMENT_ARRAY_BUFFER, G.BUFFER_USAGE);
          const u8 = new Uint8Array(size); G.getBufferSubData(G.ELEMENT_ARRAY_BUFFER, 0, u8); faceU8 = u8; }
        out.errorAfterTheFaceList = G.getError();
        // the corners: a program of the read's own from the head's own vertex text
        let text = null; for (const s of G.getAttachedShaders(prog) || []) if (G.getShaderParameter(s, G.SHADER_TYPE) === G.VERTEX_SHADER) text = G.getShaderSource(s);
        const T = out.take = { points: n, vertexTextLength: text ? text.length : null, takeObjectWasNone: S.takeObject === null, takeWasActive: S.takeActive };
        if (text && S.takeObject === null && !S.takeActive) {
          vs = G.createShader(G.VERTEX_SHADER); G.shaderSource(vs, text); G.compileShader(vs); T.vertexCompiles = G.getShaderParameter(vs, G.COMPILE_STATUS); if (!T.vertexCompiles) T.vertexLog = String(G.getShaderInfoLog(vs)).slice(0, 400);
          fs = G.createShader(G.FRAGMENT_SHADER); G.shaderSource(fs, "#version 300 es\nprecision highp float;\nout highp vec4 nothing;\nvoid main() { nothing = vec4( 0.0 ); }\n"); G.compileShader(fs); T.fragmentCompiles = G.getShaderParameter(fs, G.COMPILE_STATUS); if (!T.fragmentCompiles) T.fragmentLog = String(G.getShaderInfoLog(fs)).slice(0, 400);
          p2 = G.createProgram(); G.attachShader(p2, vs); G.attachShader(p2, fs); const places = [];
          for (let j = 0, m = G.getProgramParameter(prog, G.ACTIVE_ATTRIBUTES); j < m; j += 1) { const a = G.getActiveAttrib(prog, j); if (!a || a.name.startsWith("gl_")) continue; const loc = G.getAttribLocation(prog, a.name); if (loc >= 0) { G.bindAttribLocation(p2, loc, a.name); places.push([a.name, loc]); } }
          G.transformFeedbackVaryings(p2, ["gl_Position"], G.SEPARATE_ATTRIBS); G.linkProgram(p2); T.links = G.getProgramParameter(p2, G.LINK_STATUS); if (!T.links) T.linkLog = String(G.getProgramInfoLog(p2)).slice(0, 400);
          if (T.links) { T.attributes = places.map(([nm, loc]) => [nm, loc, G.getAttribLocation(p2, nm)]); T.attributesAtOtherPlaces = T.attributes.filter((a) => a[2] >= 0 && a[2] !== a[1]).length;
            const tv = G.getTransformFeedbackVarying(p2, 0); T.taken = tv ? { name: tv.name, type: tv.type, size: tv.size, isVec4: tv.type === G.FLOAT_VEC4 } : null;
            G.useProgram(p2); const nu = G.getProgramParameter(p2, G.ACTIVE_UNIFORMS), notCopied = []; let copied = 0, names = 0;
            for (let j = 0; j < nu; j += 1) { const a = G.getActiveUniform(p2, j); if (!a) continue; names += 1; const many = /\[0\]$/.test(a.name), stem = a.name.replace(/\[0\]$/, "");
              for (let e = 0; e < a.size; e += 1) { const nm = many ? `${stem}[${e}]` : a.name, l2 = G.getUniformLocation(p2, nm), l1 = G.getUniformLocation(prog, nm);
                if (!l2) continue; if (!l1) { if (notCopied.length < 40) notCopied.push([nm, "not in the head's program"]); continue; }
                try { const v = G.getUniform(prog, l1), num = (x) => Array.from(x, Number);
                  switch (a.type) {
                    case G.FLOAT: G.uniform1f(l2, v); break; case G.FLOAT_VEC2: G.uniform2fv(l2, v); break; case G.FLOAT_VEC3: G.uniform3fv(l2, v); break; case G.FLOAT_VEC4: G.uniform4fv(l2, v); break;
                    case G.INT: case G.BOOL: G.uniform1i(l2, Number(v)); break; case G.INT_VEC2: case G.BOOL_VEC2: G.uniform2iv(l2, num(v)); break; case G.INT_VEC3: case G.BOOL_VEC3: G.uniform3iv(l2, num(v)); break; case G.INT_VEC4: case G.BOOL_VEC4: G.uniform4iv(l2, num(v)); break;
                    case G.UNSIGNED_INT: G.uniform1ui(l2, v); break; case G.UNSIGNED_INT_VEC2: G.uniform2uiv(l2, v); break; case G.UNSIGNED_INT_VEC3: G.uniform3uiv(l2, v); break; case G.UNSIGNED_INT_VEC4: G.uniform4uiv(l2, v); break;
                    case G.FLOAT_MAT2: G.uniformMatrix2fv(l2, false, v); break; case G.FLOAT_MAT3: G.uniformMatrix3fv(l2, false, v); break; case G.FLOAT_MAT4: G.uniformMatrix4fv(l2, false, v); break;
                    default: if (typeof v === "number") G.uniform1i(l2, v); else throw new Error(`a type the copy does not know: ${a.type}`); }
                  copied += 1; } catch (e) { if (notCopied.length < 40) notCopied.push([nm, String(e).slice(0, 120)]); } } }
            T.uniforms = { names, copied, notCopied }; T.errorAfterTheCopy = G.getError();
            // the six of the path, read back from the read's own program against the head's
            const path = ["modelViewMatrix", "projectionMatrix", "morphTargetBaseInfluence", "morphTargetsTexture", "morphTargetsTextureSize"]; for (let e = 0; e < (this.morphTargetInfluences || []).length; e += 1) path.push(`morphTargetInfluences[${e}]`);
            const flat = (v) => (v !== null && typeof v === "object" && v.length !== undefined ? Array.from(v) : [v]); let pathSame = 0; const pathOther = [];
            for (const nm of path) { const l2 = G.getUniformLocation(p2, nm), l1 = G.getUniformLocation(prog, nm); if (!l1 || !l2) { if (pathOther.length < 20) pathOther.push([nm, Boolean(l1), Boolean(l2)]); continue; }
              const a = flat(G.getUniform(prog, l1)), b = flat(G.getUniform(p2, l2)); if (a.length === b.length && a.every((v, i) => v === b[i])) pathSame += 1; else if (pathOther.length < 20) pathOther.push([nm, a.slice(0, 4), b.slice(0, 4)]); }
            T.path = { names: path.length, theSame: pathSame, other: pathOther };
            // ONE draw of the points by point number, the filling of faces turned off; gl_Position taken into a buffer of the read's own
            tfb = G.createBuffer(); G.bindBuffer(G.TRANSFORM_FEEDBACK_BUFFER, tfb); G.bufferData(G.TRANSFORM_FEEDBACK_BUFFER, n * 16, G.STATIC_READ); G.bindBufferBase(G.TRANSFORM_FEEDBACK_BUFFER, 0, tfb);
            G.enable(G.RASTERIZER_DISCARD); let began = false;
            try { G.beginTransformFeedback(G.POINTS); began = true; G.drawArrays(G.POINTS, 0, n); } finally { if (began) G.endTransformFeedback(); if (!S.RASTERIZER_DISCARD) G.disable(G.RASTERIZER_DISCARD); }
            T.errorAfterTheDraw = G.getError();
            const f = new Float32Array(n * 4); G.getBufferSubData(G.TRANSFORM_FEEDBACK_BUFFER, 0, f); corners = f; T.errorAfterTheTake = G.getError(); } }
        out.errorAtTheEnd = G.getError();
      } catch (e) { note(e); }
      finally { try { if (S) { if (P(G.TRANSFORM_FEEDBACK_ACTIVE)) G.endTransformFeedback(); if (!S.RASTERIZER_DISCARD) G.disable(G.RASTERIZER_DISCARD);
            G.bindBufferBase(G.TRANSFORM_FEEDBACK_BUFFER, 0, null); G.bindBuffer(G.TRANSFORM_FEEDBACK_BUFFER, S.takeBuffer); G.useProgram(S.program);
            if (tfb) G.deleteBuffer(tfb); if (p2) G.deleteProgram(p2); if (vs) G.deleteShader(vs); if (fs) G.deleteShader(fs);
            const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); out.stateBack = { read: Object.keys(S).length, theSame: Object.keys(S).length - differ.length, differ }; out.errorAfterTheStateWasPutBack = G.getError(); }
        } catch (e) { note(e); } out.milliseconds = Math.round(performance.now() - t0); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { if (old.ha) head.onAfterRender = old.a; else delete head.onAfterRender; }
    out.theHookIsBack = own(head, "onAfterRender") === old.ha && head.onAfterRender === old.a;
    // ---- after the still: the face list against the page's own index array; the corners counted; both handed out ----
    const arrays = {};
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    const put = (name, typed) => { const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength); arrays[name] = { type: typed.constructor.name, length: typed.length, bytes: u8.length, base64: b64(u8) }; };
    try { const g = kept || head.geometry; out.theGeometryIsTheOneDrawn = Boolean(kept); const ix = g.index;
      out.geometry = { points: g.attributes.position.count, index: ix ? { count: ix.count, array: ix.array.constructor.name, bytesAnEntry: ix.array.BYTES_PER_ELEMENT, version: ix.version } : null, drawRange: { start: g.drawRange.start, count: Number.isFinite(g.drawRange.count) ? g.drawRange.count : String(g.drawRange.count) }, groups: g.groups.length };
      if (faceU8 && ix) { const w = ix.array, wb = new Uint8Array(w.buffer, w.byteOffset, w.byteLength), per = w.BYTES_PER_ELEMENT, m = Math.min(Math.floor(faceU8.length / per), w.length); let differ = 0, first = null;
        for (let i = 0; i < m; i += 1) { let d = false; for (let b = 0; b < per; b += 1) if (faceU8[i * per + b] !== wb[i * per + b]) d = true; if (d) { differ += 1; if (first === null) first = { entry: i, face: Math.floor(i / 3) }; } }
        out.faceSet = { entriesOfThePage: w.length, entriesOfTheBuffer: faceU8.length / per, set: m, differ, first }; put("index", faceU8); }
      if (corners) { let finite = 0, wOver0 = 0; for (let v = 0; v < corners.length / 4; v += 1) { const a = corners[4 * v], b = corners[4 * v + 1], c = corners[4 * v + 2], d = corners[4 * v + 3]; if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Number.isFinite(d)) finite += 1; if (d > 0) wOver0 += 1; }
        out.cornerSet = { taken: corners.length / 4, finite, wOver0, allZero: corners.every((x) => x === 0) }; put("corners", corners); }
    } catch (e) { note(e); }
    return { url, out, arrays }; }, { eye, aim: rec.setup.aim, fov });
  const listOf7 = () => page.evaluate(() => { const g = window.__b6374.head.geometry, ix = g.index, a = ix ? ix.array : null; if (!a) return { error: "the head's geometry holds no index" }; let h = 2166136261, s = 0; for (let i = 0; i < a.length; i++) { h = Math.imul(h ^ a[i], 16777619) >>> 0; s += a[i]; } return { count: ix.count, triangles: ix.count / 3, entries: a.length, sum: s, fnv: h, array: a.constructor.name }; }); const PLAN = [
    { frame: 20, cell: "c1_seat", px: [[472, 535]], parts: [], tris: [], reads: [[]], readtris: [1545, 3988, 1553, 3995, 4055] },
  ];
  const PLAN_OF_B6837 = [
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
    outs.push({ what: "the head's list read before the depth reads", part: null, tri: null, file: null, listRead: await listOf7() }); const tr = Date.now(), dr = await depthread(C.eye, C.fov, P.px, P.reads[0]).catch((e) => ({ url: null, out: { error: `the read still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), rs = dr.url ? pngOf(dr.url) : Buffer.alloc(0); if (dr.url) writeFileSync(`${base}.read.png`, rs);
    const depthRead = { seconds: (Date.now() - tr) / 1000, file: dr.url ? `${base}.read.png` : null, sha256: dr.url ? sha256(rs) : null, theSameBytesAsThePlain: dr.url ? sha256(rs) === ps : null, out: dr.out };
    console.log(`[${el()} s] the read still: ${depthRead.seconds.toFixed(1)} s (${dr.out.milliseconds} ms in the head's draw); its bytes are the plain's: ${depthRead.theSameBytesAsThePlain}; draws of the head ${dr.out.drawsOfTheHead}; the hook back ${dr.out.theHookIsBack}; the state put back ${JSON.stringify(dr.out.stateBack)}; error ${dr.out.error || dr.out.restoreError || "none"}`);
    outs.push({ what: "the head's list read back after the first depth read", part: null, tri: null, file: null, listRead: await listOf7() }); for (const lst of P.reads.slice(1)) { const dd7 = await depthread(C.eye, C.fov, P.px, lst).catch((e) => ({ url: null, out: { error: `the read still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), bb7 = dd7.url ? pngOf(dd7.url) : null; outs.push({ what: `the depth read again: faces [${lst}] left out of the head's list at its still`, part: null, tri: null, file: null, leftOutOfTheRead: lst, sha256: bb7 ? sha256(bb7) : null, theSameBytesAsThePlain: bb7 ? sha256(bb7) === ps : null, out: dd7.out }); outs.push({ what: `the head's list read back after the depth read with [${lst}] left out`, part: null, tri: null, file: null, listRead: await listOf7() }); console.log(`[${el()} s] the depth read again, [${lst}] left out: the list back ${dd7.out.theListIsBack}; error ${dd7.out.error || dd7.out.restoreError || "none"}`); } { const s4of = (o) => (o && o.depth && o.depth.bySample ? o.depth.bySample[3].metresBeforeTheEye[4] : null), base4 = s4of(dr.out), rounds = []; const five = await page.evaluate(() => { const g = window.__b6374.head.geometry, ix = g.index, key = Object.keys(g.attributes).find((n) => /^_?part$/i.test(n)), pa = g.attributes[key], got = []; if (!ix || !pa) return null; for (let t = 0; 3 * t + 2 < ix.count; t++) if (Math.round(pa.getX(ix.getX(3 * t))) === 5 && Math.round(pa.getX(ix.getX(3 * t + 1))) === 5 && Math.round(pa.getX(ix.getX(3 * t + 2))) === 5) got.push(t); return got; }); const ask7 = async (lst, what) => { const t7 = Date.now(), d7 = await depthread(C.eye, C.fov, P.px, lst).catch((e) => ({ url: null, out: { error: `the read still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), v = s4of(d7.out), r = { what, count: lst.length, first: lst[0], last: lst[lst.length - 1], leftOut: d7.out.leftOut, kept: d7.out.kept, samples: d7.out.depth && d7.out.depth.bySample ? d7.out.depth.bySample.map((s) => s.metresBeforeTheEye[4]) : null, sample4: v, moved: v !== null && base4 !== null && v !== base4, theListWasSet: d7.out.theListWasSet, theListIsBack: d7.out.theListIsBack, seconds: (Date.now() - t7) / 1000, error: d7.out.error || d7.out.restoreError || null }; rounds.push(r); console.log(`[${el()} s] the halving, read ${rounds.length}: ${JSON.stringify(r)}`); return { r, d7 }; }; let cand = five || [], gone = [], named = null, alone = null, allFive = null, stop = null; if (base4 === null || cand.length < 2) stop = `no base (${base4}) or no part 5 (${cand.length})`; while (!stop && cand.length > 1 && (Date.now() - t0) / 1000 < 318) { const half = cand.slice(0, cand.length >> 1), { r } = await ask7(gone.concat(half), `the ${gone.length} set aside and the first ${half.length} of ${cand.length} candidates left out`); if (r.error || r.sample4 === null) { stop = `a read failed: ${r.error}`; break; } if (r.moved) cand = half; else { gone = gone.concat(half); cand = cand.slice(cand.length >> 1); } } if (!stop && cand.length > 1) stop = `the clock passed 318 s with ${cand.length} candidates left`; if (!stop) { named = cand[0]; const { r, d7 } = await ask7([named], `face ${named} alone left out`); alone = r; if (d7.url) { const b = pngOf(d7.url), file = `${base}.notri${named}.png`; writeFileSync(file, b); outs.push({ what: `triangle ${named} alone left out of the head's list (the depth read's own still)`, part: null, tri: named, file, sha256: sha256(b), theSameBytesAsThePlain: sha256(b) === ps }); } if (!r.moved && (Date.now() - t0) / 1000 < 322) allFive = (await ask7(five, `all ${five.length} triangles of part 5 left out`)).r; } outs.push({ what: "the halving over part 5's triangles: at each read the set aside and the first half of the candidates are left out; sample 4 moves, the writer is in that half; it does not, the half is set aside", part: null, tri: null, file: null, halving: { base4, trianglesOfPart5: five ? five.length : null, rounds, candidatesLeft: cand.length <= 8 ? cand : cand.length, setAside: gone.length, named, alone, allFive, stop }, listRead: await listOf7() }); console.log(`[${el()} s] the halving: named ${named}; alone moved ${alone ? alone.moved : null}; stop ${stop}`); } const tw = Date.now(), wr = await watch(C.eye, C.fov, P.px).catch((e) => ({ url: null, out: { error: `the watch still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), ws = wr.url ? pngOf(wr.url) : Buffer.alloc(0); if (wr.url) writeFileSync(`${base}.watch.png`, ws);
    const watchRead = { seconds: (Date.now() - tw) / 1000, file: wr.url ? `${base}.watch.png` : null, sha256: wr.url ? sha256(ws) : null, theSameBytesAsThePlain: wr.url ? sha256(ws) === ps : null, out: wr.out };
    console.log(`[${el()} s] the watch still: ${watchRead.seconds.toFixed(1)} s; its bytes are the plain's: ${watchRead.theSameBytesAsThePlain}; things hooked ${(wr.out.objects || []).length}; calls ${wr.out.calls}; reads ${wr.out.reads}; buffers ${JSON.stringify((wr.out.buffers || []).map((b) => [b.index, b.samples, b.width, b.height, b.note || "read"]))}; the hooks back ${wr.out.theHooksAreBack}; state not put back ${wr.out.stateNotBack}; GL errors ${wr.out.glErrors}; errors ${JSON.stringify(wr.out.errors || wr.out.error || [])}`);
    const th = Date.now(), hw = await withwhat(C.eye, C.fov).catch((e) => ({ url: null, out: { error: `the with still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` }, arrays: {} })), hs = hw.url ? pngOf(hw.url) : Buffer.alloc(0); if (hw.url) writeFileSync(`${base}.with.png`, hs);
    (hw.out.draws || []).forEach((d, j) => { if (d.vertexShader && typeof d.vertexShader.source === "string") { const file = `${base}.with.draw${j}.vert.glsl`, text = d.vertexShader.source; writeFileSync(file, text); d.vertexShader = { length: text.length, sha256: sha256(Buffer.from(text, "utf8")), file }; } });
    const ha = hw.arrays || {}; writeFileSync(`${base}.with.arrays.json`, JSON.stringify(ha) + "\n");
    const withRead = { seconds: (Date.now() - th) / 1000, file: hw.url ? `${base}.with.png` : null, sha256: hw.url ? sha256(hs) : null, theSameBytesAsThePlain: hw.url ? sha256(hs) === ps : null, out: hw.out, arraysFile: `${base}.with.arrays.json`,
      arrays: Object.fromEntries(Object.entries(ha).map(([n, a]) => [n, { type: a.type, length: a.length, bytes: a.bytes, kept: typeof a.base64 === "string", sha256: typeof a.base64 === "string" ? sha256(Buffer.from(a.base64, "base64")) : null }])) };
    console.log(`[${el()} s] the with still: ${withRead.seconds.toFixed(1)} s; its bytes are the plain's: ${withRead.theSameBytesAsThePlain}; draws of the head read ${(hw.out.draws || []).length}, more ${hw.out.more}; counted ${JSON.stringify((hw.out.draws || []).map((d) => d.counted))}; arrays ${Object.keys(ha).length}, kept ${Object.values(withRead.arrays).filter((a) => a.kept).length}; the hooks back ${hw.out.theHooksAreBack}; errors ${JSON.stringify(hw.out.errors || hw.out.error || [])}`);
    const tg = Date.now(), gw = await gpuread(C.eye, C.fov).catch((e) => ({ url: null, out: { error: `the gpu still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` }, arrays: {} })), gs = gw.url ? pngOf(gw.url) : Buffer.alloc(0); if (gw.url) writeFileSync(`${base}.gpu.png`, gs);
    const ga = gw.arrays || {}; writeFileSync(`${base}.gpu.arrays.json`, JSON.stringify(ga) + "\n");
    const B6921PRINT = new URL("../b6921/out/print.json", import.meta.url); let old21 = {}, old21Error = null; try { old21 = JSON.parse(readFileSync(B6921PRINT, "utf8")).w6[0].withRead.arrays; } catch (e) { old21Error = String(e).slice(0, 300); }
    const gpuRead = { seconds: (Date.now() - tg) / 1000, file: gw.url ? `${base}.gpu.png` : null, sha256: gw.url ? sha256(gs) : null, theSameBytesAsThePlain: gw.url ? sha256(gs) === ps : null, out: gw.out, arraysFile: `${base}.gpu.arrays.json`, b6921Print: B6921PRINT.pathname, b6921PrintError: old21Error,
      arrays: Object.fromEntries(Object.entries(ga).map(([n, a]) => { const s = sha256(Buffer.from(a.base64, "base64")), o = old21[n] && old21[n].sha256 ? old21[n].sha256 : null; return [n, { type: a.type, length: a.length, bytes: a.bytes, sha256: s, b6921Sha256: o, theSameAsB6921: o === null ? null : o === s }]; })) };
    { const o = gw.out || {}, p = o.point || {}, ps2 = o.pointSet || {}, t = o.texture || {}, ss = o.shapesSet || {}, A = gpuRead.arrays, sh = Object.entries(A).filter(([n]) => n.startsWith("shape "));
      console.log(`[${el()} s] the gpu still: ${gpuRead.seconds.toFixed(1)} s (${o.milliseconds} ms in the head's draw); its bytes are the plain's: ${gpuRead.theSameBytesAsThePlain}; draws of the head read ${o.draws}, more ${o.more}; the hook back ${o.theHookIsBack}; the state put back ${JSON.stringify(o.stateBack)}; GL errors ${JSON.stringify([o.errorAtTheEnd, o.errorAfterTheStateWasPutBack])}; errors ${JSON.stringify(o.errors || o.error || [])}`);
      console.log(`[${el()} s] the point buffer: location ${p.location}, size ${p.size}, FLOAT ${p.typeIsFLOAT}, normalized ${p.normalized}, stride ${p.stride}, offset ${p.offset}; ${p.bufferBytes} bytes; values other than the geometry's: ${ps2.differ} of ${ps2.set} (the geometry's ${ps2.valuesOfTheGeometry}, the buffer's ${ps2.valuesOfTheBuffer}); sha256 begins ${A.position ? A.position.sha256.slice(0, 16) : null}, b6921's the same: ${A.position ? A.position.theSameAsB6921 : null}`);
      console.log(`[${el()} s] the shapes' texture: unit ${t.unit}, size ${JSON.stringify(t.size)}, bound ${t.aTextureIsBound}; the extension given ${o.extension ? o.extension.given : null}; layers read ${t.layersRead} of ${t.layersAsked}; x, y, z other than the shapes' arrays: ${ss.differ} of ${ss.set}; w not 0: ${ss.wNot0}; shapes whose weight is not 0 handed out ${sh.length}, sha256 as b6921's print ${sh.filter(([, a]) => a.theSameAsB6921 === true).length} of ${sh.length}`); }
    const tc = Date.now(), cw = await cornerread(C.eye, C.fov).catch((e) => ({ url: null, out: { error: `the corner still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` }, arrays: {} })), cs = cw.url ? pngOf(cw.url) : Buffer.alloc(0); if (cw.url) writeFileSync(`${base}.corner.png`, cs);
    const ca = cw.arrays || {}; writeFileSync(`${base}.corner.arrays.json`, JSON.stringify(ca) + "\n");
    const cornerRead = { seconds: (Date.now() - tc) / 1000, file: cw.url ? `${base}.corner.png` : null, sha256: cw.url ? sha256(cs) : null, theSameBytesAsThePlain: cw.url ? sha256(cs) === ps : null, out: cw.out, arraysFile: `${base}.corner.arrays.json`, b6921Print: B6921PRINT.pathname, b6921PrintError: old21Error,
      arrays: Object.fromEntries(Object.entries(ca).map(([n, a]) => { const s = sha256(Buffer.from(a.base64, "base64")), o = old21[n] && old21[n].sha256 ? old21[n].sha256 : null; return [n, { type: a.type, length: a.length, bytes: a.bytes, sha256: s, b6921Sha256: o, theSameAsB6921: o === null ? null : o === s }]; })) };
    { const o = cw.out || {}, fc = o.face || {}, fset = o.faceSet || {}, t = o.take || {}, u = t.uniforms || {}, pt = t.path || {}, cset = o.cornerSet || {}, A = cornerRead.arrays;
      console.log(`[${el()} s] the corner still: ${cornerRead.seconds.toFixed(1)} s (${o.milliseconds} ms in the head's draw); its bytes are the plain's: ${cornerRead.theSameBytesAsThePlain}; draws of the head read ${o.draws}, more ${o.more}; the hook back ${o.theHookIsBack}; the state put back ${JSON.stringify(o.stateBack)}; GL errors ${JSON.stringify([o.errorAfterTheFaceList, t.errorAfterTheCopy, t.errorAfterTheDraw, t.errorAfterTheTake, o.errorAtTheEnd, o.errorAfterTheStateWasPutBack])}; errors ${JSON.stringify(o.errors || o.error || [])}`);
      console.log(`[${el()} s] the face list: ${fc.bufferBytes} bytes; entries other than the page's index array: ${fset.differ} of ${fset.set} (the page's ${fset.entriesOfThePage}, the buffer's ${fset.entriesOfTheBuffer}); sha256 begins ${A.index ? A.index.sha256.slice(0, 16) : null}, b6921's the same: ${A.index ? A.index.theSameAsB6921 : null}`);
      console.log(`[${el()} s] the corners: the read's own program: vertex text compiles ${t.vertexCompiles}, fragment text compiles ${t.fragmentCompiles}, links ${t.links}${t.vertexLog || t.fragmentLog || t.linkLog ? ` (${JSON.stringify([t.vertexLog, t.fragmentLog, t.linkLog])})` : ""}; attributes at other places ${t.attributesAtOtherPlaces}; taken ${JSON.stringify(t.taken)}; uniforms ${u.names} names, copied ${u.copied}, not copied ${JSON.stringify(u.notCopied)}; the path's read back the same ${pt.theSame} of ${pt.names}, other ${JSON.stringify(pt.other)}; corners taken ${cset.taken} of ${t.points}, finite ${cset.finite}, w over 0 ${cset.wOver0}, all zero ${cset.allZero}; sha256 begins ${A.corners ? A.corners.sha256.slice(0, 16) : null}`); }
    const back = pngOf(await still(C.eye, C.fov, 0)); writeFileSync(`${base}.back.png`, back);
    rec.w6.push({ key: `f${P.frame}_${P.cell}`, frame: P.frame, cell: P.cell, px: P.px, eye: C.eye, fovDegrees: C.fov, plain: `${base}.plain.png`, plainSha256: ps, read: got.out, depthRead, watchRead, withRead, gpuRead, cornerRead, outs, back: { file: `${base}.back.png`, sha256: sha256(back), theSameBytesAsThePlain: sha256(back) === ps } });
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
