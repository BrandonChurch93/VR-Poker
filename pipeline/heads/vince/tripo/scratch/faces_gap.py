#!/usr/bin/env python3
"""scratch: python3 faces_gap.py <pair folder> [<json of shapes' weights>]

A print of what the faces' reader reads at the laugh's peak (tests/faces.sheet-reader.ts, measureMouth, as it stands on
f4a01da7; that reader is the faces' owner's and is not touched here): the lip gap in mm and over the eyes' distance,
and the opening's change over the eyes' distance, on both tiers, with the points that set them. The rows that read it:
tests/faces.vince-laugh-v1 (gap 0.16 to 0.25, the opening's change 0.22 at most) and tests/faces.b3670-vince-opening
(gap 0.235 at least). The weights are those of scratch/dark_line.onf4a01da7.json unless given.
"""
import json, os, struct, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, ".."))
import at_still as A, lip_teeth_row as LT
DT = {5126: ("<f4", 4), 5123: ("<u2", 2), 5125: ("<u4", 4), 5121: ("u1", 1)}


def eyes(f):
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; out = {}
    for n in G["nodes"]:
        nm = n.get("name", "").lower()
        if "mesh" in n and nm in ("eyeball_l", "eyeball_r", "eye_l", "eye_r"):
            ac = G["accessors"][G["meshes"][n["mesh"]]["primitives"][0]["attributes"]["POSITION"]]; bv = G["bufferViews"][ac["bufferView"]]; st = bv.get("byteStride", 12); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
            P = np.array([struct.unpack_from("<3f", raw, o + st * k) for k in range(ac["count"])]) + np.array(n.get("translation", [0, 0, 0])); out[nm[-1]] = ((P[:, 0].min() + P[:, 0].max()) / 2, (P[:, 1].min() + P[:, 1].max()) / 2)
    return out


def sets(g, e):
    P, part, J = g["P"], g["part"], g["T"]["jawOpen"]; ecy = (e["l"][1] + e["r"][1]) / 2; iod = float(np.hypot(e["l"][0] - e["r"][0], e["l"][1] - e["r"][1])); zmid = (P[:, 2].min() + P[:, 2].max()) / 2
    base = (np.abs(P[:, 0]) < 0.008) & (P[:, 1] < ecy - 0.045) & (P[:, 1] > ecy - 0.145) & (P[:, 2] > zmid + 0.04) & (part == 0); up = np.nonzero(base & (J[:, 1] > -0.004))[0]; lo = np.nonzero(base & (J[:, 1] < -0.008))[0]
    useam = up[P[up, 1] < ecy - 0.060]; lmaxz = P[lo, 2].max(); lf = lo[P[lo, 2] > lmaxz - 0.006]; lrest = P[lf, 1].max(); uf = useam[(P[useam, 2] > lmaxz - 0.006) & (P[useam, 1] >= lrest - 0.002)]; urest = P[uf, 1].min()
    uo = uf[(P[uf, 1] >= urest + 0.005) & (P[uf, 1] <= urest + 0.014)]; lout = lo[(P[lo, 2] > lmaxz - 0.010) & (P[lo, 1] <= lrest - 0.005) & (P[lo, 1] >= lrest - 0.016)]
    return {"iod": iod, "uf": uf, "lf": lf, "uo": uo, "lo": lout, "urest": urest, "lrest": lrest}


def read(g, e, shapes, Q=None):
    s = sets(g, e); P = g["P"]; Q = A.lay(g, shapes) if Q is None else Q; up = Q[s["uf"], 1].min(); lp = Q[s["lf"], 1].max(); gap = max(0.0, up - lp)
    d = (Q[s["uo"], 1].mean() - Q[s["lo"], 1].mean()) - (P[s["uo"], 1].mean() - P[s["lo"], 1].mean())
    return {"gapMm": round(gap * 1000, 2), "gapOverTheEyesDistance": round(gap / s["iod"], 4), "theOpeningsChangeOverTheEyesDistance": round(d / s["iod"], 4), "theEyesDistanceMm": round(s["iod"] * 1000, 2),
            "theUpperPoint": int(s["uf"][Q[s["uf"], 1].argmin()]), "theLowerPoint": int(s["lf"][Q[s["lf"], 1].argmax()]), "pointsOfTheLowerOuterSet": len(s["lo"]), "pointsOfTheLowerFrontSet": len(s["lf"])}


if __name__ == "__main__":
    pair = sys.argv[1]; w = json.loads(sys.argv[2]) if len(sys.argv) > 2 else json.load(open(os.path.join(HERE, "dark_line.onf4a01da7.json")))["shapes"]
    for t in ("film", "rough"):
        f = "%s/vince-head.%s.glb" % (pair, t); print("faces_gap", t, json.dumps(read(LT.load(f), eyes(f), w)))
