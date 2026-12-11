# fold2_three_reads_3.py: fold2_three_reads_2.py (blob d171df4d, which stays as pushed) with ONE more line mended, in read C alone: the
# head's primitive is taken from the mesh again (the name p had been taken by a loop over places); the first run of C at 6:01 AM
# ended in that line with a TypeError after its list line and before any point was moved or any number read (print kept and pushed).
# fold2_three_reads_2.py: fold2_three_reads.py (blob 0865235b, which stays as pushed) with ONE line mended: kindsay()'s tuple is set in
# brackets; the first run of A at 5:54 AM ended in that line with a TypeError before any count was printed (print kept and pushed).
# fold2_three_reads.py <A|B|C> [list file for C] -- the three reads in memory of the lead's B6190 (3) (5:46 AM MT, Dec 11, 2026), one at a
# time, each after its own words and forecast are pushed. Written by /root/vince_head_second. No draw, no build, no film or other
# file made; it writes no file (its print goes where the shell sends it, to /dev/shm). Run in the clone at agent/head-vince under
# ulimit -v 3000000, python3 -B, one process, nothing beside it. No line of its print is cut. It mends nothing; no bar is reworded.
# Its first part is fold2_least_drop_read.py's own up to the end of its part (1), carried word for word (the two films at the laugh's
#   record and the close camera; raster(), boxes(), tally(); the carried sum; the 21 points; line 8's port; the stored min and max;
#   the heights at the tip's place and the least drop by place, which is read again and printed again).
# A: lower-teeth px from the SEAT (camera 0,1.25,0.898,-0.859,1.23,0,70 at 1280 x 720, the seat's camera of line_edge_read.py; the
#    same record of the laugh) in the trial as made and in the least-drop form, the placed tip beside. The box is the tip's own
#    lower-teeth triangles' reach on the seat's screen and 4 px around. Beside, moving nothing: the list for C (the rim's points at
#    the x of the 13 and each one's rise).
# B: the least-drop form with the lower row (every point of a lower-teeth triangle) lowered along the head's own down by 0, 0.1, 0.2,
#    0.3, 0.4, 0.5 mm (the up made of length 1): teeth px in the two boxes at the close camera at each step. In memory alone.
# C: the 21 at the tip's place, the other 77 moved points as the trial, and the rim's points of the list raised along the head's own
#    up by each one's rise: P1's rim row and line 10's rows by the sum's own line(), teeth px at the close camera, line 8, the stored
#    min and max. The list is read from the pushed list file and must be this tool's own list, point for point, or it stops. A rise
#    that would leave a stored min or max is NOT made; the point and the distance are printed (B6120 (3)). In memory alone.
# The head's own up at the pose: the mean of (tip's place - trial's place) / the trial's drop over the 98 moved points.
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
MODE = sys.argv[1] if len(sys.argv) > 1 else ""
if MODE not in ("A", "B", "C"): print("STOPPED: say A, B or C."); sys.exit(2)
SEAT = "0,1.25,0.898,-0.859,1.23,0,70"
print("fold2_three_reads_3.py %s |" % MODE, "| root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | tip film %s blob %s | trial film %s blob %s | shade_sum.py blob %s | the pose record %s blob %s | camera %s, 1280 x 720 | way2_forecast.py blob %s | line8_by_shape.py blob %s" % (free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024), FILM["tip"], blob(FILM["tip"]), FILM["trial"], blob(FILM["trial"]), blob(SS), POSE, blob(POSE), CAM, blob(E + "way2_forecast.py"), blob(E + "line8_by_shape.py")))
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

mvset = set(int(i) for i in mv)
c0 = lambda R: (int((R["box 1"][0] == 6).sum()), int((R["box 2"][0] == 6).sum()))
if c0(Ra) != (1, 3) or c0(Rb) != (6, 10): print("STOPPED: the two films do not give the earlier prints' 1 and 3, 6 and 10."); sys.exit(2)
del Ra, Rb; gc.collect()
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

