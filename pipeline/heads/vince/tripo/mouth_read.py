"""The mouth of a built head, counted on its own points at rest and in a face (pipeline/heads/vince/tripo; it reads, it changes no file).

  python3 mouth_read.py <vince-head.TIER.glb> <fit_head.py's cache/laid_TIER.npz> <faces json: {"name": {shape: weight}}> [out.json]

Frame: the head mesh's own, mm, +x his left, +y up, +z forward. A point's standing (0 shows, 2 behind the lips, 4 the mouth's own
parts) is fit_head.py's own, read from the cache's laid file by the nearest rest place (under 0.02 mm). The upper lip is the skin
that jawOpen moves by less than half its greatest step, the lower lip the rest.

Per face and per upright slice 3 mm wide (x = -40 .. 40 by 10):
  upperEdge        the lowest showing skin point of the upper lip [y, z]
  upperFoldLowest  the lowest point of the upper lip's skin behind the lips [y, z]; upperFoldHangs = how far under the edge it stands
  upperTeeth       [top y, bottom y, front z]; upperTeethClear = from the lower of edge and fold down to the teeth's bottom
  lowerEdge        the highest showing skin point of the lower lip [y, z]
  lowerFoldHighest the highest point of the lower lip's skin behind the lips [y, z]; lowerFoldStands = how far over the edge
  lowerTeeth       [top y, front z]; lowerTeethUnder = how far the top stands under the higher of edge and fold; lowerTeethBehind =
                   how far the row's front stands behind the lower lip's edge
And once per face: the points of each fold more than 0.5 mm past its lip's edge (count, deepest mm, the middle of those).
The lip's edge there is the rim itself: the mesh's own edges whose two ends are showing skin of that lip and each share a triangle
with the fold, read at the fold point's x along the edge (the lowest of them for the upper lip, the highest for the lower). Before
this the edge was the lowest showing point in each mm of x; a mm that held no rim point took a point one row up the lip, so the
edge read too high there (MEASURED on one film build at the laugh's peak: 17 of 74 points counted that the rim does not count; on
rough 9 of 13 slices read the edge 3 to 8 mm too high).
"""
import io, json, struct, sys
import numpy as np
from scipy.spatial import cKDTree

CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def load(p):
    f = open(p, "rb").read(); n = struct.unpack("<I", f[12:16])[0]; j = json.loads(f[20:20 + n]); b = f[20 + n + 8:]

    def acc(i):
        a = j["accessors"][i]; dt = CT[a["componentType"]]; k = NC[a["type"]]
        if "bufferView" in a:
            v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
            arr = np.frombuffer(b, dt, a["count"] * k, o).reshape(a["count"], k).copy()
        else:
            arr = np.zeros((a["count"], k), dt)
        if "sparse" in a:
            sp = a["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
            idx = np.frombuffer(b, CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
            bv = j["bufferViews"][sp["values"]["bufferView"]]
            arr[idx] = np.frombuffer(b, dt, sp["count"] * k, bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(sp["count"], k)
        return arr
    out = {"json": j, "acc": acc}
    for nd in j["nodes"]:
        if nd.get("mesh") is None:
            continue
        m = j["meshes"][nd["mesh"]]; pr = m["primitives"][0]; at = pr["attributes"]
        d = dict(P=acc(at["POSITION"]).astype(np.float64), T=acc(pr["indices"]).reshape(-1, 3).astype(np.int64), node=nd)
        if "_PART" in at:
            d["part"] = acc(at["_PART"])[:, 0].astype(int)
        if "targets" in pr:
            d["names"] = m["extras"]["targetNames"]; d["targets"] = pr["targets"]
        out[nd.get("name", m["name"])] = d
    return out


def posed(g, w):
    d = g["head"]; P = d["P"].copy()
    for k, v in w.items():
        if v and k in d["names"]:
            P += v * g["acc"](d["targets"][d["names"].index(k)]["POSITION"]).astype(np.float64)
    return P


def rim(T, fold, shows):
    """the rim between a fold and its lip's showing skin: the edges of the fold's triangles with both ends showing"""
    tf = T[fold[T].any(1)]; E = np.unique(np.sort(np.vstack([tf[:, [0, 1]], tf[:, [1, 2]], tf[:, [2, 0]]]), axis=1), axis=0)
    return E[shows[E].all(1)]


def rim_y(P, E, x, sg):
    """the rim's height at each x: along each rim edge that spans x (to 0.05 mm), the lowest (sg 1) or highest (sg -1); past the
    rim's ends, the nearest end's"""
    xa, xb = P[E[:, 0], 0], P[E[:, 1], 0]; ya, yb = P[E[:, 0], 1], P[E[:, 1], 1]; lo, hi = np.minimum(xa, xb), np.maximum(xa, xb)
    t = np.clip((x[:, None] - xa[None]) / np.where(np.abs(xb - xa) < 1e-9, 1e-9, xb - xa)[None], 0, 1); y = ya[None] + t * (yb - ya)[None]
    on = (x[:, None] >= lo[None] - 0.05) & (x[:, None] <= hi[None] + 0.05)
    out = (np.where(on, sg * y, np.inf)).min(1) * sg
    ends = np.r_[E[:, 0], E[:, 1]]; none = ~on.any(1)
    if none.any():
        out[none] = P[ends[np.abs(P[ends, 0][None] - x[none][:, None]).argmin(1)], 1]
    return out


def read(glb, laid, faces):
    g = load(glb); h = g["head"]; part = h["part"]; dd = np.load(laid)
    dist, ii = cKDTree(dd["Y"]).query(h["P"]); st = np.where(dist < 2e-5, dd["st"][ii], -1)
    jo = g["acc"](h["targets"][h["names"].index("jawOpen")]["POSITION"]).astype(float); jm = np.linalg.norm(jo, axis=1); up = jm < 0.5 * jm.max()
    skin = part == 0; out = {"points": int(len(h["P"])), "pointsWithNoStanding": int((st < 0).sum()), "faces": {}}
    r1 = lambda v: round(float(v), 1)
    for nm, w in [("rest", {})] + list(faces.items()):
        P = posed(g, w) * 1e3; rows = {}; near = (P[:, 2] > 15) & (P[:, 1] > -150) & (P[:, 1] < -80)
        for x in range(-40, 41, 10):
            m = near & (np.abs(P[:, 0] - x) < 1.5); o = {}

            def pick(sel, hi):
                i = np.where(m & sel)[0]
                if not len(i):
                    return None
                k = i[P[i, 1].argmax()] if hi else i[P[i, 1].argmin()]
                return [r1(P[k, 1]), r1(P[k, 2])]
            ue = pick(skin & (st == 0) & up & (P[:, 1] < -88), False); uf = pick(skin & (st == 2) & up, False)
            le = pick(skin & (st == 0) & ~up, True); lf = pick(skin & (st == 2) & ~up, True)
            wide = near & (np.abs(P[:, 0] - x) < 4); tu = wide & (part == 1); tl = wide & (part == 2)    # a slice 8 mm wide for the teeth, so a gap between two is not read as the row
            o["upperEdge"] = ue; o["upperFoldLowest"] = uf
            if ue and uf:
                o["upperFoldHangs"] = r1(ue[0] - uf[0])
            if tu.any():
                o["upperTeeth"] = [r1(P[tu, 1].max()), r1(P[tu, 1].min()), r1(P[tu, 2].max())]
                if ue:
                    o["upperTeethClear"] = r1(min(ue[0], uf[0] if uf else ue[0]) - P[tu, 1].min())
            o["lowerEdge"] = le; o["lowerFoldHighest"] = lf
            if le and lf:
                o["lowerFoldStands"] = r1(lf[0] - le[0])
            if tl.any():
                o["lowerTeeth"] = [r1(P[tl, 1].max()), r1(P[tl, 2].max())]
                if le:
                    o["lowerTeethUnder"] = r1(max(le[0], lf[0] if lf else le[0]) - P[tl, 1].max()); o["lowerTeethBehind"] = r1(le[1] - P[tl, 2].max())
            rows[str(x)] = o
        f = {"slices": rows}
        # the folds past their lips' edges: every fold point within 35 mm of the middle against its lip's rim there
        for side, sel, lip, sg in (("upperFoldPastTheEdge", up & (P[:, 1] < -88), up, 1.0), ("lowerFoldPastTheEdge", ~up & (P[:, 1] > -140), ~up, -1.0)):
            fl = np.where(near & skin & (st == 2) & sel & (np.abs(P[:, 0]) < 35))[0]
            E = rim(h["T"], skin & (st == 2) & lip, skin & (st == 0) & lip)
            past = sg * (rim_y(P, E, P[fl, 0], sg) - P[fl, 1])
            f[side] = {"points": int(len(fl)), "over0.5Mm": int((past > 0.5).sum()), "deepestMm": round(float(max(past.max(), 0)), 2), "middleOfThoseMm": round(float(np.median(past[past > 0.5])), 2) if (past > 0.5).any() else 0.0}
        out["faces"][nm] = f
    return out


if __name__ == "__main__":
    res = read(sys.argv[1], sys.argv[2], json.load(open(sys.argv[3])))
    s = json.dumps(res, indent=1)
    if len(sys.argv) > 4:
        open(sys.argv[4], "w").write(s)
    for nm, f in res["faces"].items():
        print(nm, "upper fold past the edge", f["upperFoldPastTheEdge"], "lower", f["lowerFoldPastTheEdge"])
        for x, o in f["slices"].items():
            print("  x %4s  fold hangs %5s  upper teeth clear %5s | lower fold stands %5s  lower teeth under %5s behind %5s" % (x, o.get("upperFoldHangs"), o.get("upperTeethClear"), o.get("lowerFoldStands"), o.get("lowerTeethUnder"), o.get("lowerTeethBehind")))
