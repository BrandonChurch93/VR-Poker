# p1_form_points_read.py -- the read of p1_form_points_words.txt (pushed before this tool): the points that the form "fold 2" of
# p1_make_paper.txt would move on the placed film, laid under the px of the kept seat still of the laugh AS PLACED (nothing is moved).
# Two pushed tools are carried by running their first parts, no line of them changed: way2_forecast.py up to its line "def wf(face):"
# (the form found again) and p1_film_stick_read.py up to its line that opens the still (the camera, the pose, the stick, the raster).
# By files alone: no make, no draw, no test, no bar; no file written; the still's colours are not read. Under ulimit -v 3000000,
# python3 -B. One process. No line is cut. The 64 places a px are this tool's own (the middles of an 8 x 8 grid); the drawer's own 16
# places: UNKNOWN. Depth is tested among the head's, the balls' and (second count) the stick's triangles: the body and the room are NOT laid.
import sys, io, os, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t1 = time.time(); E = "/tmp/vh/excess/"; WJ = "/tmp/vh/lower4/drawB/weights.jsonl"; NAMES = "/tmp/vh/game/src/faces/names.ts"
def carry_part(path, cut, argv):
    src = open(path).read(); assert src.count(cut) == 1, (path, cut, src.count(cut)); ns = {"__name__": "carried"}; buf = io.StringIO(); old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(buf): exec(compile(src[:src.index(cut)], path, "exec"), ns)
    sys.argv = old; return ns, buf.getvalue().splitlines(), src[:src.index(cut)].count("\n"), src.count("\n")
WP = E + "way2_forecast.py"; ARGV = ["x", "film", E + "own_peak_fold_eased.py", E + "jaw050_rows_faces.py", E + "line10_seat_faces.py", E + "line10_rim_more.py", E + "line10_rim_sum.py", E + "line10_rims.py", WJ, NAMES, E + "line8_by_shape.py", "58"]
W2, wl, wn, wall = carry_part(WP, "\ndef wf(face):", ARGV); tw = time.time() - t1
SP = "/tmp/vh/u2/p1_film_stick_read.py"; S, sl, sn, sall = carry_part(SP, "IMG = np.asarray(Image.open(STILL)", sys.argv[:1]); blob = S["blob"]
print("p1_form_points_read.py | carried (1): %s blob %s, up to its line 'def wf(face):' (%d of its %d lines), arguments: %s | it printed %d lines, here whole:" % (WP, blob(WP), wn, wall, " ".join(ARGV[1:]), len(wl)))
for l in wl: print("   | " + l)
kept = [l for l in open(E + "way2.film.out").read().splitlines() if l.strip().startswith("THE FORM found again")]; now = [l for l in wl if l.strip().startswith("THE FORM found again")]
same_form = len(kept) == 1 and len(now) == 1 and kept[0] == now[0]
print("== F1. the line 'THE FORM found again' against Dec 10's kept line in %sway2.film.out (blob %s): one and the same, character for character: %s | this part took %.1f s" % (E, blob(E + "way2.film.out"), same_form, tw))
if not same_form: print("STOPPED: the form is not found as on Dec 10; nothing counted. Dec 10's line: %s" % kept); sys.exit(2)
print("== carried (2): %s blob %s, up to its line that opens the still (%d of its %d lines); it printed %d lines, of which these again, whole:" % (SP, blob(SP), sn, sall, len(sl)))
for l in sl:
    if l.startswith(("p1_film_stick_read.py |", "== the two loads", "== the stick laid", "== Q3.", "== the still's own row", "   the box read")): print("   | " + l)
