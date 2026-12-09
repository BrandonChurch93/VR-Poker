#!/usr/bin/env python3
"""stick_ride_read.py <name> [<how many lines>]: reads the logs of stick_ride.sh <name>: a line a trial of moves, fewest red rows first, with what the rows do not ask: over the faces' own laugh's rise,
the least and the peak's mm clear of the lower jaw's skin (the stick at its thickest) and the least and the peak's mm from its middle line to the upper teeth. Writes nothing."""
import re, sys
N = sys.argv[1]; L = "/tmp/vh/rr/grid.%s" % N
ROWS = [("cells", "the toothpick beside F2's in each of its four cells"), ("lip", "the toothpick lies on the lower lip"), ("tooth", "passes through no tooth"), ("end", "inner end is hidden from the seat"), ("out", "comes out between the lips")]
out = []
for line in open(L + ".rows"):
    pose, k, code = line.split(); t = open("%s.logs/%s.log" % (L, k)).read(); red = {"film": [], "rough": []}; seen = {"film": 0, "rough": 0}
    for m in re.finditer(r"^ +(✓|×) (.*)$", t, re.M):
        for key, words in ROWS:
            if words in m.group(2):
                tier = "film" if seen["film"] < 5 else "rough"; seen[tier] += 1
                if m.group(1) == "×": red[tier].append(key)
    said = {}
    for tier in ("film", "rough"):
        m = re.search(r"STICK_RISE %s (.*)$" % tier, t, re.M); r = [[float(v) for v in e.split()] for e in m.group(1).split("; ")] if m else []
        lip = re.search(r"Vince's %s head, the laugh with jawOpen 0.50: the toothpick .*? stands (-?[\d.]+) mm clear" % tier, t)
        end = re.search(r"Vince's %s head, the toothpick .*?places of its inner end open to the seat's eye: (.*)$" % tier, t, re.M); ends = "/".join(re.findall(r": (\d+) of 13", end.group(1))) if end else "?"
        tooth = re.search(r"Vince's %s head, the faces' own laugh's rise by tenths.*$" % tier, t, re.M); shown = "/".join(re.findall(r"upper \d+.*?of which (\d+) show, lower", tooth.group(0))) if tooth else "?"
        said[tier] = "%s: red %s; lip at 0.50 %s; jaw's skin clear least %.2f (at %.1f), peak %.2f at %.1f mm along; upper teeth least %.2f (at %.1f), peak %.2f; teeth showing crossed by tenths %s; end open by tenths %s" % (
            tier, ",".join(red[tier]) or "none", lip.group(1) if lip else "?", min(e[1] for e in r), min(r, key=lambda e: e[1])[0], r[-1][1], r[-1][2], min(e[3] for e in r), min(r, key=lambda e: e[3])[0], r[-1][3], shown, ends) if r else "%s: not read" % tier
    n = len(red["film"]) + len(red["rough"]) if seen["film"] == 5 and seen["rough"] == 5 else 99
    out.append((n, pose, said))
out.sort(key=lambda r: r[0])
print("trials read: %d; fewest red first. Bars: lip at 0.50 within -0.3 to 0.5 mm; no tooth showing crossed; end open 0 at every tenth. Not asked by a row: the jaw's skin and the upper teeth over the faces' own laugh's rise." % len(out))
for n, pose, said in out[: int(sys.argv[2]) if len(sys.argv) > 2 else len(out)]: print("%s | %s red | %s | %s" % (pose, n if n < 99 else "rows not all read", said["film"], said["rough"]))
