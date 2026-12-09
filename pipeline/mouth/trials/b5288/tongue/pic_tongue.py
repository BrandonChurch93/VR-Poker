#!/usr/bin/env python3
# pic_tongue.py: the picture for Report 256: the widest speech, the lit stills that exist (B5266's), the mouth's box 8 times its size, film beside rough, the
# px of the tongue that read under 0.25 by (greatest - least) / greatest outlined; under each the tongue's lines (y, lit middle colour, that number).
import numpy as np
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; K = 8; out = Image.new("RGB", (2 * 101 * K + 30, 66 * K + 250), (20, 20, 20)); d = ImageDraw.Draw(out)
for i, tier in enumerate(("film", "rough")):
    a = np.load(f"{LIT}/shares_cull/wide.{tier}.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in a["box"]]; sh = a["share"]
    A = np.asarray(Image.open(f"{LIT}/fitted/vince_{tier}_cam_aaWidest.png").convert("RGB")); B = A[y0:y1 + 1, x0:x1 + 1]; F = B.astype(float)
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8); sat = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); pale = tg & (sat < 0.25)
    ox = 10 + i * (101 * K + 10); out.paste(Image.fromarray(B).resize((101 * K, 66 * K), Image.NEAREST), (ox, 30))
    for y, x in zip(*np.where(pale)):
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            yy, xx = y + dy, x + dx
            if not (0 <= yy < pale.shape[0] and 0 <= xx < pale.shape[1] and pale[yy, xx]):
                X0, Y0 = ox + x * K, 30 + y * K
                if dy == -1: d.line([X0, Y0, X0 + K, Y0], fill=(0, 255, 255))
                if dy == 1: d.line([X0, Y0 + K - 1, X0 + K, Y0 + K - 1], fill=(0, 255, 255))
                if dx == -1: d.line([X0, Y0, X0, Y0 + K], fill=(0, 255, 255))
                if dx == 1: d.line([X0 + K - 1, Y0, X0 + K - 1, Y0 + K], fill=(0, 255, 255))
    d.text((ox, 8), f"{tier}, the widest speech, x {x0}..{x1}, y {y0}..{y1}, 8 times; outlined: {int(pale.sum())} of the tongue's {int(tg.sum())} px read under 0.25", fill=(255, 255, 255))
    yy0 = 30 + 66 * K + 8
    for n, y in enumerate([r for r in range(tg.shape[0]) if tg[r].any()]):
        c = np.median(F[y][tg[y]], 0); d.rectangle([ox, yy0 + n * 14, ox + 30, yy0 + n * 14 + 11], fill=tuple(int(v) for v in c))
        d.text((ox + 38, yy0 + n * 14), f"y {y0 + y}: tongue {int(tg[y].sum())} px, lit middle {tuple(int(v) for v in c)}, {np.median(sat[y][tg[y]]):.2f}; under 0.25: {int(pale[y].sum())}", fill=(230, 230, 230))
out.save("/dev/shm/mi/roof/b5362_tongue_block.png"); print(out.size)
