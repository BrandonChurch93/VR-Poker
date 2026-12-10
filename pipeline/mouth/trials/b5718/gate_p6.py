#!/usr/bin/env python3
"""gate_p6.py: gate (Q0) of b5711/BARS_p6.md (d3cffcd4), by the lead's B5718 (2). By files alone: no build, no draw, no file written or changed.
The carried film VT101f 80d6a64d is read; in memory the rest place of the 8 gums rows is moved outward along each row's own stored normal by one amount
(0.25, 0.50, 0.75, 1.00 mm, each tried from the file as it stands); then
  (i)  the lay's own count of (P6) at the widest speech close and the laugh's peak close (p6depth.py's count, pale2.py's lay, 16 cells a px);
  (ii) bar4s.py itself, word for word, run on the moved places: THROUGH and PAST BACK, both poses, close and at the seat's size.
The gate HOLDS at an amount when (i) reads 0 px and 0 px and every count of (ii) reads 0 px. The amount of the trial is the least that holds.
Beside, no rule: rows at a moved row's rest place that are not moved (a seam would open there); px whose lay changes, and where.
ONE MEND before any number was read: the first run stopped at line 14 (NameError: M; gate_p6.first.out): mouth_read is imported inside bar4s.py's own
namespace, not here. The one line added: the import below. Nothing else changed.
A SECOND MEND, of the same kind, before any number of the gate was read: the second run printed the file facts and stopped in the lay (IndexError;
gate_p6.second.out): pale2.py's lay reads the depths Z by name from this file's names, and they still held the rough file's. The one change: Z is
handed to it beside T. No count, no rule, no amount changed."""
import sys, os, io, math, re, contextlib, numpy as np
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); P2 = f"{HERE}/../b5700"; src = open(f"{P2}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2)); exec(src[:src.index("STILLS = (")])
V101 = "/dev/shm/mi/vt101/VT101f/vince-head.film.glb"; ROWS = np.array([23933, 23934, 23939, 23940, 24071, 24072, 24077, 24078]); S = 4; CE = np.array([((i + 0.5) / S, (j + 0.5) / S) for j in range(S) for i in range(S)]); E8 = np.ones((3, 3), bool)
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
KEY = 'h = g["head"]\n'; assert SRC.count(KEY) == 1 and HEAD.count(KEY) == 1; PATCH = 'h = g["head"]; h["P"][MOVE_ROWS] += MOVE_STEP\n'
g0 = M.load(V101); j = g0["json"]; at = [x for x in j["meshes"] if x.get("name") == "head"][0]["primitives"][0]["attributes"]; NRM = g0["acc"](at["NORMAL"]).astype(float)[ROWS]; NRM /= np.linalg.norm(NRM, axis=1, keepdims=True); P0 = g0["head"]["P"]; a = j["accessors"][at["POSITION"]]
same = [int(((np.abs(P0 - P0[q]).max(1) < 1e-7).sum()) - 1) for q in ROWS]; tri = g0["head"]["T"]; held = np.isin(tri, ROWS).any(1); part = g0["head"]["part"]
print("gate_p6.py (b5711/BARS_p6.md (Q0); B5718 (2)): film VT101f 80d6a64d read; the 8 rows moved in memory only; no file written")
print(f"   the 8 rows: {ROWS.tolist()}; part numbers {sorted(set(part[ROWS].tolist()))} (gums 4); rest places mm: " + "; ".join("[" + ", ".join(f"{c * 1000:+.2f}" for c in P0[q]) + "]" for q in ROWS))
print("   their stored normals: " + "; ".join("[" + ", ".join(f"{c:+.3f}" for c in n) + "]" for n in NRM))
print(f"   beside: other rows at the same rest place as a moved row (within 0.0001 mm), row by row: {same}; triangles that hold a moved row: {int(held.sum())}, by the part of their first row: {dict(zip(*[x.tolist() for x in np.unique(part[tri[held][:, 0]], return_counts=True)]))}; POSITION is componentType {a['componentType']}, least {a['min']}, greatest {a['max']}")
def pose(p, step, full=False):
    n = {"MOVE_ROWS": ROWS, "MOVE_STEP": step}; sys.argv = ["bar4s.py", "moved", V101, f"{VH}/page_weights.{'laugh' if p == 'laugh' else 'rest'}.film.placed.json", f"{LIT}/shares_cull/{p}.film.fitted.npz"] + (["asthestill"] if p == "laugh" else [])
    if not full: exec(HEAD.replace(KEY, PATCH), n); return n
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf): exec(SRC.replace(KEY, PATCH), n)
    return buf.getvalue()
def p6(p, step):
    n = pose(p, step); T, kind, Z, v, r, u = n["T"], n["kind"], n["Z"], n["v"], n["r"], n["u"]; t = math.tan(math.radians(13.3 / 2)); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720
    globals()["T"] = T; globals()["Z"] = Z; x0, y0, x1, y1 = 300, 330, 980, 719; tid, zf = lay(X, Y, x0, y0, x1 - x0 + 1, y1 - y0 + 1, CE); K = np.where(tid >= 0, kind[np.where(tid >= 0, tid, 0)], -1); low = (K == 3).any(0); lab, ng = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]
    main = 1 + int(sz.argmax()) if ng else 0; stray = low & (lab != main); return int(stray.sum()), int(low.sum()), ng, tid, K, stray
