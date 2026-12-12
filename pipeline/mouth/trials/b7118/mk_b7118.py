#!/usr/bin/env python3
# mk_b7118.py (B7118 (2), (3); WORDS_b7118.md pushed first): a maker. BY CONTENT it writes beside itself
#   idraw_b7118.mjs  from b7058/gdraw_b7058.mjs  (for (2)): old lines 687, 688, 704 changed, three head lines set in;
#   jdraw_b7118.mjs  from b7101/hdraw_b7101.mjs  (for (3)): its lines 691, 707, 710 changed, three head lines set in;
#   chain2_b7118.sh, chain3_b7118.sh from b7101/chain_b7101.sh: the names, the folders, the head words.
# It starts no page and reads no number.
# Its first two runs (out/mk_1.out, out/mk_2.out) ended at its own assert, exit 1, nothing written: the assert asked that the word "lifted" not
# stand in the old drawer, and it stands there once; the second run was of the same file, my hand edit having died. The page ask is now named
# liftStill5, and the second read's names dd7 and bb7. Nothing else changed.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
def make(old_path, old_name, new_name, edits, head, new_words):
    src = open(old_path, encoding="utf-8").read(); L = src.split("\n")
    for w in new_words: assert w not in src, w
    for no, a, b in edits:
        i = no - 1; assert L[i].count(a) == 1, (no, a, L[i].count(a)); L[i] = L[i].replace(a, b)
    changed = [i + 1 for i, (a, b) in enumerate(zip(src.split("\n"), L)) if a != b]; assert changed == sorted({no for no, _, _ in edits}), changed
    assert L[0].startswith("#!"); out = "\n".join([L[0]] + head.split("\n") + L[1:]); open(os.path.join(here, new_name), "w", encoding="utf-8").write(out)
    print(f"{new_name}: {out.count(chr(10)) + 1} lines ({len(L)} of {old_name}, sha256 {sha(src)}; its lines changed {changed}, {len(head.split(chr(10)))} head lines more), sha256 {sha(out)}")
# ---- (2): the lift still ----
LIFT = ('const liftStill5 = (eye, fov) => page.evaluate(({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, g = head.geometry, key = Object.keys(g.attributes).find((n) => /^_?part$/i.test(n)), pa = g.attributes[key], ca = g.attributes.color; '
    'if (!pa || !ca || ca.isInterleavedBufferAttribute || !ca.array) return { url: null, error: "the head\'s geometry holds no part attribute or no plain colour attribute", attributes: Object.keys(g.attributes) }; '
    'for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; } '
    'const n = ca.itemSize, old = ca.array.slice(), seen = { 4: {}, 5: {} }; let from = -1, set = 0, url = null, error = null; '
    'for (let i = 0; i < pa.count; i++) { const p = Math.round(pa.getX(i)); if (p === 4 || p === 5) { const c = Array.from(old.subarray(n * i, n * i + n)).join(" "); seen[p][c] = (seen[p][c] || 0) + 1; if (p === 4 && from < 0) from = i; } } '
    'if (from < 0) return { url: null, error: "no point of part 4" }; const to = Array.from(old.subarray(n * from, n * from + n)); '
    'try { for (let i = 0; i < pa.count; i++) if (Math.round(pa.getX(i)) === 5) { for (let j = 0; j < n; j++) ca.array[n * i + j] = to[j]; set += 1; } ca.needsUpdate = true; window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } '
    'catch (e) { error = String(e && e.stack ? e.stack : e).slice(0, 400); } finally { ca.array.set(old); ca.needsUpdate = true; } '
    'let same = true; for (let i = 0; i < old.length; i++) if (ca.array[i] !== old[i]) { same = false; break; } '
    'return { url, error, colourAttribute: { itemSize: n, normalized: ca.normalized, array: ca.array.constructor.name, count: ca.count }, coloursOfPart4: seen[4], coloursOfPart5: seen[5], setTo: to, fromPoint: from, pointsSet: set, theColourIsBack: same }; }, { eye, aim: rec.setup.aim, fov });')
STILL = ('{ const lw = await liftStill5(C.eye, C.fov).catch((e) => ({ url: null, error: `the lift still\'s ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` })), what = "the lift still: part 5\'s points take the colour of the first point of part 4 in the page\'s own colour array, for this still alone"; '
    'if (!lw.url) outs.push({ what, part: null, tri: null, file: null, ...lw }); else { const b = pngOf(lw.url), file = `${base}.lift5.png`; writeFileSync(file, b); delete lw.url; outs.push({ what, part: null, tri: null, file, sha256: sha256(b), theSameBytesAsThePlain: sha256(b) === ps, ...lw }); } '
    'console.log(`[${el()} s] the lift still: points set ${lw.pointsSet}; the colour back ${lw.theColourIsBack}; error ${lw.error || "none"}`); }')
