# pic_reach.py <dir> <out.png> (B5864 (2)): the picture for the mail. Three cells of the page's lit still of VT102f at the laugh's peak from the code's seat eye
# C, 1280 x 720 at 70 degrees, each cut to x 520..719, y 285..544 (200 x 260 px) and scaled x2 with NEAREST (no filter): as it stands; the whole head out of
# the lights' shadow pictures; the px that differ painted (white 1..7, yellow 8..31, red 32 and over, of 255) on black. Writes the one picture to shared memory.
import sys, numpy as np
from PIL import Image, ImageDraw
O, out = sys.argv[1], sys.argv[2]; X0, Y0, W, H, K = 520, 285, 200, 260, 2
rd = lambda k: np.asarray(Image.open(f"{O}/{k}/vince_film_cam_laugh.png").convert("RGB"))
A, B = rd("C_std"), rd("C_headout"); step = np.abs(A.astype(int) - B.astype(int)).max(axis=2)
P = np.zeros(A.shape, np.uint8); P[(step >= 1) & (step <= 7)] = (255, 255, 255); P[(step >= 8) & (step <= 31)] = (255, 220, 0); P[step >= 32] = (255, 0, 0)
sheet = Image.new("RGB", (3 * (W * K + 4) + 4, H * K + 26), (24, 24, 24)); dr = ImageDraw.Draw(sheet)
for c, (im, what) in enumerate(((A, "as it stands"), (B, "whole head out of the shadow pictures"), (P, f"px that differ: {int((step > 0).sum())}; greatest step {int(step.max())}"))):
    sheet.paste(Image.fromarray(im[Y0:Y0 + H, X0:X0 + W]).resize((W * K, H * K), Image.NEAREST), (4 + c * (W * K + 4), 4)); dr.text((6 + c * (W * K + 4), H * K + 8), what, fill=(230, 230, 230))
print(f"{int((step > 0).sum())} px differ in the whole still, {int((step[Y0:Y0 + H, X0:X0 + W] > 0).sum())} inside the cut; greatest step {int(step.max())}"); sheet.save(out); print(out, sheet.size)
