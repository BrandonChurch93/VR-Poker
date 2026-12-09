#!/usr/bin/env python3
# note93.py: a read for B5336 (3)'s note, on stills already drawn (no build, no draw): at the laugh's peak, px of the opening (read A3g, ad91a0d7's
# one-sided mask, which VT92r's and VT93r's masks equal px for px) on three files: ad91a0d7 (top 1.0, this run), VT93r (top 2.05, this run),
# VT92r (top 2.5, Report 253's run). How many px stand at or over the placed file's middle luma 41.4488, and how the lining's px answered the top.
import numpy as np
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"; PL = 41.4488
z = np.load(LIT + "/shares_cull/laugh.rough.fitted.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; lin = op & (top == 9)
def L(d): return (np.asarray(Image.open(f"{LIT}/{d}/vince_rough_cam_laugh.png").convert("RGB")).astype(float) @ W)[y0:y1 + 1, x0:x1 + 1]
def A(d): return np.asarray(Image.open(f"{LIT}/{d}/vince_rough_cam_laugh.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
a, b, c = L("vt93_was"), L("vt93_made"), L("vt92_made"); n = int(op.sum()); half = n / 2
print(f"the opening {n} px (lining {int(lin.sum())}, the rest {n - int(lin.sum())}); the middle luma is the mean of the {n // 2}th and {n // 2 + 1}th px in order; the placed file's is {PL}")
for nm, v in (("ad91a0d7 (1.0)", a), ("VT93r (2.05)", b), ("VT92r (2.5)", c)):
    o = np.sort(v[op]); print(f"  {nm}: px at or over {PL}: {int((v[op] >= PL).sum())} of {n} (needs {int(np.ceil(half))} or more for the middle to pass it; here the middle is {np.median(v[op]):.4f}); the lining's px at or over it: {int((v[lin] >= PL).sum())} of {int(lin.sum())}; px of the opening within 2 levels under it: {int(((v[op] < PL) & (v[op] >= PL - 2)).sum())}; the five px about the middle: {[round(float(x), 1) for x in o[n // 2 - 3:n // 2 + 2]]}")
r1 = b[lin] / np.maximum(a[lin], 1); r2 = c[lin] / np.maximum(b[lin], 1)
print(f"the lining's px, lit luma, VT93r over ad91a0d7: least {r1.min():.2f}, middle {np.median(r1):.2f}, greatest {r1.max():.2f}; VT92r over VT93r: least {r2.min():.2f}, middle {np.median(r2):.2f}, greatest {r2.max():.2f}")
print(f"  were the stored colour times 2.05 in full, the lit 8 bit value would be about times {2.05 ** (1 / 2.2):.2f}; times 2.5 over 2.05, about times {(2.5 / 2.05) ** (1 / 2.2):.2f}")
print(f"  lining px that rose under 2 percent from 2.05 to 2.5: {int((r2 < 1.02).sum())} of {int(lin.sum())}; of the lining's px under {PL} on VT93r ({int((b[lin] < PL).sum())}): rose under 2 percent {int(((r2 < 1.02) & (b[lin] < PL)).sum())}")
# by x across the opening: the middle luma of the lining's px in five equal runs of x
xs = np.where(lin.any(0))[0]; e = np.linspace(xs.min(), xs.max() + 1, 6).astype(int)
for i in range(5):
    m = lin.copy(); m[:, :e[i]] = False; m[:, e[i + 1]:] = False
    if m.any(): print(f"  x {x0 + e[i]}..{x0 + e[i + 1] - 1}: lining px {int(m.sum())}; middle luma ad91a0d7 {np.median(a[m]):.1f}, VT93r {np.median(b[m]):.1f}, VT92r {np.median(c[m]):.1f}; under {PL} on VT93r: {int((b[m] < PL).sum())}; middle colour on VT93r {tuple(int(v) for v in np.median(A('vt93_made')[m], 0))}")