PTS = [5883, 5884, 5887, 5939, 5941, 5942, 6010, 6011, 6454, 6468, 6469, 6487, 27815, 27826, 27827, 27828, 27839, 27904, 27906, 27907, 27908]
pl = sorted(set(int(inv[i]) for i in PTS)); pls = set(pl); Sp = sorted(int(i) for i in np.nonzero(moved)[0] if int(inv[i]) in pls); stands = W2["stands"]
print("== the 21 points of the words: %d at %d places; every moved point at those places: %d; one and the same set: %s" % (len(PTS), len(pl), len(Sp), Sp == sorted(PTS)))
if len(PTS) != 21 or Sp != sorted(PTS): print("STOPPED: the moved points at the places are not the words' 21."); sys.exit(2)
plm = np.zeros(Wn, bool); plm[pl] = True; BAR = 0.0005; AIM = 0.00048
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

def screen(d):  # the trial's screen places, the 21 points at the share d / the trial's drop of their place
    Lw = dict(X=b["X"].copy(), Y=b["Y"].copy(), Z=b["Z"].copy()); fr = (d[inv[Sp]] / drop[inv[Sp]])[:, None]
    Pm = a["Pw"][Sp] * (1 - fr) + b["Pw"][Sp] * fr; x_, y_, z_ = project(Pm, a["cam"]); Lw["X"][Sp] = x_; Lw["Y"][Sp] = y_; Lw["Z"][Sp] = z_; return Lw
def mid(d):  # teeth px at the middle alone, the two boxes
    Lw = screen(d); out = []
    for nm, x0, x1, y0, y1 in BOX: out.append(int((kinds(raster(Lw, CX + x0, CX + x1, CY + y0, CY + y1, [(0.0, 0.0)])[0]) == 6).sum()))
    return tuple(out)
def rimrow(d):
    lay(d); f = wf(page); st = line(f)[1]; hs = stands(f); g = re.search(r"fold\s+(\d+) of\s+(\d+) over, highest\s+([-0-9.]+) mm", st)
    return int(g.group(1)), int(g.group(2)), float(g.group(3)), st, hs
if mid(drop) != (6, 10): print("STOPPED: the middle raster of the trial's own drop does not give 6 and 10."); sys.exit(2)
# ---------- (1) the heights at the tip's place and the least drop
d_back = drop.copy(); d_back[plm] = 0; ob, fb, hb, stb, h0 = rimrow(d_back); ot, ft, ht, stt, h1 = rimrow(drop)
print("== (1) THE HEIGHTS. All 21 at the tip's place: %s | the trial as made: %s" % (stb, stt))
if (ob, fb) != (13, 134) or (ot, ft) != (0, 134): print("STOPPED: the rim rows are not the earlier prints' 13 of 134 and 0 of 134."); sys.exit(2)
miss = [i for i in PTS if i not in h0]; R13 = [i for i in PTS if h0.get(i, -1) > BAR]; U8 = [i for i in PTS if i not in R13]
gap = max(abs((h0[i] - drop[inv[i]]) - h1[i]) for i in PTS if i in h0 and i in h1)
print("   points of the 21 that the sum's stands() does not read: %s | over 0.5 mm at the tip's place: %d: %s | not over: %d: %s | a drop lowers a point by its own length: height at the tip's place less the trial's drop against the trial's read height, apart by at most %.5f mm" % (", ".join(str(i) for i in miss) or "none", len(R13), ", ".join(str(i) for i in R13), len(U8), ", ".join(str(i) for i in U8), gap * 1000))
d_least = drop.copy(); kept = []
for p in pl:
    hp = max(h0.get(i, -1) for i in PTS if int(inv[i]) == p)
    if hp > BAR:
        need = hp - AIM
        if need > drop[p]: kept.append(p)
        else: d_least[p] = need
    else: d_least[p] = 0.0
