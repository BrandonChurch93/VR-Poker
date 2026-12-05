#!/usr/bin/env python3
"""The web between the thumb and the palm (ruling B1088, 2). Where the built hand's weights jump from the palm to the
thumb's root across one edge, a grip that carries the thumb away from the palm (a glass wrapped) pulls that edge out
by up to 52 mm and the eye sees slits. The mend: in a band of the surface on both sides of the jump the weights are
made to pass over evenly (each point the mean of its neighbours, weighted by one over the edge's length; the band's
border keeps its weights), so the pull is shared by every edge across the band.

  python3 pipeline/hands_intake/web.py --in <folder of the four hand files> --out <folder> [--band-mm 12] [--jump 0.5]

`mend(P, F, W, thumb, band_m, jump)` is what intake.py calls on a new hand after its weights are carried.
"""
import argparse, json, os, sys
import numpy as np
from scipy.sparse import coo_matrix, csr_matrix, identity
from scipy.sparse.csgraph import dijkstra
from scipy.sparse.linalg import splu

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from glb import Glb, write_glb
from rig import mesh_of, dense, top4

BAND_MM = 12.0
JUMP = 0.5


def mend(P, F, W, thumb, band_m=BAND_MM / 1000, jump=JUMP):
    """P points, F triangles, W weights (points by joints, each row summing to 1), thumb: the thumb's joints' columns.
    Returns the new weights and what was done."""
    size = np.ptp(P, axis=0).max()
    _, first, weld = np.unique(np.round(P / (size * 1e-6)).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    weld = weld.ravel()
    n = len(first)
    Ww = np.zeros((n, W.shape[1]))
    np.add.at(Ww, weld, W)
    Ww /= np.maximum(Ww.sum(axis=1, keepdims=True), 1e-12)
    Pw = P[first]
    wf = weld[F]
    e = np.vstack([wf[:, [0, 1]], wf[:, [1, 2]], wf[:, [2, 0]]])
    e = np.unique(np.sort(e[e[:, 0] != e[:, 1]], axis=1), axis=0)
    ln = np.linalg.norm(Pw[e[:, 0]] - Pw[e[:, 1]], axis=1)
    tw = Ww[:, thumb].sum(axis=1)
    jumps = np.abs(tw[e[:, 0]] - tw[e[:, 1]]) > jump
    rep = {"jumpEdges": int(jumps.sum()), "bandMm": round(band_m * 1000, 2), "jump": jump}
    if not jumps.any():
        return W.copy(), {**rep, "bandPoints": 0, "movedOver0_05": 0}
    seeds = np.unique(e[jumps].ravel())
    g = coo_matrix((np.r_[ln, ln], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    dist = dijkstra(g, directed=False, indices=seeds, min_only=True, limit=band_m)
    band = np.isfinite(dist)
    k = 1.0 / np.maximum(ln, 1e-7)
    A = coo_matrix((np.r_[k, k], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    deg = np.asarray(A.sum(axis=1)).ravel()
    L = csr_matrix((deg, (np.arange(n), np.arange(n))), shape=(n, n)) - A
    bi, fi = np.flatnonzero(band), np.flatnonzero(~band)
    lu = splu(L[bi][:, bi].tocsc())
    rhs = -(L[bi][:, fi] @ Ww[fi])
    new = Ww.copy()
    new[bi] = np.clip(lu.solve(rhs), 0, None)
    new /= np.maximum(new.sum(axis=1, keepdims=True), 1e-12)
    out = new[weld]
    tw2 = new[:, thumb].sum(axis=1)
    rep.update({"bandPoints": int(band.sum()), "points": int(n), "movedOver0_05": int((np.abs(new - Ww).max(axis=1) > 0.05).sum()),
                "jumpEdgesAfter": int((np.abs(tw2[e[:, 0]] - tw2[e[:, 1]]) > jump).sum()), "mostThumbStepAfter": round(float(np.abs(tw2[e[:, 0]] - tw2[e[:, 1]]).max()), 3)})
    return out, rep


def thumb_columns(g):
    names = [g.json["nodes"][k]["name"] for k in g.json["skins"][0]["joints"]]
    return [k for k, nm in enumerate(names) if nm.startswith("thumb")], len(names)


def mend_file(path, out_path, side, band_m, jump):
    import intake as I
    g, j, arrays, blobs = I.template(path)
    thumb, nj = thumb_columns(g)
    rep = {}
    for mesh in j["meshes"]:
        name = mesh["name"]
        if not (name == f"{side}_hand_clay_mesh" or name in (f"{side}_hand_mesh", f"{side}_hand_shadow_mesh")):
            continue
        m = mesh_of(g, name)
        clay = (m["PART"] == 0) if "PART" in m else np.ones(len(m["P"]), dtype=bool)
        W = dense(m["J"], m["W"], nj)
        ft = clay[m["F"]].all(axis=1)
        re = np.cumsum(clay) - 1
        Wn, r = mend(m["P"][clay], re[m["F"][ft]], W[clay], thumb, band_m, jump)
        W[clay] = Wn
        J4, W4 = top4(W)
        r["mostWeightDroppedByTheFour"] = round(float(1 - np.sort(W[clay], axis=1)[:, -4:].sum(axis=1).min()), 4)
        prim = mesh["primitives"][0]
        for key, arr in (("JOINTS_0", J4), ("WEIGHTS_0", W4)):
            acc = j["accessors"][prim["attributes"][key]]
            was, target = arrays[acc["_data"]]
            if was.shape != arr.shape:
                raise SystemExit(f"web: {name} {key} has another shape than four a point")
            arrays[acc["_data"]] = (arr.astype(was.dtype), target)
        rep[name] = r
    for a in j["accessors"]:
        a.pop("_minmax", None)
    rep["bytes"] = write_glb(out_path, j, arrays, blobs)
    return rep


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="src", default="public/models/hands")
    ap.add_argument("--out", required=True)
    ap.add_argument("--band-mm", type=float, default=BAND_MM)
    ap.add_argument("--jump", type=float, default=JUMP)
    ap.add_argument("--report", default=None)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    rep = {"bandMm": a.band_mm, "jump": a.jump}
    for side in ("left", "right"):
        for tier in ("film", "rough"):
            f = f"{side}-hand.{tier}.glb"
            rep[f] = mend_file(os.path.join(a.src, f), os.path.join(a.out, f), side, a.band_mm / 1000, a.jump)
            print("[web]", f, json.dumps(rep[f]), flush=True)
    if a.report:
        json.dump(rep, open(a.report, "w"), indent=1)
