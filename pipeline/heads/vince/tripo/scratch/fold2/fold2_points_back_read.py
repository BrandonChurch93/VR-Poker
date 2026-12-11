# fold2_points_back_read.py -- the ONE read of fold2_points_back_words.txt (pushed before this tool), run once on the lead's B6167 (5) of
# 4:35 AM MT, Dec 11, 2026, by /root/vince_head_second. On paper and in memory only: no draw, no build, no film or other file made; it
# writes no file (its print goes where the shell sends it, to /dev/shm). Run in the clone at agent/head-vince under ulimit -v 3000000,
# python3 -B, one process, nothing beside it. No line of its print is cut. It mends nothing; the trial is closed NOT MET.
# THE POINTS: the 21 of the words, PTS below, and no other is moved; the tool stops before any number if one of them is not among the
#   trial's 98 moved points. "Put back" = the point takes the tip's place (drop 0); every other moved point stays as the trial has it.
# Its first part is fold2_teeth_read.py's own (shade_sum.py's first part carried for the two films at the record of the laugh's still
#   and the close camera; the carried sum of way2_forecast.py up to "def wf(face):"; line 8's port). New here: (a) a raster in two
#   layers: the triangles that hold none of the 21 points are laid once (they lie the same in every set), the triangles that hold one
#   are laid for each set; checked before any new number against the earlier print's own counts for the trial as made and for all 21
#   put back (6 and 10; 1 and 3; the 64 places); if they differ the tool stops. (b) the sum's _fix laid by POINT (the 21's rows set to
#   0 one by one or by set) where the sum's own lay() lays it by place. (c) stands(), the sum's own, names the points over the rim.
# R = the points of the 21 that stand over 0.5 mm over the rim when put back alone. U = the 21 less R. The sets read: every set of U
#   (if U holds more than 13 points: the single points and the whole only, said NOT ALL READ). A set HOLDS when H1 (teeth px at the
#   middle: box 1 not over 1, box 2 not over 3) and H2 (the rim row 0 of 134) are both MET.
# Depth is tested among the head file's and the two balls' triangles alone: the toothpick, the body and the room are NOT laid.
import sys, os, io, json, contextlib, subprocess, resource, time, gc, shutil, hashlib, re
import numpy as np
sys.dont_write_bytecode = True
REPO = "/home/user/workspace/VR-Poker"; os.chdir(REPO); t0 = time.time()
C = "85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7"; PLACED = "public/assets/men/vince-head.film.glb"
FILM = {"tip": PLACED, "trial": "/dev/shm/fold2/vince-head.film.glb"}
POSE = "/tmp/vh/pw/laugh.film.json"; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"; SS = "/tmp/vh/seam/shade_sum.py"; E = "/tmp/vh/excess/"
CX, CY = 192, 308; BOX = [("box 1", 310, 330, 232, 242), ("box 2", 410, 428, 215, 230)]; TIPBAR = {"box 1": 1, "box 2": 3}
G8 = [((i + 0.5) / 8 - 0.5, (k + 0.5) / 8 - 0.5) for k in range(8) for i in range(8)]; NAMES2 = ("mouthStretchLeft", "mouthStretchRight")
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
def gblob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
free0 = shutil.disk_usage("/").free // (1024 * 1024)
print("fold2_points_back_read.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | tip film %s blob %s | trial film %s blob %s | shade_sum.py blob %s | the pose record %s blob %s | camera %s, 1280 x 720 | way2_forecast.py blob %s | line8_by_shape.py blob %s" % (free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024), FILM["tip"], blob(FILM["tip"]), FILM["trial"], blob(FILM["trial"]), blob(SS), POSE, blob(POSE), CAM, blob(E + "way2_forecast.py"), blob(E + "line8_by_shape.py")))
if free0 < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
print("   the sheet's cell is the still's x %d..%d, y %d..%d; every x, y below is the CELL's. Boxes: %s" % (CX, CX + 639, CY, CY + 399, "; ".join("%s x %d..%d, y %d..%d" % bx for bx in BOX)))
# ---------- PART 1
SRC = open(SS).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
L = {}
for k in FILM:
    ns = {}; old = sys.argv; sys.argv = ["x", FILM[k], POSE, "t", "0,0,1279,719", "cam=" + CAM]
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(PRE, ns)
    sys.argv = old; S_ = ns["S"]
    L[k] = dict(X=np.asarray(ns["X"], float) / S_, Y=np.asarray(ns["Y"], float) / S_, Z=np.asarray(ns["Z"], float), T=np.asarray(ns["T"]).copy(), kind=np.asarray(ns["kind"]).copy(), nHead=int(ns["nHead"]), Pw=np.asarray(ns["Pw"], float).copy(), mmpx=float(ns["mmpx"]), names=list(ns["NAMES"]),
                cam=dict(eye=np.asarray(ns["eye"], float), f=np.asarray(ns["f"], float), r=np.asarray(ns["r"], float), u=np.asarray(ns["u"], float), t=float(ns["t"]), W=float(ns["W"]), H=float(ns["H"]), S=float(S_)))
    del ns; gc.collect()
