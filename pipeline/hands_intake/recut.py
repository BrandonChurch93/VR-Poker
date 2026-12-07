#!/usr/bin/env python3
"""The built rough hand's clay cut again from the film hand's clay (ruling B1138, 2). The rough clay had no point on
a finger's back between the knuckle and the far side of the middle joint, so one straight edge spanned two joints
and a bent finger drew a tooth. Here the film clay (its points, normals and skin weights) is taken down to the same
count of triangles by the simplifier with the skin's weights held as attributes, so points stay where the weights
change. The rough sheets are not painted again: each point takes its place on the built sheets from the old rough
clay (the nearest place on the old surface, within the old surface's own UV island), the film clay being cut along
the old islands' borders first. Only the clay of `{side}_hand_mesh` is replaced; the shadow pass's hand, the nails,
the cuff, the watch and every picture keep their bytes.

  python3 pipeline/hands_intake/recut.py --in public/models/hands --out <folder> [--tris 6850] [--skin 3] [--report r.json]

Why 6,850 and not the 7,212 the hand had: the simplifier keeps more points along the islands' borders than the old
cut did (edges of 2.1 mm there against 3.9 mm), and every point on a border is stored once for each side. At 7,212
the files were 1.5 and 1.7 in 100 larger than before; the ruling's bar is 1 in 100. At 6,850 they are 0.7 and 0.9.
A few triangles that the simplifier leaves folded over are then taken out (`mend_against` in intake.py), two
triangles for each.
"""
import argparse, json, os, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from glb import Glb, write_glb
from rig import mesh_of, dense, top4
import web
import intake as I

say = lambda *a: print("[recut]", *a, flush=True)
REACH_M = 0.0015      # a point's place on the sheet is carried at the most this far past its island's border


def closest_on_tris(p, a, b, c):
    """Closest point of triangle (a, b, c) to p, row by row (Ericson). Returns the point and its barycentrics."""
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    bp = p - b; d3, d4 = (ab * bp).sum(1), (ac * bp).sum(1)
    cp = p - c; d5, d6 = (ab * cp).sum(1), (ac * cp).sum(1)
    vc, vb, va = d1 * d4 - d3 * d2, d5 * d2 - d1 * d6, d3 * d6 - d5 * d4
    n = len(p); bary = np.zeros((n, 3)); done = np.zeros(n, bool)

    def put(m, u, v, w):
        m = m & ~done
        bary[m] = np.c_[u, v, w][m] if np.ndim(u) else np.array([u, v, w]); done[m] = True
    one, zero = np.ones(n), np.zeros(n)
    safe = lambda x: np.where(np.abs(x) < 1e-30, 1e-30, x)
    put((d1 <= 0) & (d2 <= 0), one, zero, zero)
    put((d3 >= 0) & (d4 <= d3), zero, one, zero)
    t = d1 / safe(d1 - d3); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), 1 - t, t, zero)
    put((d6 >= 0) & (d5 <= d6), zero, zero, one)
    t = d2 / safe(d2 - d6); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), 1 - t, zero, t)
    t = (d4 - d3) / safe((d4 - d3) + (d5 - d6)); put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), zero, 1 - t, t)
    den = safe(va + vb + vc); v, w = vb / den, vc / den; put(np.ones(n, bool), 1 - v - w, v, w)
    q = bary[:, :1] * a + bary[:, 1:2] * b + bary[:, 2:] * c
    return q, bary


def samples(P, F, n=6):
    """Places spread over each triangle: (points, the triangle of each)."""
    k = [(i / n, j / n, 1 - i / n - j / n) for i in range(n + 1) for j in range(n + 1 - i)]
    k = np.array(k)
    pts = np.einsum("kc,fcx->fkx", k, P[F]).reshape(-1, 3)
    return pts, np.repeat(np.arange(len(F)), len(k))


