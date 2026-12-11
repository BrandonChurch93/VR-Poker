# line9_changed_read.py -- the read of line9_changed_words.txt (pushed before this tool), the second read on line 9 under the lead's B6074 (9).
# By files and kept stills alone: no make, no draw, no test, no bar. Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B.
# One process. SIZED (B5935 (1)): 8 loads of a 3.5 MB head (line9_formula_read.py did 4 in 0.6 s, peak 192 MB), 8 stills of 1280 x 720 opened
# two at a time; the px tested are the px that differ alone. No line is cut unless the print says where (a list longer than 40 triangles).
import sys, os, io, json, contextlib, subprocess, resource, time
from collections import Counter
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
GLB = {"placed": "public/assets/men/vince-head.rough.glb", "make": "/tmp/vh/foldpoint/pair/vince-head.rough.glb"}
STILL = {"placed": "/tmp/vh/foldnormal/draw/placed_rough", "make": "/tmp/vh/foldpoint/draw/make_rough"}
POSE = {"rest": "/tmp/vh/pw/rest.rough.json", "laugh": "/tmp/vh/pw/laugh.rough.json"}
CAMS = {"close": "0,1.25,0.898,-0.827,1.26,0,13.3", "seat": "0,1.25,0.898,-0.859,1.23,0,70"}; PTS = [1689, 1767, 1776, 1870]
TRI4 = ([1689, 1776, 1767], [1689, 1767, 1870], [1776, 1767, 1870], [1776, 1870, 1689])  # addendum O's four, copied from fold_offset_read.py
O_NUM = {"close_rest": (116, 15), "close_laugh": (305, 14), "seat_rest": (6, 4), "seat_laugh": (13, 2)}  # addendum O's PART 2 lines: differ, beside the four
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
def inside(a, b, c, X, Y):
    den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if den == 0: return np.zeros(np.shape(X), bool)
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
def segd(p, a, b):
    a, b, p = np.array(a, float), np.array(b, float), np.array(p, float); ab = b - a; L = float(ab @ ab); t = 0.0 if L == 0 else min(1.0, max(0.0, float((p - a) @ ab) / L)); return float(np.linalg.norm(p - (a + t * ab)))
def load(which, mode, view):
    ns = {}; old = sys.argv; sys.argv = ["x", GLB[which], POSE[mode], "t", "0,0,1279,719", "cam=" + CAMS[view]]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; n = ns["nHead"]; T = np.asarray(ns["T"]); T = T[(T < n).all(1)]; S = ns["S"]
    NRM = np.asarray(ns["g"]["acc"](ns["at"]["NORMAL"]), float); out = dict(n=n, T=T, P=np.round(np.asarray(ns["P"], float), 6), X=np.asarray(ns["X"], float)[:n] / S, Y=np.asarray(ns["Y"], float)[:n] / S, NRM=NRM, UV=np.asarray(ns["UV"], float), C=np.asarray(ns["Craw"], float), part=np.asarray(ns["part"]), num=dict(ns["num"]))
    del ns; return out
def keys(m):
    ck = [(tuple(m["P"][i]), tuple(m["NRM"][i]), tuple(m["C"][i]), tuple(m["UV"][i])) for i in range(m["n"])]
    return [tuple(sorted((ck[a], ck[b], ck[c]))) for a, b, c in m["T"]]
print("line9_changed_read.py | the placed rough %s blob %s, %d B | the make's rough %s blob %s, %d B | shade_sum.py blob %s" % (GLB["placed"], blob(GLB["placed"]), os.path.getsize(GLB["placed"]), GLB["make"], blob(GLB["make"]), os.path.getsize(GLB["make"]), blob("/tmp/vh/seam/shade_sum.py")))
print("   the head's place and the weights are the pose records' (the Dec 9 page reads); the two folders of stills print no head's place: NOT CONTROLLED here. Their weights are set beside the pose's below.")
WJ = {}
for w in STILL:
    WJ[w] = {}
    p = STILL[w] + "/weights.jsonl"
    if os.path.exists(p):
        for ln in open(p):
            if ln.strip():
                r = json.loads(ln); WJ[w][os.path.basename(r["cell"]).replace("vince_rough_", "").replace(".png", "")] = r
    print("   %s stills %s | weights.jsonl %s, lines %d" % (w, STILL[w], "blob " + blob(p) if os.path.exists(p) else "NONE", len(WJ[w])))
