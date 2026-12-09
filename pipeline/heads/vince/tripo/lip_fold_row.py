#!/usr/bin/env python3
"""lip_fold_row.py <folder with the pair> <work of lip_crest_lit.sh and flat_patch_row.sh on that pair> <out json> [<jawOpen in the laugh, where not the page's own>]

Neighbouring triangles of the upper lip at the laugh's still, by how far apart they stand (lead's B3447 (4): a row red
before one trial in the laugh's shapes alone; neighbouring triangles stand closer than 20 degrees at the laugh's still).
The pair's file is laid with what the page lays at that still (lip_fold_row.json: the shapes' weights and the head's
place, read off the page) and seen by the still's eye; a small depth grid (fine times fine to a px) tells which
triangle of the head's skin shows at each px. The upper lip's px are flat_patch_row.py's (skin before the line in
lip_crest_lit.sh's paint, coloured in tri_paint.py's paint). A triangle counts when it shows on a px of the upper lip.
(1) THE ROW: pairs of such triangles that share an edge (places taken as one across a seam) and whose own facings, as
the points stand at the still, are more than apartOverDeg apart. THE BAR: 0 pairs. Beside it: how many of them stand
that far apart at rest too, and the greatest and middle angle.
(2) WHAT IT HAS TO DO WITH THE PATCHES, printed with no bar: flat_patch_row's pairs of neighbouring px across a
triangle's edge, sorted by what the file says of the two triangles under them (neighbours within the angle, neighbours
over it, sharing one point, not neighbours: one lies over or beside another, or the grid does not tell two triangles),
each with how many pairs there are and how many step by more than flat_patch_row's levels on the lit still.
Reads the stills, draws none. Writes "zero +changes" only when git status is empty."""
import json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import at_still as A, flat_patch_row as FP, lip_teeth_row as LT, upper_lip_row as U
K = {"apartOverDeg": 20.0, "fine": 3, "barPairs": 0}


def grid(g, px, box, ss):
    """which triangle of the head's skin stands nearest the eye at each fine px of the box"""
    x0, y0, x1, y1 = box; Wd = (x1 - x0) * ss; Ht = (y1 - y0) * ss; Z = np.full((Ht, Wd), 1e9); TI = np.full((Ht, Wd), -1)
    tri = g["tri"]; sx = (px[:, 0] - x0) * ss; sy = (px[:, 1] - y0) * ss; z = px[:, 2]; a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]
    mnx = np.minimum(np.minimum(sx[a], sx[b]), sx[c]); mxx = np.maximum(np.maximum(sx[a], sx[b]), sx[c]); mny = np.minimum(np.minimum(sy[a], sy[b]), sy[c]); mxy = np.maximum(np.maximum(sy[a], sy[b]), sy[c])
    for t in np.nonzero((mxx >= 0) & (mnx < Wd) & (mxy >= 0) & (mny < Ht))[0]:
        i, j, k = tri[t]; X0, X1 = max(int(np.floor(mnx[t])), 0), min(int(np.ceil(mxx[t])) + 1, Wd); Y0, Y1 = max(int(np.floor(mny[t])), 0), min(int(np.ceil(mxy[t])) + 1, Ht)
        if X1 <= X0 or Y1 <= Y0: continue
        gx, gy = np.meshgrid(np.arange(X0, X1) + 0.5, np.arange(Y0, Y1) + 0.5); d = (sy[j] - sy[k]) * (sx[i] - sx[k]) + (sx[k] - sx[j]) * (sy[i] - sy[k])
        if abs(d) < 1e-12: continue
        w0 = ((sy[j] - sy[k]) * (gx - sx[k]) + (sx[k] - sx[j]) * (gy - sy[k])) / d; w1 = ((sy[k] - sy[i]) * (gx - sx[k]) + (sx[i] - sx[k]) * (gy - sy[k])) / d; w2 = 1 - w0 - w1
        zz = w0 * z[i] + w1 * z[j] + w2 * z[k]; sub = Z[Y0:Y1, X0:X1]; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (zz < sub)
        if m.any(): sub[m] = zz[m]; TI[Y0:Y1, X0:X1][m] = t
    return TI


