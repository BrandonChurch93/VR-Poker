#!/usr/bin/env python3
# tintsum.py: a forecast by sum for LIST_B5545.md's line on the tongue's film row; no fit, no draw. The made film file's close still at the widest speech,
# the first read's own tongue's part (tg.film.row.npy); the LIT green of the tongue's px is lowered by a share and line 1 and line 2 are read again.
# It is a sum on lit px: how a share of the stored green (tongueTint's film g) turns into a share of the lit green is NOT in it (UNKNOWN).
import numpy as np
from PIL import Image
box = (300, 330, 980, 719); tg = np.load("/dev/shm/mi/row/tg.film.row.npy"); F0 = np.asarray(Image.open("/dev/shm/mi/lit/vt94c_made/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
for f in (1.0, 0.995, 0.99, 0.98, 0.97, 0.95, 0.92, 0.90, 0.85):
    F = F0.copy(); F[..., 1] = np.round(F[..., 1] * f); rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); m = tg & (rg >= 1.55) & (rg <= 2.60)
    print(f"lit green x {f:.3f}: line 1 {int(m.sum())} px, R over G middle {np.median(rg[m]):.4f} (floor 1.637), the number's middle {np.median(num[m]):.4f} (0.462 to 0.694); line 2 by part {np.median(num[tg]):.4f} (ceiling 0.55); the tongue's px under 1.55: {int((tg & (rg < 1.55)).sum())}")