f2 = {}
for mode in ("rest", "laugh"):
    d = json.load(open(POSE[mode])); pz = {k: v for k, v in d["shapes"].items() if v}
    print("== pose %s: %s blob %s | tick %s, action %s, line %s | weights not 0: %d" % (mode, POSE[mode], blob(POSE[mode]), d["state"]["tick"], d["state"]["action"], d["state"]["lineId"], len(pz)))
    for view in ("close", "seat"):
        nm = "%s_%s" % (view, mode); M = {w: load(w, mode, view) for w in ("placed", "make")}
        if view == "close":
            K = {w: keys(M[w]) for w in M}; CN = {w: Counter(K[w]) for w in M}
            CH = {"placed": [i for i, k in enumerate(K["placed"]) if CN["make"][k] < CN["placed"][k]], "make": [i for i, k in enumerate(K["make"]) if CN["placed"][k] < CN["make"][k]]}
            for w in ("placed", "make"):
                m = M[w]; tr = m["T"][CH[w]]; pts = sorted(set(int(v) for v in tr.ravel())); inv = {v: k for k, v in m["num"].items()}
                print("   %s file: points %d, triangles %d | CHANGED TRIANGLES (no triangle of the other file with the same three corners) %d, on %d points; of them with a corner among 1689, 1767, 1776, 1870: %d; parts of their corners: %s" % (w, m["n"], len(m["T"]), len(tr), len(pts), int(np.isin(tr, PTS).any(1).sum()), dict(Counter(inv.get(int(v), str(int(v))) for v in m["part"][pts]))))
                for q, i in enumerate(CH[w]):
                    if q == 40: print("      THE LIST IS CUT HERE: %d more changed triangles of the %s file are not listed (all are counted and all are tested)" % (len(CH[w]) - 40, w)); break
                    print("      triangle %d: points %s" % (i, [int(v) for v in m["T"][i]]))
            same4 = [bool((M["placed"]["P"][p] == M["make"]["P"][p]).all()) if p < M["make"]["n"] else None for p in PTS]
            print("   the four points by their index in both files, the posed place the same to 1e-6: %s (an index need not be the same point in the make's file)" % dict(zip(PTS, same4)))
        ctl = []
        for w in ("placed", "make"):
            r = WJ[w].get(nm)
            if r is None: ctl.append("%s: no line" % w); continue
            ws = {k: v for k, v in r["shapes"].items() if v}; gd = max([abs(pz[k] - ws[k]) for k in set(pz) & set(ws)] or [0.0])
            ctl.append("%s: tick %s, action %s, line %s, weights not 0 %d (the pose %d), in one alone %s, the greatest difference of a shared weight %.5f" % (w, r.get("tick"), r.get("action"), r.get("lineId"), len(ws), len(pz), sorted(set(pz) ^ set(ws)), gd))
        A = np.asarray(Image.open("%s/vince_rough_%s.png" % (STILL["placed"], nm)).convert("RGB")).astype(int); B = np.asarray(Image.open("%s/vince_rough_%s.png" % (STILL["make"], nm)).convert("RGB")).astype(int)
        assert A.shape == B.shape == (720, 1280, 3); ys, xs = np.where(np.abs(A - B).max(2) > 0); cx = xs + 0.5; cy = ys + 0.5; mp = M["placed"]
        in4 = np.zeros(len(xs), bool)
        for t in TRI4: in4 |= inside(*[(mp["X"][i], mp["Y"][i]) for i in t], cx, cy)
        bes = ~in4; nb = int(bes.sum()); inP = np.zeros(len(xs), bool); inM = np.zeros(len(xs), bool)
        for w, arr in (("placed", inP), ("make", inM)):
            m = M[w]
            for i in CH[w]: arr |= inside(*[(m["X"][v], m["Y"][v]) for v in m["T"][i]], cx, cy)
        none = bes & ~inP & ~inM; dl = []
        for k in np.where(none)[0]:
            best = 1e9
            for w in ("placed", "make"):
                m = M[w]
                for i in CH[w]:
                    a, b, c = [(m["X"][v], m["Y"][v]) for v in m["T"][i]]; best = min(best, segd((cx[k], cy[k]), a, b), segd((cx[k], cy[k]), b, c), segd((cx[k], cy[k]), c, a))
            dl.append("px %d,%d at %.2f" % (xs[k], ys[k], best))
        on, ob = O_NUM[nm]; f2[nm] = int(none.sum())
        print("   %s | the stills' lines: %s" % (nm, " | ".join(ctl)))
        print("      px that differ %d (x %s y %s) | in the four (the placed file's px) %d, beside the four %d | CONTROL against addendum O (%d and %d): %s" % (len(xs), "%d..%d" % (xs.min(), xs.max()) if len(xs) else "-", "%d..%d" % (ys.min(), ys.max()) if len(ys) else "-", int(in4.sum()), nb, on, ob, "the same" if (len(xs), nb) == (on, ob) else "NOT THE SAME"))
        print("      of the %d beside the four: inside a changed triangle of the placed file %d, of the make's %d, of either %d; IN NONE %d%s" % (nb, int((bes & inP).sum()), int((bes & inM).sum()), int((bes & (inP | inM)).sum()), int(none.sum()), (" (distance in px to the nearest side of a changed triangle: " + "; ".join(dl) + ")") if dl else ""))
        print("      of all %d that differ: inside a changed triangle of either file %d; in none %d" % (len(xs), int((inP | inM).sum()), int((~inP & ~inM).sum())))
        print("      the four points' px, the placed file: %s" % "; ".join("%d: %.3f, %.3f" % (p, mp["X"][p], mp["Y"][p]) for p in PTS))
        del M, A, B
print("F2 BY STILL (px beside the four that lie in no changed triangle): %s" % ", ".join("%s %d" % kv for kv in f2.items()))
print("NOT READ: the spoken stills (no pose record with the head's place). No depth is tested: inside is of the triangle as projected, shown or not.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
