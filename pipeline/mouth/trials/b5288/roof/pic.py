#!/usr/bin/env python3
# pic.py: the picture of B5362 (4)(a)'s read: which rows of the hollow paint each px of the lining (ad91a0d7's rough file, seat1, one-sided read).
import numpy as np
from PIL import Image, ImageDraw, ImageFont
LIT = "/dev/shm/mi/lit"; R = "/dev/shm/mi/roof"; Z = 5
GR = [("rows 6200, 6193 (the back ring's side rows, where the corners' cap is in full)", (6200, 6193), (255, 210, 0)), ("row 6207 (the back's centre)", (6207,), (0, 200, 255)),
      ("the second ring's side rows 6179, 6180, 6185, 6186, 6192", (6179, 6180, 6185, 6186, 6192, 6187), (255, 0, 255)), ("rows 6194, 6199, 6201, 6206", (6194, 6199, 6201, 6206), (0, 220, 90)),
      ("rows 6195..6198, 6202..6205 (the back ring's top and bottom)", (6195, 6196, 6197, 6198, 6202, 6203, 6204, 6205), (255, 255, 255)), ("rows 6168, 6169 (the roof's front pair): none", (6168, 6169), (255, 0, 0))]
try: F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13); FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
except Exception: F = FB = ImageFont.load_default()
tiles = []
for p, pn in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    C = np.load(f"{R}/{p}.cells.npy"); z = np.load(f"{LIT}/shares_cull/{p}.rough.fitted.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
    A = np.asarray(Image.open(f"{LIT}/vt93_was/vince_rough_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png").convert("RGB"))[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; lin = op & (top == 9)
    xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; k9 = C[:, 2] == 9; rows = C[:, 3:6].astype(int); wq = C[:, 6:9]
    Wg = np.zeros(lin.shape + (len(GR),))
    for gi, (_, rs, _) in enumerate(GR):
        for i in range(3):
            m = k9 & np.isin(rows[:, i], rs); np.add.at(Wg[:, :, gi], (yy[m], xx[m]), wq[m, i])
    M = A.copy().astype(float) * 0.35; best = Wg.argmax(2)
    for gi, (_, _, c) in enumerate(GR): M[lin & (best == gi) & (Wg.sum(2) > 0)] = c
    tiles.append((f"{pn}: ad91a0d7's lit still, px x {x0}..{x1}, y {y0}..{y1}", Image.fromarray(A).resize((A.shape[1] * Z, A.shape[0] * Z), Image.NEAREST)))
    tiles.append((f"{pn}: each px of the lining by the rows that carry most of it", Image.fromarray(M.astype(np.uint8)).resize((A.shape[1] * Z, A.shape[0] * Z), Image.NEAREST)))
w = max(t[1].width for t in tiles); h = max(t[1].height for t in tiles); pad = 14; Wd = 2 * w + 3 * pad; Ht = 60 + 2 * (h + 30) + len(GR) * 20 + 20
im = Image.new("RGB", (Wd, Ht), (250, 250, 250)); d = ImageDraw.Draw(im)
d.text((pad, 8), "B5362 (4)(a): which rows of the hollow paint the lining from seat1 (a read of ad91a0d7's rough file; no draw, no build), 5 times", font=FB, fill=(0, 0, 0))
d.text((pad, 30), "Weight on rows 6168 and 6169 at the laugh: 0.00 percent; at the widest speech: 0.00 percent.", font=F, fill=(0, 0, 0))
for i, (t, timg) in enumerate(tiles):
    x = pad + (i % 2) * (w + pad); y = 56 + (i // 2) * (h + 30); d.text((x, y), t, font=F, fill=(0, 0, 0)); im.paste(timg, (x, y + 18))
y = 56 + 2 * (h + 30) + 6
for nm, _, c in GR: d.rectangle((pad, y + 2, pad + 14, y + 14), fill=c, outline=(0, 0, 0)); d.text((pad + 22, y), nm, font=F, fill=(0, 0, 0)); y += 20
im.save(f"{R}/b5362_who_paints.png"); print(im.size)
