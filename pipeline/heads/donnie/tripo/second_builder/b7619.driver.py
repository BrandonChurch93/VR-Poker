#!/usr/bin/env python3
# B7619 5 (iv): a READ of kept scratch stills, zero starts: where, px by px, b7610.driver.py's reckoning at a reach of
# 0.20 ran under the drawn still L20 (B7614's one start). Runs b7610.driver.py's own lines 14 to 67 unchanged (its sets,
# its tone, its reckon), then compares its reckoned px at 0.20 with L20's px, set by set, rule by rule.
# usage: python3 b7619.driver.py <fit.npz> <out.json> A=<still> W=<still> T=<still> F=<still> L=<L20 still>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:67]))
L = rd(arg["L"]); out = {"what": "B7619 5 (iv): reckoned at 0.20 beside drawn L20, px by px", "sets": {}}
topx = lambda o: np.round(np.where(o <= 0.0031308, o * 12.92, 1.055 * o ** (1 / 2.4) - 0.055) * 255)
for k, m in sets.items():
    l = L[m]; mc = (l >= 254).any(1); ml = backl(lin(l)) @ W
    for rule in ("floor", "green"):
        a, w, t, f = (pre[k][n][rule] for n in ("A", "W", "T", "F"))
        Dv = np.clip(a - t, 0, None) + np.clip(a - f, 0, None); DA = Dv @ W; dW = (w - a) @ W; lit = DA > EPS
        r = np.where(lit, 1 + dW / np.where(lit, DA, 1), 99.0); cls = np.where(~lit, "dark", np.where(r <= 2, "near", "far"))
        p, info = reckon(k, rule, 0.20, None); rc = (topx(fwd(p)) >= 254).any(1); rl = p @ W
        mo = mc & ~rc; ro = rc & ~mc; un = ~mc & ~rc
        o = {"px": int(m.sum()), "drawn clipped": int(mc.sum()), "reckoned clipped": int(rc.sum()), "both": int((mc & rc).sum()), "drawn only": int(mo.sum()), "reckoned only": int(ro.sum()),
             "class of all px": {c: int((cls == c).sum()) for c in ("near", "far", "dark")}, "class of drawn-only px": {c: int((mo & (cls == c)).sum()) for c in ("near", "far", "dark")},
             "drawn-only px clipped in A": int((mo & (A[m] >= 254).any(1)).sum()), "drawn-only px: median of A's greatest channel": float(np.median(A[m][mo].max(1))) if mo.any() else None,
             "drawn-only px: median of reckoned greatest channel": float(np.median(topx(fwd(p))[mo].max(1))) if mo.any() else None,
             "px unclipped in both: median drawn level over reckoned level, by class": {c: (round(float(np.median((ml / np.clip(rl, 1e-9, None))[un & (cls == c)])), 4) if (un & (cls == c)).any() else None) for c in ("near", "far", "dark")},
             "px unclipped in both: mean drawn level, mean reckoned level": [round(float(ml[un].mean()), 4), round(float(rl[un].mean()), 4)] if un.any() else None}
        out["sets"][k + " " + rule] = o; print(k, rule, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
