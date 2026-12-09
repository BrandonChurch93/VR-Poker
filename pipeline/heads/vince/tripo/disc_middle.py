#!/usr/bin/env python3
"""disc_middle.py <folder with a pair> <out json> <commit> <changes>

How far each ball's painted disc's dark middle stands from the ball's own forward, read on the files (lead's
B2502 (2)): disc_middle.json says what is read and holds the bar. Exit 0 met, 1 not met.

dark_middle() is the reading itself; fit_head.py may call it on a ball it has just made, so that the build and the
row read one thing."""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
here = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(here, "disc_middle.json")))
LUM = np.array([0.2126, 0.7152, 0.0722]); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def between(img, uv):
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1)
    fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def dark_middle(P, T, UV, img, C=C):
    """the dark's middle on a ball as a unit direction in the ball's own frame, and what was read beside it.
    P the ball's points about its own middle, T its triangles, UV its places in the picture img (floats, 0 to 255)"""
    n_ = C["placesASide"]; W = np.array([[(a + 1 / 3) / n_, (b + 1 / 3) / n_, 1 - (a + b + 2 / 3) / n_] for a in range(n_) for b in range(n_ - a)])
    nrm = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(nrm, axis=1) / 2; nrm = unit(nrm)
    pos = np.einsum("sk,tkd->tsd", W, P[T]).reshape(-1, 3); d = unit(pos)
    # a place counts by the room it takes as seen from the ball's middle (its area turned to that line of sight, over its distance squared): the disc's near-upright wall, which a look from in front sees edge on, counts as that look sees it
    wt = np.repeat(area / len(W), len(W)) * np.abs((np.repeat(nrm, len(W), axis=0) * d).sum(1)) / np.maximum((pos * pos).sum(1), 1e-20)
    li = between(img, np.einsum("sk,tkd->tsd", W, UV[T]).reshape(-1, 2)) @ LUM
    wm = float(np.median(li[li > C["lightOver"]])); dm = float(np.median(li[li < C["darkUnder"]])); dark = li < 0.5 * (wm + dm)
    m = np.array([0.0, 0.0, 1.0]); cosw = np.cos(np.radians(C["withinDeg"]))
    for _ in range(C["rounds"]):
        k = dark & (d @ m >= cosw); m = unit((d[k] * wt[k][:, None]).sum(0))
    k = dark & (d @ m >= cosw); dk = d[k]
    yaw = np.degrees(np.arctan2(dk[:, 0], dk[:, 2])); pit = np.degrees(np.arcsin(np.clip(dk[:, 1], -1, 1)))
    near, _ = cKDTree(d[~dark]).query(dk); e = dk[near < np.radians(C["rimWithinDeg"])]; e_all = len(e); ax = m; alpha = float("nan")
    if len(e) >= 8:
        for _ in range(C["rimRounds"]):
            n = np.linalg.lstsq(e, np.ones(len(e)), rcond=None)[0]; ax = unit(n); alpha = float(np.degrees(np.arccos(np.clip(1 / np.linalg.norm(n), -1, 1))))
            keep = np.abs(np.degrees(np.arccos(np.clip(e @ ax, -1, 1))) - alpha) <= C["rimOffMostDeg"]
            if keep.all() or keep.sum() < 8:
                break
            e = e[keep]
    ang = lambda v: {"toHisLeft": round(float(np.degrees(np.arctan2(v[0], v[2]))), 2), "up": round(float(np.degrees(np.arcsin(np.clip(v[1], -1, 1)))), 2)}
    solid = float(wt[k].sum() / (wt.sum() or 1))
    return m, {"placesRead": int(len(d)), "darkPlaces": int(k.sum()), "lightAndDarkMiddleOf255": [round(wm, 1), round(dm, 1)],
               "darkMiddleOffTheBallsOwnForwardDeg": round(float(np.degrees(np.arccos(np.clip(m[2], -1, 1)))), 2), "darkMiddleOnTheBallDeg": ang(m),
               "noBar": {"darksBoxMiddleOnTheBallDeg": {"toHisLeft": round(float(0.5 * (yaw.min() + yaw.max())), 2), "up": round(float(0.5 * (pit.min() + pit.max())), 2)},
                         "darksBoxDeg": {"toHisLeft": [round(float(yaw.min()), 2), round(float(yaw.max()), 2)], "up": [round(float(pit.min()), 2), round(float(pit.max()), 2)]},
                         "rimCirclesAxisOnTheBallDeg": ang(ax), "rimCirclesHalfAngleDeg": round(alpha, 2), "rimPlaces": int(len(e)), "rimPlacesBeforeAnyWentOut": int(e_all),
                         "darksShareOfTheRoomSeenFromTheBallsMiddle": round(solid, 4)}}


