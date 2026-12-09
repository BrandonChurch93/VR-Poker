#!/usr/bin/env python3
"""cheekpx.py <parts still> ...: px of the hollow's paint that stand OUTSIDE the mouth's opening in a parts still (proofP.mjs --parts) and its lit still beside it
(<name>.png for <name>.parts.png). No draw. The opening = the joined patch of the mouth's paints that holds the upper row; 3 px of rim are left out. A px counts
when its paint lies between the skin's (208, 191, 191) and the hollow's (239, 219, 219): share over 0.15 in every channel, the three channels' shares within 0.25
of each other (a sliver thinner than a px gives a share under 1). Pieces of 3 px or more are printed with their box, mean share, lit median colour and the lit
median of the skin's px within 4 px of the piece."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
for f in sys.argv[1:]:
    m = np.array(Image.open(f).convert('RGB')).astype(int); p = np.array(Image.open(f.replace('.parts', '')).convert('RGB')).astype(int)
    up = np.abs(m - np.array((255, 15, 19))).max(axis=2) < 14; mouth = np.zeros(m.shape[:2], bool)
    for c in [(255, 15, 19), (156, 221, 86), (242, 219, 102), (255, 39, 221), (239, 219, 219)]: mouth |= np.abs(m - np.array(c)).max(axis=2) < 14
    lab, n = ndimage.label(mouth, structure=np.ones((3, 3))); opening = lab == np.bincount(lab[up]).argmax()
    skin = np.abs(m - np.array((208, 191, 191))).max(axis=2) <= 2
    t = (m - np.array((208, 191, 191))) / np.array((31., 28., 28.))
    q = (t.min(axis=2) > 0.15) & (t.max(axis=2) <= 1.2) & (np.ptp(t, axis=2) < 0.25) & ~ndimage.binary_dilation(opening, iterations=3)
    l2, n2 = ndimage.label(q, structure=np.ones((3, 3))); out = []; tot = 0
    for i in range(1, n2 + 1):
        k = l2 == i; ys, xs = np.nonzero(k)
        if len(ys) < 3: continue
        near = ndimage.binary_dilation(k, iterations=4) & skin; tot += len(ys)
        out.append(f"   {len(ys)} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, mean share of the hollow's paint {t[k].mean():.2f}, lit median {[int(v) for v in np.median(p[k], 0)]}, the skin's lit median within 4 px {[int(v) for v in np.median(p[near], 0)]}")
    print(f"{'/'.join(f.split('/')[-2:])}: pieces of 3 px or more outside the opening: {len(out)}, px {tot}"); print('\n'.join(out)) if out else None