print("   places where the least drop would be more than the trial's own, the trial's kept: %s" % (", ".join("%d (points %s)" % (p, ", ".join(str(i) for i in PTS if int(inv[i]) == p)) for p in kept) or "none"))
ol, fl, hl, stl, h2 = rimrow(d_least)
print("   point | place | mm over the rim at the tip's place | the trial's drop mm | the least drop mm (to stand %.2f mm over, %.2f mm under the bar's 0.5; a margin) | its share of the trial's drop | mm over the rim read with the least-drop form laid" % (AIM * 1000, (BAR - AIM) * 1000))
for i in PTS:
    p = int(inv[i]); print("   %5d | %d | %s | %.4f | %.4f | %.3f | %s" % (i, p, "%.4f" % (h0[i] * 1000) if i in h0 else "not read", drop[p] * 1000, d_least[p] * 1000, d_least[p] / drop[p], "%.4f" % (h2[i] * 1000) if i in h2 else "not read"))

E_ = W2["E"]; poseA = E_["pose"] if "pose" in E_ else E_["poseA"]; ra, rb = np.asarray(E_["ra"]), np.asarray(E_["rb"]); SA, SB = W2["A"], W2["B"]; mvp = np.nonzero(moved)[0]
vv = (a["Pw"][mvp] - b["Pw"][mvp]) / drop[inv[mvp]][:, None]; UP = vv.mean(0)
print("== the head's own up at the pose, from the 98 moved points: (%.5f, %.5f, %.5f), length %.5f; a point's own up apart from the mean by at most %.5f; against the close still's up: cos %.5f" % (UP[0], UP[1], UP[2], np.linalg.norm(UP), float(np.abs(vv - UP).max()), float(UP @ a["cam"]["u"] / np.linalg.norm(UP))))
def formPw(d):
    Pw = b["Pw"].copy(); fr = (d[inv[Sp]] / drop[inv[Sp]])[:, None]; Pw[Sp] = a["Pw"][Sp] * (1 - fr) + b["Pw"][Sp] * fr; return Pw
def onscreen(Pw, cam): x_, y_, z_ = project(Pw, cam); return dict(X=x_, Y=y_, Z=z_)
gapS = max(float(np.abs(formPw(d_least)[Sp] - (a["Pw"][Sp] - np.outer(d_least[inv[Sp]], UP))).max()), 0.0)
print("   the least-drop form's 21 points laid by shares against the tip's place less the least drop along the head's own up: apart by at most %.2e m" % gapS)
# the rim's points at the x of the 13 (the sum's own stands() reads the rim's pieces whose x reach holds the point's x, 0.05 mm around)
lay(d_back); Qb = poseA(wf(page)); xa, xb = Qb[ra, 0], Qb[rb, 0]; RISE = {}; SERVES = {}
for i in R13:
    x = Qb[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5); need = h0[i] - AIM
    for p in sorted(set(ra[ok].tolist()) | set(rb[ok].tolist())):
        RISE[p] = max(RISE.get(p, 0.0), float(need)); SERVES.setdefault(p, []).append(i)
lay(np.zeros(Wn)); RIM = sorted(RISE)
LISTTXT = ["%d %.4f" % (p, RISE[p] * 1000) for p in RIM]
def listprint():
    print("== THE LIST FOR C, nothing moved: the rim's points whose pieces reach the x of one of the 13, each with its rise (the greatest need of the fold points it serves; need = height over the rim at the tip's place less %.2f mm): %d points; among the 98 moved points: %d; among the 21: %d; rises %.4f to %.4f mm" % (AIM * 1000, len(RIM), int(moved[RIM].sum()), len(set(RIM) & set(PTS)), min(RISE.values()) * 1000, max(RISE.values()) * 1000))
    for p in RIM: print("   LIST %d %.4f | serves %s" % (p, RISE[p] * 1000, ", ".join(str(i) for i in SERVES[p])))
