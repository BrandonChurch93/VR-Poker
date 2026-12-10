# pic_shadow.py <dir> <out.png> (B5852 (3)): the picture for the mail. Four cells, each the page's lit still of VT102f at the laugh's peak, 1280 x 720 at 70
# degrees, cut to x 552..711, y 335..424 (160 x 90 px round the mouth) and scaled x4 with NEAREST (no filter): top row the code's seat eye C, bottom row E0;
# left as it stands, right with the band out of the lights' shadow pictures. Under each pair: the count of px that differ in the whole 1280 x 720 still.
# px that differ inside the cut are ringed in red (none ringed where the count is 0). Writes the one picture to shared memory; nothing else.
import sys, numpy as np
from PIL import Image, ImageDraw
O, out = sys.argv[1], sys.argv[2]; X0, Y0, W, H, K = 552, 335, 160, 90, 4
rd = lambda k: np.asarray(Image.open(f"{O}/{k}/vince_film_cam_laugh.png").convert("RGB"))
sheet = Image.new("RGB", (2 * W * K + 12, 2 * (H * K + 22) + 4), (24, 24, 24)); dr = ImageDraw.Draw(sheet)
for r, (eye, a, b) in enumerate((("the code's seat eye C (0, 1.20, 0.90)", "C_std", "C_out"), ("my draws' eye E0 (0, 1.25, 0.898)", "E_std", "E_out"))):
    A, B = rd(a), rd(b); m = (np.abs(A.astype(int) - B.astype(int)).max(axis=2) > 0); n = int(m.sum()); g = int(np.abs(A.astype(int) - B.astype(int)).max())
    for c, (im, what) in enumerate(((A, "as it stands"), (B, "band out of the lights' shadow pictures"))):
        cell = Image.fromarray(im[Y0:Y0 + H, X0:X0 + W]).resize((W * K, H * K), Image.NEAREST); x, y = 4 + c * (W * K + 4), 4 + r * (H * K + 22)
        sheet.paste(cell, (x, y))
        if c == 1:
            for yy, xx in zip(*np.nonzero(m[Y0:Y0 + H, X0:X0 + W])): dr.rectangle([x + xx * K, y + yy * K, x + xx * K + K - 1, y + yy * K + K - 1], outline=(255, 0, 0))
        dr.text((x + 2, y + H * K + 4), f"{eye}: {what}" + (f"; px that differ in 1280 x 720: {n}, greatest step {g} of 255" if c == 1 else ""), fill=(230, 230, 230))
    print(f"{eye}: {n} px differ in the whole still, greatest step {g}; inside the cut {int(m[Y0:Y0 + H, X0:X0 + W].sum())}")
sheet.save(out); print(out, sheet.size)
