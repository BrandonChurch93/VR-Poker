"""join1_px3.py -- THE READ AFTER the one draw at REST (join1_draw6_words.txt, pushed before this tool existed; the lead's B6771 (3),
(4)). It reads the standing stills (/dev/shm/fold2c/draw_rest_base) and the made file's stills (/dev/shm/join1/M_rest), seat and close,
and prints the px that differ (any channel, any amount): how many, the greatest difference in levels, their box, lighter or darker on
the made file, inside and outside the forecast's box of that view, and each px (the first 60, said if cut). If a view differs it
writes one PNG beside its print: the cut of the stills round the px that differ, standing | made | the px that differ in white, each
px drawn 8 x 8 (seat) or 4 x 4 (close). It writes nothing else. No draw, no test, no pin, no bar. Ends itself at 60 s."""
import sys, os, hashlib, shutil, time, signal
sys.dont_write_bytecode = True
t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s."); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
free = shutil.disk_usage("/").free // (1024 * 1024)
print("join1_px3.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
S = "/dev/shm/fold2c/draw_rest_base"; Mdir = "/dev/shm/join1/M_rest"; O = "/dev/shm/join1"
BOX = {"seat": (632, 647, 362, 377), "close": (548, 608, 460, 520)}; ZOOM = {"seat": 8, "close": 4}
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
for v in ("seat", "close"):
    a = "%s/vince_film_%s_rest.png" % (S, v); b = "%s/vince_film_%s_rest.png" % (Mdir, v); x0, x1, y0, y1 = BOX[v]
    if not (os.path.isfile(a) and os.path.isfile(b)): print("######## %s: a still is not there (standing %s, made %s). NOT READ." % (v, os.path.isfile(a), os.path.isfile(b))); continue
    same = open(a, "rb").read() == open(b, "rb").read()
    A = np.asarray(Image.open(a).convert("RGB")).astype(int); B = np.asarray(Image.open(b).convert("RGB")).astype(int)
    print("######## %s at REST: standing %s (%d B, sha256 %s, %d x %d px) | made %s (%d B, sha256 %s, %d x %d px) | the same bytes: %s"
          % (v, a, os.path.getsize(a), sha(a), A.shape[1], A.shape[0], b, os.path.getsize(b), sha(b), B.shape[1], B.shape[0], "YES" if same else "NO"))
    if A.shape != B.shape: print("   the two stills are not of one size. NOT READ."); continue
    d = np.abs(B - A).max(2); m = d > 0; n = int(m.sum()); ys, xs = np.nonzero(m)
    inb = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1); sg = (B - A).sum(2)[m]
    print("   px that differ (any channel, any amount): %d of %d | the forecast's box x %d..%d, y %d..%d: inside %d px, OUTSIDE %d px" % (n, m.size, x0, x1, y0, y1, int(inb.sum()), int((~inb).sum())))
    if n == 0: print("   THE TWO STILLS DIFFER IN NO PX."); continue
    print("   the greatest difference %d levels | their box x %d..%d, y %d..%d | lighter on the made file (the three channels' sum) %d px, darker %d px, the sum the same %d px"
          % (int(d.max()), xs.min(), xs.max(), ys.min(), ys.max(), int((sg > 0).sum()), int((sg < 0).sum()), int((sg == 0).sum())))
    if (~inb).any(): print("   OUTSIDE the forecast's box: %d px, their box x %d..%d, y %d..%d, the greatest difference there %d levels" % (int((~inb).sum()), xs[~inb].min(), xs[~inb].max(), ys[~inb].min(), ys[~inb].max(), int(d[ys[~inb], xs[~inb]].max())))
    print("   each px, x,y standing r,g,b -> made r,g,b (the first %d of %d%s): %s" % (min(n, 60), n, "; THE LIST IS CUT HERE" if n > 60 else "", " | ".join("%d,%d %d,%d,%d -> %d,%d,%d" % ((xs[i], ys[i]) + tuple(A[ys[i], xs[i]]) + tuple(B[ys[i], xs[i]])) for i in range(min(n, 60)))))
    z = ZOOM[v]; cx0 = max(0, min(int(xs.min()), x0) - 12); cx1 = min(A.shape[1] - 1, max(int(xs.max()), x1) + 12); cy0 = max(0, min(int(ys.min()), y0) - 12); cy1 = min(A.shape[0] - 1, max(int(ys.max()), y1) + 12)
    if (cx1 - cx0 + 1) * z * 3 > 4000 or (cy1 - cy0 + 1) * z > 3000: cx0, cx1, cy0, cy1 = max(0, x0 - 12), min(A.shape[1] - 1, x1 + 12), max(0, y0 - 12), min(A.shape[0] - 1, y1 + 12); cutsay = "the forecast's box and 12 px round it (the px that differ reach further; the cut does not hold them all)"
    else: cutsay = "the forecast's box, every px that differs, and 12 px round them"
    big = lambda X: np.repeat(np.repeat(X[cy0:cy1 + 1, cx0:cx1 + 1], z, 0), z, 1).astype(np.uint8)
    mk = np.where(m[..., None], 255, 0) * np.ones((1, 1, 3), int); gap = np.full(((cy1 - cy0 + 1) * z, 8, 3), 128, np.uint8)
    pic = np.concatenate([big(A), gap, big(B), gap, big(mk)], 1); out = "%s/join1_rest_pair_%s.png" % (O, v); Image.fromarray(pic).save(out)
    print("   THE CUT %s: x %d..%d, y %d..%d of the still (%s), each px %d x %d, standing | made | the px that differ in white, grey bars between | %d B, sha256 %s, %d x %d px"
          % (out, cx0, cx1, cy0, cy1, cutsay, z, z, os.path.getsize(out), sha(out), pic.shape[1], pic.shape[0]))
signal.alarm(0)
print("######## ended in %.1f s | root free %d MB, /dev/shm %d MB | nothing was written but this print and the cuts named above" % (time.time() - t00, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