a, b = L["tip"], L["trial"]; NAMES = a["names"]; n = a["nHead"]; T = a["T"]; KIND = a["kind"]
if not (np.array_equal(a["T"], b["T"]) and np.array_equal(a["kind"], b["kind"])): print("STOPPED: the two films' triangles or kinds are not the same."); sys.exit(2)
def project(Pw, cam):
    v = Pw - cam["eye"]; Z = v @ cam["f"]; X = (v @ cam["r"] / Z / (cam["t"] * cam["W"] / cam["H"]) + 1) / 2 * cam["W"]; Y = (1 - v @ cam["u"] / Z / cam["t"]) / 2 * cam["H"]
    return X / cam["S"], Y / cam["S"], Z
px_, py_, pz_ = project(a["Pw"], a["cam"]); gapP = max(float(np.abs(px_ - a["X"]).max()), float(np.abs(py_ - a["Y"]).max()), float(np.abs(pz_ - a["Z"]).max()))
print("== 1. loaded: %d points of the head, %d triangles with the balls' | this tool's own projection of the tip's points against shade_sum.py's own X, Y, Z: apart by at most %.2e (px, m)" % (n, len(T), gapP))
if gapP > 1e-6: print("STOPPED: this tool's projection is not shade_sum.py's."); sys.exit(2)
mv = np.nonzero(np.abs(a["Pw"][:n] - b["Pw"][:n]).max(1) > 1e-12)[0]; dropU = ((a["Pw"][:n] - b["Pw"][:n]) @ a["cam"]["u"]) * 1000
print("   points that lie elsewhere in the trial at this pose: %d, lower along the still's up by %.3f to %.3f mm | 1 px is %.3f mm at the lips (shade_sum.py's own number)" % (len(mv), dropU[mv].min(), dropU[mv].max(), a["mmpx"]))

mvset = set(int(i) for i in mv)
PTS = [5883, 5884, 5887, 5939, 5941, 5942, 6010, 6011, 6454, 6468, 6469, 6487, 27815, 27826, 27827, 27828, 27839, 27904, 27906, 27907, 27908]
print("== the 21 points of the words: %d, all among the trial's %d moved points: %s | %s" % (len(PTS), len(mv), set(PTS) <= mvset, ", ".join("%d %.3f" % (i, dropU[i]) for i in PTS)))
if len(PTS) != 21 or len(set(PTS)) != 21 or not set(PTS) <= mvset: print("STOPPED: the points are not the words' 21 moved points."); sys.exit(2)
def kinds(tid): return np.where(tid < 0, -1, KIND[np.clip(tid, 0, None)])
def lay_tris(X, Y, Z, tris, px, py, depth, tid):
    with np.errstate(all="ignore"):
        for ti in tris:
            p, q, r = T[ti]; den = (Y[q] - Y[r]) * (X[p] - X[r]) + (X[r] - X[q]) * (Y[p] - Y[r])
            if abs(den) < 1e-12: continue
            la = ((Y[q] - Y[r]) * (px - X[r]) + (X[r] - X[q]) * (py - Y[r])) / den; lb = ((Y[r] - Y[p]) * (px - X[r]) + (X[p] - X[r]) * (py - Y[r])) / den; lc = 1 - la - lb
            ins = (la >= 0) & (lb >= 0) & (lc >= 0)
            if not ins.any(): continue
            z = 1.0 / (la / Z[p] + lb / Z[q] + lc / Z[r]); ok = ins & (z < depth); depth[ok] = z[ok]; tid[ok] = ti
