"""The brows' change in a face, on a built head's own points (pipeline/heads/vince/tripo; it reads, it changes no file).

  python3 brow_read.py <vince-head.TIER.glb> <weights.json: {face: {shape: weight}}> [out.json]

The rule is the faces' owner's, as he wrote it to this builder (his tests/faces.smile-scowl.test.ts, topVerts): a brow's points are
the 15 points that browDownLeft (browDownRight) at 1 moves down the most among those over 5 mm to that side of the middle; the change
is the mean height of those points in the face less their mean height at rest, over the distance between the two eyeballs' nodes.
Each face is read as given, and again with every shape named in ALSO at 1 (vince_laughBrow) where the head has it.
"""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

ALSO = ("vince_laughBrow",)


def read(glb, faces):
    g = mr.load(glb); h = g["head"]; P = h["P"]; names = h["names"]
    D = lambda nm: g["acc"](h["targets"][names.index(nm)]["POSITION"]).astype(np.float64)
    iod = abs(g["eyeball_L"]["node"]["translation"][0] - g["eyeball_R"]["node"]["translation"][0])
    top = {}
    for side, sg in (("Left", 1), ("Right", -1)):
        d = D("browDown" + side); idx = np.where(P[:, 0] * sg > 0.005)[0]; top[side] = idx[np.argsort(d[idx, 1], kind="stable")[:15]]
    out = {"shapes": len(names), "eyesDistanceMm": round(iod * 1e3, 2), "faces": {}}
    def change(w):
        dy = np.zeros(len(P))
        for nm, v in w.items():
            if nm in names and v:
                dy += v * D(nm)[:, 1]
        return {side: round(float(dy[top[side]].mean() / iod), 4) for side in top}
    for f, w in faces.items():
        out["faces"][f] = {"asGiven": change(w)}
        extra = {nm: 1.0 for nm in ALSO if nm in names}
        if extra:
            out["faces"][f]["with " + ", ".join(extra) + " at 1"] = change(dict(w, **extra))
    return out


if __name__ == "__main__":
    o = read(sys.argv[1], json.load(open(sys.argv[2])))
    if len(sys.argv) > 3:
        json.dump(o, open(sys.argv[3], "w"), indent=1)
    for f, v in o["faces"].items():
        print(f, json.dumps(v))
