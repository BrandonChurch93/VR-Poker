#!/usr/bin/env python3
"""still101.py (b5695/WORDS_b5695.md (a), pushed before its run): VT101f's four stills against VT99f's four, by the stills' bytes: px of the 1280 x 720 still
that differ at all and by over 2 of 255 in any byte, their box and the greatest step. No bar."""
import numpy as np
from PIL import Image
L = "/dev/shm/mi/lit"
for nm, d, fn in (("the widest speech, close", "f13", "aaWidest"), ("the laugh's peak, close", "f13", "laugh"), ("the widest speech, from the seat", "f70", "aaWidest"), ("the laugh's peak, from the seat", "f70", "laugh")):
    a = np.asarray(Image.open(f"{L}/v99B_{d}/vince_film_cam_{fn}.png").convert("RGB")).astype(int); b = np.asarray(Image.open(f"{L}/v101B_{d}/vince_film_cam_{fn}.png").convert("RGB")).astype(int); dif = np.abs(a - b).max(2); m = dif > 2; ys, xs = np.where(dif > 0)
    print(f"film, {nm}: px that differ at all {int((dif > 0).sum())}" + (f" (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()})" if len(ys) else "") + f"; by over 2 of 255: {int(m.sum())}; the greatest step {int(dif.max())}")
