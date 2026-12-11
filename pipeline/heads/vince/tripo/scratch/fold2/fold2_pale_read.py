# fold2_pale_read.py -- the ONE read of fold2_pale_words.txt (pushed before this tool), run once on the lead's B6149 (3) of 3:38 AM MT,
# Dec 11, 2026, by /root/vince_head_second. No draw, no build, no make, NO BAR; it writes no file (its print goes where the shell sends it).
# Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B, one process, nothing beside it.
# A: every px of two boxes of my two close stills of tick 60 (tip and trial), no sampling: px with Lum at least 160 and G at least 0.81 R.
#    My Lum is 0.299 R + 0.587 G + 0.114 B; the readers' own Lum, rim lines and stick bands are theirs and are not carried.
# B: shade_sum.py's own first part carried (its loader, its pose, its camera, its kinds of triangle), once for each film file, with the
#    page's record of the laugh's still and the close camera; then this tool's raster: in each px the triangle nearest the camera at the
#    px's MIDDLE, and at the 64 middles of an 8 x 8 grid a px (this tool's own places; the drawer's hardware's places a px: UNKNOWN).
#    Depth is tested among the head file's and the two balls' triangles alone: the toothpick, the body and the room are NOT laid.
# C: the check written in the words, in ONE column named here before any number: the cell's x 280 (the still's x 472). Drawn rim: the
#    lowest px of the column's longest unbroken run of px that are dark (Lum under 60) or tooth-coloured (the rule of A), between the
#    cell's y 150 and 260, in the TIP's still. B's rim: the lowest px of the column's longest unbroken run of px whose middle shows a
#    triangle that is NOT skin, the same range, the tip's film. If the two part by more than 2 px, B's numbers are not printed.
import sys, os, io, json, contextlib, subprocess, resource, time, gc
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
FILM = {"tip": "public/assets/men/vince-head.film.glb", "trial": "/dev/shm/fold2/vince-head.film.glb"}
STILL = {k: "/dev/shm/fold2_sheet/%s/vince_film_close_laugh_t60.png" % k for k in FILM}; WJ = {k: "/dev/shm/fold2_sheet/%s/weights.jsonl" % k for k in FILM}
POSE = "/tmp/vh/pw/laugh.film.json"; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"; SS = "/tmp/vh/seam/shade_sum.py"
CX, CY = 192, 308; BOX = [("box 1", 310, 330, 232, 242), ("box 2", 410, 428, 215, 230)]; CCOL = 280; CY0, CY1 = 150, 260
G8 = [((i + 0.5) / 8 - 0.5, (k + 0.5) / 8 - 0.5) for k in range(8) for i in range(8)]
CH = {-1: " ", 0: "-", 1: ".", 2: ":", 3: "f", 4: "F", 12: "F", 5: "U", 6: "L", 7: "g", 8: "t", 9: "i", 10: "o", 11: "e"}
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
print("fold2_pale_read.py | tip film %s blob %s | trial film %s blob %s | shade_sum.py blob %s | the pose record %s blob %s | camera %s, 1280 x 720" % (FILM["tip"], blob(FILM["tip"]), FILM["trial"], blob(FILM["trial"]), blob(SS), POSE, blob(POSE), CAM))
print("   the stills: tip %s blob %s | trial %s blob %s | the sheet's cell is the still's x %d..%d, y %d..%d; every x, y below is the CELL's unless it says the still's" % (STILL["tip"], blob(STILL["tip"]), STILL["trial"], blob(STILL["trial"]), CX, CX + 639, CY, CY + 399))
IMG = {k: np.asarray(Image.open(STILL[k]).convert("RGB")).astype(int) for k in FILM}
for k in FILM: assert IMG[k].shape == (720, 1280, 3), IMG[k].shape
LUM = {k: 0.299 * IMG[k][:, :, 0] + 0.587 * IMG[k][:, :, 1] + 0.114 * IMG[k][:, :, 2] for k in FILM}
PALE = {k: (LUM[k] >= 160) & (IMG[k][:, :, 1] >= 0.81 * IMG[k][:, :, 0]) for k in FILM}; DARK = {k: LUM[k] < 60 for k in FILM}
d = json.load(open(POSE))
for k in FILM:
    rw = [r for r in (json.loads(l) for l in open(WJ[k])) if r["cell"].endswith("close_laugh_t60.png")]
    gap = max(abs(d["shapes"].get(s, 0) - rw[0]["shapes"].get(s, 0)) for s in set(d["shapes"]) | set(rw[0]["shapes"]))
    print("   the record against the %s still's own weights line (tick %s, line %s since %s): shapes %d and %d, apart by at most %.5f; the record's tick %s, seed %s" % (k, rw[0]["tick"], rw[0]["lineId"], rw[0]["lineSince"], len(d["shapes"]), len(rw[0]["shapes"]), gap, d["state"]["tick"], d["state"]["seed"]))
