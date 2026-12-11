# fold2_teeth_read.py -- the ONE read of fold2_teeth_words.txt (pushed before this tool), run once on the lead's B6154 (5) of 4:14 AM MT,
# Dec 11, 2026, by /root/vince_head_second. No draw, no build, NO FILM WRITTEN (points and moves are held in memory alone), no file
# written (its print goes where the shell sends it). Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B, one
# process, nothing beside it. No line of its print is cut. It mends nothing; the trial is closed NOT MET (B6154 (1)).
# PART 1: shade_sum.py's own first part carried for the tip's film and the trial's film at the record of the laugh's still and the close
#   camera (as fold2_pale_read.py carried it); the 28 px = the px of the words' two boxes whose MIDDLE shows skin in the tip and not skin
#   in the trial; S = the trial's moved points that are a corner of a triangle standing nearest the camera at the middle of one of
#   those px IN THE TIP. Said before any number: a point of S may share its place (one place, several points of the file) with a moved
#   point not in S; a way that moved one and not the other would part the two. So the ways move S+ = every moved point at a place of S;
#   the print names the points S+ adds to S. If it adds none, S+ is S.
# PART 2: three ways, in memory: (i) the trial as made; (ii) S+ at the tip's place, the other moved points as the trial has them;
#   (iii) S+ at half the trial's drop. For each: the px of the two boxes whose middle shows LOWER TEETH (and, beside, upper teeth, any
#   not-skin, and the 64 places of an 8 x 8 grid a px); P1's rim row by the carried sum's own line() at the page's own peak (the pushed
#   way2_forecast.py carried up to "def wf(face):", as fold2_make.py carried it; its lay() given the way's drops); line 8's row B by
#   line8_by_shape.py's port with the way's drops in the still's two shapes (as way2_forecast.py's part (4) does it).
# PART 3: the stored min and max of the two shapes in the placed film's JSON part against each way's y values (float32, the make's own
#   arithmetic: y less drop / 0.90).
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
print("fold2_teeth_read.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | tip film %s blob %s | trial film %s blob %s | shade_sum.py blob %s | the pose record %s blob %s | camera %s, 1280 x 720 | way2_forecast.py blob %s | line8_by_shape.py blob %s" % (free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024), FILM["tip"], blob(FILM["tip"]), FILM["trial"], blob(FILM["trial"]), blob(SS), POSE, blob(POSE), CAM, blob(E + "way2_forecast.py"), blob(E + "line8_by_shape.py")))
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
def raster(Lk, bx0, bx1, by0, by1, offs):
    X, Y, Z = Lk["X"], Lk["Y"], Lk["Z"]; gy, gx = np.mgrid[by0:by1 + 1, bx0:bx1 + 1]; tx = X[T]; ty = Y[T]
    cand = np.nonzero((tx.max(1) >= bx0) & (tx.min(1) <= bx1 + 1) & (ty.max(1) >= by0) & (ty.min(1) <= by1 + 1) & (Z[T].min(1) > 0))[0]; out = []
    for ox, oy in offs:
        px = gx + 0.5 + ox; py = gy + 0.5 + oy; depth = np.full(px.shape, 1e9); tid = np.full(px.shape, -1, np.int64)
        with np.errstate(all="ignore"):
            for ti in cand:
                p, q, r = T[ti]; den = (Y[q] - Y[r]) * (X[p] - X[r]) + (X[r] - X[q]) * (Y[p] - Y[r])
                if abs(den) < 1e-12: continue
                la = ((Y[q] - Y[r]) * (px - X[r]) + (X[r] - X[q]) * (py - Y[r])) / den; lb = ((Y[r] - Y[p]) * (px - X[r]) + (X[p] - X[r]) * (py - Y[r])) / den; lc = 1 - la - lb
                ins = (la >= 0) & (lb >= 0) & (lc >= 0)
                if not ins.any(): continue
                z = 1.0 / (la / Z[p] + lb / Z[q] + lc / Z[r]); ok = ins & (z < depth); depth[ok] = z[ok]; tid[ok] = ti
        out.append(tid)
    return out