base = {p: p6(p, 0.0) for p in ("wide", "laugh")}
print(f"   the file as it stands (no move): (P6) by the lay: the widest speech {base['wide'][0]} px apart from the row ({base['wide'][1]} px in {base['wide'][2]} groups); the laugh's peak {base['laugh'][0]} px")
least = None
for amt in (0.25, 0.50, 0.75, 1.00):
    step = NRM * amt / 1000.0; ok = True; print(f"==== {amt:.2f} mm along each row's own normal")
    for p, nm in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
        c, lw, ng, tid, K, stray = p6(p, step); ok &= c == 0; b = base[p]; ch = (tid != b[3]).any(0); kch = (K != b[4]).any(0); lab, n = ndi.label(ch, structure=E8)
        print(f"   (i) {nm}, close: (P6) by the lay {c} px apart from the row ({lw} px with a cell of the lower teeth in {ng} groups)" + ("" if c == 0 else "; where: " + "; ".join(f"{int((ndi.label(stray, structure=E8)[0] == q).sum())} px at x {300 + xs.min()}..{300 + xs.max()}, y {330 + ys.min()}..{330 + ys.max()}" for q in range(1, ndi.label(stray, structure=E8)[1] + 1) for ys, xs in [np.where(ndi.label(stray, structure=E8)[0] == q)])))
        print(f"       beside: px with a cell whose nearest triangle changed {int(ch.sum())}, whose part changed {int(kch.sum())}, in {n} lumps: " + "; ".join(f"{len(ys)} px at x {300 + xs.min()}..{300 + xs.max()}, y {330 + ys.min()}..{330 + ys.max()}" for q in sorted(range(1, n + 1), key=lambda q: -(lab == q).sum())[:6] for ys, xs in [np.where(lab == q)]) + "; cells by part, before -> after: " + "; ".join(f"{KN[x] if x >= 0 else 'nothing'} -> {KN[y] if y >= 0 else 'nothing'} {int(((b[4] == x) & (K == y)).sum())}" for x in range(-1, 8) for y in range(-1, 8) if x != y and ((b[4] == x) & (K == y)).any()))
        out = pose(p, step, full=True); lines = [l for l in out.split("\n") if re.match(r"\s+(THROUGH:|PAST BACK:|at the seat's own size)", l)]; nums = [int(q) for l in lines for q in re.findall(r"(?:on|area on) (\d+) px", l)]; ok &= len(lines) == 3 and len(nums) == 4 and not any(nums)
        for l in lines: print("   (ii) " + nm + ": " + l.strip()[:230])
        for l in out.split("\n"):
            if re.match(r"\s+\d+\.\d px in area on", l) and nums[:2] != [0, 0]: print("        " + l.strip()[:330])
    print(f"   THE GATE at {amt:.2f} mm: {'HOLDS' if ok else 'DOES NOT HOLD'}")
    if ok and least is None: least = amt
print(f"gate_p6.py: the least amount at which the gate holds: {f'{least:.2f} mm' if least else 'NONE of 0.25, 0.50, 0.75, 1.00 mm: no build'}")
