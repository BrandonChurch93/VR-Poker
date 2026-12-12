#!/usr/bin/env python3
# mk_gdraw_b7058.py (B7058 (2); WORDS_C8_b7058.md pushed first): a maker. It writes gdraw_b7058.mjs and chain_b7058.sh beside itself from
# b7019's pushed drawer and chain, BY CONTENT: every old line is taken from the pushed file; ONE line of the drawer is changed (the plan),
# three head lines are set in; in the chain the names, the folders, the bound and the words. It starts no page and reads no number.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b7019")
src = open(os.path.join(OLD, "fdraw_b7019.mjs"), encoding="utf-8").read(); L = src.split("\n")
old = '    { frame: 20, cell: "c1_seat", px: [[472, 535]], parts: [], tris: [], readtris: [1545, 3988, 1553, 3995, 4055] },'
new = '    { frame: 46, cell: "c3_seat_l20", px: [[497, 527], [528, 556]], parts: [], tris: [], readtris: [8765, 11358, 1535, 3985, 1559] },'
hit = [i for i, l in enumerate(L) if l == old]; assert len(hit) == 1, hit; i = hit[0]; assert L[i - 1].strip() == "const PLAN = [" and L[i + 1].strip() == "];", (L[i - 1], L[i + 1])
assert L[0].startswith("#!") and L[1].startswith("// fdraw_b7019.mjs")
HEAD = """// gdraw_b7058.mjs (B7058 (2), C8; WORDS_C8_b7058.md pushed first): fdraw_b7019.mjs, its lines as they stood, written by mk_gdraw_b7058.py, with this alone:
//   the plan is ONE cell: frame 46, c3_seat_l20, the px (497, 527) and (528, 556); no part and no triangle left out. Where the words below say
//   frame 20, c1 or (472, 535), read this plan. The words of fdraw_b7019.mjs follow as they stood:"""
out = "\n".join([L[0]] + HEAD.split("\n") + L[1:i] + [new] + L[i + 1:]); open(os.path.join(here, "gdraw_b7058.mjs"), "w", encoding="utf-8").write(out)
ch = open(os.path.join(OLD, "chain_b7019.sh"), encoding="utf-8").read(); n0 = ch.count("\n")
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
ch = rep(ch, "BOUND=330", "BOUND=360", 1)
ch = rep(ch, "pipeline/mouth/trials/b7019 pipeline/mouth/trials/b6984", "pipeline/mouth/trials/b7058 pipeline/mouth/trials/b7019 pipeline/mouth/trials/b6984", 1)
ch = rep(ch, "Forecast 272 s; ended from outside at 330 s by the wall (1.21", "Forecast 290 s; ended from outside at 360 s by the wall (1.24", 1)
ch = rep(ch, "# chain_b7019.sh <ps|check|draw> (B7019 (2); WORDS_b7019.md pushed first). chain_b6984.sh, its lines as they stood, written by mk_fdraw_b7019.py,", "# chain_b7058.sh <ps|check|draw> (B7058 (2), C8; WORDS_C8_b7058.md pushed first; the plan is frame 46, c3, px (497, 527) and (528, 556), where the words below say frame 20, c1). chain_b7019.sh, its lines as they stood, written by mk_gdraw_b7058.py,", 1)
ch = rep(ch, "before the page run of B7019 (2), the stored depth at (472, 535), frame 20, c1,", "before the page run of B7058 (2), C8, the stored depth at (497, 527) and (528, 556), frame 46, c3,", 1)
ch = rep(ch, "S=/dev/shm/mi/b7019;", "S=/dev/shm/mi/b7058;", 1); ch = rep(ch, "T=$W/pipeline/mouth/trials/b7019;", "T=$W/pipeline/mouth/trials/b7058;", 1); ch = rep(ch, "D=$T/fdraw_b7019.mjs", "D=$T/gdraw_b7058.mjs", 1)
ch = ch.replace("fdraw_b7019.mjs", "gdraw_b7058.mjs").replace("$T/chain_b7019.sh", "$T/chain_b7058.sh").replace("/dev/shm/mi/b7019/stage_d_", "/dev/shm/mi/b7058/stage_d_").replace("times the forecast, B7019 (2));", "times the forecast, B7058 (2));")
assert ch.count("\n") == n0 and "/dev/shm/mi/b7019" not in ch and "fdraw_b7019" not in ch and ch.count("$T/chain_b7058.sh") >= 2
open(os.path.join(here, "chain_b7058.sh"), "w", encoding="utf-8").write(ch)
sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]
print(f"gdraw_b7058.mjs: {out.count(chr(10)) + 1} lines ({len(L)} of fdraw_b7019.mjs, sha256 {sha(src)}; 1 line changed at line {i + 1} of the old, 3 head lines more), sha256 {sha(out)}")
print(f"chain_b7058.sh: {n0} lines, sha256 {sha(ch)}; the places where b7019 is still named: {ch.count('b7019')}")
