#!/usr/bin/env python3
# B7626 5 (i), a READ of kept scratch stills, zero starts: px by px on PATCH and CHEEK (b7610.driver.py's own lines 14
# to 41 unchanged: its sets, its tone), before tone, by luminance:
#   R = H + N - A: what is left of A when the room's fill (A - H) and the lamp's bounce (A - N) are taken off; the
#       direct light and the head's felt light both lie inside R, so R bounds each from above.
#   D = (A - T) + (A - F): his own top and man-fill; the direct light is at least D (clipped px read low: a floor).
#   gate(x) = 1 - smoothstep(0.015, 0.24, x): lights.ts 163, 164, 1504 (hfShadow). gate(R) bounds the gate from below,
#       gate(D) from above.
# usage: python3 b7626.driver.py <fit.npz> <out.json> A=<still> T=<still> F=<still> H=<still> N=<still>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
ST = {n: rd(arg[n]) for n in ("T", "F", "H", "N")}; ST["A"] = A
ss = lambda lo, hi, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1)); gate = lambda x: 1 - ss(0.015, 0.24, x)
out = {"what": "B7626 5 (i): what is left for the direct and the felt light; where the gate stands", "sets": {}}
for k, m in sets.items():
    p = {n: backl(lin(S[m])) @ W for n, S in ST.items()}; a = A[m]; cl = (a >= 254).any(1); mx = a.max(1)
    R = p["H"] + p["N"] - p["A"]; D = np.clip(p["A"] - p["T"], 0, None) + np.clip(p["A"] - p["F"], 0, None)
    cnt = lambda x, mm: {"at or under 0.015": int((x[mm] <= 0.015).sum()), "between": int(((x[mm] > 0.015) & (x[mm] < 0.24)).sum()), "at or over 0.24": int((x[mm] >= 0.24).sum())}
    o = {"px": int(m.sum()), "clipped in A": int(cl.sum()), "mean level A, H, N, T, F": [round(float(p[n].mean()), 4) for n in ("A", "H", "N", "T", "F")],
         "R mean, least, most": [round(float(R.mean()), 4), round(float(R.min()), 4), round(float(R.max()), 4)], "R over A (means)": round(float(R.mean() / p["A"].mean()), 4), "R under 0": int((R < 0).sum()),
         "R, all px": cnt(R, np.ones(len(R), bool)), "gate(R) mean, all px (a floor on the gate)": round(float(gate(np.clip(R, 0, None)).mean()), 4),
         "D mean": round(float(D.mean()), 4), "D, clipped px": cnt(D, cl), "D, unclipped px": cnt(D, ~cl),
         "gate(D) mean, clipped px (a ceiling on the gate)": round(float(gate(D)[cl].mean()), 4) if cl.any() else None,
         "gate(D) mean, unclipped px": round(float(gate(D)[~cl].mean()), 4),
         "unclipped px with gate(D) over 0 and greatest channel at or over 250, 244": [int((~cl & (gate(D) > 0) & (mx >= 250)).sum()), int((~cl & (gate(D) > 0) & (mx >= 244)).sum())],
         "unclipped px with greatest channel at or over 250, 244": [int((~cl & (mx >= 250)).sum()), int((~cl & (mx >= 244)).sum())]}
    out["sets"][k] = o; print(k, json.dumps(o))
sk = skin; out["all fitted skin px, clipped in A"] = [int(((A >= 254).any(2) & sk).sum()), int(sk.sum())]; print("skin", out["all fitted skin px, clipped in A"])
json.dump(out, open(fout, "w"), indent=1)
