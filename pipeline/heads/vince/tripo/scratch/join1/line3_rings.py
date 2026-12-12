"""line3_rings.py -- ONE READ BY FILE (line3_rings_words.txt, pushed before this tool existed): the toothpick's five rings on the
standing film and rough files, and by sum the width at the middle of its length after a drawing back of the two outer rings.
No make, no draw, no test run. It writes nothing but its print. Ends itself at 60 s."""
import sys, os, time, signal, shutil, hashlib, resource
signal.alarm(60); t00 = time.time()
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
print("line3_rings.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
def width(pl, rd, x):
    return 2 * float(np.interp(x, pl, rd))
RAD = {}
for tier, p in (("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")):
    d = M.load(p)["toothpick"]; P = np.asarray(d["P"], float) * 1000; tr = np.array(d["node"].get("translation", [0, 0, 0]), float) * 1000
    mid = P.mean(0); V = P - mid; w_, v_ = np.linalg.eigh(V.T @ V); dr = v_[:, -1]; t = V @ dr
    if abs((mid + t.min() * dr + tr)[0]) > abs((mid + t.max() * dr + tr)[0]): dr = -dr; t = -t
    back = t.max() - t; r = np.linalg.norm(V - np.outer(t, dr), axis=1); key = np.round(back, 1); pl = np.array(sorted(set(key.tolist()))); L0 = float(back.max())
    rd = np.array([float(r[key == v].mean()) for v in pl]); RAD[tier] = rd; w0 = width(pl, rd, L0 / 2); ok0 = abs(w0 - 3.82) <= 0.4
    print("######## %s: %s | blob %s | toothpick rows %d | length %.2f mm | THE RINGS, mm back from the outer end: rows, radius the least / the mean / the greatest: %s"
          % (tier.upper(), p, gb(p), len(P), L0, " | ".join("%.1f: %d, %.3f / %.3f / %.3f" % (v, int((key == v).sum()), float(r[key == v].min()), float(r[key == v].mean()), float(r[key == v].max())) for v in pl)))
    print("   the width at the middle of its length now (%.2f mm back): %.3f mm | CONTROL within 0.4 of 3.82: %s%s" % (L0 / 2, w0, "YES" if ok0 else "NO", "" if ok0 else " -- THE REST IS NOT TO BE USED"))
    for dd in (7.00, 8.00, 9.28):
        pl2 = pl.copy(); pl2[:2] = pl[:2] + dd; order = bool(np.all(np.diff(pl2) > 0)); L2 = L0 - dd; x2 = dd + L2 / 2; w2 = width(pl2, rd, x2)
        print("   the two outer rings (%.1f and %.1f) drawn back by %.2f mm: they stand %.2f and %.2f mm back from the old end; the rings keep their order: %s (the next ring %.1f; between them %.2f mm) | new length %.2f mm | the new middle %.2f mm back from the old end | the width there %.3f mm (now %.3f; the difference %+.3f) | within 0.4 of 3.82: %s, by %.3f mm"
              % (pl[0], pl[1], dd, pl2[0], pl2[1], "YES" if order else "NO", pl[2], pl[2] - pl2[1], L2, x2, w2, w0, w2 - w0, "YES" if abs(w2 - 3.82) <= 0.4 else "NO", 0.4 - abs(w2 - 3.82)))
print("######## the five radii the same on film and rough to 0.01 mm: %s (the greatest difference %.4f mm)" % ("YES" if len(RAD["film"]) == len(RAD["rough"]) and float(np.abs(RAD["film"] - RAD["rough"]).max()) <= 0.01 else "NO", float(np.abs(RAD["film"] - RAD["rough"]).max()) if len(RAD["film"]) == len(RAD["rough"]) else -1))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
