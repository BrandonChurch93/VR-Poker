#!/usr/bin/env python3
"""stiffscan.py <head.glb> <weights> <lines of lowstrip.py for that file and pose, level> roll|pitch [--copy lo,hi]: B4003 (a) / B4002, no draw, no fit.
The lower row moved as one stiff thing at the pose, read on lowstrip.py's columns (small angles: a column's top goes up or down, its x kept).
roll: turned about the line of sight by 3, 5, 7, 9 degrees (Sal's left end down) about a point at x = pivot (the tops' height): for each pivot from -30 to
+40 mm the strip's width over the upper row's seen width, its median height over the upper row's median seen height, the tops over the crest at their
median and greatest. pitch: turned about a level axis across the head (front teeth up) at a depth behind the row's front: for each angle and axis the
same, with the strip's greatest height over the upper row's greatest, its area over the upper row's, its height 5 mm before its end toward Sal's left
and its length left of the part 1.3 mm tall (tz4's bars of B4002, in mm for px). A scan to choose by; the table that counts is lowstrip.py's on the fit."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src_txt = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lowtops.py')).read().replace('\nmain()\n', '\n'); ns = {}; exec(compile(src_txt, 'lowtops.py', 'exec'), ns); read = ns['read']
src, w, lines, kind = sys.argv[1:5]; wts = {k: float(v) for k, v in (kv.split('=') for kv in w.split(','))}
R, P, part, F, jaw, miss = read(src, wts); L = np.genfromtxt(lines, skip_header=1); x, rim, crest, tipU, topL = L.T; h = 0.2; col = x[1] - x[0]
lo = P[part == 2] * 1000; ztop = np.full(len(x), np.nan)
for i, xc in enumerate(x):
    m = np.abs(lo[:, 0] - xc) < 0.75
    if m.any(): ztop[i] = lo[m][np.argmax(lo[m][:, 1]), 2]
ok = ~np.isnan(ztop); ztop = np.interp(x, x[ok], ztop[ok]); zf = lo[:, 2].max(); zb = lo[:, 2].min()
hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL); seenU = hasU & (rim - tipU >= h) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= h)
uh = np.where(seenU, rim - np.maximum(tipU, crest), 0.0); HU = float(np.median(uh[seenU])); win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim)
def read_d(d):
    lh = np.where(hasL & (rim > crest), np.minimum(topL + d, win) - crest, 0.0); lh = np.where(np.isnan(lh), 0.0, lh); seen = lh >= h; oc = (topL + d - crest)[hasL & (rim > crest)]
    if not seen.any(): return dict(w=0, hs=0, g=0, a=0, e5=0, lead=0, med=float(np.median(oc)), gr=float(oc.max()), xl=0, xr=0)
    xe = x[seen].max(); i5 = int(np.argmin(np.abs(x - (xe - 5)))); tall = seen & (lh >= 1.3); lead = (seen & (x < x[tall].min())).sum() * col if tall.any() else seen.sum() * col
    return dict(w=seen.sum() / seenU.sum(), hs=float(np.median(lh[seen])) / HU, g=lh[seen].max() / uh.max(), a=lh[seen].sum() / uh.sum(), e5=lh[i5], lead=lead, med=float(np.median(oc)), gr=float(oc.max()), xl=x[seen].min(), xr=xe)
print(f"{src}: lower row's front z {zf:.1f}, back z {zb:.1f}, its tops' z at x 0 {ztop[np.argmin(np.abs(x))]:.1f}, at x +-20 {ztop[np.argmin(np.abs(x - 20))]:.1f} / {ztop[np.argmin(np.abs(x + 20))]:.1f}, at +-30 {ztop[np.argmin(np.abs(x - 30))]:.1f} / {ztop[np.argmin(np.abs(x + 30))]:.1f}; upper row's median seen height {HU:.2f}, greatest {uh.max():.2f} mm")
if kind == 'roll':
    for a in (3, 5, 7, 9):
        print(f"  turn {a} degrees: pivot x: width share, height share, tops over crest median / greatest")
        print("   " + " | ".join(f"{px:+d}: {r['w']:.3f}, {r['hs']:.2f}, {r['med']:+.2f} / {r['gr']:+.2f}" for px in range(-30, 41, 5) for r in [read_d(-np.tan(np.radians(a)) * (x - px))]))
elif kind == 'both':
    out = []
    for pz in np.arange(10, 36, 2.5):
        for b in np.arange(4, 16.1, 1):
            for a in np.arange(0, 6.1, 1):
                r = read_d(np.tan(np.radians(b)) * (ztop - (zf - pz)) - np.tan(np.radians(a)) * x)
                if 0.46 <= r['w'] <= 0.60 and r['gr'] <= 2.3: out.append((abs(r['w'] - 0.53) + abs(r['gr'] - 1.8) * 0.1, pz, b, a, r))
    for sc, pz, b, a, r in sorted(out, key=lambda t: t[0])[:12]:
        print(f"  axis {pz:g} mm behind the front, pitch {b:g}, roll {a:g} degrees: width {r['w']:.3f} (x {r['xl']:+.1f} to {r['xr']:+.1f}), greatest {r['gr']:.2f} mm ({r['g']:.2f}), area {r['a']:.3f}, 5 mm before the end {r['e5']:.2f}, lead-in {r['lead']:.1f} mm, median over crest {r['med']:+.2f}")
    if not out: print('  none')
else:
    for pz in [float(v) for v in (sys.argv[sys.argv.index('--axes') + 1] if '--axes' in sys.argv else '0,5,10,15,20').split(',')]:
        for b in (4, 6, 8, 10, 12, 14):
            r = read_d(np.tan(np.radians(b)) * (ztop - (zf - pz)) + float(sys.argv[sys.argv.index('--lift') + 1] if '--lift' in sys.argv else 0))
            print(f"  axis {pz:g} mm behind the row's front, {b} degrees: width {r['w']:.3f} (x {r['xl']:+.1f} to {r['xr']:+.1f}), greatest over greatest {r['g']:.2f}, area {r['a']:.3f}, 5 mm before the end {r['e5']:.2f} mm, lead-in {r['lead']:.1f} mm, tops over crest median {r['med']:+.2f} greatest {r['gr']:+.2f}")