def kinds(tid): return np.where(tid < 0, -1, KIND[np.clip(tid, 0, None)])
def notskin(kd): return (kd >= 5) & (kd <= 10)
def boxes(Lk):  # for each box: kinds at the middle, the triangle at the middle, the 64 places' kinds
    out = {}
    for nm, x0, x1, y0, y1 in BOX:
        tids = raster(Lk, CX + x0, CX + x1, CY + y0, CY + y1, [(0.0, 0.0)] + G8); out[nm] = (kinds(tids[0]), tids[0], np.stack([kinds(t) for t in tids[1:]]))
    return out
def tally(R):
    s = []
    for nm, x0, x1, y0, y1 in BOX:
        km, _, k64 = R[nm]; s.append("%s: middle on lower teeth %d px, on upper teeth %d, not skin %d; of the 64 places a px, on lower teeth %d places in %d px" % (nm, int((km == 6).sum()), int((km == 5).sum()), int(notskin(km).sum()), int((k64 == 6).sum()), int(((k64 == 6).sum(0) > 0).sum())))
    return " | ".join(s)
Ra, Rb = boxes(a), boxes(b)
print("   the tip  : %s" % tally(Ra)); print("   the trial: %s" % tally(Rb))
hid = {}; n28 = 0
for nm, x0, x1, y0, y1 in BOX:
    ch = np.nonzero(~notskin(Ra[nm][0]) & notskin(Rb[nm][0])); n28 += len(ch[0])
    for r, c in zip(*ch):
        ti = int(Ra[nm][1][r, c]); hid.setdefault(ti, []).append("%s x %d, y %d -> %s" % (nm, x0 + c, y0 + r, NAMES[int(Rb[nm][0][r, c])]))
print("   px whose middle shows skin in the tip and not skin in the trial: %d (the earlier read's print: 28) | the tip's triangles nearest the camera at their middles: %d. Each: triangle | its kind | its corners with (the drop along the still's up in mm, or 'not moved') | the px it hides and what the trial shows there" % (n28, len(hid)))
mvset = set(int(i) for i in mv); S = set()
for ti in sorted(hid):
    cs = [int(x) for x in T[ti]] if ti >= 0 else []
    for cpt in cs:
        if cpt in mvset: S.add(cpt)
    print("     triangle %d | %s | %s | %s" % (ti, NAMES[int(KIND[ti])] if ti >= 0 else "nothing of the head's file", ", ".join("%d (%s)" % (cpt, ("%.3f" % dropU[cpt]) if cpt in mvset else "not moved") for cpt in cs) if ti >= 0 else "-", "; ".join(hid[ti])))
S = sorted(S)
print("   S: %d of the %d moved points: %s" % (len(S), len(mv), ", ".join("%d %.3f" % (i, dropU[i]) for i in S)))
del Ra; gc.collect()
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
pl = sorted(set(int(inv[i]) for i in S)); Sp = sorted(int(i) for i in np.nonzero(moved)[0] if int(inv[i]) in set(pl)); added = [i for i in Sp if i not in set(S)]
print("   S stands at %d places; S+ (every moved point at those places): %d points; S+ adds to S: %s | the form's drops of S+ in mm (the make's own, at the two shapes' weight 0.45 and 0.45): %s" % (len(pl), len(Sp), ", ".join(str(i) for i in added) or "none", ", ".join("%d %.3f" % (i, drop[inv[i]] * 1000) for i in Sp)))
plm = np.zeros(Wn, bool); plm[pl] = True
WAYS = [("(i) the trial as made", 1.0), ("(ii) S+ at the tip's place", 0.0), ("(iii) S+ at half the trial's drop", 0.5)]
def way_drop(fr): d = drop.copy(); d[plm] = d[plm] * fr; return d
# ---------- line 8's port, carried whole once (as way2_forecast.py's part (4) carries it)
L8 = None; why8 = ""
try:
    L8, o8 = W2["carry"](E + "line8_by_shape.py", ["x", "film"]); l8line = o8.splitlines()[1].strip(); same8 = len(L8["P"]) == len(P0) and bool(np.allclose(L8["P"], P0, atol=1e-7)); D8 = {k: L8["D"][k].copy() for k in NAMES2}
    print("== line 8's port carried: %s | its points are the sum's points, one for one: %s (%.1f s so far)" % (l8line, same8, time.time() - t0))
    if not same8: L8 = None; why8 = "the port's points are not the sum's points"
