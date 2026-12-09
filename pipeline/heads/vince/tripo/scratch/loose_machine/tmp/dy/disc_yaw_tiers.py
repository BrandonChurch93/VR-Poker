#!/usr/bin/env python3
"""disc_yaw_tiers.py <folder with a pair> <out json> <commit> <changes>

Where each ball's painted disc stands on film and on rough, read on the files (lead's B2324 (3)): disc_yaw_tiers.json
says what is read and holds the bar. Exit 0 met, 1 not met."""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.environ.get("TRIPO_DIR", here))
import mouth_read as mr

C = json.load(open(os.path.join(here, "disc_yaw_tiers.json"))); folder, out, commit, changes = sys.argv[1:5]
LUM = np.array([0.2126, 0.7152, 0.0722]); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def between(img, uv):
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1)
    fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def turn(q, v):
    x, y, z, w = q; R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    return R @ v


n_ = C["placesASide"]; W = np.array([[(a + 1 / 3) / n_, (b + 1 / 3) / n_, 1 - (a + b + 2 / 3) / n_] for a in range(n_) for b in range(n_ - a)])
rows = {}; files = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; j = g["json"]
    files[tier] = {"blob": subprocess.check_output(["git", "hash-object", p]).decode().strip(), "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        nd = g[nm]["node"]; pr = j["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]
        tex = j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]; bv = j["bufferViews"][j["images"][j["textures"][tex["index"]]["source"]]["bufferView"]]; o = bv.get("byteOffset", 0)
        img = np.asarray(Image.open(io.BytesIO(binb[o:o + bv["byteLength"]])).convert("RGB"), float)
        P, T = g[nm]["P"], g[nm]["T"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float)
        pos = np.einsum("sk,tkd->tsd", W, P[T]).reshape(-1, 3); col = between(img, np.einsum("sk,tkd->tsd", W, UV[T]).reshape(-1, 2)); d = unit(pos); li = col @ LUM
        wm = float(np.median(li[li > C["lightOver"]])); dm = float(np.median(li[li < C["darkUnder"]])); dark = li < 0.5 * (wm + dm)
        near, _ = cKDTree(d[~dark]).query(d[dark]); e = d[dark][near < np.radians(C["rimWithinDeg"])]; e_all = len(e)
        for _ in range(C["rimRounds"]):
            n = np.linalg.lstsq(e, np.ones(len(e)), rcond=None)[0]; ax = unit(n); alpha = float(np.degrees(np.arccos(1 / np.linalg.norm(n))))
            keep = np.abs(np.degrees(np.arccos(np.clip(e @ ax, -1, 1))) - alpha) <= C["rimOffMostDeg"]
            if keep.all():
                break
            e = e[keep]
        q = [float(x) for x in nd.get("rotation", [0, 0, 0, 1])]; h = turn(q, ax); z = turn(q, np.array([0.0, 0.0, 1.0]))
        ang = lambda v: {"yawToHisLeft": round(float(np.degrees(np.arctan2(v[0], v[2]))), 2), "pitchUp": round(float(np.degrees(np.arcsin(v[1]))), 2)}
        rows.setdefault(side, {})[tier] = {"picturePx": [int(img.shape[1]), int(img.shape[0])], "ballsPoints": int(len(P)), "ballsTriangles": int(len(T)), "placesRead": int(len(d)), "rimPlaces": int(len(e)), "rimPlacesBeforeAnyWentOut": int(e_all),
                                           "restTurnXYZW": [round(x, 6) for x in q], "theBallsOwnForwardInTheHeadDeg": ang(z), "paintedDiscsMiddleOnTheBallDeg": ang(ax), "paintedDiscsMiddleInTheHeadDeg": ang(h),
                                           "paintedDiscsMiddleOffTheBallsOwnForwardDeg": round(float(np.degrees(np.arccos(np.clip(ax[2], -1, 1)))), 2), "paintedDiscsHalfAngleDeg": round(alpha, 2)}

bar = C["bar"]["yawWithinDeg"]; not_met = []
for side in ("left", "right"):
    f, r = rows[side]["film"]["paintedDiscsMiddleInTheHeadDeg"], rows[side]["rough"]["paintedDiscsMiddleInTheHeadDeg"]
    dy = round(r["yawToHisLeft"] - f["yawToHisLeft"], 2); dp = round(r["pitchUp"] - f["pitchUp"], 2)
    rows[side]["roughLessFilm"] = {"yawToHisLeftDeg": dy, "pitchUpDeg": dp, "barYawWithinDeg": bar, "met": bool(abs(dy) <= bar)}
    print("%-5s film yaw %+.2f pitch %+.2f (disc %.2f off the ball's forward, half angle %.2f); rough yaw %+.2f pitch %+.2f (%.2f off, half angle %.2f); rough less film: yaw %+.2f (bar within %.1f), pitch %+.2f (no bar)" % (
        side, f["yawToHisLeft"], f["pitchUp"], rows[side]["film"]["paintedDiscsMiddleOffTheBallsOwnForwardDeg"], rows[side]["film"]["paintedDiscsHalfAngleDeg"], r["yawToHisLeft"], r["pitchUp"],
        rows[side]["rough"]["paintedDiscsMiddleOffTheBallsOwnForwardDeg"], rows[side]["rough"]["paintedDiscsHalfAngleDeg"], dy, bar, dp))
    if abs(dy) > bar:
        not_met.append("%s eye: rough's painted disc stands %+.2f degrees of yaw from film's (to his left is +), bar within %.1f" % (side, dy, bar))
json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "+%s changes" % changes, "headMirrored": False, "files": files, "bar": C["bar"], "barNote": C["barNote"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
print("NOT MET: " + "; ".join(not_met) if not_met else "all met"); sys.exit(1 if not_met else 0)