def kindsay(km): return "lower teeth %d px, upper teeth %d, gums %d, tongue %d, lining %d, not skin %d" % (tuple(int((km == k).sum()) for k in (6, 5, 7, 8, 9)) + (int(notskin(km).sum()),))
if MODE == "A":
    ns = {}; old = sys.argv; sys.argv = ["x", PLACED, POSE, "t", "0,0,1279,719", "cam=" + SEAT]
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(PRE, ns)
    sys.argv = old; S_ = ns["S"]; cs = dict(eye=np.asarray(ns["eye"], float), f=np.asarray(ns["f"], float), r=np.asarray(ns["r"], float), u=np.asarray(ns["u"], float), t=float(ns["t"]), W=float(ns["W"]), H=float(ns["H"]), S=float(S_))
    sx, sy, sz = project(a["Pw"], cs); gapQ = max(float(np.abs(sx - np.asarray(ns["X"], float) / S_).max()), float(np.abs(sy - np.asarray(ns["Y"], float) / S_).max()), float(np.abs(sz - np.asarray(ns["Z"], float)).max())); mmS = float(ns["mmpx"]); del ns; gc.collect()
    print("== A. THE SEAT: camera %s, 1280 x 720, the same record | this tool's projection against shade_sum.py's own X, Y, Z at the seat: apart by at most %.2e (px, m) | 1 px is %.3f mm at the lips (shade_sum.py's own number)" % (SEAT, gapQ, mmS))
    if gapQ > 1e-6: print("STOPPED: the seat's projection is not shade_sum.py's."); sys.exit(2)
    tp = np.unique(T[KIND == 6]); bx0, bx1, by0, by1 = int(np.floor(sx[tp].min())) - 4, int(np.ceil(sx[tp].max())) + 4, int(np.floor(sy[tp].min())) - 4, int(np.ceil(sy[tp].max())) + 4
    print("   the box: the tip's lower-teeth triangles (%d triangles, %d points) reach x %.1f..%.1f, y %.1f..%.1f on the seat's screen; the box is x %d..%d, y %d..%d of the 1280 x 720 still (%d px)" % (int((KIND == 6).sum()), len(tp), sx[tp].min(), sx[tp].max(), sy[tp].min(), sy[tp].max(), bx0, bx1, by0, by1, (bx1 - bx0 + 1) * (by1 - by0 + 1)))
    RA = {}
    for nm_, Pw in (("the placed tip", a["Pw"]), ("the trial as made", b["Pw"]), ("the least-drop form", formPw(d_least))):
        tids = raster(onscreen(Pw, cs), bx0, bx1, by0, by1, [(0.0, 0.0)] + G8); km = kinds(tids[0]); k64 = np.stack([kinds(t) for t in tids[1:]]); RA[nm_] = (km, k64)
        print("   %s: at the middle: %s | of the 64 places a px, on lower teeth %d places in %d px" % (nm_, kindsay(km), int((k64 == 6).sum()), int(((k64 == 6).sum(0) > 0).sum())))
    k0 = RA["the placed tip"]
    for nm_ in ("the trial as made", "the least-drop form"):
        km, k64 = RA[nm_]; print("   %s against the placed tip: px at the middle whose kind differs %d; lower teeth px %+d; places of the 64 on lower teeth %+d; px that hold a lower-teeth place in one and not in the other %d" % (nm_, int((km != k0[0]).sum()), int((km == 6).sum()) - int((k0[0] == 6).sum()), int((k64 == 6).sum()) - int((k0[1] == 6).sum()), int((((k64 == 6).sum(0) > 0) != ((k0[1] == 6).sum(0) > 0)).sum())))
    listprint()
    print("NOT READ: the toothpick, the body, the room, the light (a part before the mouth from the seat is not laid); other ticks; the rough head; the drawer's own places a px; a still; how any of it reads to the eye. H1 stands as worded, at the close camera; this read rewords no bar.")
