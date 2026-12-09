#!/usr/bin/env python3
"""stick_grid_read.py <name>: reads the logs of stick_grid.sh <name> into a line a pose: which of the five rows read red on each tier and the numbers the rows print. Writes nothing."""
import re, sys
N = sys.argv[1]; L = "/tmp/vh/rr/grid.%s" % N
ROWS = [("cells", "the toothpick beside F2's in each of its four cells"), ("lip", "the toothpick lies on the lower lip"), ("tooth", "passes through no tooth"), ("end", "inner end is hidden from the seat"), ("out", "comes out between the lips")]
out = []
for line in open(L + ".rows"):
    pose, k, code = line.split(); t = open("%s.logs/%s.log" % (L, k)).read(); red = {"film": [], "rough": []}; seen = {"film": 0, "rough": 0}
    for m in re.finditer(r"^ +(✓|×) (.*)$", t, re.M):
        for key, words in ROWS:
            if words in m.group(2):
                tier = "film" if seen["film"] < 5 and key not in [r for r, _ in red.get("_f", [])] and seen["film"] < 5 else "rough"
                tier = "film" if seen["film"] < 5 else "rough"; seen[tier] += 1
                if m.group(1) == "×": red[tier].append(key)
    num = {}
    for tier in ("film", "rough"):
        m = re.search(r"Vince's %s head, the laugh with jawOpen 0.50: the toothpick .*? stands (-?[\d.]+) mm clear" % tier, t); lip = float(m.group(1)) if m else None
        m = re.search(r"Vince's %s head, the toothpick .*?places of its inner end open to the seat's eye: (.*)$" % tier, t, re.M); end = sum(int(v) for v in re.findall(r": (\d+) of 13", m.group(1))) if m else None
        past = [float(v) for v in re.findall(r"Vince's %s head, (?:rest|scowl|sideEye|smile): the toothpick .*?past the lips it stays (-?[\d.]+) mm clear" % tier, t)]
        up = [float(v) for v in re.findall(r"Vince's %s head, (?:rest|scowl|sideEye|smile): the toothpick .*?comes within ([\d.]+) mm of the upper" % tier, t)]
        lo = [float(v) for v in re.findall(r"Vince's %s head, (?:rest|scowl|sideEye|smile): the toothpick .*?and ([\d.]+) mm of the lower" % tier, t)]
        num[tier] = (lip, end, min(past) if past else None, max(up) if up else None, max(lo) if lo else None)
    n = len(red["film"]) + len(red["rough"]); ok = seen["film"] == 5 and seen["rough"] == 5
    out.append((n if ok else 99, pose, red, num, seen))
out.sort(key=lambda r: (r[0], -(r[3]["film"][0] or -9)))
print("poses read: %d; a line a pose, fewest red first: x,y,z mm, turn degrees, mm more length | red rows of ten | film: red rows; mm clear of the lower jaw's skin at the laugh (bar -0.3 to 0.5); places of the inner end open to the seat summed over the rise (bar 0); least mm clear past the lips in the closed faces (bar 0); greatest mm to the upper lip, to the lower lip (bar the radius 3.00) | rough: the same" % len(out))
for n, pose, red, num, seen in out[: int(sys.argv[2]) if len(sys.argv) > 2 else len(out)]:
    print("%s | %s | %s" % (pose, n if n < 99 else "rows not all read %s" % seen, " | ".join("%s: %s; %s; %s; %s; %s, %s" % (t, ",".join(red[t]) or "none", *num[t]) for t in ("film", "rough"))))
