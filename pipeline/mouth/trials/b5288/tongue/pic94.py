#!/usr/bin/env python3
# pic94.py: the picture for Report 258: VT94f's four film stills: the twin (e681627e) and the made file (30fd4eeb), the widest speech above and the
# laugh's peak below, each mask's box 6 times its size; on the widest speech the twin's block (px under 0.25) outlined; on the laugh the tongue's px
# that move by more than 10 levels a channel outlined (yellow); under the widest speech the tongue's lines.
import numpy as np
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; K = 6
def sat(F): return (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1)
def outline(d, mk, ox, oy, col):
    for y, x in zip(*np.where(mk)):
        X0, Y0 = ox + x * K, oy + y * K
        if not (y > 0 and mk[y - 1, x]): d.line([X0, Y0, X0 + K, Y0], fill=col)
        if not (y + 1 < mk.shape[0] and mk[y + 1, x]): d.line([X0, Y0 + K - 1, X0 + K, Y0 + K - 1], fill=col)
        if not (x > 0 and mk[y, x - 1]): d.line([X0, Y0, X0, Y0 + K], fill=col)
        if not (x + 1 < mk.shape[1] and mk[y, x + 1]): d.line([X0 + K - 1, Y0, X0 + K - 1, Y0 + K], fill=col)
out = Image.new("RGB", (4 * 101 * K + 50, 2 * 66 * K + 330), (20, 20, 20)); d = ImageDraw.Draw(out); oy = 30
for p, pn, fn in (("wide", "the widest speech", "aaWidest"), ("laugh", "the laugh's peak", "laugh")):
    a = np.load(f"{LIT}/shares_cull/{p}.film.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in a["box"]]; sh = a["share"]; w, h = x1 - x0 + 1, y1 - y0 + 1
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8)
    S = {k: np.asarray(Image.open(f"{LIT}/vt94_{k}/vince_film_cam_{fn}.png").convert("RGB"))[y0:y1 + 1, x0:x1 + 1] for k in ("twin", "made")}
    T, M = S["twin"].astype(float), S["made"].astype(float); mk = tg & (sat(T) < 0.25) if p == "wide" else tg & (np.abs(M - T).max(2) > 10); col = (0, 255, 255) if p == "wide" else (255, 255, 0)
    for i, (k, nm, ol) in enumerate((("twin", "the twin (e681627e)", False), ("twin", "the twin, outlined", True), ("made", "VT94f made (30fd4eeb)", False), ("made", "VT94f made, outlined", True))):
        ox = 10 + i * (101 * K + 10); out.paste(Image.fromarray(S[k]).resize((w * K, h * K), Image.NEAREST), (ox, oy)); F = S[k].astype(float)
        if ol: outline(d, mk, ox, oy, col)
        d.text((ox, oy - 20), f"{pn}: {nm}; tongue px under 0.25: {int((tg & (sat(F) < 0.25)).sum())} of {int(tg.sum())}", fill=(255, 255, 255))
    if p == "wide":
        yy0 = oy + h * K + 8
        for i, k in ((0, "twin"), (2, "made")):
            F = S[k].astype(float); s_ = sat(F); ox = 10 + i * (101 * K + 10)
            for n, y in enumerate([r for r in range(tg.shape[0]) if tg[r].any()]):
                c = np.median(F[y][tg[y]], 0); d.rectangle([ox, yy0 + n * 14, ox + 30, yy0 + n * 14 + 11], fill=tuple(int(v) for v in c))
                d.text((ox + 38, yy0 + n * 14), f"y {y0 + y}: lit middle {tuple(int(v) for v in c)}, {np.median(s_[y][tg[y]]):.2f}; under 0.25: {int((tg[y] & (s_[y] < 0.25)).sum())}", fill=(230, 230, 230))
        oy = yy0 + 14 * int(sum(1 for r in range(tg.shape[0]) if tg[r].any())) + 40
    else: d.text((10, oy + h * K + 8), f"yellow: the laugh's tongue px that move by more than 10 levels a channel against the twin: {int(mk.sum())} of {int(tg.sum())}", fill=(230, 230, 230))
out.save("/dev/shm/mi/vt94/pic/b5370_vt94f.png"); print(out.size)
