# occ2.py <mask.npy from occ.py> <before|after>: hand pixels (cells of the 400x400 grid over the card's face) over each
# tile of the tab Bad ideas (4 columns), and over the BUY and BACK plates' boxes.
import sys, numpy as np
hand = np.load(sys.argv[1]); N = hand.shape[0]
if sys.argv[2] == 'before': gy, gh, gap = 0.22, 0.72, 0.032
else: gy, gh, gap = 0.205, 0.515, 0.026
gx, gapx, cols = 0.055, 0.016, 4
cw = (1 - 2 * gx - gapx * (cols - 1)) / cols; ch = (gh - gap) / 2
def cells(u0, v0, u1, v1):
    return hand[int(round(v0 * N)):int(round(v1 * N)), int(round(u0 * N)):int(round(u1 * N))]
for n in range(8):
    c, r = n % cols, n // cols; x = gx + c * (cw + gapx); y = gy + r * (ch + gap)
    u0, u1, v0, v1 = x, x + cw, 1 - (y + ch), 1 - y; s = cells(u0, v0, u1, v1)
    print(f"tile {n+1}: u {u0:.3f}-{u1:.3f} v {v0:.3f}-{v1:.3f}: {int(s.sum())} of {s.size} cells under a hand ({100*s.mean():.1f}%)")
band = hand[: int(round((1 - gy - gh) * N))]
print(f"the band under the grid (v 0 to {1-gy-gh:.3f}): {int(band.sum())} cells under a hand; highest v {(np.where(band.any(axis=1))[0].max()+1)/N if band.any() else 0:.3f}")
for name, y in (('BUY', 0.50), ('BACK', 0.72)):
    s = cells(0.46, 1 - (y + 0.17), 0.94, 1 - y); print(f"{name} plate u 0.46-0.94 v {1-(y+0.17):.2f}-{1-y:.2f}: {int(s.sum())} of {s.size} cells ({100*s.mean():.1f}%)")
