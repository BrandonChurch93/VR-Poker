"""own_picture_read.py -- Vince's head, THE PLACED PAIR (rough b8de1b3f, film 4bcaaff2 on 85a2bb58): a read for line 11 of my NOT MET table (U1: columns
of the upper lip with none), by files and kept stills alone: does the HEAD'S OWN PICTURE (the head file's base colour, no point colour, no light) carry
an upper lip by the reader's rule, on rough and on film? No make, no draw, no build; it writes nothing; it rules nothing and HAS NO BAR.
Usage: own_picture_read.py rough|film   (one tier a run; rough first, as the size of film).
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ (black_skin_read.py's own, whose functions rd, reader and own_picture are taken from its
file as pushed, unchanged): the head's own picture at a step is the tier's placed file in the tree laid at the step's kept pose under the seat's camera
(shade_sum.py's lines to the end of its raster, 8 x 8 samples a px), each showing-skin sample taking its texel; the reader's rule (lips_rest_outline.py,
x0 624, yLo 363, yHi 369, 28 columns, 28 rows) is laid with the line's row and line's px from the Lum of the PLACED lit still of that step and tier and
the redness q from the head's own picture. Beside it, as a check of the function, the same rule with Lum and q both from the lit still (that is the
reader of record's rule; its "columns with none" over the 28 columns is U1 as upper_lip_red_row.py counts it).
The steps: the six join's rests C, P10, P00, P20, B25, B00 (poses /tmp/vh/joinrest/L_<step>_<tier>/restb.<tier>.json, stills beside them).
PRINTED for each step: both rules' upper and lower lip heights (middle, least, greatest, columns with none) and the q's the rule stands on (middle
over the 28 columns of: the skin over, the peak over, the skin under, the peak under). For step C also: q by row from the line's row (row -14 to +13),
the middle over the 28 columns, of the own picture and of the lit still; and by column the skin over and the peak over of the own picture.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; JR = "/tmp/vh/joinrest"; X0, YLO, YHI = 624, 363, 369; CAM = "0,1.25,0.898,-0.859,1.23,0,70"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; assert "tid[ya:yb + 1, xa:xb + 1][ok] = ti" in PRE
B = open("/tmp/vh/u1/black_skin_read.py").read(); exec(B[B.index("def rd(p):"):B.index("med = lambda")])
def pose(s): return JR + "/L_%s_%s/restb.%s.json" % (s, tier, tier)
def still(s): return JR + "/L_%s_%s/vince_%s_seat_rest.png" % (s, tier, tier)
def rdq(p):
    A = np.asarray(Image.open(p).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3); S = A.sum(2); return 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2], np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0)
med = lambda v: float(np.median(v)) if len(v) else float("nan")
def line(title, row, cols):
    hu = np.array([c["u"] for c in cols]); hl = np.array([c["l"] for c in cols])
    print("   %-34s | the line's row y %d | upper lip px high: middle %.1f, least %d, greatest %d, columns with none %d | lower lip: middle %.1f, least %d, greatest %d, columns with none %d | q, middle over the 28 columns: the skin over %.1f, the peak over %.1f, the skin under %.1f, the peak under %.1f" % (title, row, med(hu), hu.min(), hu.max(), int((hu == 0).sum()), med(hl), hl.min(), hl.max(), int((hl == 0).sum()), med([c["uskin"] for c in cols]), med([c["upeak"] for c in cols]), med([c["lskin"] for c in cols]), med([c["lpeak"] for c in cols])))
print("own_picture_read.py %s: %s, %d bytes; the six join's rests; the reader's rule on the head's own picture and, as a check, on the lit still" % (tier, glb, os.path.getsize(glb)))
for s in ("C", "P10", "P00", "P20", "B25", "B00"):
    if not (os.path.exists(pose(s)) and os.path.exists(still(s))): print("===== %s %s: NOT KEPT (%s or %s)" % (tier, s, pose(s), still(s))); continue
    ts = time.time(); L, Q = rdq(still(s)); O, N, tex, nT = own_picture(s); So = O.sum(2); Qo = np.where(So > 0, 100 * (O[:, :, 0] - O[:, :, 1]) / np.maximum(So, 1), 0)
    print("===== %s, the join's %s rest, seat: the still %s | the pose %s | the head's picture %d x %d texels, %d triangles; in x 624..651, y 349..382 px mostly showing skin %d of %d, with no showing sample %d (%.1f s)" % (tier, s, still(s), pose(s), tex[1], tex[0], nT, int((N[349:383, 624:652] >= 32).sum()), 34 * 28, int((N[349:383, 624:652] == 0).sum()), time.time() - ts))
    row, ya, yb, cols = reader(L, Qo); line("the rule on the head's OWN PICTURE", row, cols); row2, ya2, yb2, cols2 = reader(L, Q); line("the rule on the LIT STILL (check)", row2, cols2)
    if s == "C":
        print("      q by row from the line's row, -14 to +13, the middle over the 28 columns: the own picture: " + " ".join("%.1f" % med(Qo[y, X0:X0 + 28]) for y in range(ya, yb + 1)))
        print("      the same of the lit still: " + " ".join("%.1f" % med(Q[y, X0:X0 + 28]) for y in range(ya, yb + 1)))
        print("      the own picture's Lum by row, the middle over the 28 columns: " + " ".join("%.0f" % med((0.2126 * O[y, X0:X0 + 28, 0] + 0.7152 * O[y, X0:X0 + 28, 1] + 0.0722 * O[y, X0:X0 + 28, 2])) for y in range(ya, yb + 1)))
        print("      by column x 624..651, the own picture: the skin over: " + " ".join("%.0f" % c["uskin"] for c in cols) + " | the peak over: " + " ".join("%.0f" % c["upeak"] for c in cols) + " | upper lip px: " + " ".join("%d" % c["u"] for c in cols))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
