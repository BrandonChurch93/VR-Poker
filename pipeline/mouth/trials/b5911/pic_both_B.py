#!/usr/bin/env python3
"""pic_both_B.py (B5911 (3); named in WORDS_b5911.md before the lay): a painting BY SUM of the one lay's own cells (both_B.npz): file B, the laugh's
peak, rule off, E0. Not a still of the page; not offered as how a thing reads from the seat. One cell a px (4 px to the still's px), no filter."""
import hashlib, os, numpy as np
from PIL import Image, ImageDraw
z = np.load("/dev/shm/mi/b5911/both_B.npz"); K = z["K"]; shp = tuple(z["shape"]); S = int(z["S"]); BOX = tuple(int(q) for q in z["box"]); thr = np.unpackbits(z["thr"])[:shp[0] * shp[1]].reshape(shp).astype(bool); sthr = np.unpackbits(z["sthr"])[:shp[0] * shp[1]].reshape(shp).astype(bool)
CUT = (402, 335, 774, 490); y0, y1, x0, x1 = (CUT[1] - BOX[1]) * S, (CUT[3] - BOX[1] + 1) * S, (CUT[0] - BOX[0]) * S, (CUT[2] - BOX[0] + 1) * S; k = K[y0:y1, x0:x1]; t = thr[y0:y1, x0:x1]; s = sthr[y0:y1, x0:x1]
COL = {-1: (255, 255, 255), 0: (222, 184, 135), 1: (150, 90, 60), 2: (245, 245, 235), 3: (215, 215, 200), 4: (230, 130, 150), 5: (200, 70, 90), 6: (90, 20, 30), 7: (120, 120, 120)}; NM = ["showing skin", "skin behind the lips", "upper teeth", "lower teeth", "gums", "tongue", "lining", "other"]
im = np.zeros(k.shape + (3,), np.uint8)
for q, c in COL.items(): im[k == q] = c
im[s] = (255, 220, 0); im[t] = (255, 0, 0); pic = Image.new("RGB", (im.shape[1], im.shape[0] + 44), (255, 255, 255)); pic.paste(Image.fromarray(im), (0, 44)); dr = ImageDraw.Draw(pic)
dr.text((6, 4), f"A PAINTING BY SUM of the one lay's cells, not a still of the page: file B (e46e8164), the laugh's peak, E0, rule OFF. Still px x {CUT[0]}..{CUT[2]}, y {CUT[1]}..{CUT[3]}; one cell a px (4 px to the still's px), no filter.", fill=(0, 0, 0))
dr.text((6, 18), f"RED: the mouth's inside THROUGH the showing skin: {int(t.sum())} cells. YELLOW: the seam with showing skin behind it: {int(s.sum())} cells.", fill=(0, 0, 0)); x = 6
for q in range(8): dr.rectangle([x, 32, x + 9, 41], fill=COL[q], outline=(0, 0, 0)); dr.text((x + 13, 31), NM[q], fill=(0, 0, 0)); x += 22 + 7 * len(NM[q])
out = "/dev/shm/mi/b5911_both_B.png"; pic.save(out); print(f"pic_both_B.py: {out} {pic.size[0]} x {pic.size[1]} px, {os.path.getsize(out)} bytes, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}; cells in the cut by part: " + ", ".join(f"{NM[q]} {int((k == q).sum())}" for q in range(8)) + f"; none {int((k == -1).sum())}; red {int(t.sum())}; yellow {int(s.sum())}; red or yellow outside the cut {int(thr.sum() - t.sum() + sthr.sum() - s.sum())}")
