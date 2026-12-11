"""black_close_read.py -- Vince's head: A READ BY KEPT STILLS ALONE, following black_lip_read.py (addendum M): the same count on the kept CLOSE rest
stills, where 1 seat px is 6.05 close px, so that the read does not rest on the seat's 28 columns alone. No make, no draw, no build, no head file
opened; it rules nothing, HAS NO BAR, and none is offered on it. Usage: black_close_read.py (no argument; under ulimit -v 3000000, python3 -B).
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ:
 THE CLOSE VIEW'S PX as line_height_close.py has them (STATED by line_paint.make.print.txt of the first make for the join's rest): the seat's 28
   columns free of the stick are close columns x 488..657 (170); in each column the line's px y1 = the px of least Lum in rows y 440..510, the upper
   at a tie; the skin rows of a column are y1 - 84 .. y1 - 73 (over) and y1 + 67 .. y1 + 78 (under).
 BLACK: Lum (Rec. 709, 8 bit) under 30 (reader x2's rule, STATED by x2).
 PART 1, NO READER OF MINE, COUNTS ALONE: in each column the black px joined to the line's px without a break, upward and downward (never past
   y1 - 72 or y1 + 66): the columns in which the line's px is black; the heights' middle and greatest in close px and divided by 6.05 (seat px);
   and all black px of the window (columns x 488..657, rows y1 - 72 .. y1 + 66), over the line's px and under it.
 PART 2, THE SEAT'S RECIPE BROUGHT TO THE CLOSE VIEW BY 6.05 (NOT the reader of record; said so wherever its numbers stand): redness
   q = 100 (R - G) / (R + G + B); the skin's q of a side = the mean q of that side's skin rows; a side's peak = the greatest q in the rows 7 .. 48
   out from y1 (the seat's rows 2 .. 8); no lip read if the peak stands less than 2.0 over the skin's q; else the lip's height = 6 (the seat's
   untested first row) + the rows from 7 out whose q stays at or over half way between the skin's q and the peak, without a break (never past the
   72nd row over or the 66th under). Per still: px counted as UPPER LIP; of them black; their middle Lum; columns with no upper lip read (of 170);
   columns that hold no counted px of Lum 30 or over; the height's middle in close px and divided by 6.05; the same for the LOWER lip.
 THE STILLS: every vince_<tier>_close_rest.png kept under /tmp/vh/linepaint .. linepaint5 (makes 1 to 5 of the line's paint: B_ the bare rest,
   J_<step> the join's rest) and the placed pair's: /tmp/vh/joinrest/L_<step>_<tier>, /tmp/vh/normals/draw1_rough_placed (rough, bare),
   /tmp/vh/lower4/drawB (film, bare). A still not kept is said so. Which head each folder's draw held is STATED by that folder's own draw log.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
XA, XB, YA, YB = 488, 657, 440, 510
med = lambda v: float(np.median(v)) if len(v) else float("nan")
def say(name, p):
    if not os.path.exists(p): print("   %-24s | NOT KEPT: %s" % (name, p)); return
    A = np.asarray(Image.open(p).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3), (p, A.shape); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
    S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0); B = L < 30
    lb = 0; up = []; dn = []; wo = wu = 0; res = {"u": [], "l": []}; skinL = []; lineL = []
    for x in range(XA, XB + 1):
        y1 = YA + int(np.argmin(L[YA:YB + 1, x])); lb += int(B[y1, x]); lineL.append(L[y1, x]); skinL.append(float(np.mean(list(L[y1 - 84:y1 - 72, x]) + list(L[y1 + 67:y1 + 79, x]))))
        h = 0
        while B[y1, x] and h < 72 and B[y1 - 1 - h, x]: h += 1
        up.append(h); h = 0
        while B[y1, x] and h < 66 and B[y1 + 1 + h, x]: h += 1
        dn.append(h); wo += int(B[y1 - 72:y1, x].sum()); wu += int(B[y1 + 1:y1 + 67, x].sum())
        for side, sgn, sk, far in (("u", -1, Q[y1 - 84:y1 - 72, x], 72), ("l", 1, Q[y1 + 67:y1 + 79, x], 66)):
            skin = float(np.mean(sk)); peak = max(Q[y1 + sgn * k, x] for k in range(7, 49)); thr = skin + (peak - skin) / 2; hh = 0
            if peak - skin >= 2.0:
                hh = 6; k = 7
                while k <= far and Q[y1 + sgn * k, x] >= thr: hh += 1; k += 1
            res[side].append((hh, [L[y1 + sgn * k, x] for k in range(1, hh + 1)]))
    up = np.array(up); dn = np.array(dn); o = []
    for side in ("u", "l"):
        h = np.array([r[0] for r in res[side]]); flat = np.array([v for r in res[side] for v in r[1]]); nb = np.array([sum(1 for v in r[1] if v >= 30) for r in res[side]])
        o.append("px %d; black %d; middle Lum %s; columns with none %d; columns with no counted px of Lum 30 or over %d; height middle %.1f = %.2f seat px" % (len(flat), int((flat < 30).sum()), ("%.1f" % med(flat)) if len(flat) else "none", int((h == 0).sum()), int((nb == 0).sum()), med(h), med(h) / 6.05))
    print("   %-24s | PART 1: the line's px black in %d of 170 columns; black joined upward: middle %.1f, greatest %d close px (%.2f, %.2f seat px); downward: middle %.1f, greatest %d (%.2f, %.2f) | black px of the window over the line's px %d, under %d | skin Lum middle %.1f, the line's px Lum middle %.1f | PART 2 (the seat's recipe brought to close, not the reader of record): UPPER LIP %s | LOWER LIP %s" % (name, lb, med(up), up.max(), med(up) / 6.05, up.max() / 6.05, med(dn), dn.max(), med(dn) / 6.05, dn.max() / 6.05, wo, wu, med(skinL), med(lineL), o[0], o[1]))
print("black_close_read.py: BLACK = Lum under 30; close rest stills; columns x 488..657 (170); the line's px sought in rows y 440..510; 1 seat px = 6.05 close px")
for tier in ("rough", "film"):
    print("===== %s, THE PLACED PAIR" % tier.upper())
    for s in ("C", "P10", "P00", "P20", "B25", "B00"): say("placed, join's rest %s" % s, "/tmp/vh/joinrest/L_%s_%s/vince_%s_close_rest.png" % (s, tier, tier))
    say("placed, bare rest", ("/tmp/vh/normals/draw1_rough_placed" if tier == "rough" else "/tmp/vh/lower4/drawB") + "/vince_%s_close_rest.png" % tier)
    for n, d in ((1, "linepaint"), (2, "linepaint2"), (3, "linepaint3"), (4, "linepaint4"), (5, "linepaint5")):
        print("===== %s, MAKE %d OF THE LINE'S PAINT (/tmp/vh/%s)" % (tier.upper(), n, d))
        for s in ("C", "P10", "P00", "P20", "B25", "B00"): say("make %d, join's rest %s" % (n, s), "/tmp/vh/%s/J_%s_%s/vince_%s_close_rest.png" % (d, s, tier, tier))
        say("make %d, bare rest" % n, "/tmp/vh/%s/B_%s/vince_%s_close_rest.png" % (d, tier, tier))
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
