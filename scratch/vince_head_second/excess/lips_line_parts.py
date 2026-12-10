#!/usr/bin/env python3
"""lips_line_parts.py  (no arguments)  -- the lead's B5955 (4): the lips' line's number R1 by its parts, on three held states and both tiers.
Columns, states, control and meanings: lips_line_parts.notes.txt (pushed before this run). Run from the clone under ulimit -v 3000000.
Reads stills and page poses; writes lips_line_rest.py's own records to /tmp/vh/parts only; draws nothing; changes no file of the tree."""
import sys, io, re, json, contextlib, subprocess, collections, numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; O = "/tmp/vh/parts"
ST = {"BARE": {"film": ("/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/pw/restb.film.json"), "rough": ("/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/pw/restb.rough.json")},
      "C": {t: (J + "/L_C_%s/vince_%s_seat_rest.png" % (t, t), J + "/L_C_%s/restb.%s.json" % (t, t)) for t in ("film", "rough")},
      "P00": {t: (J + "/L_P00_%s/vince_%s_seat_rest.png" % (t, t), J + "/L_P00_%s/restb.%s.json" % (t, t)) for t in ("film", "rough")}}
X0, YLO, YHI, BAR = 624, 363, 369, 0.51; MID = list(range(X0 + 13, X0 + 24))
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
def raster(tier, pw):
    ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "540,200,760,440", "cam=0,1.25,0.898,-0.859,1.23,0,70"]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def kinds(ns, x, y):
    S = ns["S"]; r0 = y * S - ns["y0b"]; c0 = x * S - ns["x0b"]; k = collections.Counter(int(v) for v in ns["shows"][r0:r0 + S, c0:c0 + S].ravel())
    return ",".join("%d:%d" % (a, b) for a, b in sorted(k.items(), key=lambda q: -q[1]))
T1 = []; T2 = []; base = None; names = None
for st in ("BARE", "C", "P00"):
    own = subprocess.run([sys.executable, "-B", "/tmp/vh/lipline/lips_line_rest.py", ST[st]["film"][0], ST[st]["rough"][0], O + "/lips_line_rest.%s.json" % st, "parts_" + st, "0"], capture_output=True, text=True).stdout
    for tier in ("film", "rough"):
        still, pw = ST[st][tier]; assert "references/approved" not in still
        A = np.asarray(Image.open(still).convert("RGB")).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
        ys = list(range(YLO, YHI + 1)); means = [float(L[y, MID].mean()) for y in ys]; row = ys[int(np.argmin(means))]
        rec = []
        for x in MID:
            c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; ln = L[y1, x]; up = L[y1 - 2, x]; low = L[y1 + 2, x]; lp = (up + low) / 2
            rec.append((x, y1, ln, up, low, lp, 1 - ln / lp))
        sh = np.array([r[6] for r in rec]); share = float(np.median(sh)); m = rec[int(np.argsort(sh)[5])]; assert abs(m[6] - share) < 1e-12
        tool = float(re.search(r"lips_line_rest %s row y (\d+) \| R1 share ([0-9.]+)" % tier, own).group(2)); trow = int(re.search(r"lips_line_rest %s row y (\d+)" % tier, own).group(1))
        ok = ("%.3f" % share) == ("%.3f" % tool) and trow == row
        if st == "BARE" and tier == "film": base = m
        ns = raster(tier, pw); names = ns["NAMES"]
        T1.append("%-4s | %-5s | %d | %s | x %d | %d | %.1f | %.1f | %.1f | %.1f | %.3f | 0.51 %s | %+.3f | %.1f | %+.1f | %.1f | %+.1f | ln %+.1f, up %+.1f, low %+.1f | CONTROL the tool's own share %.3f, row %d: %s" % (
            st, tier, row, " ".join("%.1f" % v for v in means), m[0], m[1], m[2], m[3], m[4], m[5], share, "MET" if share >= BAR else "NOT MET", BAR - share,
            0.49 * m[5], m[2] - 0.49 * m[5], m[2] / 0.49, m[2] / 0.49 - m[5], m[2] - base[2], m[3] - base[3], m[4] - base[4], tool, trow, "THE SAME" if ok else "NOT THE SAME -- NOT READ"))
        T2.append("== %s %s | row y %d | medians over the 11 columns (no bar): ln %.1f, up %.1f, low %.1f, lp %.1f | columns of 11 with sh no less than 0.51: %d | still %s | pose %s" % (
            st, tier, row, np.median([r[2] for r in rec]), np.median([r[3] for r in rec]), np.median([r[4] for r in rec]), np.median([r[5] for r in rec]), int((sh >= BAR).sum()), still, pw))
        for r in rec:
            T2.append("   x %d | %d | %6.1f | %6.1f | %6.1f | %6.1f | %.3f | %+6.1f | up px %s ; line px %s ; low px %s%s" % (r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[2] - 0.49 * r[5],
                      kinds(ns, r[0], r[1] - 2), kinds(ns, r[0], r[1]), kinds(ns, r[0], r[1] + 2), "   <- the middle column" if r[0] == m[0] else ""))
        del ns
print("TABLE 1: state | tier | row y | the 7 row means y 363..369 | middle column | y1 | ln | up | low | lp | sh = share | bar | short by | ln that would meet at this lp | ln over it by | lp that would meet at this ln | lp short of it by | against film BARE: ln, up, low | control")
for l in T1: print(l)
print("\nTABLE 2: x | y1 | ln | up | low | lp | sh | ln over 0.49 * lp by | what the px shows by the raster, kind:cells of 64 (no stick, body, room or light is drawn by the raster)")
print("kinds: " + "; ".join("%d = %s" % (i, n) for i, n in enumerate(names)))
for l in T2: print(l)
