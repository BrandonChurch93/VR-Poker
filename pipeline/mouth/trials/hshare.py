#!/usr/bin/env python3
"""hshare.py <stills' dir> <tier> <view> <face>: B2434 (3), the hollow's half of the row: the share of the hollow's px (the mask's still, part 5, drawn
239, 219, 219; less its 1 px rim) that read under lum 12 on the plain still, with the hollow's mean, 10th, 50th and 90th centile. The readers of sheet t44
read 26 to 49 percent on P12H, 2 to 8 percent on P12 and P12T3 and 66 percent on the copy of F1."""
import sys, numpy as np
from PIL import Image
d, t, v, f = sys.argv[1:5]
p = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}plain.png').convert('RGB')).astype(float); m = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
a = np.linalg.norm(m - np.array([239., 219., 219.]), axis=2) < 14; q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]
L = (p @ np.array([.299, .587, .114]))[q]
print(f"HOLLOWSHARE {d.rstrip('/').split('/')[-1]} {t} {v} {f}: hollow {L.size} px; under lum 12: {100 * (L < 12).mean():.1f} percent; mean {L.mean():.1f}, p10 {np.percentile(L, 10):.1f}, p50 {np.percentile(L, 50):.1f}, p90 {np.percentile(L, 90):.1f}")