print("   the record is of the game tree /tmp/vh/game, read Dec 10; the stills are of the export /tmp/vh/tip: two trees. The head's place in the room is the record's; the stills' own is not in their weights lines.")
print("== A. px with Lum at least 160 and G at least 0.81 R (every px of the box, no sampling)")
for nm, x0, x1, y0, y1 in BOX:
    for k in FILM:
        sub = PALE[k][CY + y0:CY + y1 + 1, CX + x0:CX + x1 + 1]; yy, xx = np.nonzero(sub)
        print("   %s (x %d..%d, y %d..%d, %d px) %s: %d px%s" % (nm, x0, x1, y0, y1, sub.size, k, int(sub.sum()), (": " + "; ".join("x %d, y %d (%d,%d,%d) Lum %.1f" % ((x0 + c, y0 + r) + tuple(IMG[k][CY + y0 + r, CX + x0 + c]) + (LUM[k][CY + y0 + r, CX + x0 + c],)) for r, c in zip(yy, xx))) if len(yy) else ""))
SRC = open(SS).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
L = {}
for k in FILM:
    ns = {}; old = sys.argv; sys.argv = ["x", FILM[k], POSE, "t", "0,0,1279,719", "cam=" + CAM]
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(PRE, ns)
    sys.argv = old; S = ns["S"]
    L[k] = dict(X=np.asarray(ns["X"], float) / S, Y=np.asarray(ns["Y"], float) / S, Z=np.asarray(ns["Z"], float), T=np.asarray(ns["T"]).copy(), kind=np.asarray(ns["kind"]).copy(), nHead=int(ns["nHead"]), U=(np.asarray(ns["Pw"], float) - ns["eye"]) @ ns["u"], mmpx=float(ns["mmpx"]), names=list(ns["NAMES"]), said=o.getvalue().strip())
    del ns; gc.collect()
    print("== B. %s loaded: %d points of the head, %d triangles with the balls'; shade_sum.py's own line: %s" % (k, L[k]["nHead"], len(L[k]["T"]), L[k]["said"]))
a, b = L["tip"], L["trial"]; NAMES = a["names"]
sameT = bool(np.array_equal(a["T"], b["T"])); sameK = bool(np.array_equal(a["kind"], b["kind"])); n = a["nHead"]
mv = np.nonzero((np.abs(a["X"][:n] - b["X"][:n]) > 1e-9) | (np.abs(a["Y"][:n] - b["Y"][:n]) > 1e-9) | (np.abs(a["Z"][:n] - b["Z"][:n]) > 1e-12))[0]
drop = (a["U"][:n] - b["U"][:n]) * 1000
print("   the two films: triangles the same %s, kinds the same %s | points that lie elsewhere in the trial at this pose: %d, each lower along the still's up by %.3f to %.3f mm (the make's words: 98 points, greatest 0.86 mm at the two shapes' full weight; here they weigh 0.45 and 0.45) | 1 px is %.3f mm at the lips (shade_sum.py's own number)" % (sameT, sameK, len(mv), drop[mv].min() if len(mv) else 0, drop[mv].max() if len(mv) else 0, a["mmpx"]))
if not (sameT and sameK): print("STOPPED: the two films' triangles or kinds are not the same; B and C not read."); sys.exit(2)
T = a["T"]; KIND = a["kind"]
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
    return out, len(cand)
