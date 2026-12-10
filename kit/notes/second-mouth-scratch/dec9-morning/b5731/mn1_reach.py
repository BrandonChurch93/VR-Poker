#!/usr/bin/env python3
# SCRATCH row (B5736, mn1): reads a film report of fit_mouth.py with the knob upperRow.midNotchMm and says whether the build is the trial as ruled:
#  (a) no point further than the knob's reach from the two front teeth's meeting side rises; (b) the points that rise are the 14 of mail 227;
#  (c) no rise is over 1.14 mm head file (mail 227's greatest). Exit 1 on any miss. Usage: mn1_reach.py <report.json>
import json, sys
r = json.load(open(sys.argv[1]))["upperRowMidNotch"]; rows = r["pointXPieceMmRiseHeadFileMm"]; reach = float(r["reachHeadFileMm"]) / 1.25
want = {53, 54, 55, 64, 65, 66, 67, 450, 460, 461, 462, 463, 472, 473}; got = {p[0] for p in rows}
far = [p for p in rows if abs(p[1]) > reach + 0.1]; top = max(rows, key=lambda p: p[2])
print(f"points raised {len(rows)} (ruled: 14); not of the 14: {sorted(got - want)}; of the 14 not raised: {sorted(want - got)}")
print(f"(a) beyond the reach ({reach:.2f} piece mm = {reach * 1.25:.2f} mm head file): {[(p[0], p[1], round(p[1] * 1.25, 2), p[2]) for p in far]} (point, x piece mm, x head-file mm, rise head-file mm): {'MISSED' if far else 'holds'}")
print(f"(b) the 14 alone: {'holds' if got == want else 'MISSED'}")
print(f"(c) greatest rise {top[2]} mm head file at point {top[0]} (x {top[1]} piece mm) against 1.14: {'holds' if top[2] <= 1.145 else 'MISSED'}")
sys.exit(0 if (not far and got == want and top[2] <= 1.145) else 1)
