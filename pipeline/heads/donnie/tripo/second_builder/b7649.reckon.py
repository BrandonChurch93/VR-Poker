#!/usr/bin/env python3
# B7649 6: RECKONED, no page, no start: which top (t, a share of his shipped top) and which bounce (b, times the
# shipped) would bring PATCH's level to P3's 0.3539 with 0 px clipped. Plain adding of light before tone (my tone's
# model, b7610.driver.py's own lines 14 to 41): light(t, b) = T + t * 2 * (T5 - T) + (b - 1) * (T5B2 - T5), where T is
# the kept still with his top at 0 (0 px clipped), T5 his top at half, T5B2 that with bounce times 2. Checked against
# the drawn A (t 1, b 1), B2 (t 1, b 2), N (t 1, b 0).
# usage: python3 b7649.reckon.py <fit.npz> <out.json> A=<A> T=<T> T5=<T5> T5B2=<T5B2>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
pre = lambda p: backl(lin(rd(p)))
pT, p5, p52 = pre(arg["T"]), pre(arg["T5"]), pre(arg["T5B2"])
top = 2 * (p5 - pT); bn = p52 - p5; c254 = lin(np.array(254.0)); other = skin & ~PATCH & ~CHEEK
def at(t, b):
    P = pT + t * top + (b - 1) * bn; r = {"top": t, "bounce": round(b, 3)}
    for k, m in sets.items():
        d = fwd(P[m]); r[k] = {"level": round(float(P[m].mean(0) @ W), 4), "clipped": int((d >= c254).any(1).sum()), "H": round(float(d.mean(0)[0] / d.mean(0)[1]), 4), "greatest channel, of 255": round(float(255 * (np.where(d.max() <= 0.0031308, d.max() * 12.92, 1.055 * d.max() ** (1 / 2.4) - 0.055))), 1)}
    r["skin clipped"] = int(((fwd(P) >= c254).any(2) & skin).sum()); return r
out = {"what": "B7649 6: RECKONED: top and bounce for PATCH at P3's 0.3539", "checks": {"A drawn 0.1353, 0, 466, 904": at(1, 1), "B2 drawn 0.2384, 0, 923, 1675": at(1, 2), "N drawn 0.0322, 0, 84, 291": at(1, 0)}, "for P3's level": [], "most bounce with 0 clipped in both sets": []}
for k, v in out["checks"].items(): print(k, json.dumps(v))
L = lambda t, b: float((pT + t * top + (b - 1) * bn)[PATCH].mean(0) @ W)
for t in (0, 0.25, 0.5, 0.75, 1):
    lb = L(t, 2) - L(t, 1); b = 1 + (0.3539 - L(t, 1)) / lb; r = at(t, b); out["for P3's level"].append(r); print("P3's level", json.dumps(r))
for t in (0, 0.25, 0.5, 0.75, 1):
    lo, hi = 0.0, 8.0
    for _ in range(40):
        mid = (lo + hi) / 2; r = at(t, mid)
        if r["PATCH"]["clipped"] + r["CHEEK"]["clipped"] == 0: lo = mid
        else: hi = mid
    r = at(t, lo); out["most bounce with 0 clipped in both sets"].append(r); print("most bounce", json.dumps(r))
json.dump(out, open(fout, "w"), indent=1)