if __name__ == "__main__":
    from PIL import Image
    sys.path.insert(0, here)
    import mouth_read as mr
    folder, out, commit, changes = sys.argv[1:5]; rows = {}; files = {}; not_met = []; bar = C["bar"]["offMostDeg"]
    for tier in ("film", "rough"):
        p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; j = g["json"]
        files[tier] = {"blob": subprocess.check_output(["git", "hash-object", p]).decode().strip(), "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
        for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
            nd = g[nm]["node"]; pr = j["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]
            tex = j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]; bv = j["bufferViews"][j["images"][j["textures"][tex["index"]]["source"]]["bufferView"]]; o = bv.get("byteOffset", 0)
            img = np.asarray(Image.open(io.BytesIO(binb[o:o + bv["byteLength"]])).convert("RGB"), float)
            m, r = dark_middle(g[nm]["P"], g[nm]["T"], g["acc"](at["TEXCOORD_0"]).astype(float), img)
            r["restTurnXYZW"] = [round(float(x), 6) for x in nd.get("rotation", [0, 0, 0, 1])]; r["bar"] = bar; r["met"] = bool(r["darkMiddleOffTheBallsOwnForwardDeg"] <= bar)
            rows.setdefault(side, {})[tier] = r
            print("%-5s %-5s dark middle %.2f degrees off the ball's own forward (to his left %+.2f, up %+.2f), bar %.2f: %s; beside: box middle %+.2f, %+.2f; rim circle %+.2f, %+.2f on %d places, half angle %.2f" % (
                side, tier, r["darkMiddleOffTheBallsOwnForwardDeg"], r["darkMiddleOnTheBallDeg"]["toHisLeft"], r["darkMiddleOnTheBallDeg"]["up"], bar, "met" if r["met"] else "NOT MET",
                r["noBar"]["darksBoxMiddleOnTheBallDeg"]["toHisLeft"], r["noBar"]["darksBoxMiddleOnTheBallDeg"]["up"], r["noBar"]["rimCirclesAxisOnTheBallDeg"]["toHisLeft"], r["noBar"]["rimCirclesAxisOnTheBallDeg"]["up"],
                r["noBar"]["rimPlaces"], r["noBar"]["rimCirclesHalfAngleDeg"]))
            if not r["met"]:
                not_met.append("%s eye, %s: the dark middle stands %.2f degrees off the ball's own forward (to his left %+.2f, up %+.2f), bar %.2f" % (side, tier, r["darkMiddleOffTheBallsOwnForwardDeg"], r["darkMiddleOnTheBallDeg"]["toHisLeft"], r["darkMiddleOnTheBallDeg"]["up"], bar))
    json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "+%s changes" % changes, "headMirrored": False, "files": files,
               "read": {k: C[k] for k in ("placesASide", "lightOver", "darkUnder", "withinDeg", "rounds", "rimWithinDeg", "rimRounds", "rimOffMostDeg")}, "bar": C["bar"], "barNote": C["barNote"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
    print("NOT MET: " + "; ".join(not_met) if not_met else "all met"); sys.exit(1 if not_met else 0)
