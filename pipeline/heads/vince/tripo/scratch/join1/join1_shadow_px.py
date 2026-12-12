"""join1_shadow_px.py -- THE READ OF THE STILLS of the one page run with the seat's top light's shadow taken out (join1_shadow_words.txt,
pushed before this tool existed; the lead's B6878 (2)). join1_px8.py's own reading (the same lines for the colours and the difference) over
six names: close and seat at ticks 18, 60, 70 of the laugh C6.21. Four folders in /dev/shm/join1: S_film (the standing file, shadow on, the
fourth draw), M_laugh (the made file, shadow on), S_off (the standing file, shadow out), M_off (the made file, shadow out).
For each name: (N6) S_film against S_off; M_laugh against M_off; (N7) S_off against M_off, each px with its place and its two colours (whole
up to 300 px a still; the print says in its own text if a list is cut); seat stills INSIDE and OUTSIDE the mouth's box (x 599..663,
y 355..382, both ends in); and for the seat's three px of item 6 (605,368 at tick 18; 612,374 at tick 60; 603,369 at tick 70) the colour
in each of the four folders.
CONTROLS FIRST: (a) each of the fourth draw's six has the bytes and the sha256 its print names; (b) the made file's six with the shadow on
against the fourth draw's give what join1_px7.print.txt and join1_px8.print.txt give; (c) a still against itself gives 0 px.
If a control does not hold, or a draw's folder does not hold exit 0 and six stills, the new stills are NOT READ.
It writes nothing. No draw. Ends itself at 60 s."""
import sys, os, hashlib, shutil, time, signal, resource
sys.dont_write_bytecode = True
t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s."); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
free = shutil.disk_usage("/").free // (1024 * 1024)
print("join1_shadow_px.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
O = "/dev/shm/join1"; SP = O + "/join1_draw.film_standing.print.txt"; x0, x1, y0, y1 = 599, 663, 355, 382; CUT = 300
SIX = ["vince_film_close_laugh_t18.png", "vince_film_close_laugh_t60.png", "vince_film_close_laugh_t70.png",
       "vince_film_seat_laugh_t18.png", "vince_film_seat_laugh_t60.png", "vince_film_seat_laugh_t70.png"]
# shadow on, the made file against the fourth draw (join1_px8.print.txt; seat t60: join1_px7.print.txt): close (px, levels); seat (inside px, levels, outside px, levels)
ON = {SIX[0]: (3, 18), SIX[1]: (9, 22), SIX[2]: (7, 13), SIX[3]: (1, 4, 0, 0), SIX[4]: (1, 3, 0, 0), SIX[5]: (1, 2, 0, 0)}
THREE = {SIX[3]: (605, 368), SIX[4]: (612, 374), SIX[5]: (603, 369)}
FOLD = (("S_film", "the standing file, shadow on"), ("M_laugh", "the made file, shadow on"), ("S_off", "the standing file, shadow out"), ("M_off", "the made file, shadow out"))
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
def short(r):
    A, B, d, xs, ys, inb = r; k = len(xs)
    if k == 0: return "0 px differ"
    return "%d px differ of %d, the greatest difference %d levels, their box x %d..%d, y %d..%d" % (k, A.shape[0] * A.shape[1], int(d.max()), xs.min(), xs.max(), ys.min(), ys.max())
p = lambda fo, n: "%s/%s/%s" % (O, fo, n)
sptext = open(SP).read() if os.path.isfile(SP) else ""; allok = True
for n in SIX:
    a = p("S_film", n); b = p("M_laugh", n); seat = "_seat_" in n
    if not (os.path.isfile(a) and os.path.isfile(b)): print("######## CONTROLS %s: a still is not there (the fourth draw's %s, the made file's with the shadow on %s)." % (n, os.path.isfile(a), os.path.isfile(b))); allok = False; continue
    ca = ("%s %d B sha256 %s |" % (n, os.path.getsize(a), sha(a))) in sptext
    r = read(a, b); got = counts(r, seat) if r is not None else None; cb = got == ON[n]
    r2 = read(a, a); cc = r2 is not None and len(r2[3]) == 0
    print("######## CONTROLS %s: (a) the fourth draw's still %d B, sha256 %s, as its print names it: %s | (b) the made file's still with the shadow on against it by this reading %s; the earlier prints give %s (%s): %s | (c) against itself 0 px: %s"
          % (n, os.path.getsize(a), sha(a), "YES" if ca else "NO", str(got), str(ON[n]), "inside px, levels, outside px, levels" if seat else "px, levels", "THE SAME" if cb else "NOT THE SAME", "HOLDS" if cc else "DOES NOT HOLD"))
    allok = allok and ca and cb and cc
for fo in ("S_off", "M_off"):
    ex = open(p(fo, "exit.txt")).read().strip() if os.path.isfile(p(fo, "exit.txt")) else "(no exit.txt)"
    have = [n for n in SIX if os.path.isfile(p(fo, n))]
    print("######## THE DRAW'S FOLDER %s/%s: its exit %s | stills of the six there: %d" % (O, fo, ex, len(have)))
    allok = allok and ex == "0" and len(have) == 6
if not allok: print("######## A CONTROL DOES NOT HOLD OR A DRAW'S FOLDER IS NOT WHOLE. THE NEW STILLS ARE NOT READ."); sys.exit(5)
n6 = []; n7 = []
for n in SIX:
    seat = "_seat_" in n; tick = n.split("_t")[1][:2]
    print("######## THE READ %s" % n)
    for fo, w in FOLD: print("   %s (%s): %d B, sha256 %s" % (fo, w, os.path.getsize(p(fo, n)), sha(p(fo, n))))
    # N6: the shadow out against the shadow on, one file
    for fa, fb, w in (("S_film", "S_off", "the standing file"), ("M_laugh", "M_off", "the made file")):
        same = open(p(fa, n), "rb").read() == open(p(fb, n), "rb").read(); r = read(p(fa, n), p(fb, n))
        print("   SHADOW ON AGAINST SHADOW OUT, %s (%s against %s): THE SAME BYTES: %s | %s" % (w, fa, fb, "YES" if same else "NO", "not of one size, NOT READ" if r is None else short(r)))
        if fa == "S_film" and seat:
            n6.append((tick, not same))
            if same: print("   THE STANDING FILE'S SEAT STILL IS BYTE FOR BYTE THE FOURTH DRAW'S: this run says nothing of the top light's shadow at tick %s." % tick)
    # N7: the two files with the shadow out
    a = p("S_off", n); b = p("M_off", n); same = open(a, "rb").read() == open(b, "rb").read(); r = read(a, b)
    if r is None: print("   THE TWO FILES WITH THE SHADOW OUT: the two stills are not of one size. NOT READ."); n7.append((n, None)); continue
    A, B, d, xs, ys, inb = r; k = len(xs); n7.append((n, k))
    print("   THE TWO FILES WITH THE SHADOW OUT (S_off against M_off): THE SAME BYTES: %s | both %d x %d px | %s | with the shadow on they differed in %s (%s)"
          % ("YES" if same else "NO", A.shape[1], A.shape[0], short(r), str(ON[n]), "inside px, levels, outside px, levels" if seat else "px, levels"))
    if k:
        sg = (B - A).sum(2)[ys, xs]
        print("   lighter on the made file (the three channels' sum) %d px, darker %d px, the sum the same %d px" % (int((sg > 0).sum()), int((sg < 0).sum()), int((sg == 0).sum())))
        groups = (("INSIDE the mouth's box x %d..%d, y %d..%d" % (x0, x1, y0, y1), inb), ("OUTSIDE that box", ~inb)) if seat else (("ALL (a close still: no box)", np.ones(k, bool)),)
        for name, sel in groups:
            ii = np.nonzero(sel)[0]; shown = ii[:CUT]
            lst = " | ".join("%d,%d %d,%d,%d -> %d,%d,%d" % ((xs[i], ys[i]) + tuple(A[ys[i], xs[i]]) + tuple(B[ys[i], xs[i]])) for i in shown) or "none"
            print("   %s: %d px, the greatest difference %s | each px: x,y the standing file's r,g,b -> the made file's r,g,b (%d of %d; %s): %s"
                  % (name, len(ii), ("%d levels" % int(d[ys[ii], xs[ii]].max())) if len(ii) else "none", len(shown), len(ii), "the list is whole" if len(shown) == len(ii) else "THE LIST IS CUT HERE at %d px" % CUT, lst))
    if n in THREE:
        x, y = THREE[n]; cols = []
        for fo, w in FOLD: cols.append("%s %d,%d,%d" % ((fo,) + tuple(rgb(p(fo, n))[y, x])))
        so = tuple(rgb(a)[y, x]); mo = tuple(rgb(b)[y, x])
        print("   THE PX OF ITEM 6 at %d,%d (tick %s): %s | with the shadow out the two files draw it in ONE colour: %s" % (x, y, tick, " | ".join(cols), "YES" if so == mo else "NO"))
print("######## THE FORECAST (join1_shadow_words.txt, not reworded):")
print("   N6 each of the standing file's three seat stills with the shadow out is not byte for byte the fourth draw's: %s (%s)" % ("HELD" if all(v for t, v in n6) else "FELL", ", ".join("tick %s %s" % (t, "differs" if v else "THE SAME BYTES") for t, v in n6)))
kk = dict(n7); s18, s60, s70 = kk[SIX[3]], kk[SIX[4]], kk[SIX[5]]; cl = [kk[SIX[0]], kk[SIX[1]], kk[SIX[2]]]
ok7 = s60 == 0 and s70 == 0 and s18 in (0, 1) and all(c is not None and 0 <= c <= 10 for c in cl)
print("   N7 (the question, no bar) with the shadow out the seat's stills of the two files differ in 0 px at ticks 60 and 70 (read: %s and %s), in 0 or 1 px at tick 18 (read: %s); the close stills in 0 to 10 px each (read: %s, %s, %s): %s"
      % (str(s60), str(s70), str(s18), str(cl[0]), str(cl[1]), str(cl[2]), "HELD" if ok7 else "FELL"))
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024
print("   N8 the reading tool ends under 10 s with a peak under 400 MB: %s (%.1f s, %d MB)" % ("HELD" if el < 10 and pk < 400 else "FELL", el, pk))
print("######## ended in %.1f s (the alarm stood at 60 s) | root free %d MB, /dev/shm %d MB | nothing was written but this print" % (el, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