elif MODE == "B":
    tp = np.unique(T[KIND == 6]); other = np.unique(T[KIND != 6]); sh = np.intersect1d(tp, other); Pl = formPw(d_least); UPn = UP / np.linalg.norm(UP)
    print("== B. THE LOWER ROW LOWERED, the least-drop form: lower-teeth triangles %d, their points %d; of them also a corner of a triangle of another kind %d; of them among the 98 moved points %d" % (int((KIND == 6).sum()), len(tp), len(sh), int(np.isin(tp, mvp).sum())))
    rows = []
    for s in (0.0, 0.1, 0.2, 0.3, 0.4, 0.5):
        Pw = Pl.copy(); Pw[tp] = Pw[tp] - (s / 1000.0) * UPn; R = boxes(onscreen(Pw, a["cam"])); c = c0(R); rows.append((s, c))
        print("   lowered %.1f mm: %s" % (s, tally(R)))
        print("      at the middle: box 1: %s | box 2: %s" % (kindsay(R["box 1"][0]), kindsay(R["box 2"][0])))
    if rows[0][1] != (4, 5): print("   NOTE: step 0 is not N1's 4 and 5.")
    hold = [s for s, c in rows if c[0] <= 1 and c[1] <= 3]; rises = sum(1 for k in range(5) for bx in (0, 1) if rows[k + 1][1][bx] > rows[k][1][bx])
    print("   steps at which box 1 is not over 1 and box 2 not over 3: %s | the first: %s | counts that RISE from a step to the next lower: %d | box 1 alone first not over 1 at: %s | box 2 alone first not over 3 at: %s" % (", ".join("%.1f" % s for s in hold) or "none", ("%.1f mm" % hold[0]) if hold else "none of the six", rises, next(("%.1f mm" % s for s, c in rows if c[0] <= 1), "none"), next(("%.1f mm" % s for s, c in rows if c[1] <= 3), "none")))
    print("NOT READ: whether a lowered row stands in the flesh (teethTuck's own test); the gums, the tongue and the lining are NOT moved with the row; steps finer than 0.1 mm or past 0.5 mm; the seat; other ticks; the rough head; the toothpick, the body, the room, the light; how any of it reads to the eye. No file is written; the place of the teeth is not this builder's to move.")
