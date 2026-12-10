# forecast_stand.py <dir> <variant>...: what stands where the player's five cards come to rest in a variant of
# zz_forecast (seed 2): each standing thing of things.txt whose outline overlaps a card's outline at rest, with the
# overlap in square mm (squares of 0.5 mm), and how far the row's cards are from the middle of the table.
import sys
import numpy as np
D = sys.argv[1]; H = 0.5; X0, Z0, N = -400.0, 0.0, 1600
g = (np.arange(N) + 0.5) * H
def fill(poly):
    p = np.array(poly); m = np.ones((N, N), bool); xx, zz = np.meshgrid(X0 + g, Z0 + g, indexing="ij"); n = len(p)
    area = sum(p[i, 0] * p[(i + 1) % n, 1] - p[(i + 1) % n, 0] * p[i, 1] for i in range(n)); sg = 1 if area > 0 else -1
    for i in range(n):
        a, b = p[i], p[(i + 1) % n]; m &= sg * ((b[0] - a[0]) * (zz - a[1]) - (b[1] - a[1]) * (xx - a[0])) >= 0
    return m
things = []
for l in open(f"{D}/things.txt"):
    w = l.split(); poly = [tuple(float(v) for v in c.split(",")) for c in w[-1].split(";")]
    if max(abs(float(w[2])), abs(float(w[4]))) < 700 and float(w[3]) > 700: things.append((w[0], float(w[6]), fill(poly)))
for name in sys.argv[2:]:
    rows = {}
    for l in open(f"{D}/fc.{name}.s2.txt"):
        w = l.split()
        if len(w) >= 16 and w[4] == "deal" and w[2] == "rest" and float(w[7]) > 150 and abs(float(w[5])) < 200: rows[w[1]] = [float(v) for v in w[5:12]]
    out = []; far = 0
    for k, (c, (x, y, z, e0, e2, e8, e10)) in enumerate(rows.items()):
        poly = [(x + e0 * i * 31.75 + e8 * j * 44.5, z + e2 * i * 31.75 + e10 * j * 44.5) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        m = fill(poly); far = max(far, max(np.hypot(*q) for q in poly))
        hit = [f"{nm} (top {top:.1f} mm) {(m & t).sum() * H * H:.0f} sq mm" for nm, top, t in things if (m & t).any()]
        out.append(f"card {k + 1} at ({x:.0f}, {z:.0f}), underside {y:.2f} mm: " + ("; ".join(hit) if hit else "nothing"))
    print(f"STAND {name}: " + " | ".join(out) + f" | farthest card corner from the middle {far:.1f} mm")
