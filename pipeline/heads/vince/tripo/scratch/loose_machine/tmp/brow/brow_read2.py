"""The brows' change in a face, on a built head's own points (pipeline/heads/vince/tripo; it reads, it changes no file).

  python3 brow_read.py <vince-head.TIER.glb> <weights.json: {face: {shape: weight}}> [out.json]

Two rules, both the faces' owner's, written here as his tests have them at fbe81c7c4450f847aa6f463f4eb40de19fc1b8d1:
  ridge (tests/faces.laugh-shapes.test.ts measureBrowRidgeMeans; the row of the lead's B1392 (4) reads this one): the head's
    points of part 0 that lie no more than 10 mm behind the eyeball's middle, 12 to 40 mm over it and 10 to 68 mm to that side
    of the head's middle, in three thirds by their distance from the middle; each third's mean change of height in the face over
    the distance between the eyeballs' middles, and the mean of the three.
  top15 (tests/faces.smile-scowl.test.ts topVerts; the scowl's row reads the left one): the 15 points that browDownLeft
    (browDownRight) at 1 moves down the most among those over 5 mm to that side; their mean change of height over the same distance.
Each face is read as given, and again with every shape named in ALSO at 1 (vince_laughBrow) where the head has it.
"""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

ALSO = ("vince_laughBrow",)


def rules(g):
    """the two rules' points on a loaded head: ({side: [inner, mid, outer] index arrays}, {side: index array}, the eyes' distance in m)"""
    h = g["head"]; P = h["P"]; names = h["names"]; part = h.get("part")
    D = lambda nm: g["acc"](h["targets"][names.index(nm)]["POSITION"]).astype(np.float64)
    ec = {s: g["eyeball_" + s[0]]["P"].mean(0) + np.array(g["eyeball_" + s[0]]["node"].get("translation", [0, 0, 0])) for s in ("Left", "Right")}
    iod = float(np.hypot(*(np.array([(g["eyeball_" + s]["P"][:, k].min() + g["eyeball_" + s]["P"][:, k].max()) / 2 + g["eyeball_" + s]["node"].get("translation", [0, 0, 0])[k] for k in (0, 1)]) for s in "LR")[0]
                           - np.array([(g["eyeball_R"]["P"][:, k].min() + g["eyeball_R"]["P"][:, k].max()) / 2 + g["eyeball_R"]["node"].get("translation", [0, 0, 0])[k] for k in (0, 1)])))
    ridge = {}; top = {}
    for side, sg in (("Left", 1), ("Right", -1)):
        e = ec[side]; xs = P[:, 0] * sg
        m = (P[:, 2] > e[2] - 0.01) & (P[:, 1] > e[1] + 0.012) & (P[:, 1] < e[1] + 0.040) & (xs > 0.010) & (xs < 0.068)
        if part is not None:
            m &= part == 0
        idx = np.where(m)[0]; ax = np.abs(P[idx, 0]); t = (ax - ax.min()) / max(1e-6, ax.max() - ax.min())
        ridge[side] = [idx[t < 1 / 3], idx[(t >= 1 / 3) & (t < 2 / 3)], idx[t >= 2 / 3]]
        d = D("browDown" + side); idx = np.where(xs > 0.005)[0]; top[side] = idx[np.argsort(d[idx, 1], kind="stable")[:15]]
    return ridge, top, iod


def read(glb, faces):
    g = mr.load(glb); h = g["head"]; P = h["P"]; names = h["names"]
    D = lambda nm: g["acc"](h["targets"][names.index(nm)]["POSITION"]).astype(np.float64)
    ridge, top, iod = rules(g)
    out = {"shapes": len(names), "eyesDistanceMm": round(iod * 1e3, 2), "ridgePoints": {s: [len(a) for a in ridge[s]] for s in ridge}, "faces": {}}

    def change(w):
        dy = np.zeros(len(P))
        for nm, v in w.items():
            if nm in names and v:
                dy += v * D(nm)[:, 1]
        r = {}
        for side in ridge:
            th = [float(dy[a].mean() / iod) if len(a) else 0.0 for a in ridge[side]]
            r[side] = {"ridge": round(sum(th) / 3, 4), "ridgeInnerMidOuter": [round(v, 4) for v in th], "top15": round(float(dy[top[side]].mean() / iod), 4)}
        return r
    for f, w in faces.items():
        out["faces"][f] = {"asGiven": change(w)}
        extra = {nm: 1.0 for nm in ALSO if nm in names}
        if extra:
            out["faces"][f]["with " + ", ".join(extra) + " at 1"] = change(dict(w, **extra))
    return out


if __name__ == "__main__":
    r = read(sys.argv[1], json.load(open(sys.argv[2])))
    if len(sys.argv) > 3:
        json.dump(r, open(sys.argv[3], "w"), indent=1)
    for f, d in r["faces"].items():
        for k, v in d.items():
            print(f, "|", k, "|", " ".join("%s ridge %+.4f (%s) top15 %+.4f" % (s, v[s]["ridge"], ", ".join("%+.4f" % x for x in v[s]["ridgeInnerMidOuter"]), v[s]["top15"]) for s in v))
