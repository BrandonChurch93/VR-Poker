#!/usr/bin/env python3
# mk_b7138.py (B7138 (2); WORDS_b7138.md pushed first): a maker. BY CONTENT it writes beside itself kdraw_b7138.mjs from b7118/jdraw_b7118.mjs
# (its lines 693, 694, 710, 713 changed, three head lines set in) and chain_b7138.sh from b7118/chain3_b7118.sh (names, folders, head words).
# It starts no page and reads no number.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]; OLD = os.path.join(here, "..", "b7118")
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
src = open(os.path.join(OLD, "jdraw_b7118.mjs"), encoding="utf-8").read(); L = src.split("\n")
for w in ("listOf7", "listRead"): assert w not in src, w
LISTOF = ('const listOf7 = () => page.evaluate(() => { const g = window.__b6374.head.geometry, ix = g.index, a = ix ? ix.array : null; if (!a) return { error: "the head\'s geometry holds no index" }; '
    'let h = 2166136261, s = 0; for (let i = 0; i < a.length; i++) { h = Math.imul(h ^ a[i], 16777619) >>> 0; s += a[i]; } return { count: ix.count, triangles: ix.count / 3, entries: a.length, sum: s, fnv: h, array: a.constructor.name }; });')
push = lambda what: 'outs.push({ what: ' + what + ', part: null, tri: null, file: null, listRead: await listOf7() });'
edits = [
    (693, "  const PLAN = [", "  " + LISTOF + " const PLAN = ["),
    (694, "tris: [9586, 9690], reads: [[9586], [9690], []],", "tris: [], reads: [[9586, 9690], []],"),
    (710, "    const tr = Date.now(), dr = await depthread(C.eye, C.fov, P.px, P.reads[0]).catch(", "    " + push('"the head\'s list read before the depth reads"') + " const tr = Date.now(), dr = await depthread(C.eye, C.fov, P.px, P.reads[0]).catch("),
    (713, "    for (const lst of P.reads.slice(1)) {", "    " + push('"the head\'s list read back after the first depth read"') + " for (const lst of P.reads.slice(1)) {"),
    (713, "console.log(`[${el()} s] the depth read again,", push('`the head\'s list read back after the depth read with [${lst}] left out`') + " console.log(`[${el()} s] the depth read again,"),
]
for no, a, b in edits:
    i = no - 1; assert L[i].count(a) == 1, (no, a, L[i].count(a)); L[i] = L[i].replace(a, b)
changed = [i + 1 for i, (a, b) in enumerate(zip(src.split("\n"), L)) if a != b]; assert changed == [693, 694, 710, 713], changed
HEAD = """// kdraw_b7138.mjs (B7138 (2); WORDS_b7138.md pushed first): jdraw_b7118.mjs, its lines as they stood, written by mk_b7138.py, with this alone:
//   the plan is frame 20, c1_seat, px (472, 535); no colour still of one face; the depth read made twice: with [9586, 9690] left out together at its
//   still (kept as the read still), then with none; the head's list read back (count, sum, fnv) before and after each. 4 of its lines changed: 693, 694, 710, 713."""
out = "\n".join([L[0]] + HEAD.split("\n") + L[1:]); open(os.path.join(here, "kdraw_b7138.mjs"), "w", encoding="utf-8").write(out)
print(f"kdraw_b7138.mjs: {out.count(chr(10)) + 1} lines ({len(L)} of jdraw_b7118.mjs, sha256 {sha(src)}; its lines changed {changed}, 3 head lines more), sha256 {sha(out)}")
ch = open(os.path.join(OLD, "chain3_b7118.sh"), encoding="utf-8").read(); n0 = ch.count("\n")
ch = rep(ch, "pipeline/mouth/trials/b7118 pipeline/mouth/trials/b7101", "pipeline/mouth/trials/b7138 pipeline/mouth/trials/b7118 pipeline/mouth/trials/b7101", 1)
ch = rep(ch, "S=/dev/shm/mi/b7118c;", "S=/dev/shm/mi/b7138;", 1); ch = rep(ch, "T=$W/pipeline/mouth/trials/b7118;", "T=$W/pipeline/mouth/trials/b7138;", 1); ch = rep(ch, "D=$T/jdraw_b7118.mjs", "D=$T/kdraw_b7138.mjs", 1)
ch = rep(ch, "# chain3_b7118.sh <ps|check|draw> (WORDS_b7118.md pushed first;", "# chain_b7138.sh <ps|check|draw> (WORDS_b7138.md pushed first; B7138 (2): chain3_b7118.sh by content, written by mk_b7138.py: names, folders; the plan is frame 20, c1, px (472, 535), faces 9586 and 9690 left out TOGETHER at the depth read's still, then none, no colour still of one face, the list read back; forecast 264 to 290 s; before it the words of chain3_b7118.sh stand:", 1)
ch = ch.replace("jdraw_b7118.mjs", "kdraw_b7138.mjs").replace("$T/chain3_b7118.sh", "$T/chain_b7138.sh").replace("/dev/shm/mi/b7118c/stage_d_", "/dev/shm/mi/b7138/stage_d_")
assert ch.count("\n") == n0 and "/dev/shm/mi/b7118c" not in ch and "jdraw_b7118.mjs" not in ch and ch.count("$T/chain_b7138.sh") >= 2 and "BOUND=360" in ch and "O=$S/draw;" in ch
open(os.path.join(here, "chain_b7138.sh"), "w", encoding="utf-8").write(ch); print(f"chain_b7138.sh: {n0} lines, sha256 {sha(ch)}; the places where b7118 is still named: {ch.count('b7118')}")
