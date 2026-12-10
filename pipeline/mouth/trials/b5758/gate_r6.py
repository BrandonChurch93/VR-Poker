#!/usr/bin/env python3
"""gate_r6.py (b5758/BARS_r6.md (U0), pushed before this tool): the gate by files of the ONE rough trial. b5718/gate_p6.py with the file (the carried rough
ad91a0d7 for film VT101f), the pose's two files (rough for film), the rows (10 for 8), the ladder (0.5 to 3.0 mm for 0.25 to 1.00) and the gate's own words
changed as BARS_r6.md has them: the base's own counts first; one least amount for each side; then the two amounts together against (a), (b), (c).
A side is told by the px's x: x of 650 or more is patch 1's side (rows 6092, 6096, 6097, 6100, 6101), under 650 patch 2's (6052, 6053, 6056, 6057, 6061);
the two patches stand at x 722..737 and x 572..581. No file is written; the rows are moved in memory only. One process; no draw."""
import sys, os, io, math, re, contextlib, hashlib, numpy as np
from scipy import ndimage as ndi
HERE_R6 = os.path.dirname(os.path.abspath(__file__)); P2 = f"{HERE_R6}/../b5700"; src = open(f"{P2}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2)); exec(src[:src.index("STILLS = (")])
BASE_R6 = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; assert hashlib.sha256(open(BASE_R6, "rb").read()).hexdigest().startswith("ad91a0d7e99d875f"), "not the carried rough"
SIDE1 = [6092, 6096, 6097, 6100, 6101]; SIDE2 = [6052, 6053, 6056, 6057, 6061]; ROWS_R6 = np.array(SIDE1 + SIDE2); LADDER = (0.5, 1.0, 1.5, 2.0, 2.5, 3.0); XM = 650
S = 4; CE = np.array([((i + 0.5) / S, (j + 0.5) / S) for j in range(S) for i in range(S)]); E8 = np.ones((3, 3), bool)
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
KEY = 'h = g["head"]\n'; assert SRC.count(KEY) == 1 and HEAD.count(KEY) == 1; PATCH = 'h = g["head"]; h["P"][MOVE_ROWS] += MOVE_STEP\n'
g0 = M.load(BASE_R6); j = g0["json"]; at = [x for x in j["meshes"] if x.get("name") == "head"][0]["primitives"][0]["attributes"]; NRM = g0["acc"](at["NORMAL"]).astype(float)[ROWS_R6]; NRM /= np.linalg.norm(NRM, axis=1, keepdims=True); P0 = g0["head"]["P"]; a = j["accessors"][at["POSITION"]]
same = [int(((np.abs(P0 - P0[q]).max(1) < 1e-7).sum()) - 1) for q in ROWS_R6]; tri = g0["head"]["T"]; held = np.isin(tri, ROWS_R6).any(1); part = g0["head"]["part"]
print("gate_r6.py (b5758/BARS_r6.md (U0)): the carried rough ad91a0d7 read; the 10 rows moved in memory only; no file written")
print(f"   the 10 rows: {ROWS_R6.tolist()}; part numbers {sorted(set(part[ROWS_R6].tolist()))} (gums 4); rest places mm: " + "; ".join("[" + ", ".join(f"{c * 1000:+.2f}" for c in P0[q]) + "]" for q in ROWS_R6))
print("   their stored normals: " + "; ".join("[" + ", ".join(f"{c:+.3f}" for c in n) + "]" for n in NRM))
print(f"   beside: other rows at the same rest place as a moved row (within 0.0001 mm), row by row: {same}; triangles that hold a moved row: {int(held.sum())}, by the part of their first row: {dict(zip(*[x.tolist() for x in np.unique(part[tri[held][:, 0]], return_counts=True)]))}; POSITION is componentType {a['componentType']}, least {a['min']}, greatest {a['max']}")
assert sorted(set(part[ROWS_R6].tolist())) == [4], "a row is not a gums row"
def pose(p, step, full=False):
    n = {"MOVE_ROWS": ROWS_R6, "MOVE_STEP": step}; sys.argv = ["bar4s.py", "moved", BASE_R6, f"{VH}/page_weights.{'laugh' if p == 'laugh' else 'rest'}.rough.placed.json", f"{LIT}/shares_cull/{p}.rough.fitted.npz"] + (["asthestill"] if p == "laugh" else [])
    if not full: exec(HEAD.replace(KEY, PATCH), n); return n
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf): exec(SRC.replace(KEY, PATCH), n)
    return buf.getvalue()
def p6(p, step):
    n = pose(p, step); T, kind, Z, v, r, u = n["T"], n["kind"], n["Z"], n["v"], n["r"], n["u"]; t = math.tan(math.radians(13.3 / 2)); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720
    globals()["T"] = T; globals()["Z"] = Z; x0, y0, x1, y1 = 300, 330, 980, 719; tid, zf = lay(X, Y, x0, y0, x1 - x0 + 1, y1 - y0 + 1, CE); K = np.where(tid >= 0, kind[np.where(tid >= 0, tid, 0)], -1); low = (K == 3).any(0); lab, ng = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]
    main = 1 + int(sz.argmax()) if ng else 0; stray = low & (lab != main); xs = np.arange(x0, x1 + 1)[None, :]; return int(stray.sum()), int(low.sum()), ng, tid, K, stray, int((stray & (xs >= XM)).sum()), int((stray & (xs < XM)).sum())
