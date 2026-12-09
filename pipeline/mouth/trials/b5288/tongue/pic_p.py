#!/usr/bin/env python3
# pic_p.py: the picture for Report 257: PROBE_t's three film stills at the widest speech, the mask's box 6 times its size: the twin (e681627e), Pk (the
# tongue's stored colour at nought), Ps (times 1/1.4); the twin's block (px under 0.25) outlined on each; under each the tongue's lines.
import numpy as np
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; K = 6; a = np.load(f"{LIT}/shares_cull/wide.film.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in a["box"]]; sh = a["share"]
op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8)
def sat(F): return (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1)
S = {k: np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_aaWidest.png").convert("RGB"))[y0:y1 + 1, x0:x1 + 1] for k, d in (("twin", "pt_twin"), ("Pk", "pt_Pk"), ("Ps", "pt_Ps"))}
pale = tg & (sat(S["twin"].astype(float)) < 0.25); out = Image.new("RGB", (3 * 101 * K + 40, 66 * K + 250), (20, 20, 20)); d = ImageDraw.Draw(out)
for i, (k, nm) in enumerate((("twin", "the carried film file again (the twin)"), ("Pk", "Pk: the tongue's stored colour at nought"), ("Ps", "Ps: the tongue's stored colour times 1/1.4"))):
    B = S[k]; F = B.astype(float); ox = 10 + i * (101 * K + 10); out.paste(Image.fromarray(B).resize((101 * K, 66 * K), Image.NEAREST), (ox, 30)); s_ = sat(F)
    for y, x in zip(*np.where(pale)):
        X0, Y0 = ox + x * K, 30 + y * K
        if not (y > 0 and pale[y - 1, x]): d.line([X0, Y0, X0 + K, Y0], fill=(0, 255, 255))
        if not (y + 1 < pale.shape[0] and pale[y + 1, x]): d.line([X0, Y0 + K - 1, X0 + K, Y0 + K - 1], fill=(0, 255, 255))
        if not (x > 0 and pale[y, x - 1]): d.line([X0, Y0, X0, Y0 + K], fill=(0, 255, 255))
        if not (x + 1 < pale.shape[1] and pale[y, x + 1]): d.line([X0 + K - 1, Y0, X0 + K - 1, Y0 + K], fill=(0, 255, 255))
    d.text((ox, 8), f"{nm}; under 0.25: {int((tg & (s_ < 0.25)).sum())} of {int(tg.sum())}", fill=(255, 255, 255)); yy0 = 30 + 66 * K + 8
    for n, y in enumerate([r for r in range(tg.shape[0]) if tg[r].any()]):
        c = np.median(F[y][tg[y]], 0); d.rectangle([ox, yy0 + n * 14, ox + 30, yy0 + n * 14 + 11], fill=tuple(int(v) for v in c))
        d.text((ox + 38, yy0 + n * 14), f"y {y0 + y}: lit middle {tuple(int(v) for v in c)}, {np.median(s_[y][tg[y]]):.2f}; under 0.25: {int((tg[y] & (s_[y] < 0.25)).sum())}", fill=(230, 230, 230))
out.save("/dev/shm/mi/pt/b5362_probe_t.png"); print(out.size)
