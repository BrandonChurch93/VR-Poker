#!/usr/bin/env python3
"""THE HANDS' READER ON A PICTURE OF fanview.mjs (the lead's B1306 (4): "the hands' reader finds 5 of 5 edges").

  python3 pipeline/look/bench/table_pass39/read_fan.py --fan <NAME_TIER.fan.json> --image <NAME_bench_TIER.png>
      [--from 0.04] [--to 0.62] [--json out.json] [--out crop.png]

The rough edge of each card is not placed by hand: it is the card's own long edge as fanview.mjs carried it
through the camera (`edgesInTheBenchPicture[].read`: for the back card the long edge no other card covers, for
every other card the long edge that lies on the face of the card behind it), from --from to --to of the way
from its top end to its lower end (the lower part of a fan is under the thumb and the other cards). The string
is handed unchanged to pipeline/look/bench/hands_tools/fan_measure.py, which finds each edge again from the
picture's own steps of brightness and says found or not (kept at least half of its steps, spread 2.5 px or
under). Prints the string, the reader's own JSON, and how many of the cards' edges were found.
"""
import argparse, json, os, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("--fan", required=True); ap.add_argument("--image", required=True)
ap.add_argument("--from", dest="a", type=float, default=0.04); ap.add_argument("--to", dest="b", type=float, default=0.62)
ap.add_argument("--json", default=""); ap.add_argument("--out", default="")
a = ap.parse_args()
fan = json.load(open(a.fan))
parts = []
for c in fan["edgesInTheBenchPicture"]:
    e = c["read"]
    if e is None:
        sys.exit(f"read_fan: card {c['card']} has no long edge on the card behind it")
    at = lambda t: (e["top"][0] + (e["low"][0] - e["top"][0]) * t, e["top"][1] + (e["low"][1] - e["top"][1]) * t)
    (x0, y0), (x1, y1) = at(a.a), at(a.b)
    parts.append(f"{x0:.1f},{y0:.1f} {x1:.1f},{y1:.1f}")
edges = "; ".join(parts)
tool = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hands_tools", "fan_measure.py")
tmp = a.json or "/tmp/read_fan.json"
cmd = [sys.executable, tool, "--image", a.image, "--edges", edges, "--json", tmp] + (["--out", a.out] if a.out else [])
subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)
res = json.load(open(tmp))
res["edgesGiven"] = edges; res["fromTo"] = [a.a, a.b]; res["fan"] = {k: fan[k] for k in ("commit", "parents", "tier", "seed", "preset", "tick", "hand")}
res["found"] = sum(1 for c in res["cards"] if c["found"]); res["of"] = len(res["cards"])
open(tmp, "w").write(json.dumps(res, indent=1) + "\n")
for c in res["cards"]:
    print(f"card {c['card']}: " + (f"found, {c['kept']} of {c['of']} steps, spread {c['spreadPx']:.2f} px, lean {c['leanDeg']:.2f} degrees" if c["found"] else f"NOT found ({c['why']})"))
print(f"{res['found']} of {res['of']} edges found; --edges \"{edges}\"")
