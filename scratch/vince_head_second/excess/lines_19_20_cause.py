#!/usr/bin/env python3
"""lines_19_20_cause.py  A READING after B5928 (4) of NOT MET lines 19 and 20 from what is already written: the faces' test's own log of
the placed pair (/tmp/vh/rr/after_place.lower4.faces.log, a gate log of mine) and the build's record in the clone
(pipeline/heads/vince/tripo/built/fit_head.json). No make, no draw, no test run, no bar moved. The sum over the log (the shares) was first
run as it stands here from the command line at 10:50 AM MT before this file was pushed; said to the lead."""
import re, json, math
FH = json.load(open("pipeline/heads/vince/tripo/built/fit_head.json"))["eyeballs"]["painted"]
for s in ("left", "right"): print("the build's record, %s ball: the painted disc's middle from the ball's front: up %.2f, to his left %.2f deg | half angle %.2f | radius %.2f mm | so the ball's radius %.1f mm and the disc's middle %.1f mm over the ball's middle's height" % (s, FH[s]["paintedDiscMiddleFromTheBallsFrontDeg"]["up"], FH[s]["paintedDiscMiddleFromTheBallsFrontDeg"]["toHisLeft"], FH[s]["paintedDiscHalfAngleDeg"], FH[s]["paintedDiscRadiusMm"], FH[s]["paintedDiscRadiusMm"] / math.sin(math.radians(FH[s]["paintedDiscHalfAngleDeg"])), FH[s]["paintedDiscRadiusMm"] / math.sin(math.radians(FH[s]["paintedDiscHalfAngleDeg"])) * math.sin(math.radians(FH[s]["paintedDiscMiddleFromTheBallsFrontDeg"]["up"]))))
for l in open("/tmp/vh/rr/after_place.lower4.faces.log"):
    if "gaze ray miss" in l:
        t = re.search(r"Vince (\w+) gaze", l).group(1)
        for nm, part in zip(("rest", "tick64"), l.split("|")):
            for side, m in zip("LR", re.finditer(r"(?:L|R)=([\d.]+) \(ray yaw=([-\d.]+) pitch=([-\d.]+) vs want yaw=([-\d.]+) pitch=([-\d.]+)\)", part)):
                miss, ry, rp, wy, wp = map(float, m.groups()); print("line 19 | %s %s %s: miss %.2f | ray pitch %.2f against want %.2f: %.2f | ray yaw %.2f against want %.2f: %.2f" % (t, nm, side, miss, rp, wp, rp - wp, ry, wy, ry - wy))
    m = re.search(r"MEASURED (B2551 Row A|B2575 \(2\) Row B) Vince (\w+) .*?picL\(R\) open=\[(\d+)\.\.(\d+)\]\(w=(\d+)\) disc=\[(\d+)\.\.(\d+)\].*?picR\(L\) open=\[(\d+)\.\.(\d+)\]\(w=(\d+)\) disc=\[(\d+)\.\.(\d+)\]", l)
    if m:
        g = list(map(int, m.groups()[2:])); sL = ((g[3] + g[4]) / 2 - g[0]) / g[2]; sR = ((g[8] + g[9]) / 2 - g[5]) / g[7]
        print("line 20 | %s %s: picL open w %d disc w %d share %.3f | picR open w %d disc w %d share %.3f | apart %.3f | toward the nose L %.3f R %.3f" % (m.group(1), m.group(2), g[2], g[4] - g[3] + 1, sL, g[7], g[9] - g[8] + 1, sR, sL - sR, sL - 0.5, 0.5 - sR))
