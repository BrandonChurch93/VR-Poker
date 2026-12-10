#!/usr/bin/env python3
"""pic_eyes.py: a picture of two finds of eyes102.out, at the laugh's peak. It lays the two eyes again on the same box by the same words (bar4s.py's
head and draw, the eye alone changed) and PAINTS THE LAY'S PARTS: it is not a still and shows no light. Each cell of the lay (16 a px) is drawn 3
times its size, so each px 12 times, NEAREST, no filter.
Top row: R20, x 462..501, y 450..473: VT101f left, VT102f right; a white 1 px box round each px that eyes102.py's count calls apart from the row.
Bottom row: L20, VT102f: the px box of the THROUGH cells with 6 px more on each side; the THROUGH cells painted white. (VT101f gave the same count.)
Colours: showing skin (205,165,145); skin behind the lips (150,110,100); upper teeth (245,245,235); lower teeth (250,235,90); gums (205,60,60);
tongue (235,125,155); lining (95,30,30); other (60,60,160); nothing (0,0,0)."""
import sys, numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 330, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; Z3 = 3
COL = np.array([(205, 165, 145), (150, 110, 100), (245, 245, 235), (250, 235, 90), (205, 60, 60), (235, 125, 155), (95, 30, 30), (60, 60, 160), (0, 0, 0)], np.uint8)
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R = np.cross(F, [0, 1, 0]); R /= np.linalg.norm(R)
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
def lay(glb, eye):
    n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n)
    K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; return K, piece & (zs < 1e8) & (zs - zf <= 0.015)
def paint(K, x0, y0, x1, y1, white=None):
    sl = (slice((y0 - BOX[1]) * S, (y1 - BOX[1] + 1) * S), slice((x0 - BOX[0]) * S, (x1 - BOX[0] + 1) * S)); A = COL[np.where(K[sl] >= 0, K[sl], 8)]
    if white is not None: A[white[sl]] = (255, 255, 255)
    return Image.fromarray(A).resize((A.shape[1] * Z3, A.shape[0] * Z3), Image.NEAREST)
V1, V2 = "/dev/shm/mi/vt101/VT101f/vince-head.film.glb", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; x0, y0, x1, y1 = 462, 450, 501, 473; tiles = []; note = []
for nm, glb in (("VT101f", V1), ("VT102f", V2)):
    K, _ = lay(glb, E0 + 0.20 * R); low = px(K == 3); lab, ng = ndi.label(low, structure=np.ones((3, 3), bool)); sz = np.bincount(lab.ravel())[1:]; stray = low & (lab != 1 + int(sz.argmax())); im = paint(K, x0, y0, x1, y1); d = ImageDraw.Draw(im); ys, xs = np.where(stray); k = 0
    for y, x in zip(ys + BOX[1], xs + BOX[0]):
        if x0 <= x <= x1 and y0 <= y <= y1: a, b = (x - x0) * S * Z3, (y - y0) * S * Z3; d.rectangle((a, b, a + S * Z3 - 1, b + S * Z3 - 1), outline=(255, 255, 255)); k += 1
    tiles.append(im); note.append(f"R20 {nm}: px apart from the row {int(stray.sum())}" + (f", x {xs.min() + BOX[0]}..{xs.max() + BOX[0]}, y {ys.min() + BOX[1]}..{ys.max() + BOX[1]}" if len(ys) else "") + f"; boxed in the crop {k}")
K, thr = lay(V2, E0 - 0.20 * R); t = px(thr); ys, xs = np.where(t); bx = (max(BOX[0], xs.min() + BOX[0] - 6), max(BOX[1], ys.min() + BOX[1] - 6), min(BOX[2], xs.max() + BOX[0] + 6), min(BOX[3], ys.max() + BOX[1] + 6)); tiles.append(paint(K, *bx, white=thr))
kk = K[thr]; note.append(f"L20 VT102f: THROUGH on {int(t.sum())} px, x {xs.min() + BOX[0]}..{xs.max() + BOX[0]}, y {ys.min() + BOX[1]}..{ys.max() + BOX[1]}; {int(thr.sum())} cells, by part: " + ", ".join(f"{q} {int((kk == q).sum())}" for q in np.unique(kk)) + f"; the crop x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}")
P = Image.new("RGB", (max(tiles[0].size[0] * 2 + 12, tiles[2].size[0]), tiles[0].size[1] + 12 + tiles[2].size[1]), (22, 22, 28)); P.paste(tiles[0], (0, 0)); P.paste(tiles[1], (tiles[0].size[0] + 12, 0)); P.paste(tiles[2], (0, tiles[0].size[1] + 12)); P.save("/dev/shm/mi/b5778/b5778_eyes.png")
print(f"pic_eyes.py: {P.size[0]} x {P.size[1]} px"); [print("   " + q) for q in note]
