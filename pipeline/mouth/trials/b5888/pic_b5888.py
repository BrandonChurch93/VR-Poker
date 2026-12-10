# pic_b5888.py <dir> <out.png> (B5888 (3)): a painting beside the two close stills (13.3 degrees, 1280 x 720). Three cells, each cut to x 628..687,
# y 292..341 (60 x 50 px, about the 3 px that differ at x 657..659, y 315..318) and scaled x8 with NEAREST (no filter): the tip's page as it stands;
# the same page with the scratch build in the head's place; the px that differ painted on black (white 1..3, yellow 4..15, orange 16..63, red 64 and
# over, of 255). The whole cut lies inside the words' mouth box (x 535..745, y 290..465). Writes the one picture to shared memory.
import sys, numpy as np
from PIL import Image, ImageDraw
O, out = sys.argv[1], sys.argv[2]; X0, Y0, W, H, K = 628, 292, 60, 50, 8
rd = lambda k: np.asarray(Image.open(f"{O}/{k}/sal_rough_cam_laugh.png").convert("RGB"))
A, B = rd("tip_f13"), rd("car_f13"); step = np.abs(A.astype(int) - B.astype(int)).max(axis=2)
P = np.zeros(A.shape, np.uint8); P[(step >= 1) & (step <= 3)] = (255, 255, 255); P[(step >= 4) & (step <= 15)] = (255, 230, 0); P[(step >= 16) & (step <= 63)] = (255, 140, 0); P[step >= 64] = (255, 0, 0)
sheet = Image.new("RGB", (3 * (W * K + 4) + 4, H * K + 26), (24, 24, 24)); dr = ImageDraw.Draw(sheet)
for c, (im, what) in enumerate(((A, "the tip's page as it stands (rough f7e0655d)"), (B, "the same page, the scratch build (ac9cdbe3)"), (P, f"px that differ: {int((step > 0).sum())} in the whole still; greatest step {int(step.max())}"))):
    x = 4 + c * (W * K + 4); sheet.paste(Image.fromarray(im[Y0:Y0 + H, X0:X0 + W]).resize((W * K, H * K), Image.NEAREST), (x, 4)); dr.text((x + 2, H * K + 8), what, fill=(230, 230, 230))
print(f"{int((step > 0).sum())} px differ in the whole still, {int((step[Y0:Y0 + H, X0:X0 + W] > 0).sum())} inside the cut"); sheet.save(out); print(out, sheet.size)