def nearest_tri(p, pn, P, F, FN, tree, tri_of, k=12, allow=None):
    """For each p (with its facing pn) the old triangle nearest to it among those that face the same way."""
    _, idx = tree.query(p, k=k)
    best = np.full(len(p), -1); bd = np.full(len(p), np.inf)
    for col in range(k):
        t = tri_of[idx[:, col]]
        q, _ = closest_on_tris(p, P[F[t, 0]], P[F[t, 1]], P[F[t, 2]])
        d = np.linalg.norm(q - p, axis=1)
        ok = (FN[t] * pn).sum(1) > 0.2
        if allow is not None: ok &= allow(t)
        better = ok & (d < bd)
        best[better] = t[better]; bd[better] = d[better]
    return best, bd


def face_normals(P, F):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-20)


def recut(film, old, budget, skin_weight):
    """film: the film clay (P N F J W); old: the built rough hand's mesh (P N UV F J W PART). Returns the new clay
    (P N UV F J W) and a report."""
    rep = {}
    # the old clay and its islands on the sheet
    fpart = old["PART"][old["F"]].max(axis=1)
    Fo = old["F"][fpart == 0]; Po, UVo = old["P"], old["UV"]
    n = len(Po)
    _, lab = connected_components(coo_matrix((np.ones(len(Fo) * 3), (Fo.ravel(), np.roll(Fo, 1, axis=1).ravel())), shape=(n, n)), directed=False)
    isl_of_tri = lab[Fo[:, 0]]; isl = np.unique(isl_of_tri)
    rep["islandsOnTheSheet"] = int(len(isl))
    FNo = face_normals(Po, Fo)
    spts, stri = samples(Po, Fo); tree = cKDTree(spts)
    # the film clay, its points made one where they lie on one place
    P, N, F = film["P"], film["N"], film["F"]
    key = np.round(P * 1e7).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    P, N = P[first], N[first]; J4, W4 = film["J"][first], film["W"][first]
    F = inv[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    rep["filmPoints"] = int(len(P)); rep["filmTriangles"] = int(len(F))
    # each film triangle's island: that of the old triangle nearest to its middle
    mid = P[F].mean(axis=1); FN = face_normals(P, F)
    t, d = nearest_tri(mid, FN, Po, Fo, FNo, tree, stri)
    if (t < 0).any():
        t2, _ = nearest_tri(mid[t < 0], FN[t < 0] * 0 + 1, Po, Fo, np.abs(FNo) * 0 + 1, tree, stri)   # no facing asked
        t[t < 0] = t2
    rep["filmMiddlesOffTheOldSurfaceMm"] = [round(float(np.median(d[np.isfinite(d)])) * 1000, 3), round(float(d[np.isfinite(d)].max()) * 1000, 3)]
    fl = isl_of_tri[t]
    # tidy the borders: a triangle whose neighbours agree on another island takes it
    e = np.sort(np.stack([F, np.roll(F, -1, axis=1)], axis=2).reshape(-1, 2), axis=1)
    ek = e[:, 0] * len(P) + e[:, 1]; order = np.argsort(ek, kind="stable"); eks = ek[order]
    same = eks[1:] == eks[:-1]
    a, b = order[:-1][same] // 3, order[1:][same] // 3
    nb = [[] for _ in range(len(F))]
    for x, y in zip(a.tolist(), b.tolist()): nb[x].append(y); nb[y].append(x)
    moved = 0
    for _ in range(4):
        new = fl.copy()
        for i, ns in enumerate(nb):
            if len(ns) >= 2:
                ls = fl[ns]
                vals, cnt = np.unique(ls, return_counts=True)
                j = int(np.argmax(cnt))
                if cnt[j] >= 2 and vals[j] != fl[i]: new[i] = vals[j]
        moved += int((new != fl).sum()); fl = new
    rep["borderTrianglesTidied"] = moved
    # a point for each (film point, island); its place on the sheet from the nearest old triangle of that island
    pair = np.stack([F.ravel(), np.repeat(fl, 3)], axis=1)
    upair, pinv = np.unique(pair, axis=0, return_inverse=True); pinv = pinv.reshape(-1)
    Fn = pinv.reshape(-1, 3)
    pp, pisl = upair[:, 0], upair[:, 1]
    UV = np.zeros((len(upair), 2)); off = np.zeros(len(upair)); past = np.zeros(len(upair))
    for c in isl:
        m = np.where(pisl == c)[0]
        if not len(m): continue
        tris = np.where(isl_of_tri == c)[0]
        sp, st = samples(Po, Fo[tris]); tr = cKDTree(sp)
        k = min(8, len(sp)); _, idx = tr.query(P[pp[m]], k=k)
        idx = idx.reshape(len(m), k)
        bd = np.full(len(m), np.inf); bq = np.zeros((len(m), 3)); bb = np.zeros((len(m), 3)); bt = np.zeros(len(m), int)
        for col in range(k):
            tt = tris[st[idx[:, col]]]
            q, bary = closest_on_tris(P[pp[m]], Po[Fo[tt, 0]], Po[Fo[tt, 1]], Po[Fo[tt, 2]])
            dd = np.linalg.norm(q - P[pp[m]], axis=1); better = dd < bd
            bd[better] = dd[better]; bq[better] = q[better]; bb[better] = bary[better]; bt[better] = tt[better]
        uv = (bb[:, :, None] * UVo[Fo[bt]]).sum(axis=1)
        # past the island's border the sheet's place goes on in the triangle's own plane, REACH_M at the most
        A, B, C = Po[Fo[bt, 0]], Po[Fo[bt, 1]], Po[Fo[bt, 2]]
        nrm = FNo[bt]; r = P[pp[m]] - bq; r = r - (r * nrm).sum(1, keepdims=True) * nrm
        ln = np.linalg.norm(r, axis=1); r = r * np.minimum(1, REACH_M / np.maximum(ln, 1e-12))[:, None]
        e1, e2 = B - A, C - A
        g11, g12, g22 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1)
        det = np.maximum(g11 * g22 - g12 * g12, 1e-24)
        r1, r2 = (r * e1).sum(1), (r * e2).sum(1)
        s = (g22 * r1 - g12 * r2) / det; tq = (g11 * r2 - g12 * r1) / det
        duv = s[:, None] * (UVo[Fo[bt, 1]] - UVo[Fo[bt, 0]]) + tq[:, None] * (UVo[Fo[bt, 2]] - UVo[Fo[bt, 0]])
        UV[m] = uv + duv; off[m] = bd; past[m] = np.minimum(ln, REACH_M)
    rep["pointsOffTheOldSurfaceMm"] = [round(float(np.median(off)) * 1000, 3), round(float(np.percentile(off, 99)) * 1000, 3), round(float(off.max()) * 1000, 3)]
    rep["pointsPastTheirIslandsBorder"] = int((past > 1e-5).sum()); rep["farthestPastMm"] = round(float(past.max()) * 1000, 3)
    Pn, Nn, Jn, Wn = P[pp], N[pp], J4[pp], W4[pp]
    rep["pointsAfterTheCutAlongTheIslands"] = int(len(Pn))
    # down to the budget, the sheet's place and the skin's weights held
    os.environ["SKIN_ATTR"] = str(skin_weight)
    ask = budget
    for _ in range(8):
        Fs = I.simplify(Pn, UV, Fn, ask, skin=(Jn, Wn))
        if len(Fs) <= budget: break
        ask -= (len(Fs) - budget) + 2
    if len(Fs) > budget: raise SystemExit(f"recut: {len(Fs)} triangles, over {budget}")
    Fs, rep["foldedOver"] = I.mend_against(Pn, Nn, Fs)
    Fs, Ps, Ns, UVs, Js, Ws = I.compact(Fs, Pn, Nn, UV, Jn, Wn)
    rep["triangles"] = int(len(Fs)); rep["points"] = int(len(Ps)); rep["askedOfTheSimplifier"] = int(ask)
    return (Ps, Ns, UVs, Fs, Js, Ws), rep


