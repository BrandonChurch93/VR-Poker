#!/usr/bin/env python3
"""blackread_b6338.py <out picture.png> <angle>=<still.png> ... (B6338 (5), read K; WORDS_b6338_k.md pushed first). By file, no draw, no lay.
For each still (1280 x 720, from (0, 1.25, 0.898) toward (-0.859, 1.23, 0)): the px of exactly [0, 0, 0] in the whole still and in the mouth's box
named in the words (about (640, 360): 0.11 m left to 0.07 m right, 0.04 m over to 0.06 m under, at 360 / tan(angle / 2) / 1.243 px a metre); each
px of the box listed (up to 40) with the median luma of its 8 neighbours; the px of the box under luma 12; the least luma of the box.
The picture: a row a still: the box cut and scaled by a whole number, nearest, each px of [0, 0, 0] ringed in magenta."""
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]; rows = []
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: f = b = ImageFont.load_default()
for arg in sys.argv[2:]:
    ang, path = arg.split('=', 1); a = float(ang); im = Image.open(path).convert('RGB'); A = np.asarray(im).astype(int); H, W = A.shape[:2]
    ppm = 360 / math.tan(math.radians(a / 2)) / 1.243; x0, x1, y0, y1 = [int(round(v)) for v in (640 - 0.11 * ppm, 640 + 0.07 * ppm, 360 - 0.04 * ppm, 360 + 0.06 * ppm)]
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
    L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]; blk = (A == 0).all(axis=2); box = np.zeros_like(blk); box[y0:y1, x0:x1] = True; inb = blk & box
    ys, xs = np.where(inb)
    print(f"{ang} degrees | {path} | {W} x {H} | px a metre {ppm:.1f} | the box x {x0} to {x1}, y {y0} to {y1} | px of [0, 0, 0]: the whole still {int(blk.sum())}, the box {int(inb.sum())} | the box's px under luma 12: {int(((L < 12) & box).sum())}; its least luma {L[y0:y1, x0:x1].min():.1f}")
    for y, x in list(zip(ys, xs))[:40]:
        nb = [L[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0) and 0 <= y + dy < H and 0 <= x + dx < W]
        print(f"      ({x}, {y}) the median luma of its neighbours {float(np.median(nb)):.1f}; the neighbours that are [0, 0, 0]: {sum(1 for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0) and 0 <= y + dy < H and 0 <= x + dx < W and blk[y + dy, x + dx])}")
    z = max(1, 900 // (x1 - x0)); c = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST); D = ImageDraw.Draw(c)
    for y, x in zip(ys, xs): D.rectangle(((x - x0) * z - 3, (y - y0) * z - 3, (x - x0 + 1) * z + 2, (y - y0 + 1) * z + 2), outline=(255, 0, 255), width=2)
    rows.append((f"{ang} degrees; the box x {x0} to {x1}, y {y0} to {y1} at {z} times, nearest; px of [0, 0, 0] in the box {int(inb.sum())}, ringed", c))
G = 10; Wd = max(1500, G * 2 + max(r[1].width for r in rows)); Ht = 84 + sum(24 + r[1].height + G for r in rows); S = Image.new('RGB', (Wd, Ht), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((G, 8), "B6338 (5) read K: px of [0, 0, 0] in the mouth's box, the tip's own Vince rough head cf2fda54, tip 0743e0b4", fill=(255, 255, 255), font=b)
D.text((G, 38), "b5700/drawk.sh's own call: hand.before-draw, the laugh with C6.21 laid by the drawer's hand, from (0, 1.25, 0.898), 1280 x 720. The box is STATED, not the mouth's outline.", fill=(215, 215, 215), font=f)
D.text((G, 56), "Scratch: nothing named, offered or laid.", fill=(215, 215, 215), font=f)
y = 84
for label, c in rows: D.text((G, y + 3), label, fill=(255, 220, 120), font=f); y += 24; S.paste(c, (G, y)); y += c.height + G
S.save(OUT); print(f"the picture: {OUT}, {S.width} x {S.height}")
