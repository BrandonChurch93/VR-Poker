#!/usr/bin/env python3
"""disc_step.py <folder with a pair> <his file> <out json> <commit> <changes>

The straight step across each ball's painted disc where his lid's edge stood (lead's B2300 (3) (a)): disc_step.json
says what is read and holds the bar. His file is read where it lies; it is not written and not copied into the tree.
Exit 0 met, 1 not met."""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import mouth_read as mr

C = json.load(open(os.path.join(here, "disc_step.json"))); K = json.load(open(os.path.join(here, "tripo.json"))); folder, src, out, commit, changes = sys.argv[1:6]
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def between(img, uv):
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1)
    fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def rot(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def weights(n_):
    return np.array([[(a + 1 / 3) / n_, (b + 1 / 3) / n_, 1 - (a + b + 2 / 3) / n_] for a in range(n_) for b in range(n_ - a)])


def places(P, T, UV, img, W):
    return np.einsum("sk,tkd->tsd", W, P[T]).reshape(-1, 3), between(img, np.einsum("sk,tkd->tsd", W, UV[T]).reshape(-1, 2))


def apart(tree, d):
    """the angle, degrees, from each direction to the nearest of the tree's"""
    return np.degrees(2 * np.arcsin(np.clip(tree.query(d)[0] / 2, 0, 1)))


# ---- his file
assert sha(src) == K["sha256"], "not the file Brandon sent"
f = open(src, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell(); f.close()
mm = np.memmap(src, dtype=np.uint8, mode="r", offset=off)


def acc(i, dt, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)


pr = J["meshes"][0]["primitives"][0]; M0 = J["materials"][0]; bv = J["bufferViews"][J["images"][J["textures"][M0["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
HIS_PIC = np.asarray(Image.open(io.BytesIO(mm[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]].tobytes())).convert("RGB"), float)
I0 = acc(pr["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64); kind_t = np.load(os.path.join(here, K["fit"]["kinds"]["file"]))["kind"]
assert len(kind_t) == len(I0), "the kinds are not this file's triangles"
eye_t = I0[kind_t == 5]; used = np.unique(eye_t); re = -np.ones(int(used.max()) + 1, dtype=np.int64); re[used] = np.arange(len(used)); eye_t = re[eye_t]
F = K["frame"]; s = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
EP = (acc(pr["attributes"]["POSITION"], "<f4", 3)[used].astype(np.float64) - origin) * s; EUV = acc(pr["attributes"]["TEXCOORD_0"], "<f4", 2)[used].astype(np.float64)

FH = json.load(open(os.path.join(folder, "fit_head.json"))); bar = C["bar"]["eachChannelInEachStretchWithin"]; NB = C["thirds"]; rows = {}; files = {}; not_met = []
r1 = lambda v: [round(float(x), 1) for x in v]
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; j = g["json"]
    files[tier] = {"blob": subprocess.check_output(["git", "hash-object", p]).decode().strip(), "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    for side, nm, sgn in (("left", "eyeball_L", 1), ("right", "eyeball_R", -1)):
        nd = g[nm]["node"]; prm = j["meshes"][nd["mesh"]]["primitives"][0]
        tex = j["materials"][prm["material"]]["pbrMetallicRoughness"]["baseColorTexture"]; bvv = j["bufferViews"][j["images"][j["textures"][tex["index"]]["source"]]["bufferView"]]; o = bvv.get("byteOffset", 0)
        img = np.asarray(Image.open(io.BytesIO(binb[o:o + bvv["byteLength"]])).convert("RGB"), float)
        P, T = g[nm]["P"], g[nm]["T"]; UV = g["acc"](prm["attributes"]["TEXCOORD_0"]).astype(float)
        front = (unit(P[T])[..., 2] > np.cos(np.radians(C["ballWithinDegOfFront"]))).any(1)
        pos, col = places(P, T[front], UV, img, weights(C["placesASide"]["ball"])); d = unit(pos)
        R = rot([float(x) for x in nd.get("rotation", [0, 0, 0, 1])]); c = np.array(nd["translation"], float)
        T_ = eye_t[np.sign(EP[eye_t[:, 0], 0]) == sgn]; hp, hc = places(EP, T_, EUV, HIS_PIC, weights(C["placesASide"]["his"])); hd = unit(hp - c) @ R      # his painted eye in the ball's own frame
        alpha = float(FH["eyeballs"]["painted"][side]["paintedDiscHalfAngleDeg"]); z = np.array([0.0, 0.0, 1.0])
        rho = np.degrees(np.arccos(np.clip(d @ z, -1, 1))); hrho = np.degrees(np.arccos(np.clip(hd @ z, -1, 1)))
        over = apart(cKDTree(hd), d); unc = over > C["coverWithinDeg"]; ins = rho <= alpha - C["insideRimDeg"]; hin = hrho <= alpha - C["insideRimDeg"]
        fill = unc & ins & (over >= C["fillBandDeg"][0]) & (over <= C["fillBandDeg"][1])
        under = apart(cKDTree(d[unc & (rho <= alpha + C["insideRimDeg"])]), hd); gap = C["hisBandDeg"][1] - C["hisBandDeg"][0]
        hb = hin & (under >= C["hisBandDeg"][0]) & (under <= C["hisBandDeg"][1]); hb2 = hin & (under > C["hisBandDeg"][1]) & (under <= C["hisBandDeg"][1] + gap)
        assert fill.sum() and hb.sum(), (tier, side, "no line across the disc")
        ed = np.linspace(d[fill][:, 0].min(), d[fill][:, 0].max(), NB + 1); st = []
        for b in range(NB):
            mf = fill & (d[:, 0] >= ed[b]) & (d[:, 0] <= ed[b + 1]); mh = hb & (hd[:, 0] >= ed[b]) & (hd[:, 0] <= ed[b + 1]); m2 = hb2 & (hd[:, 0] >= ed[b]) & (hd[:, 0] <= ed[b + 1])
            df = col[mf].mean(0) - hc[mh].mean(0); ok = bool(np.abs(df).max() <= bar)
            st.append({"stretch": b + 1, "fillPlaces": int(mf.sum()), "hisPlaces": int(mh.sum()), "fillRgb": r1(col[mf].mean(0)), "hisRgb": r1(hc[mh].mean(0)), "fillLessHis": r1(df), "most": round(float(np.abs(df).max()), 1), "met": ok,
                       "hisOwnRunOverTheSameGap": r1(hc[mh].mean(0) - hc[m2].mean(0)) if m2.sum() else None})
            if not ok:
                not_met.append("%s, %s eye, stretch %d of %d: the fill over his lid's line stands %s of 255 from his texels under it (bar within %.1f on each channel)" % (tier, side, b + 1, NB, r1(df), bar))
        whole = col[fill].mean(0) - hc[hb].mean(0)
        rows.setdefault(side, {})[tier] = {"picturePx": [int(img.shape[1]), int(img.shape[0])], "paintedDiscHalfAngleDeg": alpha, "ballPlacesRead": int(len(d)), "hisPlacesRead": int(len(hd)), "fillPlaces": int(fill.sum()), "hisPlaces": int(hb.sum()),
                                           "stretches": st, "most": max(x["most"] for x in st), "wholeLineFillLessHis": r1(whole)}
        print("%-5s %-5s most %4.1f of 255 (bar within %.1f); stretches %s; whole line %s" % (tier, side, rows[side][tier]["most"], bar, " ".join(str(x["fillLessHis"]) for x in st), r1(whole)))
json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "+%s changes" % changes, "headMirrored": False, "files": files, "hisFile": {"sha256": K["sha256"], "inTheTree": False},
           "numbers": {k: v for k, v in C.items() if k not in ("what", "bar", "barNote")}, "bar": C["bar"], "barNote": C["barNote"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
print("NOT MET: %d of %d stretches" % (len(not_met), 4 * NB) if not_met else "all met"); sys.exit(1 if not_met else 0)
