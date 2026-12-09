"""sum205.py: a SUM, not a draw, made BEFORE the fit of VT93r (hollowShade top 2.05, rough alone; the lead's B5328 (2)): each px of Report 253's two fitted
stills (ad91a0d7 = top 1.0, VT92r = top 2.5) taken to linear light (sRGB), laid 0.7 of the way from the first to the second ((2.05 - 1.0) / (2.5 - 1.0):
a point's paint is a straight line in `top`), and back. It leaves out the page's tone curve if it is not sRGB's, the corners' cap (a min, not a line) and
the store's rounding. Then W1's numbers, the corner count (red over 100) and the shade number D on the summed still, beside the same on the three real stills."""
import numpy as np
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(l): return np.round(255 * np.where(l <= 0.0031308, 12.92 * l, 1.055 * np.clip(l, 0, 1) ** (1 / 2.4) - 0.055))
def still(s, f): return np.asarray(Image.open(f"{LIT}/vt92_{s}/vince_rough_cam_{f}.png").convert("RGB")).astype(float)
for p, f in (("laugh", "laugh"), ("wide", "aaWidest")):
    z = np.load(f"{LIT}/shares_cull/{p}.rough.fitted.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; xs = np.arange(x0, x1 + 1)[None, :] * np.ones((y1 - y0 + 1, 1)); ys = np.arange(y0, y1 + 1)[:, None] * np.ones((1, x1 - x0 + 1))
    a, b = still("was", f)[y0:y1 + 1, x0:x1 + 1], still("made", f)[y0:y1 + 1, x0:x1 + 1]
    for nm, A in (("ad91a0d7 (top 1.0)", a), ("the sum for top 2.05", enc(lin(a) + 0.7 * (lin(b) - lin(a)))), ("the sum for top 2.0", enc(lin(a) + (2 / 3) * (lin(b) - lin(a)))), ("VT92r (top 2.5)", b)):
        L = A @ W; v = L[op]; s = f"{p} | {nm}: under 35 {int((v < 35).sum())} ({(v < 35).mean():.4f}); under 70 {int((v < 70).sum())} ({(v < 70).mean():.4f}); middle luma {np.median(v):.4f}"
        lm = op & (top == 9)
        if p == "laugh":
            e = lm & (((xs >= 604) & (xs <= 612)) | ((xs >= 650) & (xs <= 658))); s += f"; the lining's px with red over 100 in the two ends: {int((e & (A[:, :, 0] > 100)).sum())} of {int(e.sum())}; over 100 between: {int((lm & ~e & (A[:, :, 0] > 100)).sum())}; near 70: luma 60..80 px {int(((v >= 60) & (v < 80)).sum())}"
        else:
            bk = op & (top != 8) & (xs >= 626) & (xs <= 658); yy = ys[bk]; ya, yb = yy.min(), yy.max(); h = (yb - ya + 1) / 3
            u = np.median(L[bk & (ys < ya + h)]); m = np.median(L[bk & (ys >= ya + h) & (ys < ya + 2 * h)]); s += f"; the back of the opening in x 626..658, y {ya:.0f}..{yb:.0f}: upper third's middle luma {u:.4f}, middle third's {m:.4f}, D = {u / m:.4f}"
            near = np.sort(v[(v >= 66) & (v < 74)]); s += f"; px with luma 66..74: {np.round(near, 1).tolist()}"
        print(s)
