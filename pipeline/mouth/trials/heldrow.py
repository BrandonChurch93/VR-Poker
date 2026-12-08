#!/usr/bin/env python3
"""heldrow.py <lines at the level> <lines at the seat> --out <json> [--h0 mm] [--stop x] [--ramp 10] [--weight 0.40]: B3978 (2). From lowstrip.py's
columns of a file as it stands at the laugh's pose, the raise by column d(x) that holds the lower row's tops a set height over the lower lip's crest from
Sal's left end to a stop and lets them fall back under the crest over a ramp beyond it. The tops' line is taken as a tooth's width's highest (so each
tooth keeps its own top's form) and the crest as its 4 mm mean; d is smoothed over 3 mm. h0 and the stop are searched unless given: the width share nearest
the copy's middle at both views with the height share nearest the copy's. Prints both shares at both views and writes the fit's key
lowerTopsByColumnIn {"<shape>": {"atWeight": w, "columns": [[x, mm], ...]}} (every 1 mm)."""
import sys, json, numpy as np
def opt(n, d): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
A, B = (np.genfromtxt(p, skip_header=1) for p in sys.argv[1:3]); h = 0.2; lo, hi, hs = 0.52, 0.61, 0.21; ramp = float(opt('--ramp', 10)); w = float(opt('--weight', 0.40))
def run(v, half, f):
    out = np.full(len(v), np.nan)
    for i in range(len(v)):
        s = v[max(0, i - half):i + half + 1]; s = s[~np.isnan(s)]
        if len(s): out[i] = f(s)
    return out
x = A[:, 0]; col = x[1] - x[0]; k = lambda mm: int(round(mm / col))
def shares(L, d):
    _, rim, crest, tipU, topL = L.T; hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL)
    seenU = hasU & (rim - tipU >= h) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= h); HU = float(np.median((rim - np.maximum(tipU, crest))[seenU]))
    win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim); seen = hasL & (rim > crest) & (np.minimum(topL + d, win) - crest >= h); hts = (np.minimum(topL + d, win) - crest)[seen]
    return seen.sum() / seenU.sum(), (float(np.median(hts)) / HU if seen.any() else 0.0), (float(hts.max()) if seen.any() else 0.0), HU
crest, topL = A[:, 2], A[:, 4]; hasL = ~np.isnan(topL); cs = run(crest, k(2), np.mean); env = run(topL, k(3.5), np.max)
def make(h0, stop):
    d = cs + h0 - env; i0 = int(np.argmin(np.abs(x - stop))); d0 = d[i0]
    d = np.where(x >= stop, d, d0 * np.clip(1 - (stop - x) / ramp, 0, 1)); ok = ~np.isnan(d)
    d = np.interp(x, x[ok], d[ok]); return run(d, k(1.5), np.mean)
if '--h0' in sys.argv: best = (float(opt('--h0', 0)), float(opt('--stop', 0)))
else:
    best, bs = None, 1e9
    for h0 in np.arange(0.6, 2.61, 0.1):
        for stop in np.arange(-20, 10.01, 1.0):
            d = make(h0, stop); sa, sb = shares(A, d), shares(B, d)
            if not (lo <= sa[0] <= hi and lo <= sb[0] <= hi): continue
            sc = abs(sa[1] - hs) + abs(sb[1] - hs) + 0.5 * (abs(sa[0] - 0.565) + abs(sb[0] - 0.565))
            if sc < bs: best, bs = (h0, stop), sc
    if best is None: print("no h0 and stop meet the width at both views"); sys.exit(1)
h0, stop = best; d = make(h0, stop); m = hasL
print(f"held {h0:.2f} mm over the crest's 4 mm mean from Sal's left end to x {stop:+.1f}, a ramp of {ramp:g} mm beyond; raise by column from {d[m].min():+.2f} to {d[m].max():+.2f} mm (as it stands = 0)")
for nm, L in (('level', A), ('seat', B)):
    s = shares(L, d); s0 = shares(L, 0 * d); print(f"  {nm}: width share {s[0]:.3f} (as it stands {s0[0]:.3f}), height share {s[1]:.2f} (median {s[1] * s[3]:.2f} mm of the upper row's {s[3]:.2f}; as it stands {s0[1]:.2f}), greatest height {s[2]:.2f} mm")
t = (topL + d)[m]; xs = x[m]; p = np.polyfit(xs, t, 1); print(f"  the tops' line after: off a straight line by up to {np.abs(t - np.polyval(p, xs)).max():.2f} mm; d's steepest slope {np.abs(np.diff(d[m])).max() / col:.2f} mm a mm; highest top y {t.max():.2f} at x {xs[np.argmax(t)]:+.1f}")
xi = np.arange(np.floor(x[m].min()) - 4, np.ceil(x[m].max()) + 4.01, 1.0); di = np.interp(xi, x[m], d[m])
json.dump({"lowerTopsByColumnIn": {opt('--shape', 'mouthLowerDownLeft'): {"atWeight": w, "heldMm": round(h0, 2), "stopX": stop, "rampMm": ramp, "columns": [[round(float(a), 1), round(float(b), 2)] for a, b in zip(xi, di)]}}}, open(opt('--out', '/dev/null'), 'w'))
