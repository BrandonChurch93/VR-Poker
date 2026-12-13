#!/usr/bin/env python3
# B7633 7: a READ of stills (b7610.driver.py's own lines 14 to 41 unchanged: its sets from A, its tone): for each still
# named, PATCH and CHEEK: clipped px, level (before tone, by luminance), H (px made linear, mean red over mean green),
# times P3's; and the clipped px over all fitted skin. Optional P3=<a COPY of P3, never the approved file>: P3's own
# level, H and clipped px on its own two boxes of b7501's reads (PATCH cols 1123-1202 rows 291-352; CHEEK cols
# 1089-1150 rows 266-355), by the same tone's model.
# usage: python3 b7633.driver.py <fit.npz> <out.json> A=<still> S=name:path,name:path [P3=<copy>]
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
out = {"what": "B7633 7: stills read on PATCH and CHEEK; P3's own level from a copy", "stills": {}}
def one(a, k):
    l = lin(a); return {"px": int(len(a)), "clipped": int((a >= 254).any(1).sum()), "level": round(float(backl(l).mean(0) @ W), 4), "H": Hl(l), "times P3's": round(Hl(l) / P3[k], 4)}
todo = [("A", arg["A"])] + [tuple(s.split(":", 1)) for s in arg.get("S", "").split(",") if s]
for name, path in todo:
    S = A if name == "A" else rd(path)
    o = {k: one(S[m], k) for k, m in sets.items()}; o["all fitted skin px, clipped"] = [int(((S >= 254).any(2) & skin).sum()), int(skin.sum())]
    out["stills"][name] = o; print(name, json.dumps(o))
if "P3" in arg:
    P = rd(arg["P3"]); B = {"PATCH": (1123, 1202, 291, 352), "CHEEK": (1089, 1150, 266, 355)}
    out["P3's own"] = {k: one(P[r0:r1 + 1, c0:c1 + 1].reshape(-1, 3), k) for k, (c0, c1, r0, r1) in B.items()}; print("P3", json.dumps(out["P3's own"]))
json.dump(out, open(fout, "w"), indent=1)
