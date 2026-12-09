"""bypart.py: the lead's B5288 (3), first read: the opening's px under luma 35 in the page's lit still, BY PART, and beside each part its unlit paint.
Written 1:10 PM MT, Dec 9 (clock read after the writing), after Report 251's print (the stills and the one-sided masks are B5266 (4)'s; nothing is drawn here).
  The opening = READ A3g's px (half or more lining, tongue or gums, one-sided). A px goes to the part with the greatest share of it.
  For each part: px; px under luma 70; under 35; the lit still's middle luma; the files-alone UNLIT paint's middle luma at the same px (the head builder's
  read: texel times COLOR_0, no light) over all its px and over its px under 35 alone; and the middle of lit luma / unlit luma (how much the light and the
  shade leave of the paint) over all and over the px under 35.
usage: bypart.py <label> <still.png> <shares_cull.npz>"""
import sys, numpy as np
from PIL import Image
lab, pic, npz = sys.argv[1:4]; assert "references/approved" not in pic
A = np.asarray(Image.open(pic).convert("RGB")).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
z = np.load(npz); sh = z["share"]; un = z["lum"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; Lb = L[y0:y1 + 1, x0:x1 + 1]
op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7
print(f"{lab} | the opening (READ A3g): {int(op.sum())} px; under 70: {int((Lb[op] < 70).sum())}; under 35: {int((Lb[op] < 35).sum())}")
for k, nm in ((9, "lining"), (8, "tongue"), (7, "gums")):
    m = op & (top == k); n = int(m.sum())
    if not n: print(f"{lab} |   {nm}: 0 px"); continue
    v = Lb[m]; u = un[m]; d = v < 35; r = v / np.maximum(u, 1)
    s = f"{lab} |   {nm}: {n} px; under 70: {int((v < 70).sum())}; under 35: {int(d.sum())} ({d.mean():.2f}); lit middle luma {np.median(v):.1f}; unlit paint's middle luma {np.median(u):.1f}; lit / unlit middle {np.median(r):.2f}"
    if d.any():
        ys, xs = np.nonzero(m & (Lb < 35)); s += f"; its px under 35: unlit middle {np.median(u[d]):.1f}, lit / unlit middle {np.median(r[d]):.2f}, x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}"
    if (~d).any(): s += f"; its other px: unlit middle {np.median(u[~d]):.1f}, lit / unlit middle {np.median(r[~d]):.2f}"
    print(s)
