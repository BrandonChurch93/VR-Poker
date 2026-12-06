#!/usr/bin/env python3
"""Where the body's neck stands inside a man's head, in the head's own frame (mm), for the fit's `neck` entry.

A body whose neck runs up inside the head is drawn there, lit, behind the teeth of an open mouth unless the mouth's
hollow closes in front of it. This reads the body's file at rest and prints the neck's top and, at steps to the side,
the neck's front (the largest z over the mouth's heights), so that the fit can stand the hollow's back wall in front.

  neck_front.py --body public/assets/men/donnie-body.rough.glb --draws donnie_body --mount donnie_head_mount \
                --head public/assets/men/donnie-head.rough.glb [--low -125 --high -70]
"""
import sys, os, json, argparse, hashlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import glbio  # noqa: E402


def world_of(g, i):
    par = {c: k for k, n in enumerate(g["nodes"]) for c in n.get("children", [])}
    M = np.eye(4)
    while i is not None:
        n = g["nodes"][i]; L = np.eye(4)
        if "matrix" in n:
            L = np.array(n["matrix"], float).reshape(4, 4).T
        else:
            x, y, z, w = n.get("rotation", [0, 0, 0, 1])
            R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                          [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                          [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
            L[:3, :3] = R * np.array(n.get("scale", [1, 1, 1]), float); L[:3, 3] = n.get("translation", [0, 0, 0])
        M = L @ M; i = par.get(i)
    return M


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--body", required=True); ap.add_argument("--draws", required=True); ap.add_argument("--mount", required=True)
    ap.add_argument("--head", required=True); ap.add_argument("--head-node", default="head"); ap.add_argument("--heights"); ap.add_argument("--low", type=float, default=-125.0); ap.add_argument("--high", type=float, default=-70.0)
    a = ap.parse_args()
    g, b = glbio.load(a.body)
    names = {n.get("name"): i for i, n in enumerate(g["nodes"])}
    mount = world_of(g, names[a.mount])[:3, 3]
    hg, _ = glbio.load(a.head)
    # the head's draw may hang under more than one node (Vince's `head` under `vince_head`): the whole chain's step
    # is taken, not the first node's that has children (which read Vince's neck 107.7 mm too far forward)
    hnames = {n.get("name"): i for i, n in enumerate(hg["nodes"])}
    at = mount + world_of(hg, hnames[a.head_node])[:3, 3]
    pts = []
    for name in a.draws.split(","):
        n = g["nodes"][names[name]]
        for pr in g["meshes"][n["mesh"]]["primitives"]:
            P = glbio.as_float(g, pr["attributes"]["POSITION"], glbio.acc(g, b, pr["attributes"]["POSITION"])).astype(float)
            F = glbio.acc(g, b, pr["indices"]).reshape(-1, 3).astype(int)
            H = (P - at) * 1000.0
            tri = F[(H[F][:, :, 1] > min([a.low] + ([float(v) for v in a.heights.split(",")] if a.heights else [])) - 40).any(1)]
            u, v = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 60)); m = (u + v) <= 1; u = u[m]; v = v[m]
            A, B, C = H[tri[:, 0]][:, None, :], H[tri[:, 1]][:, None, :], H[tri[:, 2]][:, None, :]
            pts.append((A + u[None, :, None] * (B - A) + v[None, :, None] * (C - A)).reshape(-1, 3))
    pts = np.concatenate(pts)
    band = pts[(pts[:, 1] > a.low) & (pts[:, 1] < a.high + 30) & (np.abs(pts[:, 0]) < 60)]
    front = []
    for x in (0, 10, 20, 30, 40, 50):
        s = band[np.abs(np.abs(band[:, 0]) - x) < 2]
        if len(s):
            front.append([x, round(float(s[:, 2].max()), 1)])
    by_y = []
    if a.heights:
        # the same reading height by height (a band of 10 mm round each), for a neck that widens downward and
        # comes forward (Vince's: 22 mm further forward at y -185 than at its top), where a jaw that drops carries
        # the hollow's floor down into the wider part
        for y in [float(v) for v in a.heights.split(",")]:
            sl = pts[np.abs(pts[:, 1] - y) < 5]; row = []
            for x in range(0, 100, 10):
                c = sl[np.abs(np.abs(sl[:, 0]) - x) < 2]
                if len(c):
                    row.append([x, round(float(c[:, 2].max()), 1)])
            by_y.append([y, row])
    mid = pts[np.abs(pts[:, 0]) < 40]
    print(json.dumps({"body": os.path.basename(a.body), "bodySha256": hashlib.sha256(open(a.body, "rb").read()).hexdigest(),
                      "draws": a.draws, "headRootAtM": [round(float(x), 4) for x in at],
                      "topMm": round(float(mid[mid[:, 2] > -80][:, 1].max()), 1), "frontMm": front, **({"frontByYMm": by_y} if by_y else {})}))


if __name__ == "__main__":
    main()