def kinds(tid): return np.where(tid < 0, -1, KIND[np.clip(tid, 0, None)])
def notskin(kd): return (kd >= 5) & (kd <= 10)
def run_low(mask):  # the lowest place of the longest unbroken run of True in a column; None if none
    best = (0, None); i = 0; m = list(mask)
    while i < len(m):
        if m[i]:
            j = i
            while j + 1 < len(m) and m[j + 1]: j += 1
            if j - i + 1 > best[0]: best = (j - i + 1, j)
            i = j + 1
        else: i += 1
    return best[1], best[0]
def rims(col):
    out = {}
    for k in FILM:
        (tid,), _ = raster(L[k], CX + col, CX + col, CY + CY0, CY + CY1, [(0.0, 0.0)]); kd = kinds(tid)[:, 0]
        dr = (DARK[k] | PALE[k])[CY + CY0:CY + CY1 + 1, CX + col]; lo_d, n_d = run_low(dr); lo_b, n_b = run_low(notskin(kd))
        out[k] = (None if lo_d is None else CY0 + lo_d, n_d, None if lo_b is None else CY0 + lo_b, n_b, kd)
    return out
print("== C. the check, the column x %d (the still's x %d), y %d..%d, the TIP: drawn rim = the lowest px of the longest unbroken run of dark (Lum under 60) or tooth-coloured px; B's rim = the lowest px of the longest unbroken run of px whose middle shows a triangle that is not skin" % (CCOL, CX + CCOL, CY0, CY1))
rc = rims(CCOL); dt, ndt, bt, nbt, kdt = rc["tip"]
part_ = None if dt is None or bt is None else abs(dt - bt)
print("   tip: drawn rim y %s (run of %d px), B's rim y %s (run of %d px): they part by %s px | beside, not the check, trial: drawn rim y %s, B's rim y %s" % (dt, ndt, bt, nbt, part_, rc["trial"][0], rc["trial"][2]))
print("   the column whole from y %d to %d: y | tip's drawn colour, Lum | tip's kind at the middle | trial's drawn colour, Lum | trial's kind   (kinds: . showing skin, its own paint; : showing skin, flat paint; f skin behind the lips, its own paint; F skin behind the lips, flat paint; U upper teeth; L lower teeth; g gums; t tongue; i lining; o another part; e a ball; - nothing of the head's file)" % (max(CY0, (dt or CY0) - 10), min(CY1, (dt or CY0) + 8)))
for y in range(max(CY0, (dt or CY0) - 10), min(CY1, (dt or CY0) + 8) + 1):
    print("     %d | (%d,%d,%d) %.1f | %s | (%d,%d,%d) %.1f | %s" % ((y,) + tuple(IMG["tip"][CY + y, CX + CCOL]) + (LUM["tip"][CY + y, CX + CCOL], CH[int(kdt[y - CY0])]) + tuple(IMG["trial"][CY + y, CX + CCOL]) + (LUM["trial"][CY + y, CX + CCOL], CH[int(rc["trial"][4][y - CY0])])))
print("   beside, NOT the check, the same two rims in other columns: x: tip drawn, tip B | trial drawn, trial B")
for col in range(200, 401, 20):
    if col == CCOL: continue
    r_ = rims(col); print("     x %d: %s, %s | %s, %s" % (col, r_["tip"][0], r_["tip"][2], r_["trial"][0], r_["trial"][2]))
if part_ is None or part_ > 2:
    print("C PARTS BY MORE THAN 2 px (or a rim was not found): by this check B's camera is not the page's; B's numbers are NOT USED and not printed.")
    print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)); sys.exit(0)
