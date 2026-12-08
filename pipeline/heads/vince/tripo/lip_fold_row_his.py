#!/usr/bin/env python3
"""lip_fold_row_his.py <folder with the pair> <work of lip_crest_lit.sh and flat_patch_row.sh on that pair> <Brandon's file, outside the tree> <out json>

lip_fold_row.py's row on Brandon's file as it came, at rest (lead's B3606 (5)): the pairs of neighbouring triangles
over apartOverDeg on his untouched upper lip, and how many of the pair's own folds at rest are his file's own.
His file is read where it lies (its places in the game head's frame as tripo.json's frame gives it; a place his file
writes twice is one place); nothing is drawn, his file is not written and not copied into the tree.

For each tier, lip_fold_row.py tells which triangles of the head's skin show on the upper lip at the laugh's still. As
those triangles stand AT REST, HIS UPPER LIP is every triangle of his whose middle stands within hisWithinM of one of
them (of its middle, its corners or its edges' middles).
(1) HIS ROW, printed with no bar: the pairs of his triangles there that share an edge and whose facings stand more
than apartOverDeg apart, of all pairs that share an edge; the greatest and middle angle; his edges' middle length
beside the pair's. His triangles are many times smaller than the pair's, so the same turn of the surface is spread
over more pairs on his file: the count alone does not set the two side by side.
(2) THE PAIR'S FOLDS AT REST, EACH AGAINST HIS SURFACE UNDER IT: for each pair of the tier's neighbouring triangles
over the angle at rest, his surface's facing under each of the two triangles (the mean facing, by area, of his
triangles whose middle stands within the triangle's own reach of its middle: the radius of a disc of the triangle's
area; his nearest triangle where none does) and the angle between the two. A fold IS HIS FILE'S OWN when his surface
under the two triangles turns by more than apartOverDeg too; else the built head folds where his surface does not.
Printed for the pairs over the angle at rest and, of them, for those over it at the laugh's still too (the count
lip_fold_row.py prints as ofThemOverTheAngleAtRestToo). How far the pair's triangles' middles stand off his surface is
printed beside it. No bar here; lip_fold_row.py's bar of 0 pairs stands where it is.
Writes "zero +changes" only when git status is empty."""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import lip_fold_row as LF
K = {"apartOverDeg": LF.K["apartOverDeg"], "hisWithinM": 0.001, "aroundM": 0.006}
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
ang = lambda a, b: float(np.degrees(np.arccos(np.clip(float(a @ b), -1, 1))))


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""): h.update(blk)
    return h.hexdigest()


