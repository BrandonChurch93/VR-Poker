# The step of the cloth's mean R, G, B across the rows where the level edge stands, for each still of /dev/shm/edge.
import sys, glob
from PIL import Image
import numpy as np
tier = sys.argv[1]
COLS = [(560, 614), (744, 800), (920, 1026)]  # w1's cloth columns at the edge's row, sheet m346
cols = np.concatenate([np.arange(x0, x1 + 1) for x0, x1 in COLS])
def cloth(a):  # x1's cloth-like rule
    R, G, B = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (R >= 150) & (R <= 235) & (G >= 80) & (G <= 152) & (B >= 48) & (B <= 112) & (G - B >= 28) & (G - B <= 50)
def step(a, y):  # rows y-2, y-1 over rows y+1, y+2
    up, dn = a[y - 2:y][:, cols], a[y + 1:y + 3][:, cols]
    return up.reshape(-1, 3).astype(float).mean(axis=0) - dn.reshape(-1, 3).astype(float).mean(axis=0)  # every px of w1's columns (cloth in all of them)
order = ["all-in", "no-glare", "no-glow", "no-pool", "no-core", "no-spark", "no-puff", "no-haze", "none-in"]
for tag in order:
    try: a = np.asarray(Image.open(f"/dev/shm/edge/{tier}.{tag}.png").convert("RGB"))
    except Exception: print(f"{tier} {tag}: no still yet"); continue
    steps = [(y, step(a, y)) for y in range(600, 700)]
    steps = [(float(d.sum()), y, d) for y, d in steps if d is not None]
    steps.sort(reverse=True)
    s, y, d = steps[0]
    e = step(a, 645); c = step(a, 631)
    f = lambda v: "no read" if v is None else f"R {v[0]:+.1f} G {v[1]:+.1f} B {v[2]:+.1f}"
    print(f"{tier} {tag:9s} rows 643-644 over 646-647: {f(e)} | 14 rows higher (629-630 over 632-633): {f(c)} | greatest fall of rows 600-700: rows {y-2}-{y-1} over {y+1}-{y+2}: {f(d)}")
