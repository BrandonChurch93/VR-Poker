"""line_height.py -- Vince's head: HOW MANY PX HIGH THE DARK OF THE LIPS' LINE STANDS in each of the 28 columns free of the stick, on stills I hold and on
the copy the bars name (F2's rest panel, brought to the same px across the mouth as the reader of record brings it). A READ BY FILES: no make, no draw,
no build; it rules nothing, HAS NO BAR and moves none. Usage: line_height.py [<the copy of F2's rest panel.png under /dev/shm>]   (from the clone,
under ulimit -v 3000000, python3 -B).
WHY: upper_floor.print.txt and upper_floor_copy.print.txt: with the fifth make the px the reader counts as upper lip stand at a middle of 0.06 to 0.12
of the skin's brightness; the copy's at 0.83. This read counts the dark itself.
THE RECIPE, WRITTEN BEFORE ANY SUCH HEIGHT WAS READ: L, the line's row and the line's px y1 of a column are the reader's (lips_rest_outline.py: Rec. 709
of the 8 bit values; the row of yLo..yHi of least mean L over the 11 middle columns; y1 the px of least L within 2 rows of it, the upper at a tie).
The skin's L of a column = the mean L of the 3 top rows and the 3 bottom rows of the 28 (the reader's skin rows, both sides together).
   MARK H (half way): a px is dark if its L is under half way between L at y1 and the skin's L. Height = 1 (y1) + the dark px upward from y1 without a
   break + the dark px downward without a break (never past the 28 rows).
   MARK S (half the skin): a px is dark if its L is under 0.5 of the skin's L. Height = 0 if y1 is not dark, else counted the same way.
Printed for each picture: L at y1 as a share of the skin's (least, middle, greatest over the 28); by each mark the 28 heights, their middle, least and
greatest. The stills (21) are upper_floor.py's; the copy is read at 40 by 28 px (means of about 3.4 by 3.5 px of the panel), x0, yLo, yHi = 0, 12, 16,
and no px of it is printed. No line is cut. No word is said on how a picture reads to the eye."""
import sys, os, hashlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; T0 = time.time()
LP = "/tmp/vh/linepaint5"; JR = "/tmp/vh/joinrest"; STEPS = ["P10", "P00", "C", "P20", "B25", "B00", "bare"]; BOX = (530.3, 519.7, 668.1, 616.3)
def made(s): return LP + ("/B_rough" if s == "bare" else "/J_%s_rough" % s) + "/vince_rough_seat_rest.png"
def prough(s): return ("/tmp/vh/normals/draw1_rough_placed" if s == "bare" else JR + "/L_%s_rough" % s) + "/vince_rough_seat_rest.png"
def pfilm(s): return ("/tmp/vh/lower4/drawB" if s == "bare" else JR + "/L_%s_film" % s) + "/vince_film_seat_rest.png"
KINDS = [("the fifth make's rough", made), ("the placed pair's rough", prough), ("the placed pair's film", pfilm)]
def heights(A, x0, ylo, yhi):
    L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; mid = list(range(x0 + 13, x0 + 24)); rows = list(range(ylo, yhi + 1))
    row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13; assert ya >= 0 and yb < L.shape[0]; H = []; S = []; sh = []
    for x in range(x0, x0 + 28):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; Ls = float(np.mean([L[y, x] for y in list(range(ya, ya + 3)) + list(range(yb - 2, yb + 1))]))
        sh.append(L[y1, x] / max(Ls, 1e-9))
        for mark, out in (((L[y1, x] + Ls) / 2.0, H), (0.5 * Ls, S)):
            if not L[y1, x] < mark: out.append(0); continue
            h = 1; y = y1 - 1
            while y >= ya and L[y, x] < mark: h += 1; y -= 1
            y = y1 + 1
            while y <= yb and L[y, x] < mark: h += 1; y += 1
            out.append(h)
    return row, np.array(H), np.array(S), np.array(sh)
def say(tag, r):
    row, H, S, sh = r
    print("   %s | the line's row y %d | L at the line's px as a share of the skin's: least %.2f, middle %.2f, greatest %.2f" % (tag, row, sh.min(), np.median(sh), sh.max()))
    for nm, v in (("MARK H (half way)     ", H), ("MARK S (half the skin)", S)):
        print("        %s: middle %.1f, least %d, greatest %d | the 28 columns: %s" % (nm, np.median(v), v.min(), v.max(), " ".join("%d" % a for a in v)))
print("line_height.py: 21 held seat rest stills at x0 624, yLo 363, yHi 369%s" % ("; and the copy, the box %s brought to 40 by 28 px" % (BOX,) if len(sys.argv) > 1 else "; no copy given"))
res = {}
for kn, fn in KINDS:
    print("===== %s" % kn)
    for s in STEPS:
        p = fn(s); assert "references/approved" not in p and os.path.isfile(p), p
        r = heights(np.asarray(Image.open(p).convert("RGB")).astype(float), 624, 363, 369); res[(kn, s)] = r
        say("%-4s %s | sha256 %s" % (s, p, hashlib.sha256(open(p, "rb").read()).hexdigest()[:12]), r)
if len(sys.argv) > 1:
    p = sys.argv[1]; assert p.startswith("/dev/shm/") and "references/approved" not in p
    print("===== the copy of F2's rest panel, brought to the same px across the mouth (numbers alone)")
    r = heights(np.asarray(Image.open(p).convert("RGB").resize((40, 28), Image.BOX, box=BOX)).astype(float), 0, 12, 16); res[("the copy", "")] = r; say("the copy", r)
print("===== SIDE BY SIDE (no bar): the middle of the 28 heights by MARK H | by MARK S ; the middle of L at the line's px as a share of the skin's")
for k, (row, H, S, sh) in res.items(): print("   %-23s %-4s | %.1f | %.1f ; %.2f" % (k[0], k[1], np.median(H), np.median(S), np.median(sh)))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
