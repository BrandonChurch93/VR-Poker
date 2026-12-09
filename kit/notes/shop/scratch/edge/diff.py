# What each piece of the flare adds to the picture (all pieces in MINUS that piece out), and its step across the level edge.
import sys
from PIL import Image
import numpy as np
tier = sys.argv[1]
COLS = [(560, 614), (744, 800), (920, 1026)]
cols = np.concatenate([np.arange(x0, x1 + 1) for x0, x1 in COLS])
L = lambda tag: np.asarray(Image.open(f"/dev/shm/edge/{tier}.{tag}.png").convert("RGB")).astype(float)
allin = L("all-in")
f = lambda v: f"R {v[0]:+.2f} G {v[1]:+.2f} B {v[2]:+.2f}"
for tag in ["no-glare", "no-glow", "no-pool", "no-core", "no-spark", "no-puff", "no-haze", "none-in"]:
    d = allin - L(tag)
    up = d[643:645][:, cols].reshape(-1, 3).mean(axis=0); dn = d[646:648][:, cols].reshape(-1, 3).mean(axis=0)
    cu = d[629:631][:, cols].reshape(-1, 3).mean(axis=0); cd = d[632:634][:, cols].reshape(-1, 3).mean(axis=0)
    # the greatest row-to-row step of this piece's own share anywhere on rows 470-764 over the same columns
    rows = d[:, cols].mean(axis=1)  # (765, 3)
    st = rows[:-1] - rows[1:]
    y = int(np.abs(st[470:764]).sum(axis=1).argmax()) + 470
    print(f"{tier} what {tag[3:] if tag.startswith('no-') else 'all the pieces'} adds: rows 643-644 {f(up)}; rows 646-647 {f(dn)}; step {f(up - dn)} | 14 rows higher step {f(cu - cd)} | its greatest step from one row to the next (rows 470-764): between rows {y} and {y+1}: {f(st[y])}")
d = allin - L("no-haze")
print("haze's share by row over the columns (R G B):")
for y in list(range(636, 652)):
    print(f"  row {y}: " + f(d[y][:, None].reshape(-1,3)[cols].mean(axis=0)) if False else f"  row {y}: {f(d[y][cols].mean(axis=0))}")
# how wide: columns where the haze's share steps by more than 2 in the sum between rows 644 and 647
w = (d[643:645].mean(axis=0) - d[646:648].mean(axis=0)).sum(axis=1)
xs = np.where(w > 6)[0]
print(f"columns where the haze's share falls by more than 6 (R+G+B) from rows 643-644 to 646-647: {len(xs)} of 1360, from x {xs.min() if len(xs) else None} to x {xs.max() if len(xs) else None}")
