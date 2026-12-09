#!/usr/bin/env python3
"""lip_teeth_row.py <folder with vince-head.{film,rough}.glb> <out json>

The upper lip against the upper teeth with the jaw opened further than any clip or the laugh opens it (lead's B3298 (5):
no clip goes over jawOpen 0.443 and the laugh peaks at 0.50, but a later line must not be able to draw the lip through
the teeth): at jawOpen 0.5 to 1 in steps of 0.1 the lip's lower edge does not pass under the upper teeth's lower edge,
and no point of the lip stands behind a tooth's front.

The steps now run over the whole 0 to 1 by 0.1 (lead's B3337 (1), B3350), with three more between them: 0.28 (the
laugh's peak for Vince, STATED by the faces' owner in B3341 (2)), 0.3843 (the greatest jawOpen the page gives Vince,
STATED there: line C6.07, frame 14) and 0.4843 (that and 0.1 over: the lead's bound for a name). No step is taken out.
The row is met only when every step to 1.0 is met; beside it the record says whether every step up to 0.4843 is met
(metUpToTheBoundForAName) and names each step over it that is not.

Read on the two files themselves, no picture drawn: the laugh's face laid (presets.json's laugh) with jawOpen at each
step, seen from the seat's eye (across and up from an eye at seatYawDeg, seatPitchDeg to the head, as upper_front.py
reads it). The upper lip is the head's skin before the line (not the skin behind the lips) that at rest stands over the
upper line's own points by no more than lipOverTheLineMostM, between that line's ends, before frontZOverM; the upper
line's own points are the line's points that jawOpen moves down by no more than lineNotWithTheJawM.
(1) UNDER THE TEETH'S EDGE: at every binM across where both stand, the least height of the edges between two points of
the upper lip against the least height of the edges of the upper teeth (_PART 1); a place counts when the lip's is the
lower. The bar is 0 places at every step. Beside it the least clearance (the lip's lower edge over the teeth's lower
edge, in mm; under 0 where it has passed).
(2) BEHIND A TOOTH'S FRONT: the upper teeth's triangles are drawn into a depth grid of gridM on the seat's picture, the
nearest to the eye kept; a point of the upper lip counts when the teeth's front at its place stands nearer the eye than
it by more than behindOverM. The bar is 0 points at every step.
Writes "zero +changes" only when git status is empty.
"""
import json, os, struct, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
K = {"jawOpenSteps": [0.0, 0.1, 0.2, 0.28, 0.3, 0.3843, 0.4, 0.4843, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], "theGreatestJawOpenThePageGivesVinceStated": 0.3843, "theBoundForAName": 0.4843, "seatYawDeg": -17.8, "seatPitchDeg": 4.2, "lipOverTheLineMostM": 0.03, "lineNotWithTheJawM": 0.008, "frontZOverM": 0.02, "binM": 0.0005, "gridM": 0.0001, "behindOverM": 0.0001}
HERE = os.path.dirname(os.path.abspath(__file__))
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def load(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]
    def dense(i):
        ac = g["accessors"][i]; n = ac["count"]; w = W[ac["type"]]; out = np.zeros((n, w))
        if "bufferView" in ac:
            bv = g["bufferViews"][ac["bufferView"]]; out = np.frombuffer(raw, DT[ac["componentType"]], n * w, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, w).astype(float).copy()
        if "sparse" in ac:
            sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
            ix = np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
            out[ix] = np.frombuffer(raw, "<f4", sp["count"] * w, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, w)
        return out
    names = list(mesh["extras"]["targetNames"])
    return {"P": dense(pr["attributes"]["POSITION"]), "part": dense(pr["attributes"]["_PART"]).ravel().round().astype(int), "tri": dense(pr["indices"]).reshape(-1, 3).astype(int),
            "T": {nm: dense(t["POSITION"]) for nm, t in zip(names, pr["targets"])}, "extras": {**head.get("extras", {}), **mesh.get("extras", {})}}


def edges(t):
    return np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0)