OFFS = [(0.0, 0.0)] + G8; LAYER = {}; inP = np.zeros(len(a["X"]), bool); inP[PTS] = True
for nm, x0, x1, y0, y1 in BOX:
    bx0, bx1, by0, by1 = CX + x0, CX + x1, CY + y0, CY + y1; gy, gx = np.mgrid[by0:by1 + 1, bx0:bx1 + 1]
    lo = lambda v: np.minimum(a[v][T].min(1), b[v][T].min(1)); hi = lambda v: np.maximum(a[v][T].max(1), b[v][T].max(1))
    cand = np.nonzero((hi("X") >= bx0 - 1) & (lo("X") <= bx1 + 2) & (hi("Y") >= by0 - 1) & (lo("Y") <= by1 + 2) & (lo("Z") > 0))[0]; dyn = inP[T[cand]].any(1)
    stat, dy = cand[~dyn], cand[dyn]; lay_ = []
    for ox, oy in OFFS:
        px = gx + 0.5 + ox; py = gy + 0.5 + oy; depth = np.full(px.shape, 1e9); tid = np.full(px.shape, -1, np.int64); lay_tris(b["X"], b["Y"], b["Z"], stat, px, py, depth, tid); lay_.append((px, py, depth, tid))
    LAYER[nm] = (lay_, dy); print("   %s: triangles that reach the box %d; of them holding one of the 21 points %d (laid for each set), the others %d (laid once)" % (nm, len(cand), len(dy), len(stat)))
def teeth(back, noff):  # back = the points put back; returns {box: (px at the middle on lower teeth, places of the 64 on lower teeth, px holding one)}
    X, Y, Z = b["X"].copy(), b["Y"].copy(), b["Z"].copy(); bk = list(back)
    if bk: X[bk] = a["X"][bk]; Y[bk] = a["Y"][bk]; Z[bk] = a["Z"][bk]
    out = {}
    for nm, *_ in BOX:
        lay_, dy = LAYER[nm]; ks = []
        for px, py, d0, t0_ in lay_[:noff]:
            depth = d0.copy(); tid = t0_.copy(); lay_tris(X, Y, Z, dy, px, py, depth, tid); ks.append(kinds(tid))
        k64 = np.stack(ks[1:]) if noff > 1 else None
        out[nm] = (int((ks[0] == 6).sum()), None if k64 is None else int((k64 == 6).sum()), None if k64 is None else int(((k64 == 6).sum(0) > 0).sum()))
    return out
def tsay(t): return " | ".join("%s: middle on lower teeth %d px%s" % (nm, t[nm][0], "" if t[nm][1] is None else "; of the 64 places a px %d places in %d px" % (t[nm][1], t[nm][2])) for nm, *_ in BOX)
def holdsH1(t): return t["box 1"][0] <= 1 and t["box 2"][0] <= 3
t_none, t_all = teeth([], 65), teeth(PTS, 65)
okL = (t_none["box 1"], t_none["box 2"], t_all["box 1"], t_all["box 2"]) == ((6, 293, 15), (10, 660, 27), (1, 20, 4), (3, 198, 14))
print("== the raster in two layers against fold2_teeth_read.print.txt's own counts: no point put back: %s (that print: 6 px, 293 in 15; 10 px, 660 in 27) | all 21 put back: %s (that print: 1 px, 20 in 4; 3 px, 198 in 14) | the same: %s" % (tsay(t_none), tsay(t_all), okL))
if not okL: print("STOPPED: the raster in two layers does not give the earlier read's counts; nothing further is read."); sys.exit(2)
# ---------- the carried sum (way2_forecast.py up to its line "def wf(face):"), as fold2_make.py carried it
def carry_part(path, cut, argv):
    src = open(path).read(); assert src.count(cut) == 1, (path, cut, src.count(cut)); ns = {"__name__": "carried"}; buf = io.StringIO(); old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(buf): exec(compile(src[:src.index(cut)], path, "exec"), ns)
    sys.argv = old; return ns, buf.getvalue().splitlines()
