#!/usr/bin/env python3
# ldnew2.py: beside ldmeasure2.py (B5508 (1)): what the NEW px by the rule were before, by place; and the px by the rule that stay. Reads the same two stills; nothing is drawn.
import numpy as np
from PIL import Image
A = np.asarray(Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_laugh.png").convert("RGB")).astype(float)[195:645, 235:955]; B = np.asarray(Image.open("/dev/shm/mi/probe/ldm2/vince_film_cam_laugh.png").convert("RGB")).astype(float)[195:645, 235:955]
rule = lambda x: (x[..., 0] > 180) & (x[..., 0] / np.maximum(x[..., 1], 1) > 1.9); oa, ob = rule(A), rule(B); yy, xx = np.mgrid[0:450, 0:720]; line = (yy >= 268) & (yy <= 278) & (xx >= 336) & (xx <= 399); part = np.load("/dev/shm/mi/gap/both.part.npy")
for nm, m in (("the left corner (cell x under 320)", (xx < 320) & ~line), ("the right corner (cell x 440 and over)", (xx >= 440) & ~line), ("the line under the middle lower teeth", line), ("elsewhere", (xx >= 320) & (xx < 440) & ~line)):
    new = ob & ~oa & m; stay = ob & oa & m
    if new.any():
        ys, xs = np.nonzero(new); a, b = A[new], B[new]
        print(f"{nm}: NEW px {int(new.sum())}, cell x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; before they read middle ({', '.join(str(int(v)) for v in np.median(a, 0))}), R over 180 on {int((a[:, 0] > 180).sum())}, R over G over 1.9 on {int((a[:, 0] / np.maximum(a[:, 1], 1) > 1.9).sum())}; after, middle ({', '.join(str(int(v)) for v in np.median(b, 0))}); px whose R rose {int((b[:, 0] > a[:, 0]).sum())}, whose G fell {int((b[:, 1] < a[:, 1]).sum())}; on skin {int((part[new] == 0).sum())}")
    if stay.any():
        ys, xs = np.nonzero(stay); print(f"   px by the rule before AND after: {int(stay.sum())}, cell x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; middle ({', '.join(str(int(v)) for v in np.median(A[stay], 0))}) -> ({', '.join(str(int(v)) for v in np.median(B[stay], 0))}); that moved by more than one level {int((np.abs(A[stay] - B[stay]).max(1) > 1).sum())}")