def one(glb):
    g = load(glb); P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]; n = len(P)
    laugh = dict(json.load(open(os.path.join(HERE, "..", "presets.json")))["faces"]["laugh"])
    ya, pa = np.radians([K["seatYawDeg"], K["seatPitchDeg"]]); v = np.array([np.sin(ya) * np.cos(pa), np.sin(pa), np.cos(ya) * np.cos(pa)]); r = np.cross([0, 1, 0], v); r /= np.linalg.norm(r); u = np.cross(v, r)
    sb = np.zeros(n, bool); sb[np.array(g["extras"]["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); ts = tri[(part[tri] == 0).all(1)]; G = grp[ts]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line &= sbg
    UL = np.nonzero(line & (T["jawOpen"][:, 1] >= -K["lineNotWithTheJawM"]))[0]; rx = P @ r; ry = P @ u; o = np.argsort(rx[UL]); hr = ry - np.interp(rx, rx[UL][o], ry[UL][o])
    upper = (part == 0) & ~sbg[grp] & (hr > 0) & (hr < K["lipOverTheLineMostM"]) & (rx > rx[UL].min()) & (rx < rx[UL].max()) & (P[:, 2] > K["frontZOverM"])
    tt = tri[(part[tri] == 1).all(1)]; Et = edges(tt); Eu = edges(ts[upper[ts].all(1)]); U = np.nonzero(upper)[0]; steps = []
    for w in K["jawOpenSteps"]:
        Q = P.copy()
        for k, x in laugh.items():
            if k in T: Q = Q + (w if k == "jawOpen" else x) * T[k]
        sx = Q @ r; sv = Q @ u; sd = Q @ v; b = K["binM"]; x0 = sx[tt].min(); x1 = sx[tt].max(); nb = int(np.ceil((x1 - x0) / b)); tl = np.full(nb, np.inf); ll = np.full(nb, np.inf)
        for E, arr in ((Et, tl), (Eu, ll)):
            for i, j in E:
                xa, xb = sorted((sx[i], sx[j])); k0 = max(int((xa - x0) / b), 0); k1 = min(int((xb - x0) / b), nb - 1)
                if k1 < 0 or k0 > nb - 1: continue
                arr[k0:k1 + 1] = np.minimum(arr[k0:k1 + 1], min(sv[i], sv[j]))
        bo = np.isfinite(tl) & np.isfinite(ll); under = bo & (ll < tl)
        gs = K["gridM"]; y0 = sv[tt].min(); y1 = sv[tt].max(); nx = int(np.ceil((x1 - x0) / gs)) + 1; ny = int(np.ceil((y1 - y0) / gs)) + 1; D = np.full((ny, nx), -np.inf)
        for a, bb, c in tt:
            px = sx[[a, bb, c]]; py = sv[[a, bb, c]]; pd = sd[[a, bb, c]]
            i0 = max(int((px.min() - x0) / gs), 0); i1 = min(int((px.max() - x0) / gs) + 1, nx - 1); j0 = max(int((py.min() - y0) / gs), 0); j1 = min(int((py.max() - y0) / gs) + 1, ny - 1)
            den = (py[1] - py[2]) * (px[0] - px[2]) + (px[2] - px[1]) * (py[0] - py[2])
            if i1 < i0 or j1 < j0 or abs(den) < 1e-14: continue
            X, Y = np.meshgrid(x0 + np.arange(i0, i1 + 1) * gs, y0 + np.arange(j0, j1 + 1) * gs)
            l0 = ((py[1] - py[2]) * (X - px[2]) + (px[2] - px[1]) * (Y - py[2])) / den; l1 = ((py[2] - py[0]) * (X - px[2]) + (px[0] - px[2]) * (Y - py[2])) / den; l2 = 1 - l0 - l1; ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0)
            if ins.any():
                d = l0 * pd[0] + l1 * pd[1] + l2 * pd[2]; sub = D[j0:j1 + 1, i0:i1 + 1]; sub[ins] = np.maximum(sub[ins], d[ins])
        ii = np.round((sx[U] - x0) / gs).astype(int); jj = np.round((sv[U] - y0) / gs).astype(int); inb = (ii >= 0) & (ii < nx) & (jj >= 0) & (jj < ny); beh = np.full(len(U), -np.inf); beh[inb] = D[jj[inb], ii[inb]] - sd[U[inb]]; thru = np.isfinite(beh) & (beh > K["behindOverM"])
        steps.append({"jawOpen": w, "placesAcrossWhereBothStand": int(bo.sum()), "placesWhereTheLipsEdgeIsUnderTheTeethsEdge": int(under.sum()), "mostUnderMm": round(float((tl - ll)[under].max() * 1e3), 2) if under.any() else 0.0,
                      "leastClearanceMm": round(float((ll - tl)[bo].min() * 1e3), 2), "pointsOfTheLipBehindATeethsFront": int(thru.sum()), "mostBehindMm": round(float(beh[thru].max() * 1e3), 2) if thru.any() else 0.0})
    return {"pointsOfTheUpperLip": int(upper.sum()), "theUpperLinesOwnPoints": int(len(UL)), "gitBlob": subprocess.check_output(["git", "hash-object", os.path.abspath(glb)]).decode().strip(), "bytes": os.path.getsize(glb), "steps": steps}


if __name__ == "__main__":
    src, outp = sys.argv[1:3]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K, "tiers": {}}; bad = []
    low = []
    for t in ("film", "rough"):
        R = one(os.path.join(src, "vince-head.%s.glb" % t)); rec["tiers"][t] = R
        for s in R["steps"]:
            if s["placesWhereTheLipsEdgeIsUnderTheTeethsEdge"]: bad.append("%s at jawOpen %.4g: the lip's lower edge is under the upper teeth's lower edge at %d places across, by %.2f mm at the most" % (t, s["jawOpen"], s["placesWhereTheLipsEdgeIsUnderTheTeethsEdge"], s["mostUnderMm"]))
            if s["pointsOfTheLipBehindATeethsFront"]: bad.append("%s at jawOpen %.4g: %d points of the lip stand behind a tooth's front, by %.2f mm at the most" % (t, s["jawOpen"], s["pointsOfTheLipBehindATeethsFront"], s["mostBehindMm"]))
            if s["jawOpen"] <= K["theBoundForAName"] + 1e-9 and (s["placesWhereTheLipsEdgeIsUnderTheTeethsEdge"] or s["pointsOfTheLipBehindATeethsFront"]): low.append("%s at jawOpen %.4g" % (t, s["jawOpen"]))
        print("lip_teeth_row", t, "; ".join("%.4g: under %d, clear %.2f mm, behind %d" % (s["jawOpen"], s["placesWhereTheLipsEdgeIsUnderTheTeethsEdge"], s["leastClearanceMm"], s["pointsOfTheLipBehindATeethsFront"]) for s in R["steps"]))
    rec["met"] = not bad; rec["notMet"] = bad; rec["metUpToTheBoundForAName"] = not low; rec["notMetUpToTheBoundForAName"] = low; json.dump(rec, open(outp, "w"), indent=1)
    print("lip_teeth_row: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)) + " | up to the bound for a name, 0.4843: " + ("met" if not low else "NOT MET: " + "; ".join(low)))