make(os.path.join(here, "..", "b7058", "gdraw_b7058.mjs"), "gdraw_b7058.mjs", "idraw_b7118.mjs", [
    (687, "  const PLAN = [", "  " + LIFT + " const PLAN = ["),
    (688, '{ frame: 46, cell: "c3_seat_l20", px: [[497, 527], [528, 556]], parts: [], tris: [], readtris:', '{ frame: 46, cell: "c1_seat", px: [[498, 531], [579, 532]], parts: [], tris: [], readtris:'),
    (704, "    const tr = Date.now(), dr = await depthread(C.eye, C.fov, P.px).catch(", "    " + STILL + " const tr = Date.now(), dr = await depthread(C.eye, C.fov, P.px).catch("),
], """// idraw_b7118.mjs (B7118 (2); WORDS_b7118.md pushed first): gdraw_b7058.mjs, its lines as they stood, written by mk_b7118.py, with this alone:
//   the plan is frame 46, c1_seat, px (498, 531) and (579, 532); ONE still more, the lift still (part 5's points take part 4's first point's colour
//   in the page's own colour array for that still alone; the old array put back after; `theColourIsBack`). 3 old lines changed: 687, 688, 704.""", ("liftStill5", "lift5", "theColourIsBack"))
# ---- (3): the depth read three times ----
MORE = ('for (const lst of P.reads.slice(1)) { const dd7 = await depthread(C.eye, C.fov, P.px, lst).catch((e) => ({ url: null, out: { error: `the read still\'s ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), bb7 = dd7.url ? pngOf(dd7.url) : null; '
    'outs.push({ what: `the depth read again: faces [${lst}] left out of the head\'s list at its still`, part: null, tri: null, file: null, leftOutOfTheRead: lst, sha256: bb7 ? sha256(bb7) : null, theSameBytesAsThePlain: bb7 ? sha256(bb7) === ps : null, out: dd7.out }); '
    'console.log(`[${el()} s] the depth read again, [${lst}] left out: the list back ${dd7.out.theListIsBack}; error ${dd7.out.error || dd7.out.restoreError || "none"}`); }')
make(os.path.join(here, "..", "b7101", "hdraw_b7101.mjs"), "hdraw_b7101.mjs", "jdraw_b7118.mjs", [
    (691, '{ frame: 46, cell: "c3_seat_l20", px: [[497, 527], [528, 556]], parts: [], tris: [8765], readtris: [8765, 11358, 1535, 3985, 1559] },', '{ frame: 20, cell: "c1_seat", px: [[472, 535]], parts: [], tris: [9586, 9690], reads: [[9586], [9690], []], readtris: [1545, 3988, 1553, 3995, 4055] },'),
    (707, "dr = await depthread(C.eye, C.fov, P.px, P.tris).catch(", "dr = await depthread(C.eye, C.fov, P.px, P.reads[0]).catch("),
    (710, "    const tw = Date.now(), wr = await watch(C.eye, C.fov, P.px).catch(", "    " + MORE + " const tw = Date.now(), wr = await watch(C.eye, C.fov, P.px).catch("),
], """// jdraw_b7118.mjs (B7118 (3); WORDS_b7118.md pushed first): hdraw_b7101.mjs, its lines as they stood, written by mk_b7118.py, with this alone:
//   the plan is frame 20, c1_seat, px (472, 535); two colour stills (face 9586 alone out, face 9690 alone out); the depth read made three times:
//   with [9586] left out of the head's list at its still, with [9690], with none (the last two under `outs`). 3 of its lines changed: 691, 707, 710.""", ("P.reads", "leftOutOfTheRead", "dd7", "bb7"))
# ---- the chains ----
ch0 = open(os.path.join(here, "..", "b7101", "chain_b7101.sh"), encoding="utf-8").read(); n0 = ch0.count("\n")
for name, S, D, words in (("chain2_b7118.sh", "/dev/shm/mi/b7118", "idraw_b7118.mjs", "B7118 (2): chain_b7101.sh by content, written by mk_b7118.py: names, folders; the plan is frame 46, c1, px (498, 531) and (579, 532), with ONE lift still (part 5's point colour set to part 4's for that still alone, put back after), where the words below say c3, frame 20, C8, face 8765 or 7 stills; no list is changed; forecast 264 to 285 s;"),
                          ("chain3_b7118.sh", "/dev/shm/mi/b7118c", "jdraw_b7118.mjs", "B7118 (3): chain_b7101.sh by content, written by mk_b7118.py: names, folders; the plan is frame 20, c1, px (472, 535), faces 9586 and 9690 left out in turn at two colour stills and at the depth read's still, the depth read made three times, where the words below say c3, frame 46, C8, face 8765 or 7 stills; forecast 264 to 290 s;")):
    ch = rep(ch0, "pipeline/mouth/trials/b7101 pipeline/mouth/trials/b7058 pipeline/mouth/trials/b7019", "pipeline/mouth/trials/b7118 pipeline/mouth/trials/b7101 pipeline/mouth/trials/b7058 pipeline/mouth/trials/b7019", 1)
    ch = rep(ch, "S=/dev/shm/mi/b7101;", f"S={S};", 1); ch = rep(ch, "T=$W/pipeline/mouth/trials/b7101;", "T=$W/pipeline/mouth/trials/b7118;", 1); ch = rep(ch, "D=$T/hdraw_b7101.mjs", f"D=$T/{D}", 1)
    ch = rep(ch, "# chain_b7101.sh <ps|check|draw> (B7101 (1), C13; WORDS_C13_b7101.md pushed first; chain_b7058.sh by content, written by mk_hdraw_b7101.py: names, folders;", f"# {name} <ps|check|draw> (WORDS_b7118.md pushed first; {words} before it the words of chain_b7101.sh stand:", 1)
    ch = ch.replace("hdraw_b7101.mjs", D).replace("$T/chain_b7101.sh", f"$T/{name}").replace("/dev/shm/mi/b7101/stage_d_", f"{S}/stage_d_")
    assert ch.count("\n") == n0 and "/dev/shm/mi/b7101" not in ch and "hdraw_b7101.mjs" not in ch and ch.count(f"$T/{name}") >= 2 and "BOUND=360" in ch and f"O=$S/draw;" in ch
    open(os.path.join(here, name), "w", encoding="utf-8").write(ch); print(f"{name}: {n0} lines, sha256 {sha(ch)}; S {S}; the drawer {D}; the places where b7101 is still named: {ch.count('b7101')}")