print("C: within 2 px in the named column. B's numbers follow.")
print("== B. in each px of the two boxes, the kind of the triangle nearest the camera at the px's MIDDLE (letters as above), beside the px that A counts (# = Lum at least 160 and G at least 0.81 R; , = not)")
for nm, x0, x1, y0, y1 in BOX:
    R = {}
    for k in FILM:
        tids, nc = raster(L[k], CX + x0, CX + x1, CY + y0, CY + y1, [(0.0, 0.0)] + G8); R[k] = (kinds(tids[0]), [kinds(t) for t in tids[1:]], tids[0]); print("   %s, %s: triangles that reach the box %d" % (nm, k, nc))
    print("   %s, x %d..%d left to right: y | tip kinds | tip A | trial kinds | trial A" % (nm, x0, x1))
    for r in range(y1 - y0 + 1):
        print("     %d | %s | %s | %s | %s" % (y0 + r, "".join(CH[int(v)] for v in R["tip"][0][r]), "".join("#" if v else "," for v in PALE["tip"][CY + y0 + r, CX + x0:CX + x1 + 1]), "".join(CH[int(v)] for v in R["trial"][0][r]), "".join("#" if v else "," for v in PALE["trial"][CY + y0 + r, CX + x0:CX + x1 + 1])))
    for k in FILM:
        km = R[k][0]; cnt = {}
        for v in km.ravel().tolist(): cnt[NAMES[v] if v >= 0 else "nothing of the head's file"] = cnt.get(NAMES[v] if v >= 0 else "nothing of the head's file", 0) + 1
        k64 = np.stack(R[k][1]); teeth64 = ((k64 == 5) | (k64 == 6)).sum(0); ns64 = notskin(k64).sum(0); pl = PALE[k][CY + y0:CY + y1 + 1, CX + x0:CX + x1 + 1]
        print("   %s, %s: px by the kind at the middle: %s | px whose middle is not skin: %d | of the 64 places a px: on teeth %d places in %d px, on anything not skin %d places in %d px" % (nm, k, ", ".join("%s %d" % kv for kv in sorted(cnt.items(), key=lambda kv: -kv[1])), int(notskin(km).sum()), int(teeth64.sum()), int((teeth64 > 0).sum()), int(ns64.sum()), int((ns64 > 0).sum())))
        print("      the %d px that A counts in %s: kind at the middle: %s | with at least one of the 64 places on teeth: %d | with none of the 64 on anything not skin: %d" % (int(pl.sum()), k, ", ".join("%s %d" % (NAMES[v] if v >= 0 else "nothing", int(((km == v) & pl).sum())) for v in sorted(set(km[pl].tolist()))) or "none", int(((teeth64 > 0) & pl).sum()), int(((ns64 == 0) & pl).sum())))
    ch = np.nonzero(~notskin(R["tip"][0]) & notskin(R["trial"][0])); back = int((notskin(R["tip"][0]) & ~notskin(R["trial"][0])).sum())
    print("   %s: px whose middle goes from skin in the tip to not skin in the trial: %d (the other way: %d). Each: x, y | tip kind -> trial kind | tip's drawn colour | trial's drawn colour | A counts it in tip, in trial | the nearest moved point (in the tip's view), its px away, its drop in mm along the still's up" % (nm, len(ch[0]), back))
    for r, c in zip(*ch):
        x = x0 + c; y = y0 + r; sx = CX + x + 0.5; sy = CY + y + 0.5
        if len(mv): dd = np.hypot(a["X"][mv] - sx, a["Y"][mv] - sy); m = int(mv[dd.argmin()]); near = "point %d, %.1f px, %.3f mm" % (m, dd.min(), drop[m])
        else: near = "none moved"
        print("     x %d, y %d | %s -> %s | (%d,%d,%d) | (%d,%d,%d) | %s, %s | %s" % ((x, y, NAMES[int(R["tip"][0][r, c])] if R["tip"][0][r, c] >= 0 else "nothing", NAMES[int(R["trial"][0][r, c])]) + tuple(IMG["tip"][CY + y, CX + x]) + tuple(IMG["trial"][CY + y, CX + x]) + (bool(PALE["tip"][CY + y, CX + x]), bool(PALE["trial"][CY + y, CX + x]), near)))
print("NOT READ: the readers' own rim lines, stick bands and Lum; the drawer's own places a px; whether the toothpick, the body or the room stands before these px (not laid here); the light on any px; the stills of ticks 18 and 70; the seat's stills. No word on how a still reads to the eye. No bar; line 8 and P1 stay as they read.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