WP = E + "way2_forecast.py"; ARGV = ["x", "film", E + "own_peak_fold_eased.py", E + "jaw050_rows_faces.py", E + "line10_seat_faces.py", E + "line10_rim_more.py", E + "line10_rim_sum.py", E + "line10_rims.py", "/tmp/vh/lower4/drawB/weights.jsonl", "/tmp/vh/game/src/faces/names.ts", E + "line8_by_shape.py", "58"]
W2, wl = carry_part(WP, "\ndef wf(face):", ARGV)
kept = [l for l in open(E + "way2.film.out").read().splitlines() if l.strip().startswith("THE FORM found again")]; now = [l for l in wl if l.strip().startswith("THE FORM found again")]
same_form = len(kept) == 1 and len(now) == 1 and kept[0] == now[0]
print("== the carried sum: %s up to its line 'def wf(face):'; its line 'THE FORM found again' against Dec 10's kept line: one and the same, character for character: %s (%.1f s so far) | %s" % (WP, same_form, time.time() - t0, now[0].strip() if now else "no such line"))
if not same_form: print("STOPPED: the form's line is not Dec 10's kept line; parts 2 and 3 not read."); sys.exit(2)
lay, line, page, inv, P0, Wn = W2["lay"], W2["line"], W2["page"], np.asarray(W2["inv"]), W2["P0"], int(W2["W"]); drop = np.asarray(W2["drop"], float).copy(); moved = drop[inv] > 1e-7
def wf(face): g = dict(face); g["_fix"] = (face.get("mouthStretchLeft", 0) + face.get("mouthStretchRight", 0)) / 0.9; return g
same_pts = len(P0) == n and set(int(i) for i in np.nonzero(moved)[0]) == mvset
print("   the sum's points against shade_sum.py's: %d against %d; the form's moved points are the %d that lie elsewhere in the trial, one for one: %s | the page's own peak holds mouthStretchLeft %s, mouthStretchRight %s" % (len(P0), n, len(mv), same_pts, page.get("mouthStretchLeft", 0), page.get("mouthStretchRight", 0)))
if not same_pts: print("STOPPED: the sum's points are not the films' points; parts 2 and 3 not read."); sys.exit(2)
# ---------- line 8's port, carried whole once (as way2_forecast.py's part (4) carries it)
L8 = None; why8 = ""
try:
    L8, o8 = W2["carry"](E + "line8_by_shape.py", ["x", "film"]); l8line = o8.splitlines()[1].strip(); same8 = len(L8["P"]) == len(P0) and bool(np.allclose(L8["P"], P0, atol=1e-7)); D8 = {k: L8["D"][k].copy() for k in NAMES2}
    print("== line 8's port carried: %s | its points are the sum's points, one for one: %s (%.1f s so far)" % (l8line, same8, time.time() - t0))
    if not same8: L8 = None; why8 = "the port's points are not the sum's points"
except Exception as ex:
    L8 = None; why8 = "the port could not be carried without a film file: %s: %s" % (type(ex).__name__, ex)
if L8 is None: print("== LINE 8 IS NOT READ in this read: %s" % why8)

E_ = W2["E"]; ra, rb = np.asarray(E_["ra"]), np.asarray(E_["rb"]); stands = W2["stands"]; SA, SB = W2["A"], W2["B"]
rimmoved = int(moved[ra].sum()) + int(moved[rb].sum())
print("   the rim's own line in the sum: %d pieces between %d points; of them among the trial's 98 moved points: %d (0 = a point's standing over the rim depends on its own place alone)" % (len(ra), len(set(ra.tolist()) | set(rb.tolist())), rimmoved))
def rim(back):
    fix = np.zeros_like(P0, dtype=np.float32); fix[:, 1] = -drop[inv].astype(np.float32); bk = list(back)
    if bk: fix[bk, 1] = 0
    for ns in (SA, SB): ns["D"]["_fix"] = fix
    f = wf(page); over, txt = line(f); st = stands(f); ov = sorted((i for i, s in st.items() if s > 0.0005), key=lambda i: -st[i])
    g = re.search(r"fold\s+(\d+) of\s+(\d+) over, highest\s+([-0-9.]+) mm", txt)
    return int(g.group(1)), int(g.group(2)), float(g.group(3)), ov, st
