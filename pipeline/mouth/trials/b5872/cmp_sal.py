# cmp_sal.py <dir> (B5872 (3), WORDS_salpic.md): reads the four stills of chain_sal.sh; writes nothing. The mouth's box in px as fixed in the words.
import sys, numpy as np
from PIL import Image
O = sys.argv[1]; rd = lambda k: np.asarray(Image.open(f"{O}/{k}/sal_rough_cam_laugh.png").convert("RGBA")).astype(np.int32)
for v, (x0, x1, y0, y1) in (("f13", (535, 745, 290, 465)), ("f70", (622, 658, 348, 378))):
    a, b = rd(f"tip_{v}"), rd(f"car_{v}"); step = np.abs(a - b).max(axis=2); m = step > 0; inb = np.zeros(m.shape, bool); inb[y0:y1 + 1, x0:x1 + 1] = True
    print(f"{v}: the tip's against the carried, {m.shape[1]} x {m.shape[0]}: px that differ {int(m.sum())} of {m.size}; the mouth's box x {x0}..{x1}, y {y0}..{y1} ({int(inb.sum())} px)")
    for who, k in (("inside the box", m & inb), ("outside the box", m & ~inb)):
        if k.any(): ys, xs = np.nonzero(k); print(f"   {who}: {int(k.sum())} px differ, greatest step {int(step[k].max())} of 255; their own box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; by step 1..3: {int((k & (step <= 3)).sum())}, 4..15: {int((k & (step >= 4) & (step <= 15)).sum())}, 16..63: {int((k & (step >= 16) & (step <= 63)).sum())}, 64 and over: {int((k & (step >= 64)).sum())}")
        else: print(f"   {who}: 0 px differ")
