# p1_rough_points_read.py -- the read (2) of p1_rough_stick_words.txt (pushed before this tool): which of the rough's fold points over
# 0.5 mm over the rim lie under the px of the 64-place count. p1_film_points_read.py carrying p1_rough_stick_read.py in place of the
# film's; the lines changed are in p1_rough_stick_note0.txt by diff. By files alone: no make, no draw, no test, no bar; no file written;
# the still's colours are not read. Under ulimit -v 3000000, python3 -B. One process. No line is cut. The 64 places a px are this tool's
# own; the drawer's own 4 places: UNKNOWN. Depth among the head's, the balls' and (second count) the stick's triangles; body and room NOT laid.
import sys, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True
t1 = time.time(); SP = "/tmp/vh/u2/p1_rough_stick_read.py"; SRC = open(SP).read(); CUT = "IMG = np.asarray(Image.open(STILL)"; assert SRC.count(CUT) == 1
ns = {"__name__": "carried"}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(SRC[:SRC.index(CUT)], SP, "exec"), ns)
held = buf.getvalue().splitlines()
print("p1_rough_points_read.py | carried: %s blob %s, up to its line that begins '%s' (%d of its %d lines); it printed %d lines, of which these four again, whole:" % (SP, ns["blob"](SP), CUT, SRC[:SRC.index(CUT)].count("\n"), SRC.count("\n"), len(held)))
for l in held:
    if l.startswith(("p1_rough_stick_read.py |", "== the two loads", "== the stick laid", "== Q3.")): print("   | " + l)
T0, T, isH, hi, ovP, stP, X, Y, raster, PAT, nTB, gx, bx0, by0 = (ns[k] for k in "T0 T isH hi ovP stP X Y raster PAT nTB gx bx0 by0".split())
candAll = ns["cand"]; pts = list(ovP); tri_of = {i: [int(t) for t in hi if i in T0[t]] for i in pts}; res = {}; names = ("without the stick", "with the stick")
for name, cset in zip(names, (candAll[candAll < nTB], candAll)):
    ns["cand"] = cset; near = np.zeros(gx.shape, int); tc = np.zeros(len(T), int)
    for ox, oy in PAT["the 64"]:
        tid, cov = raster(ox, oy); isn = (tid >= 0) & isH[np.clip(tid, 0, None)]; near += isn; tc += np.bincount(tid[isn], minlength=len(T))
    res[name] = (near, tc)
    print("== the 64, %s (%d triangles tested): places whose NEAREST surface is a fold triangle holding a point over the rim: %d, in %d px | the same summed over the %d triangles: %d | triangles of the %d with at least one place: %d" % (name, len(cset), int(near.sum()), int((near > 0).sum()), len(hi), int(tc[hi].sum()), len(hi), int((tc[hi] > 0).sum())))
print("== the %d points, each: mm over the rim | the px its place falls in (floor) | of that px's 64 places such places, without the stick and with | under the px of the count without the stick, under the px of the count with the stick | triangles of the %d that hold it | places nearest on those triangles, without and with" % (len(pts), len(hi)))
u41 = []; u36 = []; own0 = []; own1 = []
for i in sorted(pts, key=lambda k: -stP[k]):
    x = int(np.floor(X[i])); y = int(np.floor(Y[i])); r = y - by0; c = x - bx0; a = [int(res[n][0][r, c]) for n in names]; b = [int(res[n][1][tri_of[i]].sum()) for n in names]
    if a[0] > 0: u41.append(i)
    if a[1] > 0: u36.append(i)
    if b[0] > 0: own0.append(i)
    if b[1] > 0: own1.append(i)
    print("   point %d: %.2f mm over | px %d,%d (its place %.2f, %.2f) | %d of 64 without, %d with | under the px of the count without the stick: %s, under the px of the count with the stick: %s | triangles %d | places on them %d without, %d with" % (i, stP[i] * 1000, x, y, X[i], Y[i], a[0], a[1], "YES" if a[0] else "NO", "YES" if a[1] else "NO", len(tri_of[i]), b[0], b[1]))
pxs = sorted(set((int(np.floor(X[i])), int(np.floor(Y[i]))) for i in pts)); n0 = res[names[0]][0]
print("== sums: of the %d points, under the px of the count without the stick: %d (%s) | not under them: %d (%s)" % (len(pts), len(u41), ", ".join(map(str, sorted(u41))), len(pts) - len(u41), ", ".join(map(str, sorted(set(pts) - set(u41)))) or "none"))
print("   under the px of the count with the stick (with the stick): %d | not: %d (%s)" % (len(u36), len(pts) - len(u36), ", ".join(map(str, sorted(set(pts) - set(u36)))) or "none"))
print("   with at least one place on a triangle that holds them: %d without the stick, %d with | with none: without the stick %s; with the stick %s" % (len(own0), len(own1), ", ".join(map(str, sorted(set(pts) - set(own0)))) or "none", ", ".join(map(str, sorted(set(pts) - set(own1)))) or "none"))
print("   the %d points fall in %d px: %s | of the %d px that hold a place without the stick, px in which none of the %d points falls: %d" % (len(pts), len(pxs), ", ".join("%d,%d" % p for p in pxs), int((n0 > 0).sum()), len(pts), int((n0 > 0).sum()) - sum(1 for p in pxs if n0[p[1] - by0, p[0] - bx0] > 0)))
print("V3, V4 against the forecast (V3: the 64 without the stick 70 to 170 places, with the stick the number of p1_rough_stick.print; V4: of the 3 points 2 or 3 lie in a px of the count without the stick): the lines above give each.")
print("NOT READ: whether a point's own place is the nearest surface there; the body and the room; the stick's visible flag; other poses; the close camera; the drawer's own 16 places. No word on how the still reads to the eye. No bar; P1 stays as it reads.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t1, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