def his(src, T):
    f = open(src, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell(); f.close(); mm = np.memmap(src, dtype=np.uint8, mode="r", offset=off)
    def acc(i, dt, n):
        a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)
    pr = J["meshes"][0]["primitives"][0]; F = T["frame"]; s = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
    return (acc(pr["attributes"]["POSITION"], "<f4", 3).astype(np.float64) - origin) * s, acc(pr["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)


def tier(pair, work, t, spec, P0, I0):
    k = {}; R = LF.tier(pair, work, t, spec, keep=k); P = k["P"]; tri = k["tri"]; shown = k["shown"]; X = P[tri[shown]]                       # the shown triangles as they stand at rest
    lo = X.reshape(-1, 3).min(0) - K["aroundM"]; hi = X.reshape(-1, 3).max(0) + K["aroundM"]; near = ((P0 >= lo) & (P0 <= hi)).all(1); It = I0[near[I0].all(1)]; used = np.unique(It)
    Pu, inv = np.unique(P0[used], axis=0, return_inverse=True); re = -np.ones(len(P0), dtype=np.int64); re[used] = inv.reshape(-1); Tt = re[It]
    Tt = Tt[(Tt[:, 0] != Tt[:, 1]) & (Tt[:, 1] != Tt[:, 2]) & (Tt[:, 0] != Tt[:, 2])]; A, B, C = Pu[Tt[:, 0]], Pu[Tt[:, 1]], Pu[Tt[:, 2]]; fn = np.cross(B - A, C - A); area = np.linalg.norm(fn, axis=1) / 2; F = unit(fn); mid = (A + B + C) / 3
    mine = np.concatenate([X.mean(1), X[:, 0], X[:, 1], X[:, 2], (X[:, 0] + X[:, 1]) / 2, (X[:, 1] + X[:, 2]) / 2, (X[:, 2] + X[:, 0]) / 2]); d, _ = cKDTree(mine).query(mid); lip = d <= K["hisWithinM"]; ids = np.nonzero(lip)[0]
    E = {}
    for ti in ids:
        for j in range(3): E.setdefault(tuple(sorted((int(Tt[ti, j]), int(Tt[ti, (j + 1) % 3])))), []).append(int(ti))
    nb = sorted({tuple(sorted((i, j))) for v in E.values() for i in v for j in v if i < j}); a = np.array([ang(F[i], F[j]) for i, j in nb]) if nb else np.zeros(0)
    el = lambda Q, TT: float(np.median(np.concatenate([np.linalg.norm(Q[TT[:, i]] - Q[TT[:, (i + 1) % 3]], axis=1) for i in range(3)])))
    row = {"hisTrianglesOnHisUpperLip": int(lip.sum()), "pairsOfThemThatShareAnEdge": len(nb), "pairsOverTheAngle": int((a > K["apartOverDeg"]).sum()), "shareOfThePairs": round(float((a > K["apartOverDeg"]).mean()), 4) if len(a) else None,
           "angleDeg": {"middle": round(float(np.median(a)), 1), "greatest": round(float(a.max()), 1)} if len(a) else None, "hisEdgesMiddleLengthMm": round(el(Pu, Tt[lip]) * 1000, 3), "thePairsEdgesMiddleLengthMm": round(el(P, tri[shown]) * 1000, 3),
           "thePairsTrianglesThatShow": int(len(shown)), "thePairsOwnPairsThatShareAnEdge": int(len(k["pairs"])), "thePairsOwnPairsOverTheAngleAtRest": int((k["atRestDeg"] > K["apartOverDeg"]).sum())}
    tm = cKDTree(mid); M = P[tri].mean(1); ar = np.linalg.norm(np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]), axis=1) / 2
    def under(i):
        hit = tm.query_ball_point(M[i], float(np.sqrt(ar[i] / np.pi)))
        if not hit: return F[tm.query(M[i])[1]]
        return unit((F[hit] * area[hit][:, None]).sum(0))
    off = tm.query(M[shown])[0]; rest = k["atRestDeg"]; posed = k["atTheStillDeg"]; ov = rest > K["apartOverDeg"]; both = ov & (posed > K["apartOverDeg"]); hd = np.array([ang(under(i), under(j)) if o else 0.0 for (i, j), o in zip(k["pairs"], ov)])
    def said(m):
        return {"pairs": int(m.sum()), "ofThemHisFilesOwn": int((m & (hd > K["apartOverDeg"])).sum()), "ofThemTheBuiltHeadsAlone": int((m & (hd <= K["apartOverDeg"])).sum()),
                "hisSurfacesTurnUnderThemDeg": {"middle": round(float(np.median(hd[m])), 1), "greatest": round(float(hd[m].max()), 1), "least": round(float(hd[m].min()), 1)} if m.any() else None,
                "thePairsOwnAngleAtRestDeg": {"middle": round(float(np.median(rest[m])), 1), "greatest": round(float(rest[m].max()), 1)} if m.any() else None}
    return {"hisRow": row, "thePairsFoldsAtRest": {"overTheAngleAtRest": said(ov), "ofThemOverTheAngleAtTheLaughsStillToo": said(both)},
            "thePairsShownTrianglesMiddlesOffHisTrianglesMiddlesMm": {"middle": round(float(np.median(off)) * 1000, 2), "p95": round(float(np.percentile(off, 95)) * 1000, 2), "greatest": round(float(off.max()) * 1000, 2)}, "lipFoldRow": {x: R[x] for x in ("pairsOverTheAngleAtTheStill", "ofThemOverTheAngleAtRestToo", "pairsOverTheAngleAtRest", "pairsOfThemThatShareAnEdge")}}


def main():
    pair, work, src, outp = sys.argv[1:5]; T = json.load(open(os.path.join(HERE, "tripo.json"))); assert sha(src) == T["sha256"], "not the file Brandon sent"
    spec = json.load(open(os.environ.get("LIP_FOLD_SPEC") or os.path.join(HERE, "lip_fold_row.json"))); git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip(); P0, I0 = his(src, T)
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K,
           "brandonsFile": {"sha256": T["sha256"], "inGit": False, "triangles": int(len(I0))}, "bar": "none here; lip_fold_row.py's bar of 0 pairs at the laugh's still stands where it is", "pair": {}, "tiers": {}}
    for t in ("film", "rough"):
        rec["pair"][t] = subprocess.run(["git", "hash-object", "%s/vince-head.%s.glb" % (pair, t)], capture_output=True, text=True).stdout.strip(); rec["tiers"][t] = tier(pair, work, t, spec, P0, I0); print("lip_fold_row_his", t, json.dumps(rec["tiers"][t]))
    json.dump(rec, open(outp, "w"), indent=1)


if __name__ == "__main__":
    main()
