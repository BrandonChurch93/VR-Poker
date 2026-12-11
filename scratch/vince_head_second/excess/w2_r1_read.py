"""w2_r1_read.py -- the read of w2_r1_words.txt (pushed before this tool). No draw, no bar. lips_line_rest.py's recipe, unchanged, on the eight
kept seat stills of the trial W2; it prints which of R1's two lumas moved with the rung. No line is cut. No picture inside references/approved/ is read."""
import json, numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; W = ("s00", "s05", "s10", "s20"); X0, YLO, YHI = 624, 363, 369
def rd(w, t):
    p = "%s/V_%s_%s/vince_%s_seat_rest.png" % (J, w, t, t); assert "references/approved" not in p
    im = Image.open(p).convert("RGB"); assert im.size == (1280, 720), im.size
    A = np.asarray(im).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
    mid = list(range(X0 + 13, X0 + 24)); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]
    o = []
    for x in mid:
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]
        o.append((x, y1, L[y1, x], L[y1 - 2, x], L[y1 + 2, x], A[y1, x], A[y1 - 2, x], A[y1 + 2, x]))
    return row, o
print("w2_r1_read.py: R1's two lumas by rung, lips_line_rest.py's recipe on the kept seat stills of the trial W2 (w2_r1_words.txt). No bar.")
D = {}
for t in ("film", "rough"):
    print("== 1. %s: per rung, middle values over the 11 middle columns (x 637..647)" % t)
    for w in W:
        row, o = rd(w, t); D[(w, t)] = o
        ln = np.array([q[2] for q in o]); up = np.array([q[3] for q in o]); dn = np.array([q[4] for q in o]); lp = (up + dn) / 2; sh = float(np.median(1 - ln / lp))
        rec = json.load(open("/tmp/vh/u2/w2/lips_line_rest.%s.json" % w))["rows"][t]["R1_shareOverThe11MiddleColumns"]
        print("   %s %s: the line's row y %d | the line's luma %.1f | the lips beside %.1f | 2 rows over alone %.1f | 2 rows under alone %.1f | R1's share %.3f (the tool of record's json: %.3f; %s)" % (t, w, row, np.median(ln), np.median(lp), np.median(up), np.median(dn), sh, rec, "the same" if round(sh, 3) == rec else "NOT THE SAME"))
for t in ("film", "rough"):
    print("== 2. %s: each of the 11 middle columns at s00 and at s20" % t)
    for a, b in zip(D[("s00", t)], D[("s20", t)]):
        print("   x %d | s00: the line's px y %d, luma %.1f, lips beside %.1f, share %.3f | s20: y %d, luma %.1f, lips beside %.1f, share %.3f | the line's luma moved %+.1f, the lips beside %+.1f" % (a[0], a[1], a[2], (a[3] + a[4]) / 2, 1 - a[2] / ((a[3] + a[4]) / 2), b[1], b[2], (b[3] + b[4]) / 2, 1 - b[2] / ((b[3] + b[4]) / 2), b[2] - a[2], (b[3] + b[4]) / 2 - (a[3] + a[4]) / 2))
for t in ("film", "rough"):
    print("== 3. %s: R, G, B apart, middle values over the 11 middle columns" % t)
    for w in W:
        o = D[(w, t)]; f = lambda k: " ".join("%.0f" % np.median([q[k][c] for q in o]) for c in range(3))
        print("   %s %s: the line's px R G B %s | 2 rows over %s | 2 rows under %s" % (t, w, f(5), f(6), f(7)))
print("ended")
