#!/usr/bin/env python3
"""eye_scan.py <dirTip> <dirCarried> x0 x1 y0 y1 (B5895 (5), read 2): reads the stills of the two --skipscan runs (whole, each call left out, whole
again) and the runs' own `scan` lines. Writes nothing."""
import sys, json, glob, hashlib, numpy as np
from PIL import Image
T, Cr = sys.argv[1], sys.argv[2]; x0, x1, y0, y1 = map(int, sys.argv[3:7]); im = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int)
def run(d):
    rec = json.loads([l for l in open(f"{d}/run.out") if l.startswith("scan ")][0][5:]); whole = im(f"{d}/sal_rough_cam_laugh.png"); again = im(f"{d}/again.png")
    return rec, whole, (whole == again).all(), [im(f"{d}/skip_{k:03d}.png") for k in range(len(rec))]
rt, wt, okt, st = run(T); rc, wc, okc, sc = run(Cr); box = (slice(y0, y1 + 1), slice(x0, x1 + 1)); dif = lambda a, b: (a != b).any(2)
print(f"calls counted in one still: tip {len(rt)}, carried {len(rc)}; the same list of (call, mode, count): {rt == rc}; whole again gives the same px: tip {bool(okt)}, carried {bool(okc)}")
print(f"whole stills sha256: tip {hashlib.sha256(open(T + '/sal_rough_cam_laugh.png', 'rb').read()).hexdigest()[:16]}, carried {hashlib.sha256(open(Cr + '/sal_rough_cam_laugh.png', 'rb').read()).hexdigest()[:16]}")
base = dif(wt, wc); print(f"nothing left out: the two files' stills differ in {int(base.sum()):,} px of the frame, {int(base[box].sum())} px in the box x {x0}..{x1}, y {y0}..{y1}")
print("call k | the page's call, mode, count | tip: px changed by leaving k out, frame / box | tip against carried with k left out of both: frame / box")
low = []
for k in range(min(len(rt), len(rc))):
    a = dif(st[k], wt); d = dif(st[k], sc[k]); n = int(d[box].sum())
    if int(a.sum()) or n != int(base[box].sum()) or int(d.sum()) != int(base.sum()): print(f"   {k:3d} | {rt[k][0]}, {rt[k][1]}, {rt[k][2]:,} | {int(a.sum()):,} / {int(a[box].sum())} | {int(d.sum()):,} / {n}")
    if n < int(base[box].sum()): low.append((k, rt[k][2], n))
quiet = [k for k in range(len(rt)) if not dif(st[k], wt).any()]; print(f"calls whose leaving out changes 0 px of the tip's still: {len(quiet)} of {len(rt)}: {quiet}")
print(f"calls whose leaving out of both lowers the box's difference: {[(k, f'{c:,} indices', f'{n} px left') for k, c, n in low]}")
print("eye_scan.py: a read alone")