def where(stray): lab, n = ndi.label(stray, structure=E8); return "; ".join(f"{len(ys)} px at x {300 + xs.min()}..{300 + xs.max()}, y {330 + ys.min()}..{330 + ys.max()}" for q in range(1, n + 1) for ys, xs in [np.where(lab == q)]) or "none"
def bar4(p, step):
    out = pose(p, step, full=True); lines = [l for l in out.split("\n") if re.match(r"\s+(THROUGH:|PAST BACK:|at the seat's own size)", l)]; nums = [int(q) for l in lines for q in re.findall(r"(?:on|area on) (\d+) px", l)]
    assert len(lines) == 3 and len(nums) == 4, (lines, nums); return nums, lines, out
POSES = (("wide", "the widest speech"), ("laugh", "the laugh's peak")); Z0 = np.zeros((len(ROWS_R6), 3))
base = {p: p6(p, Z0) for p, _ in POSES}; b4 = {p: bar4(p, Z0) for p, _ in POSES}
for p, nm in POSES:
    print(f"   THE BASE as it stands, {nm}, close: px apart from the row {base[p][0]} ({base[p][1]} px with a cell of the lower teeth in {base[p][2]} groups); patch 1's side {base[p][6]}, patch 2's side {base[p][7]}; where: {where(base[p][5])}")
    if base[p][0]: tr = np.unique(base[p][3][(base[p][4] == 3) & base[p][5][None]]); print(f"       the lower-teeth triangles of those px: {tr.tolist()}")
    for l in b4[p][1]: print(f"   THE BASE, bar 4, {nm}: " + l.strip()[:230])
    print(f"       so the base's four counts, {nm}: THROUGH {b4[p][0][0]}, PAST BACK {b4[p][0][1]}, at the seat's size {b4[p][0][2]} and {b4[p][0][3]}")
least = {1: None, 2: None}
for amt in LADDER:
    step = NRM * amt / 1000.0; c, lw, ng, tid, K, stray, s1, s2 = p6("wide", step); print(f"==== the ladder, {amt:.1f} mm along each row's own normal (all 10 rows), the widest speech close: px apart from the row {c}: patch 1's side {s1}, patch 2's side {s2}; where: {where(stray)}")
    if s1 == 0 and least[1] is None: least[1] = amt
    if s2 == 0 and least[2] is None: least[2] = amt
print(f"   each side's least amount of {LADDER}: patch 1's side {least[1]}, patch 2's side {least[2]}")
if least[1] is None or least[2] is None: print("gate_r6.py: (U0) DOES NOT HOLD: a side reads 0 px at no amount of the six: NO BUILD"); sys.exit(8)
amts = np.array([least[1]] * len(SIDE1) + [least[2]] * len(SIDE2)); step = NRM * amts[:, None] / 1000.0; ok = True
print(f"==== the two amounts together: patch 1's five rows {least[1]:.1f} mm, patch 2's five rows {least[2]:.1f} mm")
for p, nm in POSES:
    c, lw, ng, tid, K, stray, s1, s2 = p6(p, step); b = base[p]; ch = (tid != b[3]).any(0); kch = (K != b[4]).any(0); lab, n = ndi.label(ch, structure=E8)
    good = (c == 0) if p == "wide" else (c <= b[0]); ok &= good
    print(f"   ({'a' if p == 'wide' else 'b'}) {nm}, close: px apart from the row {c} (the base {b[0]}; {'0 asked' if p == 'wide' else 'no more than the base asked'}): {'holds' if good else 'DOES NOT HOLD'}; where: {where(stray)}")
    print(f"       beside: px with a cell whose nearest triangle changed {int(ch.sum())}, whose part changed {int(kch.sum())}, in {n} lumps: " + "; ".join(f"{len(ys)} px at x {300 + xs.min()}..{300 + xs.max()}, y {330 + ys.min()}..{330 + ys.max()}" for q in sorted(range(1, n + 1), key=lambda q: -(lab == q).sum())[:6] for ys, xs in [np.where(lab == q)]) + "; cells by part, before -> after: " + "; ".join(f"{KN[x] if x >= 0 else 'nothing'} -> {KN[y] if y >= 0 else 'nothing'} {int(((b[4] == x) & (K == y)).sum())}" for x in range(-1, 8) for y in range(-1, 8) if x != y and ((b[4] == x) & (K == y)).any()))
    nums, lines, out = bar4(p, step); g4 = all(x <= y for x, y in zip(nums, b4[p][0])); ok &= g4
    for l in lines: print(f"   (c) {nm}: " + l.strip()[:230])
    print(f"       (c) {nm}: the four counts {nums} against the base's {b4[p][0]} (none greater asked): {'holds' if g4 else 'DOES NOT HOLD'}")
print(f"gate_r6.py: (U0) {'HOLDS' if ok else 'DOES NOT HOLD: NO BUILD'}: patch 1's side {least[1]:.1f} mm, patch 2's side {least[2]:.1f} mm"); sys.exit(0 if ok else 8)
