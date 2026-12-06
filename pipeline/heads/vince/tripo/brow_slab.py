"""The painted brow's own points in a face, on a built head (pipeline/heads/vince/tripo; it reads, it changes no file).

  python3 brow_slab.py <vince-head.TIER.glb> <weights.json: {face: {shape: weight} or {"shapes": {...}}}> [face ...]

The points under his painted brow carry part 7 in the head's file (fit_head.py, by his surface's kind where the point
lies). For each side: the mean change of height of those points in the face, over the distance between the eyeballs'
middles; whole, and in three thirds by their distance outward from the eyeball's middle (inner, middle, outer).
The lead's B1527 (3): the brow's points are the points under the painted brow, whatever their part.
"""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

if __name__ == "__main__":
    glb, wf = sys.argv[1:3]; W = json.load(open(wf)); g = mr.load(glb); h = g["head"]; P = h["P"]; part = h["part"]
    c = {s: np.array(g["eyeball_" + s]["node"]["translation"]) for s in "LR"}; iod = float(np.linalg.norm(c["L"] - c["R"]))
    out = {"eyesDistanceMm": round(iod * 1e3, 2), "faces": {}}
    for fn in (sys.argv[3:] or list(W)):
        Q = mr.posed(g, W[fn].get("shapes", W[fn])); out["faces"][fn] = {}
        for side, sg in (("L", 1), ("R", -1)):
            b = (part == 7) & (P[:, 0] * sg > 0); x = (P[b, 0] - c[side][0]) * sg; o = np.argsort(x); n3 = len(o) // 3; d = (Q[b, 1] - P[b, 1]) / iod
            out["faces"][fn][side] = {"points": int(b.sum()), "whole": round(float(d.mean()), 4), "inner": round(float(d[o[:n3]].mean()), 4), "middle": round(float(d[o[n3:2 * n3]].mean()), 4), "outer": round(float(d[o[2 * n3:]].mean()), 4)}
    print(json.dumps(out, indent=1))
