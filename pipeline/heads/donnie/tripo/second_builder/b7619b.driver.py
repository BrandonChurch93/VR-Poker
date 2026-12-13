#!/usr/bin/env python3
# B7619 5 (iv), second read, zero starts: the CHEEK's reckoned count (b7610.driver.py's own lines 14 to 67, unchanged)
# at reaches 0.20 and 0.15 with the clip's edge moved: px whose greatest reckoned channel is at or over 254, 253, 252;
# and the green rule with A's own clipped px kept clipped (his line's term is never under the shipped one).
# usage: python3 b7619b.driver.py <fit.npz> <out.json> A=<still> W=<still> T=<still> F=<still>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:67]))
topx = lambda o: np.round(np.where(o <= 0.0031308, o * 12.92, 1.055 * o ** (1 / 2.4) - 0.055) * 255)
out = {"what": "B7619 5 (iv): CHEEK reckoned counts with the edge at 254, 253, 252", "CHEEK": {}}
ac = (A[sets["CHEEK"]] >= 254).any(1)
for h in (0.20, 0.15):
    for rule in ("floor", "green"):
        mx = topx(fwd(reckon("CHEEK", rule, h, None)[0])).max(1)
        o = {"at or over " + str(e): int((mx >= e).sum()) for e in (254, 253, 252)}
        o["at or over 254, A's clipped px kept"] = int(((mx >= 254) | ac).sum()); o["at or over 253, A's clipped px kept"] = int(((mx >= 253) | ac).sum())
        out["CHEEK"][str(h) + " " + rule] = o; print(h, rule, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