def line8b(back):
    if L8 is None: return None
    fix = np.zeros_like(P0, dtype=np.float32); fix[:, 1] = -drop[inv].astype(np.float32); bk = list(back)
    if bk: fix[bk, 1] = 0
    for k in NAMES2: L8["D"][k] = (D8[k] + fix / np.float32(0.9)).astype(np.float32)
    v = L8["off"](L8["still"]); s = L8["said"](v)
    for k in NAMES2: L8["D"][k] = D8[k]
    return s, float(v.max())
r0 = rim([]); rA = rim(PTS)
okR = (r0[0], r0[1], r0[2]) == (0, 134, 0.45) and (rA[0], rA[1], rA[2]) == (13, 134, 1.31)
print("== the sum's _fix laid by point against that print's rows: no point put back: %d of %d over, highest %.2f mm (that print: 0 of 134, 0.45) | all 21 put back: %d of %d over, highest %.2f mm (that print: 13 of 134, 1.31) | the same: %s | the points over with all 21 back, highest first, with mm over the rim: %s" % (r0[0], r0[1], r0[2], rA[0], rA[1], rA[2], okR, ", ".join("%d %.2f" % (i, rA[4][i] * 1000) for i in rA[3])))
if not okR: print("STOPPED: the sum's _fix laid by point does not give the earlier read's rows; nothing further is read."); sys.exit(2)
print("== 1. BY POINT: each of the 21 put back ALONE, the other 97 moved points as the trial has them. point (its place in the sum; the trial's drop there in mm) | teeth px | P1's rim row | the points over 0.5 mm, with mm over | H1, H2")
R = []; ROWS1 = []
for i in PTS:
    t = teeth([i], 65); ov_, of_, hi_, ovp, st = rim([i]); h1 = holdsH1(t); h2 = (ov_ == 0 and of_ == 134)
    if st.get(i, -1) > 0.0005: R.append(i)
    ROWS1.append((i, t, ov_, h1, h2))
    print("   %5d (place %d; %.3f) | %s | %d of %d over, highest %.2f mm | %s | H1 %s, H2 %s%s" % (i, int(inv[i]), drop[inv[i]] * 1000, tsay(t), ov_, of_, hi_, ", ".join("%d %.2f" % (k, st[k] * 1000) for k in ovp) or "none", "MET" if h1 else "NOT MET", "MET" if h2 else "NOT MET", "" if i in st else " | the point is not among the sum's fold points within 36 mm"))