moved, drop, inv = np.asarray(W2["moved"], bool), np.asarray(W2["drop"], float), np.asarray(W2["inv"])
T0, T, isH, hi, ovP, stP, X, Y, Z, raster, PAT, nTB, foldT, fold, kind, mmpx = (S[k] for k in "T0 T isH hi ovP stP X Y Z raster PAT nTB foldT fold kind mmpx".split())
same_p = len(W2["P0"]) == len(S["P0"]) and bool(np.array_equal(np.asarray(W2["P0"]), np.asarray(S["P0"]))) and len(moved) == len(S["P0"]); same_f = bool(np.array_equal(np.asarray(W2["fold"], bool), np.asarray(fold, bool)))
print("== the two carried loads: the rest points one for one the same (%d and %d): %s | the fold's points the same: %s" % (len(W2["P0"]), len(S["P0"]), same_p, same_f))
if not (same_p and same_f): print("STOPPED: the two loads are not one for one; nothing counted."); sys.exit(2)
mv = np.nonzero(moved)[0]; dropP = drop[inv]; fold = np.asarray(fold, bool)
print("== F2. points the form moves: %d | of them fold points: %d | the points over 0.5 mm over the rim at the pose record's pose: %d, of them among the moved: %d (not among them: %s) | drops: greatest %.2f mm, least %.3f mm, their sum %.2f mm" % (len(mv), int(fold[mv].sum()), len(ovP), len(set(ovP) & set(mv.tolist())), ", ".join(map(str, sorted(set(ovP) - set(mv.tolist())))) or "none", dropP[mv].max() * 1000, dropP[mv].min() * 1000, dropP[mv].sum() * 1000))
print("   the greatest drop %.2f mm is %.2f px at this still's scale at the lips (%.3f px a mm); the drop's length in the view is at most this (its direction in the view: NOT READ)" % (dropP[mv].max() * 1000, dropP[mv].max() * 1000 / mmpx, 1 / mmpx))
movT = moved[T0].any(1); mt = np.nonzero(movT)[0]; isM = np.zeros(len(T), bool); isM[:len(T0)] = movT; kc = {}
for t in mt: kc[kind(int(t))] = kc.get(kind(int(t)), 0) + 1
print("== F4. triangles of the head holding a moved point: %d of %d | by kind: %s | of the %d fold triangles holding a point over the rim, holding a moved point: %d" % (len(mt), len(T0), "; ".join("%s %d" % kv for kv in sorted(kc.items())), len(hi), int(movT[hi].sum())))
obx = (S["bx0"], S["bx1"], S["by0"], S["by1"]); xs = X[T0[mt]]; ys = Y[T0[mt]]
bx0 = min(max(int(np.floor(xs.min())) - 8, 0), obx[0]); bx1 = max(min(int(np.ceil(xs.max())) + 8, 1279), obx[1]); by0 = min(max(int(np.floor(ys.min())) - 8, 0), obx[2]); by1 = max(min(int(np.ceil(ys.max())) + 8, 719), obx[3])
gy, gx = np.mgrid[by0:by1 + 1, bx0:bx1 + 1]; tx = X[T]; ty = Y[T]
candAll = np.nonzero((tx.max(1) >= bx0) & (tx.min(1) <= bx1 + 1) & (ty.max(1) >= by0) & (ty.min(1) <= by1 + 1) & (Z[T].min(1) > 0))[0]; S["gx"] = gx; S["gy"] = gy
print("   the box widened: the stick tool's x %d..%d, y %d..%d; now x %d..%d, y %d..%d (%d px); triangles that reach it %d of %d" % (obx[0], obx[1], obx[2], obx[3], bx0, bx1, by0, by1, gx.size, len(candAll), len(T)))
res = {}; names = ("without the stick", "with the stick")
for name, cset in zip(names, (candAll[candAll < nTB], candAll)):
    S["cand"] = cset; nM = np.zeros(gx.shape, int); nH = np.zeros(gx.shape, int); tc = np.zeros(len(T), int); ta = time.time()
    for ox, oy in PAT["the 64"]:
        tid, cov = raster(ox, oy); ok = tid >= 0; tcl = np.clip(tid, 0, None); m = ok & isM[tcl]; nM += m; nH += ok & isH[tcl]; tc += np.bincount(tid[m], minlength=len(T))
    bk = {}
    for t in np.nonzero(tc)[0]: bk[kind(int(t))] = bk.get(kind(int(t)), 0) + int(tc[t])
    res[name] = (nM, nH)
    print("== the 64, %s (%d triangles tested, %.1f s): places whose NEAREST surface is a triangle holding a moved point: %d, in %d px (%.2f px in sum; the greatest in one px %d of 64) | by the kind of triangle: %s" % (name, len(cset), time.time() - ta, int(nM.sum()), int((nM > 0).sum()), nM.sum() / 64.0, int(nM.max()), "; ".join("%s %d" % kv for kv in sorted(bk.items()))))
    print("   F3. the control, places whose nearest surface is a fold triangle holding a point over the rim: %d, in %d px | px with a place of the moved and a place of the control: %d | px with a place of the moved and none of the control: %d | px of the control with no place of the moved: %d" % (int(nH.sum()), int((nH > 0).sum()), int(((nM > 0) & (nH > 0)).sum()), int(((nM > 0) & (nH == 0)).sum()), int(((nM == 0) & (nH > 0)).sum())))
print("== the %d moved points, each (greatest drop first): drop mm | mm over the rim, or '-' where the point has no rim edge over it | the px its place falls in (floor) | of that px's 64 places: nearest on a triangle holding a moved point, without the stick and with | of the control, without the stick" % len(mv))
inC = []; inM = []
for i in sorted(mv.tolist(), key=lambda k: -dropP[k]):
    x = int(np.floor(X[i])); y = int(np.floor(Y[i])); r = y - by0; c = x - bx0; a = [int(res[n][0][r, c]) for n in names]; h0 = int(res[names[0]][1][r, c])
    if h0 > 0: inC.append(i)
    if a[0] > 0: inM.append(i)
    print("   point %d: drop %.3f mm | %s | px %d,%d | %d, %d | %d" % (i, dropP[i] * 1000, ("%.2f" % (stP[i] * 1000)) if i in stP else "-", x, y, a[0], a[1], h0))
pxs = sorted(set((int(np.floor(X[i])), int(np.floor(Y[i]))) for i in mv.tolist()))
print("== F6. of the %d moved points: in a px that holds a place of the control without the stick (one of its px): %d | in a px that holds a place of the moved: %d | the points fall in %d px" % (len(mv), len(inC), len(inM), len(pxs)))
print("F1 to F6 against the forecast of p1_form_points_words.txt: the lines above give each.")
print("NOT READ: how the surface stands WITH the form (the points are laid as placed; nothing is moved); the body and the room; the stick's visible flag; other poses; the close camera; the drawer's own 16 places. No word on how the still reads to the eye. No bar; P1 stays as it reads; no make is named here.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t1, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
