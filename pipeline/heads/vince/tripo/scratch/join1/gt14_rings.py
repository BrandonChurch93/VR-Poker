# gt14_rings.py -- PART 2 of the lead's B7416: ONE read by file on the kept stills of /dev/shm/join1/gt13_stills; words, forecast and
# bound in gt14_words.txt (8bf03a80), pushed before this file existed. For each CLOSE pair, placed against made: the box of all px
# that differ, and the px that differ counted by rings of 40 px out from the box of those over 8. A ring is told by the greater of
# the px's distance in x and in y from that box (the count's own "box grown by 40 px on every side"). No picture; it writes its
# print alone. No list is cut.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt14_rings.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, resource
sys.dont_write_bytecode = True
BOUND = 50; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no further reading" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt14_rings.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640:
    print("STOP: root under 1,640 MB"); sys.exit(96)
import numpy as np
from PIL import Image
S = "/dev/shm/join1/gt13_stills"; RES = {}
WANT = {"close rest": (1874, 500, (751, 786, 519, 546), 602), "close laugh": (1802, 454, (721, 755, 562, 588), 599)}
def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()
for name, face, fn in (("close rest", "rest", "vince_film_close_rest.png"), ("close laugh", "laugh", "vince_film_close_laugh_t60.png")):
    pa = "%s/film_placed_%s/%s" % (S, face, fn); pb = "%s/film_made_%s/%s" % (S, face, fn)
    A = np.asarray(Image.open(pa).convert("RGB")).astype(np.int16); B = np.asarray(Image.open(pb).convert("RGB")).astype(np.int16)
    st = np.abs(A - B).max(axis=2); H, W = st.shape; dif = st > 0; a = int(dif.sum()); b = int((st > 8).sum())
    ys, xs = np.nonzero(st > 8); x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    ya, xa = np.nonzero(dif); X0, X1, Y0, Y1 = int(xa.min()), int(xa.max()), int(ya.min()), int(ya.max())
    yy, xx = np.mgrid[0:H, 0:W]; dx = np.maximum(np.maximum(x0 - xx, xx - x1), 0); dy = np.maximum(np.maximum(y0 - yy, yy - y1), 0); d = np.maximum(dx, dy)
    print("######## %s | placed sha256 %s | made sha256 %s | %d by %d px" % (name, sha(pa), sha(pb), W, H))
    print("   (a) px that differ: %d | (b) with a step over 8: %d | the box of (b): x %d..%d, y %d..%d | THE BOX OF ALL PX THAT DIFFER: x %d..%d, y %d..%d (%d wide, %d high)" % (a, b, x0, x1, y0, y1, X0, X1, Y0, Y1, X1 - X0 + 1, Y1 - Y0 + 1))
    print("   THE RINGS (px that differ | of them over 8 | the greatest step | px of the ring inside the still | the box of the ring's px that differ | of them left of, right of, above, below the box of (b), by the greater distance):")
    beyond = 0; rings = []; k = 0; dmax = int(d.max())
    while True:
        lo, hi = (None, 0) if k == 0 else (40 * (k - 1), 40 * k); m = (d == 0) if k == 0 else ((d > lo) & (d <= hi))
        if k > 0 and lo >= dmax: break
        md = m & dif; n = int(md.sum()); o8 = int((m & (st > 8)).sum()); g = int(st[m].max()) if m.any() else 0
        if n:
            yr, xr = np.nonzero(md); bx = "x %d..%d, y %d..%d" % (xr.min(), xr.max(), yr.min(), yr.max())
            horiz = dx[md] >= dy[md]; le = int((horiz & (xr < x0)).sum()); ri = int((horiz & (xr > x1)).sum()); ab = int((~horiz & (yr < y0)).sum()); be = int((~horiz & (yr > y1)).sum())
            where = "left %d, right %d, above %d, below %d" % (le, ri, ab, be)
        else:
            bx = "none"; where = "none"
        print("      %s: %d | %d | %d | %d | %s | %s" % ("the box of (b) itself" if k == 0 else "%d to %d px out" % (lo, hi), n, o8, g, int(m.sum()), bx, where))
        rings.append((k, n, o8, g))
        if k >= 2: beyond += n
        k += 1
    out = st[(d > 40) & dif]; hist = ", ".join("step %d: %d" % (s, int((out == s).sum())) for s in range(1, 9))
    print("   beyond 40 px out: %d px that differ; by step: %s; over 8: %d" % (beyond, hist, int((out > 8).sum())))
    RES[name] = (a, b, (x0, x1, y0, y1), beyond, rings, X1 - X0 + 1, Y1 - Y0 + 1, int(out.max()) if out.size else 0)
print("######## THE FORECAST (gt14_words.txt, not reworded):")
print("   R1 (the controls): %s : %s" % ("; ".join("%s (a) %d, (b) %d, box x %d..%d, y %d..%d, beyond 40 px %d" % ((n_, RES[n_][0], RES[n_][1]) + RES[n_][2] + (RES[n_][3],)) for n_ in RES), "HELD" if all(RES[n_][:4] == WANT[n_] for n_ in RES) else "FELL"))
def share(n_):
    r = {k: n for k, n, o8, g in RES[n_][4]}; return r.get(2, 0) + r.get(3, 0)
print("   R2 (over half of those beyond 40 px lie 40 to 80 and 80 to 120 px out together): %s : %s" % ("; ".join("%s %d of %d" % (n_, share(n_), RES[n_][3]) for n_ in RES), "HELD" if all(2 * share(n_) > RES[n_][3] for n_ in RES) else "FELL"))
print("   R3 (beyond 40 px no step over 8; the greatest there 1 to 8): %s : %s" % ("; ".join("%s greatest %d" % (n_, RES[n_][7]) for n_ in RES), "HELD" if all(1 <= RES[n_][7] <= 8 for n_ in RES) else "FELL"))
print("   R4 (the box of all px that differ under 400 px wide and under 400 px high): %s : %s" % ("; ".join("%s %d by %d" % (n_, RES[n_][5], RES[n_][6]) for n_ in RES), "HELD" if all(RES[n_][5] < 400 and RES[n_][6] < 400 for n_ in RES) else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB | nothing was written but this print" % (time.time() - t00, BOUND, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024)))
