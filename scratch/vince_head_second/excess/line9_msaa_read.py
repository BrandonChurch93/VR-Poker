# line9_msaa_read.py -- the read of line9_msaa_words.txt (pushed before this tool), the third read on line 9 under the lead's B6074 (9).
# By files and kept stills alone: no make, no draw, no test, no bar. Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B.
# One process. SIZED (B5935 (1)): 4 loads of the placed rough (line9_changed_read.py did 8 with 8 stills in 1.6 s, peak 296 MB). No line is cut.
import sys, os, io, json, contextlib, subprocess, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
GLB = "public/assets/men/vince-head.rough.glb"; STILL = {"placed": "/tmp/vh/foldnormal/draw/placed_rough", "make": "/tmp/vh/foldpoint/draw/make_rough"}
POSE = {"rest": "/tmp/vh/pw/rest.rough.json", "laugh": "/tmp/vh/pw/laugh.rough.json"}
CAMS = {"close": "0,1.25,0.898,-0.827,1.26,0,13.3", "seat": "0,1.25,0.898,-0.859,1.23,0,70"}
TRI4 = ([1689, 1776, 1767], [1689, 1767, 1870], [1776, 1767, 1870], [1776, 1870, 1689])  # addendum O's four, copied from fold_offset_read.py
O_NUM = {"close_rest": (116, 15), "close_laugh": (305, 14), "seat_rest": (6, 4), "seat_laugh": (13, 2)}
PAT = {"A": [(-0.125, -0.375), (0.375, -0.125), (-0.375, 0.125), (0.125, 0.375)]}; PAT["B"] = [(dx, -dy) for dx, dy in PAT["A"]]
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
def inside(a, b, c, X, Y):
    den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
print("line9_msaa_read.py | the placed rough %s blob %s | shade_sum.py blob %s | the drawer's config /tmp/vh/game/config/showcase.json blob %s" % (GLB, blob(GLB), blob("/tmp/vh/seam/shade_sum.py"), blob("/tmp/vh/game/config/showcase.json")))
print("   pattern A (x right, y down, from the px's middle): %s | pattern B: %s | which the drawer's hardware used: UNKNOWN, not read" % (PAT["A"], PAT["B"]))
G1 = {"A": [], "B": []}
for mode in ("rest", "laugh"):
    for view in ("close", "seat"):
        nm = "%s_%s" % (view, mode); ns = {}; old = sys.argv; sys.argv = ["x", GLB, POSE[mode], "t", "0,0,1279,719", "cam=" + CAMS[view]]
        with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
        sys.argv = old; S = ns["S"]; X = np.asarray(ns["X"], float) / S; Y = np.asarray(ns["Y"], float) / S; del ns
        A = np.asarray(Image.open("%s/vince_rough_%s.png" % (STILL["placed"], nm)).convert("RGB")).astype(int); B = np.asarray(Image.open("%s/vince_rough_%s.png" % (STILL["make"], nm)).convert("RGB")).astype(int)
        assert A.shape == B.shape == (720, 1280, 3); dif = np.abs(A - B).max(2) > 0; gy, gx = np.mgrid[0:720, 0:1280]; cx = gx + 0.5; cy = gy + 0.5
        def four(ox, oy):
            f = np.zeros(cx.shape, bool)
            for t in TRI4: f |= inside(*[(X[i], Y[i]) for i in t], cx + ox, cy + oy)
            return f
        in4 = four(0.0, 0.0); bes = dif & ~in4; on, ob = O_NUM[nm]
        print("== %s | px that differ %d, in the four %d, beside the four %d | CONTROL against addendum O (%d and %d): %s" % (nm, int(dif.sum()), int((dif & in4).sum()), int(bes.sum()), on, ob, "the same" if (int(dif.sum()), int(bes.sum())) == (on, ob) else "NOT THE SAME"))
        for pn in ("A", "B"):
            cnt = np.zeros(cx.shape, int)
            for ox, oy in PAT[pn]: cnt += four(ox, oy)
            rim = ~in4 & (cnt >= 1); notin = bes & ~rim; G1[pn].append((nm, int(notin.sum())))
            lst = "; ".join("px %d,%d" % (x, y) for y, x in zip(*np.where(notin)))
            print("   pattern %s: px with 4 places inside the four %d, 3: %d, 2: %d, 1: %d | the middle inside %d, of them with fewer than 4 places inside %d | RIM (middle outside, 1 or more places inside) %d: with 1 place %d, 2: %d, 3: %d, 4: %d" % (pn, int((cnt == 4).sum()), int((cnt == 3).sum()), int((cnt == 2).sum()), int((cnt == 1).sum()), int(in4.sum()), int((in4 & (cnt < 4)).sum()), int(rim.sum()), int((rim & (cnt == 1)).sum()), int((rim & (cnt == 2)).sum()), int((rim & (cnt == 3)).sum()), int((rim & (cnt == 4)).sum())))
            print("      of the %d px that differ beside the four: in RIM %d (with 1 place %d, 2: %d, 3: %d), NOT in RIM %d%s" % (int(bes.sum()), int((bes & rim).sum()), int((bes & rim & (cnt == 1)).sum()), int((bes & rim & (cnt == 2)).sum()), int((bes & rim & (cnt == 3)).sum()), int(notin.sum()), (" (" + lst + ")") if lst else ""))
            print("      of RIM's %d px: differ %d, do NOT differ %d (with 1 place %d, 2: %d, 3: %d) | of the px with the middle inside: differ %d, do not differ %d" % (int(rim.sum()), int((rim & dif).sum()), int((rim & ~dif).sum()), int((rim & ~dif & (cnt == 1)).sum()), int((rim & ~dif & (cnt == 2)).sum()), int((rim & ~dif & (cnt == 3)).sum()), int((in4 & dif).sum()), int((in4 & ~dif).sum())))
            if nm == "close_rest":
                row = [(x, bool(rim[480, x]), bool(dif[480, x])) for x in range(577, 591)]
                print("      the close rest's row y 480, x 577..590, each px as (x, in RIM, differs): %s" % row)
        del A, B
for pn in ("A", "B"): print("G1, pattern %s, px that differ beside the four and are NOT in RIM, by still: %s | sum %d" % (pn, ", ".join("%s %d" % kv for kv in G1[pn]), sum(v for _, v in G1[pn])))
print("NOT READ: the spoken stills (no pose record with the head's place). No depth is tested. The pattern the drawer's hardware used is not read.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
