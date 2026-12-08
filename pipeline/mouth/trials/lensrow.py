#!/usr/bin/env python3
"""lensrow.py <lines level> <lines seat> --out <json> [--span 0.34,0.87] [--h0 2.3] [--rise 6] [--taper 14] [--under 0.6] [--shape mouthShrugLower]
[--weight 0.60]: B4002, the trial after RU2. From lowstrip.py's columns of a file as it stands at the laugh's pose, the raise by column that lays the lower
row's tops as a strip over the lower lip's crest between two shares of the upper row's seen span (the copy of F1's sliver runs from 0.37 to 0.85 of its
upper row: copysliver.py): rising over --rise mm from under the crest at its end toward Sal's right to --h0 mm, level, then thinning over --taper mm to
nothing at its end toward Sal's left (no upright cut there); beyond both ends the tops are put --under mm under the crest where they stand higher (no
thread). Tops = a tooth's width's highest; crest = its 4 mm mean; the raise smoothed over 3 mm. Prints, at both views, by the columns (mm, no draw): the
strip's width over the upper row's, its greatest height over the upper row's greatest, its area over the upper row's seen area, its height 5 mm before
its end toward Sal's left. Writes the fit's key lowerTopsByColumnIn (fit_mouth_first.py; b3916/ru4_fit_mouth_first.patch)."""
import sys, json, numpy as np
def opt(n, d): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
A, B = (np.genfromtxt(p, skip_header=1) for p in sys.argv[1:3]); h = 0.2
f0, f1 = (float(v) for v in opt('--span', '0.34,0.87').split(',')); h0 = float(opt('--h0', 2.3)); rise = float(opt('--rise', 6)); taper = float(opt('--taper', 14)); under = float(opt('--under', 0.6)); w = float(opt('--weight', 0.60))
def run(v, half, f):
    out = np.full(len(v), np.nan)
    for i in range(len(v)):
        s = v[max(0, i - half):i + half + 1]; s = s[~np.isnan(s)]
        if len(s): out[i] = f(s)
    return out
x = A[:, 0]; col = x[1] - x[0]; k = lambda mm: int(round(mm / col))
def parts(L):
    _, rim, crest, tipU, topL = L.T; hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL)
    seenU = hasU & (rim - tipU >= h) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= h); uh = np.where(seenU, rim - np.maximum(tipU, crest), 0.0)
    return rim, crest, tipU, topL, hasU, hasL, seenU, uh
def read(L, d):
    rim, crest, tipU, topL, hasU, hasL, seenU, uh = parts(L); win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim)
    lh = np.where(hasL & (rim > crest), np.minimum(topL + d, win) - crest, 0.0); lh = np.where(np.isnan(lh), 0.0, lh); seen = lh >= h
    if not seen.any(): return 0.0, 0.0, 0.0, 0.0, 0, 0
    xe = x[seen].max(); i5 = int(np.argmin(np.abs(x - (xe - 5)))); left = seen & (x < x[seen & (lh >= 1.3)].min()) if (seen & (lh >= 1.3)).any() else seen
    return seen.sum() / seenU.sum(), lh[seen].max() / uh.max(), lh[seen].sum() / uh.sum(), lh[i5], xe, left.sum() * col
rim, crest, tipU, topL, hasU, hasL, seenU, uh = parts(A); a, b = x[seenU].min(), x[seenU].max(); xL, xR = a + f0 * (b - a), a + f1 * (b - a)
cs = run(crest, k(2), np.mean); env = run(topL, k(3.5), np.max)
H = np.where((x >= xL) & (x <= xR), np.minimum(np.minimum(-under + (h0 + under) * (x - xL) / rise, h0), h0 * (xR - x) / taper), np.nan)
d_in = np.minimum(cs + H, run(crest, k(1), np.min) + 1.25 * np.maximum(H, 0) + 0.2) - env;   # no column stands over the crest's own low by more than a quarter over the set height
 d_out = np.minimum(0.0, cs - under - env); d = np.where(np.isnan(H), d_out, d_in)
lo = x < xL; dL = d[int(np.argmin(np.abs(x - xL)))]; d = np.where(lo, np.where(np.isnan(d_out), 0, d_out) + (dL - np.interp(xL, x[~np.isnan(d_out)], d_out[~np.isnan(d_out)])) * np.clip(1 - (xL - x) / 6.0, 0, 1), d)
ok = ~np.isnan(d); d = np.interp(x, x[ok], d[ok]); d = run(d, k(1.5), np.mean); m = hasL
print(f"upper row seen x {a:+.1f} to {b:+.1f}; the strip laid from x {xL:+.1f} to {xR:+.1f} ({f0:g} to {f1:g} of it): rise {rise:g} mm, level {h0:g} mm over the crest, thinning over {taper:g} mm; raise by column {d[m].min():+.2f} to {d[m].max():+.2f} mm (as it stands = 0)")
for nm, L in (('level', A), ('seat', B)):
    s = read(L, d); s0 = read(L, 0 * d)
    print(f"  {nm}: width over the upper row's {s[0]:.3f} (stands {s0[0]:.3f}); greatest height over the upper row's greatest {s[1]:.2f} ({s0[1]:.2f}); area over the upper row's {s[2]:.3f} ({s0[2]:.3f}); height 5 mm before its end toward Sal's left {s[3]:.2f} mm (end at x {s[4]:+.1f}); seen left of the part 1.3 mm tall: {s[5]:.1f} mm")
t = (topL + d)[m]; xs = x[m]; p = np.polyfit(xs, t, 1); print(f"  the tops' line after: off a straight line by up to {np.abs(t - np.polyval(p, xs)).max():.2f} mm; the raise's steepest slope {np.abs(np.diff(d[m])).max() / col:.2f} mm a mm")
xi = np.arange(np.floor(x[m].min()) - 4, np.ceil(x[m].max()) + 4.01, 1.0); di = np.interp(xi, x[m], d[m])
json.dump({"lowerTopsByColumnIn": {opt('--shape', 'mouthShrugLower'): {"atWeight": w, "levelMm": h0, "span": [f0, f1], "riseMm": rise, "taperMm": taper, "underMm": under, "columns": [[round(float(u), 1), round(float(v), 2)] for u, v in zip(xi, di)]}}}, open(opt('--out', '/dev/null'), 'w'))
