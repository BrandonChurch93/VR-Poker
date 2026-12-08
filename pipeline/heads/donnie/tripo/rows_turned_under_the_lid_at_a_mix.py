#!/usr/bin/env python3
"""rows_turned_under_the_lid_at_a_mix.py: a reader (B3037: the roll under the eye and its hard lower edge). No bar of its own.

The head's shapes carry places only, no normals, so at a mix a skin row (triangle) is lit by the normals it has at rest. Where a mix
turns a row far from how it stands at rest, the picture shows the rest's shading on a surface that no longer stands that way, and
where the rows of a band are squeezed into fewer px the rest's shading is squeezed with them.
For the skin rows of the head's draw whose middle at rest lies in a box under each ball (the ball's middle from the tier's json:
across within --half-width mm of it, from --from to --to mm under it, facing forward at rest), at the mix it says, an eye:
  - the rows turned by more than --deg degrees from their rest standing (count, their area in mm2 at the mix, the most turned);
  - the rows turned over (their face at the mix looks away from where it looked at rest: more than 90 degrees);
  - the band's height: how far, in mm up the face, the box's points span at rest and at the mix (the squeeze).

    python3 -B rows_turned_under_the_lid_at_a_mix.py --glb X.glb --json TIER.json --mix cheekSquintLeft=0.75,... [--deg 60] [--from 8 --to 32 --half-width 20] [--out r.json]

It writes no glb. What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio

ap = argparse.ArgumentParser()
ap.add_argument("--glb", required=True); ap.add_argument("--json", required=True); ap.add_argument("--mix", required=True)
ap.add_argument("--deg", type=float, default=60.0); ap.add_argument("--from", dest="frm", type=float, default=8.0)
ap.add_argument("--to", type=float, default=32.0); ap.add_argument("--half-width", type=float, default=20.0); ap.add_argument("--out")
a = ap.parse_args()
mix = {k.split("=")[0]: float(k.split("=")[1]) for k in a.mix.split(",")}
doc = json.load(open(a.json)); own = doc["fit"]["linings"]["trianglesThatOwnTexels"]
J, B = glbio.load(a.glb); m = glbio.read_mesh(J, bytes(B), "head"); names = list(m["names"])
P = np.asarray(m["P"], float); S = np.asarray(m["S"], float); T = np.asarray(m["T"]).reshape(-1, 3)[:own]
W = P + sum(w * S[names.index(k)] for k, w in mix.items())
balls = {}
for nd in J["nodes"]:
    if nd.get("name") in ("eyeball_L", "eyeball_R"):
        balls[nd["name"]] = np.asarray(nd["translation"], float)

def normals(X):
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); ar = np.linalg.norm(n, axis=1)
    return n / np.maximum(ar, 1e-18)[:, None], ar / 2.0

n0, a0 = normals(P); n1, a1 = normals(W); mid = P[T].mean(1)
turn = np.degrees(np.arccos(np.clip((n0 * n1).sum(1), -1, 1)))
eyes = {}
for name, c in sorted(balls.items()):
    inside = (np.abs(mid[:, 0] - c[0]) * 1000 <= a.half_width) & ((c[1] - mid[:, 1]) * 1000 >= a.frm) & ((c[1] - mid[:, 1]) * 1000 <= a.to) & (n0[:, 2] > 0) & (a0 > 1e-12)
    rows = np.nonzero(inside)[0]; far = rows[turn[rows] > a.deg]; over = rows[turn[rows] > 90.0]
    pts = np.unique(T[rows].reshape(-1))
    eyes[name] = {"rowsInTheBox": int(len(rows)), "rowsTurnedMoreThanThat": int(len(far)),
                  "theirAreaAtTheMixMm2": round(float(a1[far].sum()) * 1e6, 2), "rowsTurnedOver": int(len(over)),
                  "mostTurnedDeg": round(float(turn[rows].max()), 1) if len(rows) else None,
                  "theRows": [int(r) for r in far[np.argsort(-turn[far])][:40]],
                  "bandsHeightMm": {"atRest": round(float(np.ptp(P[pts, 1])) * 1000, 2), "atTheMix": round(float(np.ptp(W[pts, 1])) * 1000, 2)}}
out = {"tool": "pipeline/heads/donnie/tripo/rows_turned_under_the_lid_at_a_mix.py", "bar": None,
       "head": {"file": os.path.basename(a.glb), "sha256": hashlib.sha256(open(a.glb, "rb").read()).hexdigest(), "bytes": os.path.getsize(a.glb)},
       "mix": mix, "turnedMoreThanDeg": a.deg, "boxUnderEachBallsMiddleMm": {"from": a.frm, "to": a.to, "halfWidth": a.half_width}, "eyes": eyes}
if a.out:
    json.dump(out, open(a.out, "w"), indent=1)
for k, e in eyes.items():
    print(os.path.basename(a.glb), out["head"]["sha256"][:8], k, "| rows in the box", e["rowsInTheBox"], "| turned more than", a.deg, "deg:", e["rowsTurnedMoreThanThat"],
          "(", e["theirAreaAtTheMixMm2"], "mm2 ) | turned over", e["rowsTurnedOver"], "| most", e["mostTurnedDeg"], "| band mm", e["bandsHeightMm"]["atRest"], "->", e["bandsHeightMm"]["atTheMix"])