except Exception as ex:
    L8 = None; why8 = "the port could not be carried without a film file: %s: %s" % (type(ex).__name__, ex)
if L8 is None: print("== LINE 8 IS NOT READ in this read: %s" % why8)
def line8(d):
    if L8 is None: return None
    fix = np.zeros_like(P0, dtype=np.float32); fix[:, 1] = -d[inv].astype(np.float32)
    for k in NAMES2: L8["D"][k] = (D8[k] + fix / np.float32(0.9)).astype(np.float32)
    v = L8["off"](L8["still"]); s = L8["said"](v)
    for k in NAMES2: L8["D"][k] = D8[k]
    return s, float(v.max())
# ---------- the placed film's two shapes: rows, stored min and max (fold2_make.py's own reading of the file)
bb = subprocess.run(["git", "show", C + ":" + PLACED], capture_output=True, check=True).stdout; said_ = subprocess.run(["git", "rev-parse", C + ":" + PLACED], capture_output=True, check=True).stdout.decode().strip()
print("== the placed film by git show of %s: %d B, blob by my own sum %s, the commit's own word %s, equal: %s" % (C[:8], len(bb), gblob(bb), said_, gblob(bb) == said_))
nj = int(np.frombuffer(bb, "<u4", 1, 12)[0]); j = json.loads(bb[20:20 + nj]); bin0 = 20 + nj + 8
node = [x for x in j["nodes"] if x.get("name") == "head"]; assert len(node) == 1; m = j["meshes"][node[0]["mesh"]]; p = m["primitives"][0]; tn = m["extras"]["targetNames"]
DT = {5121: "u1", 5123: "<u2", 5125: "<u4"}; ROWS = {}; mvp = np.nonzero(moved)[0]
for name in NAMES2:
    acc = j["accessors"][p["targets"][tn.index(name)]["POSITION"]]; s = acc["sparse"]; bi = j["bufferViews"][s["indices"]["bufferView"]]; bv = j["bufferViews"][s["values"]["bufferView"]]
    io_ = bin0 + bi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0); vo = bin0 + bv.get("byteOffset", 0) + s["values"].get("byteOffset", 0); cnt = s["count"]
    idx = np.frombuffer(bb, DT[s["indices"]["componentType"]], cnt, io_).astype(np.int64); vals = np.frombuffer(bb, "<f4", 3 * cnt, vo).reshape(-1, 3)
    look = np.full(acc["count"], -1, np.int64); look[idx] = np.arange(cnt); k = look[mvp]
    ROWS[name] = (vals, k, np.array(acc["min"], "<f4"), np.array(acc["max"], "<f4"), int((k >= 0).sum()))
    print("   %s: %d rows; of the form's %d points named in its rows: %d | stored min y %.7f, max y %.7f (m)" % (name, cnt, len(mvp), int((k >= 0).sum()), float(np.float32(acc["min"][1])), float(np.float32(acc["max"][1]))))
def minmax(d):
    out = []; ok_all = True
    for name in NAMES2:
        vals, k, mn, mx, named = ROWS[name]; add = (-(d[inv][mvp] / 0.9)).astype("<f4"); new = vals.copy(); new[k[k >= 0], 1] = (vals[k[k >= 0], 1] + add[k >= 0]).astype("<f4")
        yy = new[k[k >= 0], 1]; inside = bool((yy >= mn[1]).all() and (yy <= mx[1]).all()); own = bool(np.array_equal(new.min(0), mn) and np.array_equal(new.max(0), mx)); ok_all = ok_all and inside and own and named == len(mvp)
        out.append("%s: y of the %d rows %.4f to %.4f mm, every one inside the stored min and max: %s; the rows' least and greatest after are the stored ones: %s; rows that would be added: %d" % (name, named, yy.min() * 1000, yy.max() * 1000, inside, own, len(mvp) - named))
    return ok_all, " | ".join(out)
