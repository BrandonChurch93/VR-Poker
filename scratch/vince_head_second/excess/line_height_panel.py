"""line_height_panel.py -- Vince's head: line_height.py's two numbers ON THE COPY AT ITS OWN PX (F2's rest panel, not brought down), to say how much of
line_height.print.txt's copy line is the bringing down by means. A READ BY FILES; it rules nothing, HAS NO BAR. Usage: line_height_panel.py <the copy
of F2's rest panel.png under /dev/shm>. No px of the copy is printed: numbers alone.
THE RECIPE, WRITTEN BEFORE THE READ: the box (530.3, 519.7, 668.1, 616.3) of the panel is 40 by 28 px of the seat's still; one seat px is 3.445 panel px
across and 3.450 down. Panel columns: those of the 28 seat columns free of the stick (x 530 .. 626). Panel rows of the 28 seat rows: y 520 .. 616.
The line's row: the panel row of y 561 .. 578 (seat rows 12 .. 16) whose mean L over the panel columns of the 11 middle seat columns (x 575 .. 612) is
least. In each panel column the line's px y1: the px of least L within 7 panel rows (2 seat rows) of that row, the upper at a tie. The skin's L of a
column: the mean L of the top 10 and the bottom 10 of those panel rows (3 seat rows each side). MARK S: a px is dark if its L is under 0.5 of the
skin's L; height 0 if y1 is not dark, else 1 + the dark px upward without a break + downward without a break. MARK H: the same with the mark half way
between L at y1 and the skin's L. Printed over the panel columns: L at y1 as a share of the skin's (least, middle, greatest); each mark's heights in
panel px (middle, least, greatest) and the middle divided by 3.450 (seat px)."""
import sys, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; p = sys.argv[1]; assert p.startswith("/dev/shm/") and "references/approved" not in p
im = Image.open(p).convert("RGB"); assert im.size == (1200, 896), im.size; A = np.asarray(im).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
XS = range(530, 627); YA, YB = 520, 616; rows = list(range(561, 579)); mid = list(range(575, 613)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]
H = []; S = []; sh = []
for x in XS:
    c = list(range(row - 7, row + 8)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; Ls = float(np.mean([L[y, x] for y in list(range(YA, YA + 10)) + list(range(YB - 9, YB + 1))])); sh.append(L[y1, x] / max(Ls, 1e-9))
    for mark, out in (((L[y1, x] + Ls) / 2.0, H), (0.5 * Ls, S)):
        if not L[y1, x] < mark: out.append(0); continue
        h = 1; y = y1 - 1
        while y >= YA and L[y, x] < mark: h += 1; y -= 1
        y = y1 + 1
        while y <= YB and L[y, x] < mark: h += 1; y += 1
        out.append(h)
H = np.array(H); S = np.array(S); sh = np.array(sh)
print("line_height_panel.py: the panel 1200 x 896 px at its own px; %d panel columns x 530..626; the line's row y %d (seat row %.1f of the 28)" % (len(H), row, (row - 519.7) / 3.45))
print("   L at the line's px as a share of the skin's: least %.2f, middle %.2f, greatest %.2f" % (sh.min(), np.median(sh), sh.max()))
for nm, v in (("MARK H (half way)     ", H), ("MARK S (half the skin)", S)):
    print("   %s in panel px: middle %.1f, least %d, greatest %d | the middle in seat px (by 3.450): %.2f; the greatest in seat px: %.2f; columns of height 0: %d of %d" % (nm, np.median(v), v.min(), v.max(), np.median(v) / 3.45, v.max() / 3.45, int((v == 0).sum()), len(v)))
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
