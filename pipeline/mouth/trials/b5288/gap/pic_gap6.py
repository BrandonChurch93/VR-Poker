#!/usr/bin/env python3
# pic_gap6.py: the picture of gap6.py's three part draws (not stills: flat colours by part, no light). Each cell of the draw (an eighth of a px of the
# seat's still, 70 degrees) is one px of the picture, cut to still px x 605..660, y 362..392; no filter. White frames: the 32 px of the gap as it is.
import numpy as np, importlib.util, sys
from PIL import Image, ImageDraw, ImageFont
COL = {-1: (0, 0, 0), 0: (214, 170, 140), 1: (150, 96, 80), 2: (245, 245, 235), 3: (120, 200, 255), 4: (230, 120, 150), 5: (200, 60, 60), 6: (70, 20, 20), 7: (90, 90, 90)}
NAME = ["showing skin", "skin behind the lips", "upper teeth", "lower teeth", "gums", "tongue", "lining"]
x0, y0 = 585, 340; cx0, cx1, cy0, cy1 = 605, 660, 362, 392; S = 8
K0 = np.load("/dev/shm/mi/gap/gap6.0.npy")
def shares(K): return np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)
def gap(s):
    low = s[:, :, 3] >= 32; skin = (s[:, :, 0] + s[:, :, 1]) >= 32; ys = np.where(low.any(1))[0]; xl, xr = np.where(low.any(0))[0].min(), np.where(low.any(0))[0].max(); G = []
    for y in range(ys.min() - 1, ys.max() + 1):
        for side in ("left", "right"):
            if side == "left": start = (np.where(low[y])[0].min() - 1) if low[y].any() else xl + 2
            else: start = (np.where(low[y])[0].max() + 1) if low[y].any() else xr - 2
            x = start
            while 0 <= x < s.shape[1] and not skin[y, x] and abs(x - start) < 30: G.append((y, x)); x += -1 if side == "left" else 1
    return G
G0 = gap(shares(K0)); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15); panels = []
for tag, title in (("0", "the carried film file as it is, the laugh's peak:\nthe gap 32 px (white frames); the lower row 0.486 of the upper's width"), ("a", "(a) the fifth lower tooth each side raised by its lowerBackSink step:\n13 of the 32 px turn lower teeth; the gap by the rule 44 px; the row 0.649 of the upper's width"), ("b", "(b) every lower tooth raised by its lowerBackSink step:\n24 of the 32 px turn lower teeth; the gap by the rule 14 px; the row 0.892 of the upper's width")):
    K = np.load(f"/dev/shm/mi/gap/gap6.{tag}.npy")[(cy0 - y0) * S:(cy1 - y0 + 1) * S, (cx0 - x0) * S:(cx1 - x0 + 1) * S]; im = np.zeros(K.shape + (3,), np.uint8)
    for k, c in COL.items(): im[K == k] = c
    im = Image.fromarray(im).resize((K.shape[1] * 2, K.shape[0] * 2), Image.NEAREST); dr = ImageDraw.Draw(im)
    for y, x in G0:
        X = (x + x0 - cx0) * S * 2; Y = (y + y0 - cy0) * S * 2
        if 0 <= X < im.width and 0 <= Y < im.height: dr.rectangle([X, Y, X + S * 2 - 1, Y + S * 2 - 1], outline=(255, 255, 255))
    p = Image.new("RGB", (im.width, im.height + 44), (24, 24, 24)); p.paste(im, (0, 44)); ImageDraw.Draw(p).text((6, 4), title, fill=(255, 255, 255), font=f); panels.append(p)
W = panels[0].width; H = sum(p.height for p in panels) + 84; out = Image.new("RGB", (W, H), (24, 24, 24)); y = 0
for p in panels: out.paste(p, (0, y)); y += p.height
dr = ImageDraw.Draw(out); x = 6
for k, n in enumerate(NAME): dr.rectangle([x, y + 8, x + 16, y + 24], fill=COL[k], outline=(255, 255, 255)); dr.text((x + 22, y + 7), n, fill=(255, 255, 255), font=f); x += 34 + int(dr.textlength(n, font=f))
dr.text((6, y + 36), "gap6.py, B5499 (4): part draws from seat 1 (70 degrees), flat colours by part, no light, not stills.\nOne px of the still = 16 px here (cells of 1/8 px, doubled, no filter); still px x 605..660, y 362..392.", fill=(200, 200, 200), font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13))
out.save("/dev/shm/mi/probe/b5499_gap6.png"); print(out.size)
