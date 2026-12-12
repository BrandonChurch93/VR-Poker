#!/usr/bin/env python3
# mk_hdraw_b7101.py (B7101 (1), C13; WORDS_C13_b7101.md pushed first): a maker. It writes hdraw_b7101.mjs and chain_b7101.sh beside itself from
# b7058's pushed drawer and chain, BY CONTENT: every old line is taken from the pushed file; 4 lines of the drawer are changed (old lines 266, 396,
# 688, 704), three head lines are set in; in the chain the names, the folders and the words. It starts no page and reads no number.
# Its first run (out/mk_1.out) ended at its own last assert, exit 1, the drawer written and no chain: the assert asked that the chain not name
# "gdraw_b7058" at all, and the chain's head words name the old maker mk_gdraw_b7058.py. That assert now asks for "gdraw_b7058.mjs". Nothing else changed.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b7058")
src = open(os.path.join(OLD, "gdraw_b7058.mjs"), encoding="utf-8").read(); L = src.split("\n")
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
def line(old_no, a, b):
    i = old_no - 1; assert L[i].count(a) == 1, (old_no, a, L[i].count(a)); L[i] = L[i].replace(a, b); return i
assert L[0].startswith("#!") and L[1].startswith("// gdraw_b7058.mjs")
# 688: the plan
line(688, 'px: [[497, 527], [528, 556]], parts: [], tris: [], readtris:', 'px: [[497, 527], [528, 556]], parts: [], tris: [8765], readtris:')
assert L[686].strip() == "const PLAN = [" and L[688].strip() == "];", (L[686], L[688])
# 704: the depth read's ask is given the plan's tris
line(704, "dr = await depthread(C.eye, C.fov, P.px).catch(", "dr = await depthread(C.eye, C.fov, P.px, P.tris).catch(")
# 266: the depth read takes the list; it rides in the field pxs of the page ask (line 397 stands); the kept list is made the way of lines 258 to 260
line(266, "const depthread = (eye, fov, pxs) => page.evaluate(({ eye, aim, fov, pxs }) => {", "const depthread = (eye, fov, px13, drop13, pxs = [px13, drop13 || []]) => page.evaluate(({ eye, aim, fov, pxs: [pxs, drop13] }) => {")
line(266, "out = { drawsOfTheHead: 0 };", "out = { drawsOfTheHead: 0 }; const g13 = head.geometry, old13 = g13.index, set13 = new Set(drop13), keep13 = []; let left13 = 0; if (old13 && set13.size) for (let t = 0; 3 * t + 2 < old13.count; t++) { const a = old13.getX(3 * t), b = old13.getX(3 * t + 1), c = old13.getX(3 * t + 2); if (set13.has(t)) left13 += 1; else keep13.push(a, b, c); } out.leftOut = left13; out.kept = keep13.length / 3; out.trianglesOfTheList = old13 ? old13.count / 3 : null;")
# 396: the kept list set before the read's still, the page's own index object put back after it
line(396, 'let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } finally { head.onAfterRender = a0; }', 'let url = null; try { if (left13) g13.setIndex(keep13); out.theListWasSet = g13.index !== old13; window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } finally { g13.index = old13; head.onAfterRender = a0; } out.theListIsBack = g13.index === old13;')
for w in ("g13", "old13", "keep13", "left13", "drop13", "set13", "px13"): assert w not in src, w
HEAD = """// hdraw_b7101.mjs (B7101 (1), C13; WORDS_C13_b7101.md pushed first): gdraw_b7058.mjs, its lines as they stood, written by mk_hdraw_b7101.py, with this alone:
//   the plan's tris is [8765]; the depth read is given that list and its own still is drawn with face 8765 left out of the head's list (setIndex of a
//   new array; the page's own index object put back after; `theListIsBack` under the depth read's out). 4 old lines changed: 266, 396, 688, 704."""
out = "\n".join([L[0]] + HEAD.split("\n") + L[1:]); open(os.path.join(here, "hdraw_b7101.mjs"), "w", encoding="utf-8").write(out)
changed = [i + 1 for i, (a, b) in enumerate(zip(src.split("\n"), L)) if a != b]; assert changed == [266, 396, 688, 704], changed
ch = open(os.path.join(OLD, "chain_b7058.sh"), encoding="utf-8").read(); n0 = ch.count("\n")
ch = rep(ch, "pipeline/mouth/trials/b7058 pipeline/mouth/trials/b7019", "pipeline/mouth/trials/b7101 pipeline/mouth/trials/b7058 pipeline/mouth/trials/b7019", 1)
ch = rep(ch, "S=/dev/shm/mi/b7058;", "S=/dev/shm/mi/b7101;", 1); ch = rep(ch, "T=$W/pipeline/mouth/trials/b7058;", "T=$W/pipeline/mouth/trials/b7101;", 1); ch = rep(ch, "D=$T/gdraw_b7058.mjs", "D=$T/hdraw_b7101.mjs", 1)
ch = rep(ch, "# chain_b7058.sh <ps|check|draw> (B7058 (2), C8; WORDS_C8_b7058.md pushed first;", "# chain_b7101.sh <ps|check|draw> (B7101 (1), C13; WORDS_C13_b7101.md pushed first; chain_b7058.sh by content, written by mk_hdraw_b7101.py: names, folders; face 8765 is left out of the head's list at one colour still and at the depth read's still, where the words below say no list is changed; forecast 270 s;", 1)
ch = ch.replace("gdraw_b7058.mjs", "hdraw_b7101.mjs").replace("$T/chain_b7058.sh", "$T/chain_b7101.sh").replace("/dev/shm/mi/b7058/stage_d_", "/dev/shm/mi/b7101/stage_d_")
assert ch.count("\n") == n0 and "/dev/shm/mi/b7058" not in ch and "gdraw_b7058.mjs" not in ch and ch.count("$T/chain_b7101.sh") >= 2 and "BOUND=360" in ch
open(os.path.join(here, "chain_b7101.sh"), "w", encoding="utf-8").write(ch)
sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]
print(f"hdraw_b7101.mjs: {out.count(chr(10)) + 1} lines ({len(L)} of gdraw_b7058.mjs, sha256 {sha(src)}; old lines changed {changed}, 3 head lines more), sha256 {sha(out)}")
print(f"chain_b7101.sh: {n0} lines, sha256 {sha(ch)}; the places where b7058 is still named: {ch.count('b7058')}")