def write(template_path, side, out_path, clay):
    Ps, Ns, UVs, Fs, Js, Ws = clay
    g, j, arrays, blobs = I.template(template_path)
    name = f"{side}_hand_mesh"
    old = mesh_of(g, name)
    fpart = old["PART"][old["F"]].max(axis=1)
    keep = old["PART"] != 0
    re = np.cumsum(keep) - 1 + len(Ps)
    Fo = re[old["F"][fpart != 0]]
    oj, ow = top4(dense(old["J"], old["W"], 25))
    allP = np.vstack([Ps, old["P"][keep]]); allN = np.vstack([Ns, old["N"][keep]]); allUV = np.vstack([UVs, old["UV"][keep]])
    allJ = np.vstack([Js, oj[keep]]); allW = np.vstack([Ws, ow[keep]])
    part = np.r_[np.zeros(len(Ps)), old["PART"][keep]].astype(np.float32)
    allF = np.vstack([Fs, Fo])
    mesh = next(m for m in j["meshes"] if m["name"] == name)
    A = lambda arr, typ, target, mm=False: I.add_accessor(j, arrays, arr, typ, target, mm)
    mesh["primitives"] = [{"attributes": {
        "_PART": A(part, "SCALAR", 34962), "POSITION": A(allP.astype(np.float32), "VEC3", 34962, True),
        "NORMAL": A(allN.astype(np.float32), "VEC3", 34962), "TEXCOORD_0": A(allUV.astype(np.float32), "VEC2", 34962),
        "JOINTS_0": A(allJ.astype(np.uint8), "VEC4", 34962), "WEIGHTS_0": A(allW.astype(np.float32), "VEC4", 34962)},
        "indices": A(allF.astype(np.uint32 if len(allP) > 65535 else np.uint16).reshape(-1), "SCALAR", 34963),
        "material": mesh["primitives"][0]["material"]}]
    I.prune(j)
    for a in j["accessors"]:
        if a.get("_minmax"):
            a.pop("min", None); a.pop("max", None)
    nbytes = write_glb(out_path, j, arrays, blobs)
    return {"bytes": int(nbytes), "meshPoints": int(len(allP)), "meshTriangles": int(len(allF))}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="src", default="public/models/hands"); ap.add_argument("--out", required=True)
    ap.add_argument("--tris", type=int, default=6850); ap.add_argument("--skin", type=float, default=3.0)
    ap.add_argument("--report", default=None)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); rep = {}
    for side in ("left", "right"):
        film = mesh_of(Glb(f"{a.src}/{side}-hand.film.glb"), f"{side}_hand_clay_mesh")
        fj, fw = top4(dense(film["J"], film["W"], 25)); film["J"], film["W"] = fj, fw
        path = f"{a.src}/{side}-hand.rough.glb"; was = os.path.getsize(path)
        old = mesh_of(Glb(path), f"{side}_hand_mesh")
        oldn = int((old["PART"][old["F"]].max(axis=1) == 0).sum())
        clay, r = recut(film, old, min(a.tris, oldn), a.skin)
        # a collapse can leave one edge with the thumb's weight stepping by over a half across it: the web's own mend
        # (web.py, ruling B1088) then shares the step over its band, as on a new hand after its weights are carried
        thumb, nj = web.thumb_columns(Glb(path))
        Wd, r["web"] = web.mend(clay[0], clay[3], dense(clay[4], clay[5], nj), thumb)
        if r["web"]["jumpEdges"]:
            clay = clay[:4] + top4(Wd)
        r.update(write(path, side, f"{a.out}/{side}-hand.rough.glb", clay))
        r["bytesBefore"] = was; r["trianglesBefore"] = oldn
        say(f"{side}: clay {oldn} -> {r['triangles']} triangles, {r['points']} points; {r['islandsOnTheSheet']} islands on the sheet; "
            f"points off the old surface, mm (median, 99th, most) {r['pointsOffTheOldSurfaceMm']}; {r['pointsPastTheirIslandsBorder']} points past their island's border, "
            f"farthest {r['farthestPastMm']} mm; folded over {r['foldedOver']}; edges with the thumb's weight stepping by over a half {r['web']['jumpEdges']}, after the web's mend {r['web'].get('jumpEdgesAfter', 0)}; the file {was} -> {r['bytes']} bytes ({(r['bytes'] / was - 1) * 100:+.2f} in 100)")
        rep[side] = r
    if a.report: json.dump(rep, open(a.report, "w"), indent=1)


if __name__ == "__main__":
    main()
