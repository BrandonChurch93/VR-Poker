# fold2c_px_kind.py <base stills' folder> <form C stills' folder> -- a READ of stills that exist; no draw, no make, no file written.
# For the seat's still at ticks 18, 60, 70: every px that differs between base and form C, and to which of the BASE's px at the same
# column form C's px stands nearest (sum of the three channels' steps): the same row, the row below (y+1: the picture there has gone
# UP by one px), the row above (y-1: gone DOWN), or none of the three within 8. The words' forecast (fold2c_build_words.txt, written
# before the draws) was: "lip edge up to 1 px higher in a few columns or the same". This print says the count per kind; it says
# nothing of how the still reads to the eye. Forecast of cost: under 5 s, under 250 MB, root 0 MB, /dev/shm 0 MB.
import sys, os, shutil, resource, time
import numpy as np
from PIL import Image
t0 = time.time(); BASE, FORM = sys.argv[1], sys.argv[2]
free = lambda p: shutil.disk_usage(p).free // (1024 * 1024)
print("fold2c_px_kind.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | base %s | form C %s" % (free("/"), free("/dev/shm"), BASE, FORM))
assert free("/") >= 1640
def still(folder, t): return np.asarray(Image.open("%s/vince_film_seat_laugh_t%d.png" % (folder, t)).convert("RGB"), np.int16)
for t in (18, 60, 70):
    A, B = still(BASE, t), still(FORM, t); d = np.abs(A - B).max(2); ys, xs = np.nonzero(d); kinds = dict(same=0, up=0, down=0, none=0); rows = []
    for y, x in sorted(zip(ys.tolist(), xs.tolist())):
        c = B[y, x]; ds = dict(same=int(np.abs(c - A[y, x]).sum()), up=int(np.abs(c - A[y + 1, x]).sum()), down=int(np.abs(c - A[y - 1, x]).sum()))
        k = min(ds, key=ds.get); k = k if ds[k] <= 8 else "none"; kinds[k] += 1
        rows.append("%d,%d %s>%s %s(%d|%d|%d)" % (x, y, "%d.%d.%d" % tuple(A[y, x]), "%d.%d.%d" % tuple(c), k, ds["same"], ds["up"], ds["down"]))
    cols = sorted(set(xs.tolist()))
    print("== seat, tick %d | px that differ %d | in %d columns (x %d..%d), rows y %d..%d | nearest to the base's px: same row %d, the row below (gone up one px) %d, the row above (gone down one px) %d, none of the three within 8: %d"
          % (t, len(ys), len(cols), min(cols), max(cols), ys.min(), ys.max(), kinds["same"], kinds["up"], kinds["down"], kinds["none"]))
    print("   each px: x,y base r.g.b>form C r.g.b kind(step to same|to the row below|to the row above):")
    for i in range(0, len(rows), 4): print("   " + " ; ".join(rows[i:i + 4]))
print("== root free at the end: %d MB | this process's peak: %d MB | %.1f s" % (free("/"), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t0))