U = [i for i in PTS if i not in R]
print("   R, the points that stand over 0.5 mm over the rim when put back alone: %d: %s | U, the 21 less R: %d: %s | single points that hold both bars: %s" % (len(R), ", ".join(str(i) for i in R) or "none", len(U), ", ".join(str(i) for i in U) or "none", ", ".join(str(r[0]) for r in ROWS1 if r[3] and r[4]) or "none"))
print("   by point, what putting it back alone changes against the trial's 6 and 10: " + "; ".join("%d: box 1 %+d, box 2 %+d, rim row %+d" % (r[0], r[1]["box 1"][0] - 6, r[1]["box 2"][0] - 10, r[2]) for r in ROWS1))
print("== 2. THE SETS")
tU = teeth(U, 65); ovU, ofU, hiU, ovpU, stU = rim(U); l8U = line8b(U); okU = (ovU == 0 and ofU == 134)
print("   U whole put back (%d points), R as the trial has them: %s | %d of %d over, highest %.2f mm | line 8's row B %s | H1 %s, H2 %s" % (len(U), tsay(tU), ovU, ofU, hiU, "NOT READ" if l8U is None else "%s; greatest unrounded %.4f" % l8U, "MET" if holdsH1(tU) else "NOT MET", "MET" if okU else "NOT MET"))
tR = teeth(R, 65); ovR, ofR, hiR, ovpR, stR = rim(R)
print("   beside: R whole put back (%d points), U as the trial has them: %s | %d of %d over, highest %.2f mm" % (len(R), tsay(tR), ovR, ofR, hiR))
indep = rimmoved == 0 and okU and ovR == len(R)
print("   a set holds the rim row at 0 exactly when it holds no point of R: by the rim's line (%d of its points moved), by U whole (%d over) and by R whole (%d over against %d points of R): %s" % (rimmoved, ovU, ovR, len(R), "CHECKED" if indep else "NOT CHECKED"))
if not indep: print("   THE SETS ARE NOT READ: the check above does not hold.")
elif len(U) > 13: print("   THE SETS ARE NOT ALL READ: U holds %d points, more than 13; read are the single points (part 1) and U whole (above)." % len(U))
else:
    res = []; ts = time.time()
    for m in range(1 << len(U)):
        s_ = [U[k] for k in range(len(U)) if m >> k & 1]; t = teeth(s_, 1); res.append((s_, t["box 1"][0], t["box 2"][0]))
    hold = [r for r in res if r[1] <= 1 and r[2] <= 3]; hist = {}
    for s_, t1, t2 in res: hist[(t1, t2)] = hist.get((t1, t2), 0) + 1
    print("   every set of U (the empty set is the trial as made; every one holds the rim row at 0 of 134 by the check above): %d sets read in %.1f s, teeth px at the middle. Sets by (box 1, box 2): %s" % (len(res), time.time() - ts, "; ".join("(%d, %d): %d" % (k[0], k[1], v) for k, v in sorted(hist.items()))))
    print("   box 1 alone not over 1: %d sets, the fewest points: %s | box 2 alone not over 3: %d sets, the fewest points: %s" % (sum(1 for r in res if r[1] <= 1), min((r[0] for r in res if r[1] <= 1), key=len, default=None), sum(1 for r in res if r[2] <= 3), min((r[0] for r in res if r[2] <= 3), key=len, default=None)))
    if hold:
        hold.sort(key=lambda r: (len(r[0]), r[0])); print("   SETS THAT HOLD H1 WITH THE RIM ROW AT 0: %d. Each, fewest points first: points | box 1, box 2" % len(hold))
        for s_, t1, t2 in hold: print("     %s | %d, %d" % (", ".join(str(i) for i in s_), t1, t2))
        s_ = hold[0][0]; t = teeth(s_, 65); ov_, of_, hi_, ovp, st = rim(s_); l8s = line8b(s_)
        print("   the holding set with the fewest points, read whole: %s | %s | %d of %d over, highest %.2f mm | line 8's row B %s" % (", ".join(str(i) for i in s_), tsay(t), ov_, of_, hi_, "NOT READ" if l8s is None else "%s; greatest unrounded %.4f" % l8s))
    else:
        near = sorted(res, key=lambda r: (max(r[1] - 1, 0) + max(r[2] - 3, 0), len(r[0])))[:6]
        print("   NO SET OF U HOLDS H1: in every one of the %d sets box 1 is over 1 or box 2 is over 3. The sets that come nearest (px over the tip's in the two boxes together, then fewest points): %s" % (len(res), " ; ".join("[%s] %d, %d" % (", ".join(str(i) for i in r[0]), r[1], r[2]) for r in near)))
    print("   SO, of the sets of the 21 points put back whole (no shares): a set with a point of R does not hold H2; of the sets without one, %s." % ("%d hold H1" % len(hold) if hold else "none holds H1: NONE HOLDS BOTH"))
for ns in (SA, SB): ns["D"]["_fix"] = np.zeros_like(P0, dtype=np.float32)
print("NOT READ: shares between put back and dropped; points outside the 21; a turn of points instead of a drop; the toothpick, the body, the room, the light; ticks 18 and 70; the seat; the rough head; the drawer's own places a px; the head's tests; how any of it reads to the eye. A point put back alone parts from a moved point at its own place where it has one. Line 8 stays NOT MET by name on both pairs; nothing is made, mended, placed, named or offered by this read.")
print("ended; %.1f s; peak memory %d MB | root free at the end: %d MB, /dev/shm %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
