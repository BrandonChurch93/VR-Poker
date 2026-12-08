#!/usr/bin/env python3
"""rowforms.py <lines file of lowstrip.py> [--h 0.2] [--copy 0.52,0.61,0.21]: B3978 (2), no draw. From the columns lowstrip.py wrote for a file at a pose
(x, the upper lip's rim, the lower lip's crest, the upper row's tips, the lower row's tops, mm), the seen strip of lower teeth for three forms of raise of the
lower row at that pose: even (every column the same), rolled (even plus a slope across the row, mm a mm: the row turned as one stiff thing about the line
of sight), and held (each column's top set a height over the lip's crest from Sal's left end up to a stop, the rest left under the crest: the row bent to the
lip's edge). For each: the strip's columns as a share of the upper row's seen columns (width share), the strip's median height as a share of the upper row's
median seen height (height share), the greatest height, and for a bent row how far its tops' line departs from a straight one (the bend a tooth would show)."""
import sys, numpy as np
def opt(n, d): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
L = np.genfromtxt(sys.argv[1], skip_header=1); h = float(opt('--h', 0.2)); lo, hi, hs = (float(v) for v in opt('--copy', '0.52,0.61,0.21').split(','))
x, rim, crest, tipU, topL = L.T; hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL); col = x[1] - x[0]
seenU = hasU & (rim - tipU >= h) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= h); WU = seenU.sum(); HU = float(np.median((rim - np.maximum(tipU, crest))[seenU]))
def strip(d):
    t2 = topL + d; win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim); seen = hasL & (rim > crest) & (np.minimum(t2, win) - crest >= h); hts = (np.minimum(t2, win) - crest)[seen]
    return seen.sum() / WU, (float(np.median(hts)) / HU if seen.any() else 0.0), (float(hts.max()) if seen.any() else 0.0), seen
def say(name, d, extra=''):
    w, s, g, seen = strip(d); ok = 'both met' if lo <= w <= hi and abs(s - hs) <= 0.2 * hs + 1e-9 else ('width met' if lo <= w <= hi else '')
    print(f"  {name}: width share {w:.3f}, height share {s:.2f} (median {s * HU:.2f} mm, greatest {g:.2f}){extra} {ok}")
print(f"{sys.argv[1]}: upper row seen in {WU} columns of {col:g} mm ({WU * col:.1f} mm), its median seen height {HU:.2f} mm; the copy: width {lo:g} to {hi:g}, height {hs:g} (here {hs * HU:.2f} mm; met = within 20 percent of it)")
for r in (0, 2.5, 3.0, 3.25, 3.5, 4.0): say(f"even {r:g} mm", np.full(len(x), float(r)))
best = None
for r in np.arange(0, 6.01, 0.25):
    for s in np.arange(-0.20, 0.001, 0.01):
        w, hh, g, _ = strip(r + s * x)
        if lo <= w <= hi and (best is None or abs(hh - hs) < abs(best[2] - hs)): best = (r, s, hh)
if best: say(f"rolled, the nearest to the copy's height with the width met: {best[0]:g} mm at x 0 and {best[1]:+.2f} mm a mm ({np.degrees(np.arctan(best[1])):+.1f} degrees)", best[0] + best[1] * x)
else: print("  rolled: no roll up to 0.20 mm a mm with a raise up to 6 mm meets the width")
for h0 in (hs * HU, 1.5 * hs * HU):
    for stop in np.arange(x[hasL].max(), x[hasL].min(), -col):
        d = np.where(x >= stop, crest + h0 - topL, np.minimum(crest - 0.5 - topL, 0.0)); d = np.where(hasL, d, 0.0); w = strip(d)[0]
        if w >= (lo + hi) / 2: break
    m = hasL & (x >= stop); p = np.polyfit(x[m], (topL + d)[m], 1); dep = (topL + d)[m] - np.polyval(p, x[m]); dd = d[m]
    say(f"held {h0:.2f} mm over the crest from Sal's left end to x {stop:+.1f}", d, f"; raise there from {dd.min():+.2f} to {dd.max():+.2f} mm; its tops' line off a straight one by up to {np.abs(dep).max():.2f} mm, steepest fall {np.abs(np.diff((topL + d)[m])).max() / col:.2f} mm a mm")
