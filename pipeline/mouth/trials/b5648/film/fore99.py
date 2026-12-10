import sys, json, struct, math, io, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = open("/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
a = Lay("film", "wide"); T = a.T; rows = [24209, 24210, 24257, 24258, 24259]; Hb, Wb = a.K.shape
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(l): l = np.clip(l, 0, 1); return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
def group(F):
    L = F @ np.array([0.2126, 0.7152, 0.0722]); mark = p3mark(a.sh, L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; return int(mark.sum()), n, (int(sz.max()) if n else 0), sorted(sz.tolist(), reverse=True)[:5]
print("today by p3mark: marked px, groups, greatest, the five greatest:", group(a.F))
hold = np.where(np.isin(T, rows).any(1))[0]; cy, cx = np.where(np.isin(a.tid, hold)); t = a.tid[cy, cx]; A, B, C = T[t].T; px = cx + 0.5; py = cy + 0.5; X, Y = a.X, a.Y
den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C]); la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
# perspective-correct weights
w = np.stack([la / a.Z[A], lb / a.Z[B], lc / a.Z[C]], 1); w /= w.sum(1, keepdims=True)
def forecast(newcol):
    C2 = a.C.copy(); 
    for i in rows: C2[i] = newcol(a.C[i])
    old = (w[:, :, None] * np.stack([a.C[A], a.C[B], a.C[C]], 1)).sum(1); new = (w[:, :, None] * np.stack([C2[A], C2[B], C2[C]], 1)).sum(1); ratio = new / np.maximum(old, 1e-6)
    R = np.ones((Hb, Wb, 3)); R[cy, cx] = ratio; Rp = R.reshape(Hb // S, S, Wb // S, S, 3).mean((1, 3)); return srgb(lin(a.F) * Rp)
lo = np.array([20, 5, 4.0]); hi = np.array([31, 8, 7.0])
for nm, fn in (("each row's own colour brought to the range's nearest edge (all five rows become [31, 8, 7])", lambda c: np.clip(c, lo, hi)), ("the back wall's middle [24, 6, 5]", lambda c: np.array([24, 6, 5.0])), ("[27, 7, 6]", lambda c: np.array([27, 7, 6.0])), ("the range's least [20, 5, 4]", lambda c: lo)):
    F2 = forecast(fn); print(f"forecast, {nm}: marked px, groups, greatest, five greatest: {group(F2)}; px that move by over 2: {int((np.abs(F2 - a.F).max(2) > 2).sum())}")
