#!/usr/bin/env python3
"""dash.py <tip_f13.png> <car_f13.png> (B5902 (3), a check beside eye_box.out): in B5872's two close stills, inside the wedge's box, where the
carried's px are darker than the tip's by 30 or more of brightness, and where brighter. Writes nothing."""
import sys, numpy as np
from PIL import Image
lum = lambda f: (np.asarray(Image.open(f).convert("RGB")).astype(float) @ np.array([0.2126, 0.7152, 0.0722])); a, b = lum(sys.argv[1]), lum(sys.argv[2]); X0, X1, Y0, Y1 = 738, 784, 119, 134; d = (b - a)[Y0:Y1 + 1, X0:X1 + 1]
print(f"wedge's box x {X0}..{X1}, y {Y0}..{Y1}: px where the two stills' brightness differs at all {int((d != 0).sum())}; carried darker {int((d < 0).sum())}, brighter {int((d > 0).sum())}; greatest darker step {-d.min():.1f}, greatest brighter {d.max():.1f}")
for t in (10, 30, 60):
    ys, xs = np.nonzero(d <= -t); print(f"   carried darker by {t} or more: {len(xs)} px" + (f", x {X0 + xs.min()}..{X0 + xs.max()}, y {Y0 + ys.min()}..{Y0 + ys.max()}, middle ({X0 + xs.mean():.1f}, {Y0 + ys.mean():.1f})" if len(xs) else ""))
