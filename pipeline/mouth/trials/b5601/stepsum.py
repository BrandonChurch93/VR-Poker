#!/usr/bin/env python3
# stepsum.py (B5601 (5), after the miss; a sum, no fit, no draw, no bar): the MEASURED change of the lit still from VT96f to VT97f (the stored green one or
# two steps of 255 down on 61 of the tongue's 122 rows) laid k times over VT96f's still, a px at a time, on each tree: still = VT96f + k x (VT97f - VT96f),
# rounded and cut to 0..255; line 1 read as (T1) reads it. It takes the lit change as straight in the stored steps (UNKNOWN beyond k = 1; the 8 bits
# allow whole steps a row only, and 37 of the rows stand at green 1 of 255).
import numpy as np
from PIL import Image
L = "/dev/shm/mi/lit"; box = (300, 330, 980, 719); tg = np.load("/dev/shm/mi/b5601/tg.vt96f.npy"); crop = lambda lab: np.asarray(Image.open(f"{L}/{lab}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
res = {}
for k_, lab in (("B", "the base tree b581e6db"), ("A", "the light's tree 2b6474c1")):
    W0, W1 = crop(f"lm{k_}_f13"), crop(f"v97{k_}_f13"); print(f"==== {lab}: the tongue's mean lit R, G, B: VT96f {np.round(W0[tg].mean(0), 2).tolist()}, VT97f {np.round(W1[tg].mean(0), 2).tolist()}; mean lit green made over was {W1[tg][:, 1].mean() / W0[tg][:, 1].mean():.4f}")
    for k in (0, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8):
        F = np.clip(np.round(W0 + k * (W1 - W0)), 0, 255); rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); m = tg & (rg >= 1.55) & (rg <= 2.60)
        r, nm, n2 = float(np.median(rg[m])), float(np.median(num[m])), float(np.median(num[tg])); ok = r >= 1.637 and 0.462 <= nm <= 0.694 and n2 <= 0.55; res[(k_, k)] = ok
        print(f"k {k}: line 1 {int(m.sum())} px, R over G middle {r:.4f} (floor 1.637), the number's middle {nm:.4f} (0.462 to 0.694), line 2 by part {n2:.4f} (ceiling 0.55), px under 1.55: {int((tg & (rg < 1.55)).sum())}; {'inside' if ok else 'NOT inside'}")
print("BOTH TREES inside at k:", [k for k in (0, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8) if res[("B", k)] and res[("A", k)]])
