#!/usr/bin/env python3
"""pic_px7s.py: a picture of sum7.py's print for the report. Reads the 70-degree rough still in hand (lmB_r70, VT95r 27ea6640, the laugh) and
sum7.out; writes one png to /dev/shm. The px x 650..658, y 358..366 of the still, each px 48 times, NEAREST (no filter). In each of the nine px
sum7.py printed (x 653..655, y 361..363) stand two numbers in white on a black plate: above, the px's luminance in the still (bytes, weights
0.2126, 0.7152, 0.0722); below, the sum's S times 100,000. 'n/l' where the sum read "not all lining"."""
import re, numpy as np
from PIL import Image, ImageDraw
A = Image.open("/dev/shm/mi/lit/lmB_r70/vince_rough_cam_laugh.png").convert("RGB"); a = np.asarray(A).astype(float); X0, Y0, N, S = 650, 358, 9, 48; rows = {}; on = False
for l in open("/dev/shm/mi/b5778/sum7.out"):
    if l.startswith("== grid"): on = l.startswith("== grid 70 as it lies")
    m = re.match(r"\s+\((\d+), (\d+)\): (?:triangle \d+, S ([\d.]+)|not all lining)", l)
    if on and m: rows[(int(m.group(1)), int(m.group(2)))] = m.group(3)
assert len(rows) == 9, rows; im = A.crop((X0, Y0, X0 + N, Y0 + N)).resize((N * S, N * S), Image.NEAREST); d = ImageDraw.Draw(im)
for (x, y), s in rows.items():
    px, py = (x - X0) * S, (y - Y0) * S; lum = a[y, x] @ np.array([0.2126, 0.7152, 0.0722]); d.rectangle((px + 4, py + 6, px + S - 5, py + S - 7), fill=(0, 0, 0)); d.text((px + 8, py + 9), f"{lum:.1f}", fill=(255, 255, 255)); d.text((px + 8, py + 26), "n/l" if s is None else f"{float(s) * 1e5:.0f}", fill=(255, 255, 255))
im.save("/dev/shm/mi/b5778/b5778_px7_sum.png"); print(f"pic_px7s.py: {im.size[0]} x {im.size[1]} px; " + "; ".join(f"{k} still {a[k[1], k[0]] @ np.array([0.2126, 0.7152, 0.0722]):.1f}, sum {'n/l' if v is None else round(float(v) * 1e5)}" for k, v in sorted(rows.items(), key=lambda q: (q[0][1], q[0][0]))))
