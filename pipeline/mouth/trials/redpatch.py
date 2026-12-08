#!/usr/bin/env python3
"""redpatch.py <name> <tree and light> <plain still> <part mask's still>: B3248 (3)'s row, red first: "a bright red patch under the lower teeth, which stand off
the lip (704 to 1,057 px; none in the copy)". In the box about the lower row (the row's own columns by the mask's 156, 221, 86, 12 px more to each side; from
the row's top to 30 px under its lowest px; 13.3 degrees) the px that are bright red (red over 130, green under 0.45 of red, and not the row's own px) are
counted by the part the mask's still gives them: skin (208, 191, 191), skin seen from behind (162, 220, 219), gums (246, 31, 228), hollow (239, 219, 219),
tongue (242, 219, 102), other. GREEN when the bright red px under the row are 100 or fewer (the copy: none); RED otherwise (the width is this builder's own)."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]
def near(c, d=40): return np.abs(M - np.array(c, float)).sum(-1) < d
lo = near((156, 221, 86)); lo[:400] = False; lo[620:] = False; lo[:, :420] = False; lo[:, 800:] = False
ys, xs = np.nonzero(lo); x0, x1, y0, y1 = xs.min() - 12, xs.max() + 12, ys.min(), ys.max() + 30
box = np.zeros(lo.shape, bool); box[y0:y1 + 1, x0:x1 + 1] = True
red = box & ~lo & (A[..., 0] > 130) & (A[..., 1] < 0.45 * A[..., 0])
parts = {'skin': near((208, 191, 191)), 'skin from behind': near((162, 220, 219)), 'gums': near((246, 31, 228)) | near((255, 0, 255)), 'hollow': near((239, 219, 219)), 'tongue': near((242, 219, 102)), 'upper row': near((255, 15, 19))}
left = red.copy(); out = []
for n, m in parts.items():
    k = red & m & left; left &= ~m
    if k.any(): out.append(f"{n} {int(k.sum())} px (median {', '.join(str(int(v)) for v in np.median(A[k], 0))}; x {np.nonzero(k.any(0))[0].min()}-{np.nonzero(k.any(0))[0].max()}, y {np.nonzero(k.any(1))[0].min()}-{np.nonzero(k.any(1))[0].max()})")
if left.any(): out.append(f"other {int(left.sum())} px")
ok = red.sum() <= 100
print(f"REDPATCH {name}, read under {tree}: box x {x0}-{x1}, y {y0}-{y1}; lower row {int(lo.sum())} px; bright red px in the box {int(red.sum())}: " + ("; ".join(out) if out else "none") + f": {'GREEN' if ok else 'RED'}")
sys.exit(0 if ok else 1)
