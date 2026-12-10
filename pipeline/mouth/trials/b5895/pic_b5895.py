#!/usr/bin/env python3
"""pic_b5895.py <tip_f13.png> <car_f13.png> <scan whole.png> <tip.glb> <carried.glb> <out.png> (B5895 (5)): prints how the whole still of the
stopped --skipscan run stands against B5872's tip still of the same frame, and paints one picture: the patch's place in B5872's two close stills
and their difference, and the 5 texels of the colour picture in both files. Inputs are copies in shared memory; the picture goes there too."""
import sys, json, struct, io, numpy as np
from PIL import Image, ImageDraw
tp, cr, wh, gt, gc, out = sys.argv[1:7]; rd = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int)
a, b, w = rd(tp), rd(cr), rd(wh); d = np.abs(a - w).max(2); ys, xs = np.nonzero(d)
print(f"the stopped run's whole still against B5872's tip still (same frame, same file): px that differ {len(xs):,} of {d.size:,}" + (f"; box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest step {d.max()}; steps of 8 or more {int((d >= 8).sum()):,}" if len(xs) else ""))
def tex(g):
    fb = open(g, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); bn = fb[20 + nj + 8:]; i = [k for k, im in enumerate(J["images"]) if im.get("name") == "sal_mended_albedo_rough"][0]; bv = J["bufferViews"][J["images"][i]["bufferView"]]
    return Image.open(io.BytesIO(bn[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")
X0, X1, Y0, Y1, K = 728, 794, 109, 144, 8; cut = lambda p: Image.fromarray(p[Y0:Y1 + 1, X0:X1 + 1].astype(np.uint8)).resize(((X1 - X0 + 1) * K, (Y1 - Y0 + 1) * K), Image.NEAREST)
df = (np.abs(a - b).max(2) > 0); print(f"B5872's two close stills in the cut x {X0}..{X1}, y {Y0}..{Y1}: px that differ {int(df[Y0:Y1 + 1, X0:X1 + 1].sum())}")
m = np.zeros(a.shape, np.uint8); m[df] = 255; U0, U1, V0, V1, KT = 108, 130, 126, 147, 16; tc = lambda im: im.crop((U0, V0, U1 + 1, V1 + 1)).resize(((U1 - U0 + 1) * KT, (V1 - V0 + 1) * KT), Image.NEAREST)
cw, ch = (X1 - X0 + 1) * K, (Y1 - Y0 + 1) * K; tw, th = (U1 - U0 + 1) * KT, (V1 - V0 + 1) * KT; W = 3 * cw + 40; H = ch + th + 90; C = Image.new("RGB", (W, H), (24, 24, 24)); dr = ImageDraw.Draw(C)
for n, (im, lab) in enumerate(((cut(a), "tip's rough file f7e0655d"), (cut(b), "carried rough 523eaa32"), (cut(m), "white = px that differ"))): C.paste(im, (10 + n * (cw + 10), 30)); dr.text((10 + n * (cw + 10), 10), f"{lab}; still x {X0}..{X1}, y {Y0}..{Y1}, x{K} NEAREST", fill=(230, 230, 230))
for n, (g, lab) in enumerate(((gt, "tip's colour picture"), (gc, "carried's colour picture"))): C.paste(tc(tex(g)), (10 + n * (tw + 10), ch + 70)); dr.text((10 + n * (tw + 10), ch + 50), f"{lab}; texels x {U0}..{U1}, y {V0}..{V1}, x{KT} NEAREST", fill=(230, 230, 230))
C.save(out); print(f"painting {out}: {W} x {H}")
