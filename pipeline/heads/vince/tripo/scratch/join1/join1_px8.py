"""join1_px8.py -- THE READ OF THE FIVE STILLS left unread by the one draw at the laugh (join1_px8_words.txt, pushed before this tool
existed; the lead's B6825 (1)). join1_px7.py's own reading (the same lines for the colours, the difference and the box) over five names:
close at ticks 18, 60, 70 and seat at ticks 18 and 70; the fourth draw's (/dev/shm/join1/S_film) against the made file's
(/dev/shm/join1/M_laugh). Seat stills: INSIDE and OUTSIDE the mouth's box (x 599..663, y 355..382, both ends in). Close stills: no box.
Each px with its place and its two colours (whole up to 300 px a still; the print says in its own text if a list is cut).
CONTROLS FIRST: (a) each of the fourth draw's five has the bytes and the sha256 its print names; (b) the first trial file's five
(/dev/shm/join1/T_film) against the fourth draw's give what join1_px2.print.txt (0c84c8d9) gives; (c) a still against itself gives 0 px.
If a control does not hold the made file's stills are NOT READ. It writes nothing. No draw. Ends itself at 60 s."""
import sys, os, hashlib, shutil, time, signal
sys.dont_write_bytecode = True
t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s."); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
free = shutil.disk_usage("/").free // (1024 * 1024)
print("join1_px8.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
O = "/dev/shm/join1"; SP = O + "/join1_draw.film_standing.print.txt"; x0, x1, y0, y1 = 599, 663, 355, 382; CUT = 300
FIVE = ["vince_film_close_laugh_t18.png", "vince_film_close_laugh_t60.png", "vince_film_close_laugh_t70.png", "vince_film_seat_laugh_t18.png", "vince_film_seat_laugh_t70.png"]
# join1_px2.print.txt (0c84c8d9), the first trial file against the fourth draw: close (px, levels); seat (inside px, levels, outside px, levels)
PX2 = {FIVE[0]: (5, 18), FIVE[1]: (10, 22), FIVE[2]: (7, 13), FIVE[3]: (1, 4, 39, 18), FIVE[4]: (1, 2, 48, 16)}
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
rgb = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
def read(pa, pb):
    A = rgb(pa); B = rgb(pb)
    if A.shape != B.shape: return None
    d = np.abs(B - A).max(2); m = d > 0; ys, xs = np.nonzero(m); inb = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    return A, B, d, xs, ys, inb
def counts(r, seat):
    A, B, d, xs, ys, inb = r
    if not seat: return (len(xs), int(d.max()))
    ni = int(inb.sum()); no = int((~inb).sum())
    return (ni, int(d[ys[inb], xs[inb]].max()) if ni else 0, no, int(d[ys[~inb], xs[~inb]].max()) if no else 0)
sptext = open(SP).read() if os.path.isfile(SP) else ""; allok = True
for n in FIVE:
    a = "%s/S_film/%s" % (O, n); t = "%s/T_film/%s" % (O, n); seat = "_seat_" in n
    if not (os.path.isfile(a) and os.path.isfile(t)): print("######## CONTROLS %s: a still is not there (the fourth draw's %s, the first trial file's %s)." % (n, os.path.isfile(a), os.path.isfile(t))); allok = False; continue
    ca = ("%s %d B sha256 %s |" % (n, os.path.getsize(a), sha(a))) in sptext
    r = read(a, t); got = counts(r, seat) if r is not None else None; cb = got == PX2[n]
    r2 = read(a, a); cc = r2 is not None and len(r2[3]) == 0
    print("######## CONTROLS %s: (a) the fourth draw's still %d B, sha256 %s, as its print names it: %s | (b) the first trial file's still against it by this reading %s; join1_px2.print.txt gives %s (%s): %s | (c) against itself 0 px: %s"
          % (n, os.path.getsize(a), sha(a), "YES" if ca else "NO", str(got), str(PX2[n]), "inside px, levels, outside px, levels" if seat else "px, levels", "THE SAME" if cb else "NOT THE SAME", "HOLDS" if cc else "DOES NOT HOLD"))
    allok = allok and ca and cb and cc
if not allok: print("######## A CONTROL DOES NOT HOLD. THE MADE FILE'S STILLS ARE NOT READ."); sys.exit(5)
for n in FIVE:
    a = "%s/S_film/%s" % (O, n); b = "%s/M_laugh/%s" % (O, n); seat = "_seat_" in n
    if not os.path.isfile(b): print("######## %s: THE MADE FILE'S STILL IS NOT THERE. NOT READ." % n); continue
    same = open(a, "rb").read() == open(b, "rb").read()
    print("######## THE READ %s | the fourth draw's %d B, sha256 %s | the made file's %d B, sha256 %s | THE SAME BYTES: %s" % (n, os.path.getsize(a), sha(a), os.path.getsize(b), sha(b), "YES" if same else "NO"))
    r = read(a, b)
    if r is None: print("   the two stills are not of one size. NOT READ."); continue
    A, B, d, xs, ys, inb = r; k = len(xs); ni = int(inb.sum()); no = int((~inb).sum())
    if k == 0: print("   both %d x %d px | THE TWO STILLS DIFFER IN NO PX." % (A.shape[1], A.shape[0]))
    else:
        sg = (B - A).sum(2)[ys, xs]
        print("   both %d x %d px | px that differ (any channel, any amount): %d of %d | the greatest difference %d levels | their box x %d..%d, y %d..%d | lighter on the made file (the three channels' sum) %d px, darker %d px, the sum the same %d px"
              % (A.shape[1], A.shape[0], k, A.shape[0] * A.shape[1], int(d.max()), xs.min(), xs.max(), ys.min(), ys.max(), int((sg > 0).sum()), int((sg < 0).sum()), int((sg == 0).sum())))
        groups = (("INSIDE the mouth's box x %d..%d, y %d..%d" % (x0, x1, y0, y1), inb), ("OUTSIDE that box", ~inb)) if seat else (("ALL (a close still: no box)", np.ones(k, bool)),)
        for word, sel in groups:
            ii = np.nonzero(sel)[0]; q = min(len(ii), CUT)
            print("   %s: %d px, the greatest difference %s | each px: x,y the fourth draw's r,g,b -> the made file's r,g,b (%d of %d%s): %s" % (word, len(ii), ("%d levels" % int(d[ys[ii], xs[ii]].max())) if len(ii) else "none", q, len(ii),
                  "; THE LIST IS CUT HERE AT %d" % CUT if len(ii) > CUT else "; the list is whole", " | ".join("%d,%d %d,%d,%d -> %d,%d,%d" % ((xs[i], ys[i]) + tuple(A[ys[i], xs[i]]) + tuple(B[ys[i], xs[i]])) for i in ii[:q]) if q else "none"))
    if seat: print("   THE FORECAST (5f926e19, not reworded): (D3) INSIDE 0 to 2 px: %s | (D2) OUTSIDE 0 to 5 px: %s; the greatest difference there under 10 levels: %s | (D5) not byte for byte the fourth draw's: %s"
                   % ("HELD" if ni <= 2 else "FELL", "HELD" if no <= 5 else "FELL", "HELD" if (no == 0 or int(d[ys[~inb], xs[~inb]].max()) < 10) else "FELL", "FELL (the same bytes; D2 and D3 hold with 0)" if same else "HELD"))
    else: print("   THE FORECAST (5f926e19, not reworded): (D4) 0 to 10 px: %s | (D5) not byte for byte the fourth draw's: %s" % ("HELD" if k <= 10 else "FELL", "FELL (the same bytes; D4 holds with 0)" if same else "HELD"))
signal.alarm(0)
print("######## ended in %.1f s | root free %d MB, /dev/shm %d MB | nothing was written but this print" % (time.time() - t00, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