# ---------- PART 2 and 3, way by way
print("== 2. and 3. THE THREE WAYS (in memory; no film written). Beside them, the tip as placed.")
st_tip = line(dict(page))[1]; l8_tip = line8(np.zeros(Wn))
print("   the tip as placed: teeth px: %s" % tally(boxes(a)))
print("      P1's rim row at the page's own peak: %s" % st_tip)
print("      line 8's row B (points, median, over 10, over 20, greatest): %s" % ("NOT READ" if l8_tip is None else "%s; greatest unrounded %.4f" % l8_tip))
RES = []
for nm_, fr in WAYS:
    d = way_drop(fr); Lw = dict(X=b["X"].copy(), Y=b["Y"].copy(), Z=b["Z"].copy())
    if fr != 1.0:
        Pm = a["Pw"][Sp] * (1 - fr) + b["Pw"][Sp] * fr; x_, y_, z_ = project(Pm, a["cam"]); Lw["X"][Sp] = x_; Lw["Y"][Sp] = y_; Lw["Z"][Sp] = z_
    R = boxes(Lw); t1 = {nm: int((R[nm][0] == 6).sum()) for nm, *_ in BOX}
    lay(d); st = line(wf(page))[1]; l8 = line8(d); mmok, mmtxt = minmax(d)
    g = re.search(r"fold\s+(\d+) of\s+(\d+) over, highest\s+([-0-9.]+) mm", st); over, of, hi = (int(g.group(1)), int(g.group(2)), float(g.group(3))) if g else (None, None, None)
    print("   WAY %s: places whose drop is changed %d, points %d; the way's drops: greatest %.3f mm, sum %.2f mm" % (nm_, 0 if fr == 1.0 else len(pl), 0 if fr == 1.0 else len(Sp), d.max() * 1000, d[inv][mvp].sum() * 1000))
    print("      teeth px: %s" % tally(R))
    print("      P1's rim row at the page's own peak: %s" % st)
    print("      line 8's row B (points, median, over 10, over 20, greatest): %s" % ("NOT READ: " + why8 if l8 is None else "%s; greatest unrounded %.4f" % l8))
    print("      stored min and max: %s" % mmtxt)
    T1 = all(t1[nm] <= TIPBAR[nm] for nm in t1); T2 = (over == 0 and of == 134) if g else None; T3 = None if l8 is None else (l8[0][4] <= 75.0)
    RES.append((nm_, t1, over, of, hi, l8, T1, T2, T3, mmok))
    del R, Lw; gc.collect()
lay(np.zeros(Wn))
w = lambda v: "NOT READ" if v is None else ("MET" if v else "NOT MET")
print("== THE BARS OF fold2_teeth_words.txt, way by way (T1 teeth px at the middle not over the tip's 1 and 3; T2 the rim row 0 of 134 over 0.5 mm; T3 line 8's printed greatest not over 75.0, the line NOT MET by name whatever it reads; T4 every value inside the stored min and max and 0 bytes added)")
for nm_, t1, over, of, hi, l8, T1, T2, T3, mmok in RES:
    print("   WAY %s: T1 %s (box 1 %d against 1, box 2 %d against 3) | T2 %s (%s of %s over, highest %s mm) | T3 %s (%s) | T4 %s (on paper: only the y of rows that stand in the file would be written, +0 B; no film is written here)" % (nm_, w(T1), t1["box 1"], t1["box 2"], w(T2), over, of, hi, w(T3), "not read" if l8 is None else "printed %.1f, unrounded %.4f, under 75.0 by %.4f" % (l8[0][4], l8[1], 75.0 - l8[1]), w(mmok)))
print("NOT READ: any draw, any still, any sheet; the toothpick, the body, the room, the light; ticks 18 and 70; the seat; the rough head; the drawer's own places a px; the head's tests on any way; how any of it reads to the eye. Line 8 stays NOT MET by name on both pairs; nothing is made, mended, placed, named or offered by this read.")
print("ended; %.1f s; peak memory %d MB | root free at the end: %d MB, /dev/shm %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
