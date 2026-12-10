# pic_sal.py <dir> <out.png> (B5872 (3)): a painting beside the four stills. Three cells of the close stills (13.3 degrees, 1280 x 720), each cut to
# x 460..819, y 110..449 (360 x 340 px) and scaled x2 with NEAREST (no filter): the tip's page as it stands; the same page with the carried rough file; the px
# that differ painted on black (white 1..3, yellow 4..15, orange 16..63, red 64 and over, of 255) with the words' mouth box x 535..745, y 290..465 outlined
# in blue. Writes the one picture to shared memory.
import sys, numpy as np
from PIL import Image, ImageDraw
O, out = sys.argv[1], sys.argv[2]; X0, Y0, W, H, K = 460, 110, 360, 340, 2
rd = lambda k: np.asarray(Image.open(f"{O}/{k}/sal_rough_cam_laugh.png").convert("RGB"))
A, B = rd("tip_f13"), rd("car_f13"); step = np.abs(A.astype(int) - B.astype(int)).max(axis=2)
P = np.zeros(A.shape, np.uint8); P[(step >= 1) & (step <= 3)] = (255, 255, 255); P[(step >= 4) & (step <= 15)] = (255, 230, 0); P[(step >= 16) & (step <= 63)] = (255, 140, 0); P[step >= 64] = (255, 0, 0)
sheet = Image.new("RGB", (3 * (W * K + 4) + 4, H * K + 26), (24, 24, 24)); dr = ImageDraw.Draw(sheet)
for c, (im, what) in enumerate(((A, "the tip's page as it stands (rough f7e0655d)"), (B, "the same page, the carried rough file (523eaa32)"), (P, f"px that differ in the whole still: {int((step > 0).sum())}; greatest step {int(step.max())}; blue: the words' mouth box"))):
    x = 4 + c * (W * K + 4); sheet.paste(Image.fromarray(im[Y0:Y0 + H, X0:X0 + W]).resize((W * K, H * K), Image.NEAREST), (x, 4)); dr.text((x + 2, H * K + 8), what, fill=(230, 230, 230))
    if c == 2: dr.rectangle([x + (535 - X0) * K, 4 + (290 - Y0) * K, x + (745 - X0 + 1) * K - 1, 4 + (H) * K - 1], outline=(60, 120, 255))
print(f"{int((step > 0).sum())} px differ in the whole still, {int((step[Y0:Y0 + H, X0:X0 + W] > 0).sum())} inside the cut"); sheet.save(out); print(out, sheet.size)
