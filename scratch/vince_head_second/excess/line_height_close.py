"""line_height_close.py -- Vince's head: line_height.py's two numbers (how dark the line's px stands against the skin; how many px high the dark stands)
on the CLOSE rest stills I hold, at the join's rest (C) and the bare rest: the fifth make's rough, the placed pair's rough, the placed pair's film.
A READ BY FILES: no make, no draw, no build; it rules nothing, HAS NO BAR and moves none. Usage: line_height_close.py (from the clone, under
ulimit -v 3000000, python3 -B). The laugh, the smile and the spoken frame are not read: there the mouth stands open and the dark is the mouth's.
THE RECIPE, WRITTEN BEFORE ANY CLOSE STILL'S BRIGHTNESS WAS READ FOR IT: the close view's px by line_paint.make.print.txt of the first make (STATED by
that print for the join's rest): seat columns x 622..662 are close columns x 476..718, 1 seat px = 6.05 close px (2.100 mm against 0.349 mm at the
lips). The columns: the seat's 28 free of the stick, x 624..651, are close columns x 488..657 (170). In each column the line's px y1 = the px of least
L (Rec. 709 of the 8 bit values) in rows y 440..510, the upper at a tie. The skin's L of the column = the mean L of rows y1 - 84 .. y1 - 73 and
y1 + 67 .. y1 + 78 (the seat recipe's skin rows, 12 to 14 rows over and 11 to 13 under, times 6.05). MARK S: a px is dark if its L is under 0.5 of
the skin's L; height 0 if y1 is not dark, else 1 + the dark px upward without a break + downward without a break (never past y1 - 72 or y1 + 66).
MARK H: the same with the mark half way between L at y1 and the skin's L. Printed over the 170 columns: L at y1 as a share of the skin's (least,
middle, greatest); each mark's heights in close px (middle, least, greatest), the middle and the greatest divided by 6.05 (seat px), and the columns
of height 0. No line is cut. No word is said on how a still reads to the eye."""
import sys, os, hashlib, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; LP = "/tmp/vh/linepaint5"; JR = "/tmp/vh/joinrest"
ST = [("the fifth make's rough, C", LP + "/J_C_rough/vince_rough_close_rest.png"), ("the fifth make's rough, bare", LP + "/B_rough/vince_rough_close_rest.png"),
      ("the placed pair's rough, C", JR + "/L_C_rough/vince_rough_close_rest.png"), ("the placed pair's rough, bare", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_rest.png"),
      ("the placed pair's film, C", JR + "/L_C_film/vince_film_close_rest.png"), ("the placed pair's film, bare", "/tmp/vh/lower4/drawB/vince_film_close_rest.png")]
print("line_height_close.py: %d close rest stills; columns x 488..657; rows searched y 440..510; 1 seat px = 6.05 close px" % len(ST)); side = []
for nm, p in ST:
    assert "references/approved" not in p and os.path.isfile(p), p; im = Image.open(p).convert("RGB"); assert im.size == (1280, 720), im.size
    A = np.asarray(im).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; H = []; S = []; sh = []; y1s = []
    for x in range(488, 658):
        c = list(range(440, 511)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; y1s.append(y1); Ls = float(np.mean([L[y, x] for y in list(range(y1 - 84, y1 - 72)) + list(range(y1 + 67, y1 + 79))])); sh.append(L[y1, x] / max(Ls, 1e-9))
        for mark, out in (((L[y1, x] + Ls) / 2.0, H), (0.5 * Ls, S)):
            if not L[y1, x] < mark: out.append(0); continue
            h = 1; y = y1 - 1
            while y >= y1 - 72 and L[y, x] < mark: h += 1; y -= 1
            y = y1 + 1
            while y <= y1 + 66 and L[y, x] < mark: h += 1; y += 1
            out.append(h)
    H = np.array(H); S = np.array(S); sh = np.array(sh)
    print("===== %s | %s | sha256 %s" % (nm, p, hashlib.sha256(open(p, "rb").read()).hexdigest()[:12]))
    print("   the line's px rows y %d..%d | L at the line's px as a share of the skin's: least %.2f, middle %.2f, greatest %.2f" % (min(y1s), max(y1s), sh.min(), np.median(sh), sh.max()))
    for k, v in (("MARK H (half way)     ", H), ("MARK S (half the skin)", S)):
        print("   %s in close px: middle %.1f, least %d, greatest %d | in seat px (by 6.05): middle %.2f, greatest %.2f | columns of height 0: %d of %d" % (k, np.median(v), v.min(), v.max(), np.median(v) / 6.05, v.max() / 6.05, int((v == 0).sum()), len(v)))
        print("        the 170 columns: %s" % " ".join("%d" % a for a in v))
    side.append((nm, np.median(H) / 6.05, np.median(S) / 6.05, np.median(sh)))
print("===== SIDE BY SIDE (no bar), in seat px: the middle by MARK H | by MARK S ; the middle of L at the line's px as a share of the skin's")
for nm, h, s, m in side: print("   %-30s | %.2f | %.2f ; %.2f" % (nm, h, s, m))
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
