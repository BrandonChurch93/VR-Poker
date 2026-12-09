#!/usr/bin/env python3
"""partsmove.py <base parts still> <trial parts still>: the px that differ between two parts stills (proofP.mjs --parts) and their lit stills beside them: how many, their box,
by column band, what they were in the base and what they are in the trial (pure skin = within 2 of 208, 191, 191; else the share of the hollow's paint between the skin's
and 239, 219, 219), and the lit stills' greatest difference there and anywhere else. No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int)
la = np.array(Image.open(sys.argv[1].replace('.parts', '')).convert('RGB')).astype(int); lb = np.array(Image.open(sys.argv[2].replace('.parts', '')).convert('RGB')).astype(int)
d = (a != b).any(2); ys, xs = np.nonzero(d); skin = lambda m: np.abs(m - np.array((208, 191, 191))).max(axis=2) <= 2
share = lambda m: ((m - np.array((208, 191, 191))) / np.array((31., 28., 28.))).mean(axis=2)
ld = np.abs(la - lb).max(2)
print(f"{'/'.join(sys.argv[1].split('/')[-2:])} against {'/'.join(sys.argv[2].split('/')[-2:])}: parts px differing {int(d.sum())}" + (f", x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}" if len(ys) else ''))
if len(ys):
    print(f"   of them pure skin in the base {int(skin(a)[d].sum())}, pure skin in the trial {int(skin(b)[d].sum())}; share of the hollow's paint there: base mean {share(a)[d].mean():.2f} (greatest {share(a)[d].max():.2f}), trial mean {share(b)[d].mean():.2f} (greatest {share(b)[d].max():.2f})")
    lab, n = ndimage.label(d, structure=np.ones((3, 3)))
    for i in range(1, n + 1):
        k = lab == i; y, x = np.nonzero(k); print(f"   piece: {len(y)} px, x {x.min()}..{x.max()}, y {y.min()}..{y.max()}; lit differs by at most {int(ld[k].max())}; lit median base {[int(v) for v in np.median(la[k], 0)]}, trial {[int(v) for v in np.median(lb[k], 0)]}")
out = ~ndimage.binary_dilation(d, iterations=1)
print(f"   lit stills: px differing at all {int((ld > 0).sum())}, by over 8: {int((ld > 8).sum())}; away from the parts' differing px and 1 px of rim: at all {int((ld[out] > 0).sum())}, by over 8: {int((ld[out] > 8).sum())}")
