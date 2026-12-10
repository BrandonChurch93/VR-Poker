#!/usr/bin/env python3
"""line_px_look.py <tier> <head file> <pose json> <held seat still png> [<cam>]
A read beside the make "line paint": why line_paint.py's rule finds the px it finds. By shade_sum.py's own raster (its lines up to its first table)
at the pose given, for the seat's px columns x 630..655 and rows y 358..373: in each px, of its 64 cells, how many show an UPPER place of the skin (U),
a LOWER place (L: jawOpen moves it down by more than 4 mm) and something that is not skin (n); and the held still's luma at that px. Then where the
LOWER places stand. Moves no file. No line is cut."""
import sys, io, json, contextlib, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier, glb, pw, still = sys.argv[1:5]; cam = sys.argv[5] if len(sys.argv) > 5 else "0,1.25,0.898,-0.859,1.23,0,70"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
ns = {}; old = sys.argv; sys.argv = ["x", glb, pw, "t", "0,0,1279,719", "cam=" + cam]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
sys.argv = old; S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; n = ns["nHead"]; part = ns["part"]; skin = part == ns["num"]["skin"]; Jy = ns["Jm"][:, 1]; lower = skin & (Jy < -0.004); tid = ns["tid"]; x0b = ns["x0b"]; y0b = ns["y0b"]
L = (np.asarray(Image.open(still).convert("RGB")).astype(float) * np.array([0.2126, 0.7152, 0.0722])).sum(2)
Xp = (X[:n] + x0b) / S; Yp = (Y[:n] + y0b) / S; own = ns["line"] & skin
print("%s, %s, pose %s: skin points %d, LOWER %d; the line's own points %d (LOWER of them %d), stand x %.1f..%.1f, y %.1f..%.1f px" % (tier, glb, pw, int(skin.sum()), int(lower.sum()), int(own.sum()), int((own & lower).sum()), Xp[own].min(), Xp[own].max(), Yp[own].min(), Yp[own].max()))
print("%s: the LOWER places stand in the view x %.1f..%.1f, y %.1f..%.1f px; their jawOpen move down: least %.1f mm, middle %.1f mm, greatest %.1f mm; LOWER places that stand above y 360 px: %d; above y 340: %d" % (tier, Xp[lower].min(), Xp[lower].max(), Yp[lower].min(), Yp[lower].max(), -Jy[lower].max() * 1000, -np.median(Jy[lower]) * 1000, -Jy[lower].min() * 1000, int((lower & (Yp < 360)).sum()), int((lower & (Yp < 340)).sum())))
sb = ns["sb_"]; print("%s: skin behind the lips %d points, LOWER of them %d; skin before the lips LOWER %d; the line's own points' jawOpen move down, in mm, sorted, every 8th: %s" % (tier, int(sb.sum()), int((sb & lower).sum()), int((lower & ~sb).sum()), " ".join("%.1f" % v for v in np.sort(-Jy[own] * 1000)[::8])))
def px(x, y):
    a = y * S - y0b; b = x * S - x0b; t = tid[a:a + S, b:b + S].ravel(); u = l = o = 0
    for k, ti in enumerate(t):
        if ti < 0 or ti >= len(T0): o += 1; continue
        tr = T0[ti]; qx = b + k % S + 0.5; qy = a + k // S + 0.5; d = (X[tr] - qx) ** 2 + (Y[tr] - qy) ** 2; v = tr[int(np.argmin(d))]
        if not skin[v]: o += 1
        elif lower[v]: l += 1
        else: u += 1
    return u, l, o
print("%s: by px, U cells / L cells / not skin, then the still's luma; columns x 630..655" % tier)
print("    y    " + " ".join("%11d" % x for x in range(630, 656)))
for y in range(358, 374):
    print("  y %d " % y + " ".join("%2d/%2d/%2d %3.0f" % (px(x, y) + (L[y, x],)) for x in range(630, 656)))
