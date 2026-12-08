#!/usr/bin/env python3
# SCRATCH bandlean.py <still.png>: the lean of the counted dark px (and of the lip px right above) from the .lamp.normals.png still of
# ring_still_lamps4.mjs: the normal in the room's axes (eye at PLACE looking at AIM, up +y, no roll: an assumption), its up share, its dot toward
# his top lamp and toward the felt's point (0, 0.72, 0), and the two factors the head skin's felt light takes from it as src/world/lights.ts
# writes them for Donnie: hfFelt = smoothstep(0.20, 0.64, dot(N, toFelt)), hfDownCap = 1 - 0.55 * smoothstep(-0.02, -0.85, N.y). Reading only.
import sys, numpy as np
from PIL import Image
sys.argv = [sys.argv[0]] + sys.argv[1:]
base = sys.argv[1]; X0, Y0, X1, Y1 = 642, 443, 962, 661; DARK, LIT = 70, 90
PLACE = np.array([-0.1291, 1.25, 0.759]); AIM = np.array([0.827, 1.26, 0.0]); TOP = np.array([0.76, 2.51, 0.0]); FELT = np.array([0.0, 0.72, 0.0]); FILLSPOT = np.array([-0.25, 1.27, 0.0])
HEAD = np.array([0.827, 1.20, 0.0])  # his mouth's place in the room, near enough for a direction (the aim's point 6 cm lower)
def lum(p): a = np.asarray(Image.open(p).convert('RGB')).astype(float); return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def rgb(p): return np.asarray(Image.open(p).convert('RGB')).astype(float)
lit = lum(base); mask = lum(base.replace('.png', '.mask.png')) > 127; parts = rgb(base.replace('.png', '.parts.png')); NRM = rgb(base.replace('.png', '.lamp.normals.png'))
m = np.zeros_like(mask); m[Y0:Y1, X0:X1] = mask[Y0:Y1, X0:X1]
lab = np.zeros(m.shape, int); n = 0; best = (0, 0)
for y, x in zip(*np.nonzero(m)):
    if lab[y, x]: continue
    n += 1; st = [(y, x)]; lab[y, x] = n; c = 0
    while st:
        yy, xx = st.pop(); c += 1
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = yy + dy, xx + dx
            if Y0 <= a < Y1 and X0 <= b < X1 and m[a, b] and not lab[a, b]: lab[a, b] = n; st.append((a, b))
    if c > best[0]: best = (c, n)
row = lab == best[1]; dark, lip = [], []
def skin(y, x): r, g, b = parts[y, x]; return r > 127 and g > 127 and b > 127
for x in range(X0, X1):
    ys = np.nonzero(row[:, x])[0]
    if not len(ys): continue
    top, end = ys[0], ys[-1]; frm = end + 1
    for y in range(top, end + 1):
        if lit[y, x] >= LIT: frm = y; break
    k = 0; y = frm - 1
    while y > 0 and lit[y, x] < DARK:
        if skin(y, x): dark.append((y, x))
        y -= 1; k += 1
    if k:
        for j in range(3):
            if skin(y - j, x): lip.append((y - j, x))
zc = PLACE - AIM; zc /= np.linalg.norm(zc); xc = np.cross([0, 1, 0], zc); xc /= np.linalg.norm(xc); yc = np.cross(zc, xc)
def ss(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def srgb2lin(v): return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
for dec_name, dec in (('as stored', lambda v: v), ('sRGB taken back', srgb2lin)):
    allpts = dark + lip
    nv = np.array([dec(NRM[y, x] / 255.0) * 2 - 1 for y, x in allpts]); ln = np.linalg.norm(nv, axis=1)
    print(f"normals read {dec_name}: length mean {ln.mean():.3f}, from {ln.min():.3f} to {ln.max():.3f}")
    if abs(ln.mean() - 1) > 0.08: continue
    for nm, pts in (('dark band', dark), ('lip above', lip)):
        v = np.array([dec(NRM[y, x] / 255.0) * 2 - 1 for y, x in pts]); v /= np.maximum(1e-9, np.linalg.norm(v, axis=1)[:, None])
        N = v[:, :1] * xc + v[:, 1:2] * yc + v[:, 2:3] * zc
        d = lambda P: (P - HEAD) / np.linalg.norm(P - HEAD)
        up = N[:, 1]; top = N @ d(TOP); felt = N @ d(FELT); eye = N @ d(PLACE); fs = N @ d(FILLSPOT)
        hf = ss(0.20, 0.64, felt); cap = 1 - 0.55 * ss(-0.02, -0.85, up)
        q = lambda a: f"mean {a.mean():+.2f}, median {np.median(a):+.2f}, 10th to 90th {np.percentile(a, 10):+.2f} to {np.percentile(a, 90):+.2f}"
        print(f"  {nm} ({len(pts)} skin px):")
        print(f"    up share of the normal: {q(up)}; px that look down (under 0) {int((up < 0).sum())}")
        print(f"    toward his top lamp: {q(top)}; px that look away from it (0 or under) {int((top <= 0).sum())}")
        print(f"    toward his fill spot: {q(fs)}; toward the eye: {q(eye)}")
        print(f"    toward the felt's point: {q(felt)}; hfFelt {q(hf)}; px where hfFelt is 0: {int((hf <= 0).sum())}; hfDownCap {q(cap)}; the two times each other {q(hf * cap)}")