else:
    lf = sys.argv[2]; got = [l.strip() for l in open(lf).read().splitlines() if l.strip() and not l.startswith("#")]
    print("== C. THE RIM'S OWN LINE RAISED. The pushed list %s (blob %s): %d points; this tool's own list: %d points; one and the same, point for point and rise for rise: %s" % (lf, blob(lf), len(got), len(LISTTXT), got == LISTTXT))
    if got != LISTTXT: print("STOPPED: the pushed list is not this tool's own list; nothing is moved."); sys.exit(2)
    rise = np.zeros(len(P0)); rise[RIM] = [RISE[p] for p in RIM]; notmade = []; norow = {}
    for name in NAMES2:
        acc_ = j["accessors"][m["primitives"][0]["targets"][tn.index(name)]["POSITION"]]; s_ = acc_["sparse"]; bi = j["bufferViews"][s_["indices"]["bufferView"]]; bv = j["bufferViews"][s_["values"]["bufferView"]]
        io_ = bin0 + bi.get("byteOffset", 0) + s_["indices"].get("byteOffset", 0); vo = bin0 + bv.get("byteOffset", 0) + s_["values"].get("byteOffset", 0); cnt = s_["count"]
        idx = np.frombuffer(bb, DT[s_["indices"]["componentType"]], cnt, io_).astype(np.int64); vals = np.frombuffer(bb, "<f4", 3 * cnt, vo).reshape(-1, 3); look = np.full(acc_["count"], -1, np.int64); look[idx] = np.arange(cnt)
        mn, mx = np.float32(acc_["min"][1]), np.float32(acc_["max"][1]); norow[name] = [q for q in RIM if look[q] < 0]
        for q in RIM:
            y0_ = float(vals[look[q], 1]) if look[q] >= 0 else 0.0; y1_ = float(np.float32(y0_ + RISE[q] / 0.9))
            if y1_ > float(mx) or y1_ < float(mn): notmade.append((q, name, y1_, (y1_ - float(mx)) if y1_ > float(mx) else (float(mn) - y1_)))
        print("   %s: of the list's %d points named in its rows %d (rows that a file would have to add: %d); stored min y %.7f, max y %.7f m" % (name, len(RIM), len(RIM) - len(norow[name]), len(norow[name]), float(mn), float(mx)))
    nm_pts = sorted(set(q for q, *_ in notmade))
    print("   rises that would leave a stored min or max, NOT MADE: %d points: %s" % (len(nm_pts), "; ".join("%d in %s by %.4f mm" % (q, name, dist * 1000) for q, name, y1_, dist in notmade) or "none"))
    for q in nm_pts: rise[q] = 0.0
    fixC = np.zeros_like(P0, dtype=np.float32); fixC[:, 1] = (-d_back[inv] + rise).astype(np.float32)
    for ns_ in (SA, SB): ns_["D"]["_fix"] = fixC
    f = wf(page); stC = line(f)[1]; hC = stands(f); g = re.search(r"fold\s+(\d+) of\s+(\d+) over, highest\s+([-0-9.]+) mm", stC); oC, fC, hiC = int(g.group(1)), int(g.group(2)), float(g.group(3))
    for ns_ in (SA, SB): ns_["D"]["_fix"] = np.zeros_like(P0, dtype=np.float32)
    lay(d_back); st_b = line(wf(page))[1]; lay(np.zeros(Wn)); st_t = line(dict(page))[1]
    print("   P1's rim row and line 10's rows by the sum's own line():")
    print("      the placed tip                          : %s" % st_t)
    print("      the 21 at the tip's place, rim as it is : %s" % st_b)
    print("      the 21 at the tip's place, rim RAISED   : %s" % stC)
    print("      the 13 with the rim raised, mm over the rim: %s" % ", ".join("%d %.4f" % (i, hC[i] * 1000) for i in R13))
    l8C = None
    if L8 is not None:
        for k in NAMES2: L8["D"][k] = (D8[k] + fixC / np.float32(0.9)).astype(np.float32)
        v = L8["off"](L8["still"]); l8C = (L8["said"](v), float(v.max()))
        for k in NAMES2: L8["D"][k] = D8[k]
    print("      line 8's row B (points, median, over 10, over 20, greatest): %s" % ("NOT READ: " + why8 if l8C is None else "%s; greatest unrounded %.4f; against 75.0: %+.4f (the line NOT MET by name whatever it reads)" % (l8C[0], l8C[1], l8C[1] - 75.0)))
    Pw = formPw(d_back); Pw[RIM] = Pw[RIM] + np.outer(rise[RIM], UP); R = boxes(onscreen(Pw, a["cam"])); t1 = c0(R)
    print("      teeth px at the close camera: %s" % tally(R))
    mmok, mmtxt = minmax(d_back); print("      stored min and max, the form's 98 rows with the 21 at the tip's place: %s | inside and 0 rows added: %s" % (mmtxt, mmok))
    w = lambda v_: "MET" if v_ else "NOT MET"
    print("== C AGAINST THE BARS AS WORDED (not reworded): H1 %s (box 1 %d against 1, box 2 %d against 3) | H2 %s (%d of %d over, highest %.2f mm) | rises not made %d of %d points | rows a file would have to add: %s" % (w(t1[0] <= 1 and t1[1] <= 3), t1[0], t1[1], w(oC == 0 and fC == 134), oC, fC, hiC, len(nm_pts), len(RIM), ", ".join("%s %d" % (k, len(v_)) for k, v_ in norow.items())))
    print("NOT READ: what the raised rim does to the lips' line in a still, at rest or in any other face (the rise is laid on the two stretch shapes' carrier alone, as the trial's drop was); the seat; other ticks; the rough head; the toothpick, the body, the room, the light; the head's tests; the film's bytes; how any of it reads to the eye. In memory alone: no point is written to any file.")
print("ended; %.1f s; peak memory %d MB | root free at the end: %d MB, /dev/shm %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
