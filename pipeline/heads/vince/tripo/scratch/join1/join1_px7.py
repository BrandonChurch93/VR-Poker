"""join1_px7.py -- THE READ AFTER the one draw at the laugh (join1_draw7_words.txt, pushed before this tool existed; the lead's B6805).
It reads ONE still, vince_film_seat_laugh_t60.png: the fourth draw's (/dev/shm/join1/S_film, the standing film head) against the made
file's (/dev/shm/join1/M_laugh, the seven left), and prints the px that differ (any channel, any amount): how many INSIDE and OUTSIDE the
mouth's box (x 599..663, y 355..382, both ends in: join1_px2.py's box of tick 60), the greatest difference in levels on each side, and
each px with its place and its two colours (whole up to 300 px; the print says in its own text if the list is cut).
CONTROLS FIRST: (a) the fourth draw's still has the bytes and the sha256 its print names; (b) this reading on the first trial file's
still (/dev/shm/join1/T_film) against the fourth draw's gives what join1_px2.print.txt (0c84c8d9) gives for tick 60: inside 1 px
(greatest 3 levels), outside 25 px (greatest 9 levels); (c) the fourth draw's still against itself gives 0 px.
If a control does not hold the made file's still is NOT READ. It writes nothing. No draw, no test, no pin, no bar. Ends itself at 60 s."""
import sys, os, hashlib, shutil, time, signal
sys.dont_write_bytecode = True
t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s."); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
free = shutil.disk_usage("/").free // (1024 * 1024)
print("join1_px7.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
O = "/dev/shm/join1"; ONE = "vince_film_seat_laugh_t60.png"; SP = O + "/join1_draw.film_standing.print.txt"
a = "%s/S_film/%s" % (O, ONE); b = "%s/M_laugh/%s" % (O, ONE); t = "%s/T_film/%s" % (O, ONE); x0, x1, y0, y1 = 599, 663, 355, 382; CUT = 300
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
rgb = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
def read(pa, pb):
    A = rgb(pa); B = rgb(pb)
    if A.shape != B.shape: return None
    d = np.abs(B - A).max(2); m = d > 0; ys, xs = np.nonzero(m); inb = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    return A, B, d, xs, ys, inb
for p in (a, t, SP):
    if not os.path.isfile(p): print("NOT READ: %s is not there." % p); sys.exit(4)
# CONTROLS
want = "%s %d B sha256 %s |" % (ONE, os.path.getsize(a), sha(a)); ca = want in open(SP).read()
print("######## CONTROL (a): the fourth draw's still %s, %d B, sha256 %s: its print (%s) names these bytes and this sha256: %s" % (a, os.path.getsize(a), sha(a), SP, "YES" if ca else "NO"))
r = read(a, t); cb = False
if r is None: print("######## CONTROL (b): the first trial file's still is not of the fourth draw's size.")
else:
    A, B, d, xs, ys, inb = r; ni = int(inb.sum()); no = int((~inb).sum()); gi = int(d[ys[inb], xs[inb]].max()) if ni else 0; go = int(d[ys[~inb], xs[~inb]].max()) if no else 0
    cb = (ni, gi, no, go) == (1, 3, 25, 9)
    print("######## CONTROL (b): the first trial file's still (%s, %d B) against the fourth draw's by this reading: INSIDE the box %d px (greatest %d levels), OUTSIDE %d px (greatest %d levels) | join1_px2.print.txt gives inside 1 (3 levels), outside 25 (9 levels): %s"
          % (t, os.path.getsize(t), ni, gi, no, go, "THE SAME" if cb else "NOT THE SAME"))
r = read(a, a); cc = r is not None and len(r[3]) == 0
print("######## CONTROL (c): the fourth draw's still against itself: %d px differ: %s" % (len(r[3]) if r is not None else -1, "HOLDS" if cc else "DOES NOT HOLD"))
if not (ca and cb and cc): print("######## A CONTROL DOES NOT HOLD. THE MADE FILE'S STILL IS NOT READ."); sys.exit(5)
# THE READ
if not os.path.isfile(b): print("######## THE MADE FILE'S STILL %s IS NOT THERE. NOT READ." % b); sys.exit(6)
same = open(a, "rb").read() == open(b, "rb").read()
print("######## THE READ: the seat's still at tick 60 of the laugh C6.21 | the fourth draw's %s (%d B, sha256 %s) | the made file's %s (%d B, sha256 %s) | THE SAME BYTES: %s"
      % (a, os.path.getsize(a), sha(a), b, os.path.getsize(b), sha(b), "YES" if same else "NO"))
r = read(a, b)
if r is None: print("   the two stills are not of one size. NOT READ."); sys.exit(7)
A, B, d, xs, ys, inb = r; n = len(xs); ni = int(inb.sum()); no = int((~inb).sum())
print("   both %d x %d px | px that differ (any channel, any amount): %d of %d | the mouth's box x %d..%d, y %d..%d (both ends in): INSIDE %d px, OUTSIDE %d px"
      % (A.shape[1], A.shape[0], n, A.shape[0] * A.shape[1], x0, x1, y0, y1, ni, no))
if n == 0: print("   THE TWO STILLS DIFFER IN NO PX.")
else:
    sg = (B - A).sum(2)[ys, xs]
    print("   INSIDE: %d px, the greatest difference %s | OUTSIDE: %d px, the greatest difference %s | lighter on the made file (the three channels' sum) %d px, darker %d px, the sum the same %d px"
          % (ni, ("%d levels" % int(d[ys[inb], xs[inb]].max())) if ni else "none", no, ("%d levels" % int(d[ys[~inb], xs[~inb]].max())) if no else "none", int((sg > 0).sum()), int((sg < 0).sum()), int((sg == 0).sum())))
    print("   the box of all px that differ: x %d..%d, y %d..%d%s" % (xs.min(), xs.max(), ys.min(), ys.max(), (" | of those OUTSIDE: x %d..%d, y %d..%d" % (xs[~inb].min(), xs[~inb].max(), ys[~inb].min(), ys[~inb].max())) if no else ""))
    for word, sel in (("INSIDE", inb), ("OUTSIDE", ~inb)):
        ii = np.nonzero(sel)[0]; k = min(len(ii), CUT)
        print("   %s, each px: x,y the fourth draw's r,g,b -> the made file's r,g,b (%d of %d%s): %s" % (word, k, len(ii), "; THE LIST IS CUT HERE AT %d" % CUT if len(ii) > CUT else "; the list is whole",
              " | ".join("%d,%d %d,%d,%d -> %d,%d,%d" % ((xs[i], ys[i]) + tuple(A[ys[i], xs[i]]) + tuple(B[ys[i], xs[i]])) for i in ii[:k]) if k else "none"))
print("   THE FORECAST (5f926e19, not reworded): (D3) INSIDE 0 to 2 px: %s | (D2) OUTSIDE 0 to 5 px: %s; the greatest difference there under 10 levels: %s | (D5) the still is not byte for byte the fourth draw's: %s"
      % ("HELD" if ni <= 2 else "FELL", "HELD" if no <= 5 else "FELL", "HELD" if (no == 0 or int(d[ys[~inb], xs[~inb]].max()) < 10) else "FELL", "FELL (the same bytes; D2 and D3 hold with 0)" if same else "HELD"))
signal.alarm(0)
print("######## ended in %.1f s | root free %d MB, /dev/shm %d MB | nothing was written but this print" % (time.time() - t00, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
