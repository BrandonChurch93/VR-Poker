# occ3.py <mask.npy from occ.py> [...]: cells of the 400x400 grid over the card's face that are under a hand, inside the
# boxes of the big view's plates (u 0.46 to 0.94), as they were (0.17 high at y 0.50 and 0.72) and as they are
# (0.135 high at y 0.43 and 0.585), and inside the band under them (v 0 to 0.28).
import sys, numpy as np
for path in sys.argv[1:]:
    hand = np.load(path); N = hand.shape[0]
    def cells(u0, v0, u1, v1): return hand[int(round(v0 * N)):int(round(v1 * N)), int(round(u0 * N)):int(round(u1 * N))]
    print(path)
    for name, y, hh in (('BUY as it was', 0.50, 0.17), ('BACK as it was', 0.72, 0.17), ('BUY as it is', 0.43, 0.135), ('BACK as it is', 0.585, 0.135)):
        s = cells(0.46, 1 - (y + hh), 0.94, 1 - y)
        print(f"  {name}: u 0.46-0.94 v {1-(y+hh):.3f}-{1-y:.3f}: {int(s.sum())} of {s.size} cells under a hand ({100*s.mean():.1f}%)")
    low = hand[: N // 2]; rows = np.where(low.mean(axis=1) > 0.005)[0]
    band = hand[: int(round(0.28 * N))]
    print(f"  the band v 0 to 0.28: {int(band.sum())} cells under a hand")