def facing(X, tri):
    n = np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]]); return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def lip_px(work, tier):
    c = U.K["cut"]; cut = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]
    P = cut("%s/paint/vince_%s_cam_laugh.png" % (work, tier)); r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    skin = (abs(r - U.K["paintSkin"][0]) <= 6) & (abs(g - U.K["paintSkin"][1]) <= 6) & (abs(b - U.K["paintSkin"][2]) <= 6) & ~(tint | mag | red | green | yel | white)
    L = U.lum(cut("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).astype(float)); Tp = cut("%s/tri/vince_%s_cam_laugh.png" % (work, tier)) > FP.K["colourOver"]; cls = Tp[..., 0] * 4 + Tp[..., 1] * 2 + Tp[..., 2]
    return skin & (cls > 0) & (cls < 7), cls, L, c


def tier(pair, work, t, spec, jaw=None, keep=None):
    g = LT.load("%s/vince-head.%s.glb" % (pair, t)); pt = A.parts(g); grp = pt["grp"]; shapes = dict(spec["shapes"])
    if jaw is not None: shapes["jawOpen"] = jaw
    skin = (g["part"][g["tri"]] == 0).all(1); g = dict(g); alltri = g["tri"]; g["tri"] = alltri[skin]; tri = g["tri"]
    P = g["P"]; Q = A.lay(g, shapes); px = A.proj(Q, spec["world"], spec["cam"]); lip, cls, L, c = lip_px(work, t); ys, xs = np.nonzero(lip); ss = K["fine"]
    box = (int(xs.min()) + c[0] - 4, int(ys.min()) + c[1] - 4, int(xs.max()) + c[0] + 5, int(ys.max()) + c[1] + 5); TI = grid(g, px, box, ss)
    def under(y, x):
        yy = (y + c[1] - box[1]) * ss; xx = (x + c[0] - box[0]) * ss; v = TI[yy:yy + ss, xx:xx + ss].ravel(); v = v[v >= 0]
        return int(np.bincount(v).argmax()) if len(v) else -1
    at = np.full(lip.shape, -1)
    for y, x in zip(ys, xs): at[y, x] = under(y, x)
    shown = np.unique(at[at >= 0]); told = int((at[lip] >= 0).sum()); fr = facing(P, tri); fq = facing(Q, tri)
    ang = lambda F, i, j: float(np.degrees(np.arccos(np.clip(F[i] @ F[j], -1, 1))))
    E = {}
    for ti in shown:
        G = grp[tri[ti]]
        for k in range(3): E.setdefault(tuple(sorted((int(G[k]), int(G[(k + 1) % 3])))), []).append(int(ti))
    nb = sorted({tuple(sorted((i, j))) for v in E.values() for i in v for j in v if i < j}); posed = np.array([ang(fq, i, j) for i, j in nb]); rest = np.array([ang(fr, i, j) for i, j in nb]); over = posed > K["apartOverDeg"]
    if keep is not None: keep.update({"P": P, "Q": Q, "tri": tri, "pairs": nb, "atTheStillDeg": posed, "atRestDeg": rest, "shown": shown})
    kinds = {}
    for ax in (0, 1):
        a = [slice(None)] * 2; b = [slice(None)] * 2; a[ax] = slice(0, -1); b[ax] = slice(1, None); a = tuple(a); b = tuple(b)
        s = lip[a] & lip[b] & (cls[a] != cls[b]); st = s & (np.abs(L[a] - L[b]) > FP.K["stepOverLevels"])
        for y, x in zip(*np.nonzero(s)):
            t1, t2 = int(at[a][y, x]), int(at[b][y, x])
            if t1 < 0 or t2 < 0 or t1 == t2: k = "theGridDoesNotTellTwoTriangles"
            else:
                sh = len(set(grp[tri[t1]].tolist()) & set(grp[tri[t2]].tolist())); far = ang(fq, t1, t2) > K["apartOverDeg"]
                k = ("neighboursOverTheAngle" if far else "neighboursWithinTheAngle") if sh >= 2 else ("shareOnePointOverTheAngle" if far else "shareOnePointWithinTheAngle") if sh == 1 else "notNeighboursOneLiesOverOrBesideAnother"
            d = kinds.setdefault(k, {"pxPairs": 0, "ofThemThatStep": 0}); d["pxPairs"] += 1; d["ofThemThatStep"] += int(st[y, x])
    for d in kinds.values(): d["share"] = round(d["ofThemThatStep"] / max(d["pxPairs"], 1), 4)
    return {"theUpperLipsPx": int(lip.sum()), "ofThemTheGridTellsATriangleFor": told, "trianglesThatShow": int(len(shown)), "pairsOfThemThatShareAnEdge": int(len(nb)),
            "pairsOverTheAngleAtTheStill": int(over.sum()), "ofThemOverTheAngleAtRestToo": int((over & (rest > K["apartOverDeg"])).sum()), "pairsOverTheAngleAtRest": int((rest > K["apartOverDeg"]).sum()),
            "angleAtTheStillDeg": {"middle": round(float(np.median(posed)), 1), "greatest": round(float(posed.max()), 1)}, "angleAtRestDeg": {"middle": round(float(np.median(rest)), 1), "greatest": round(float(rest.max()), 1)},
            "thePxPairsAcrossATrianglesEdgeByKind": kinds, "jawOpenLaid": shapes.get("jawOpen")}


def main():
    pair, work, outp = sys.argv[1:4]; jaw = float(sys.argv[4]) if len(sys.argv) > 4 else None; spec = json.load(open(os.environ.get("LIP_FOLD_SPEC") or os.path.join(HERE, "lip_fold_row.json")))
    git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K,
           "laid": {"shapes": spec["shapes"], "says": spec["what"], "jawOpen": spec.get("jawOpenSays", "%s is what the page laid at the still" % spec["shapes"].get("jawOpen")) if jaw is None else "%s laid in his laugh for this row, not the page's own 0.5" % jaw},
           "laugh": "starts at tick 1,200, the still stands 60 ticks on; a blink of %.3f stands in it" % spec["shapes"].get("eyeBlinkLeft", 0), "theWeightsFile": os.path.basename(os.environ.get("LIP_FOLD_SPEC") or "lip_fold_row.json"), "pair": {}, "tiers": {}}
    bad = []
    for t in ("film", "rough"):
        rec["pair"][t] = subprocess.run(["git", "hash-object", "%s/vince-head.%s.glb" % (pair, t)], capture_output=True, text=True).stdout.strip()
        R = tier(pair, work, t, spec, jaw); rec["tiers"][t] = R; print("lip_fold_row", t, json.dumps(R))
        if R["pairsOverTheAngleAtTheStill"] > K["barPairs"]: bad.append("%s: %d of %d pairs of neighbouring triangles that show on the upper lip stand more than %g degrees apart at the laugh's still (%d of them at rest too; %.1f degrees at the most) against 0" % (t, R["pairsOverTheAngleAtTheStill"], R["pairsOfThemThatShareAnEdge"], K["apartOverDeg"], R["ofThemOverTheAngleAtRestToo"], R["angleAtTheStillDeg"]["greatest"]))
    rec["bar"] = "0 pairs on each tier"; rec["met"] = not bad; rec["notMet"] = bad; json.dump(rec, open(outp, "w"), indent=1)
    print("lip_fold_row:", "NOT MET: " + "; ".join(bad) if bad else "met")


if __name__ == "__main__":
    main()
