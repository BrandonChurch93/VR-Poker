#!/usr/bin/env python3
"""disc_ring.py <folder with a pair> <his file> <out json> <commit> <changes> [<out picture .jpg>]

What his file's painted disc holds beside the built balls' pictures on both tiers (lead's B2290 (4) (b)): a reading, no
bar and no mend. disc_ring.json says what is read. For each eye, about the ball's middle of the built film file:
  his file     the texels of his painted eye (the eye kind's triangles of his file, his own colour picture between its
               four texels), by the angle from his painted disc's middle. The middle is found here, not taken from the
               build: the circle of the ball through the dark places that have a light place beside them.
  film, rough  the ball's own picture on the ball's own points, by the angle from the ball's +z.
Each ring of stepDeg holds the middle colour of its places, how many they are, and the colour's spread between its
greatest and least channel (a grey or a black has little; a ring of colour would have much).
The picture, where asked: each eye as its texels stand, flat and unlit, seen down the disc's line from the ball's
middle, his file's beside the two tiers'; the cells carry letters only and the reading says which is which.
His file is read where it lies; it is not written and not copied into the tree.
"""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "disc_ring.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
folder, src, out, commit, changes = sys.argv[1:6]; pic = sys.argv[6] if len(sys.argv) > 6 else None
LUM = np.array([0.2126, 0.7152, 0.0722]); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def between(img, uv):
    """a picture between its four texels round a UV (v runs down the picture)"""
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1)
    fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def weights(n_):
    return np.array([[(a + 1 / 3) / n_, (b + 1 / 3) / n_, 1 - (a + b + 2 / 3) / n_] for a in range(n_) for b in range(n_ - a)])


def places(P, T, UV, img, W):
    """places on each triangle with their colours (0 to 255) and each place's share of its triangle's area"""
    pos = np.einsum("sk,tkd->tsd", W, P[T]).reshape(-1, 3); uv = np.einsum("sk,tkd->tsd", W, UV[T]).reshape(-1, 2)
    area = np.repeat(np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2 / len(W), len(W))
    return pos, between(img, uv), area


def rings(d, col, ax):
    """the middle colour of the places in each ring of stepDeg about ax, and what the run from the disc to the white holds"""
    rho = np.degrees(np.arccos(np.clip(d @ ax, -1, 1))); st = C["stepDeg"]; rows = []
    for b0 in np.arange(0, C["outToDeg"], st):
        m = (rho >= b0) & (rho < b0 + st)
        if m.sum() < C["leastPlacesARing"]:
            rows.append({"fromDeg": round(float(b0), 2), "places": int(m.sum()), "rgb": None}); continue
        c = np.median(col[m], axis=0)
        rows.append({"fromDeg": round(float(b0), 2), "places": int(m.sum()), "rgb": [int(round(x)) for x in c], "spread": int(round(c.max() - c.min())), "light": round(float(c @ LUM), 1)})
    got = [r for r in rows if r["rgb"] is not None]; li = np.array([r["light"] for r in got]); at = np.array([r["fromDeg"] + st / 2 for r in got])
    dark = float(np.median(li[at < C["discInsideDeg"]])); white = float(np.median(li[at > C["whiteBeyondDeg"]]))

    def crosses(share):
        lv = dark + share * (white - dark); i = int(np.where((li[:-1] <= lv) & (li[1:] > lv))[0][-1]) + 1     # the last time the light climbs through it, going out
        return float(at[i - 1] + (lv - li[i - 1]) / (li[i] - li[i - 1]) * (at[i] - at[i - 1]))
    lo, mid, hi = crosses(0.1), crosses(0.5), crosses(0.9); band = [r for r in got if lo <= r["fromDeg"] + st / 2 <= hi]
    most = max(got, key=lambda r: r["spread"]); inside = [r for r in got if r["fromDeg"] + st < lo]; lightest = max(inside, key=lambda r: r["light"]); darkest = min(inside, key=lambda r: r["light"])
    coloured = [r for r in got if r["spread"] >= C["colouredSpreadOver"] and r["light"] > dark + 0.1 * (white - dark) and r["light"] < dark + 0.9 * (white - dark)]
    return rows, {"discsMiddleRgb": got[0]["rgb"], "discsLightOf255": round(dark, 1), "whitesLightOf255": round(white, 1),
                  "whitesRgb": [int(round(x)) for x in np.median(col[rho > C["whiteBeyondDeg"]], axis=0)],
                  "insideTheDisc": {"lightestRing": {"fromDeg": lightest["fromDeg"], "rgb": lightest["rgb"], "spread": lightest["spread"]}, "darkestRing": {"fromDeg": darkest["fromDeg"], "rgb": darkest["rgb"], "spread": darkest["spread"]},
                                    "mostSpread": max(r["spread"] for r in inside)},
                  "rimAtDeg": round(mid, 2), "rimFromTenToNinetyInAHundredDeg": [round(lo, 2), round(hi, 2)], "rimsWidthDeg": round(hi - lo, 2),
                  "ringsInTheRim": [{"fromDeg": r["fromDeg"], "rgb": r["rgb"], "spread": r["spread"]} for r in band],
                  "ringOfMostSpread": {"fromDeg": most["fromDeg"], "rgb": most["rgb"], "spread": most["spread"]},
                  "ringsBetweenDiscAndWhiteWithSpreadOverTheBar": len(coloured), "theirWidthDeg": round(len(coloured) * st, 2)}


def tile(dc, ax, N):
    d, col = dc
    """the places seen down ax from the ball's middle, flat and unlit; a px with no place within its own width is grey"""
    up = unit(np.array([0.0, 1.0, 0.0]) - ax * ax[1]); rt = np.cross(up, ax); S = np.sin(np.radians(C["pictureHalfAngleDeg"]))
    f = d @ ax > 0; xy = np.c_[d[f] @ rt, d[f] @ up] / S; g = (np.arange(N) + 0.5) / N * 2 - 1
    gx, gy = np.meshgrid(g, -g); dist, j = cKDTree(xy).query(np.c_[gx.ravel(), gy.ravel()])
    t = col[f][j].reshape(N, N, 3).copy(); t[(dist > C["pictureEmptyBeyondPx"] / N).reshape(N, N)] = C["pictureEmptyRgb"]
    return t


# ---- the built balls
built = {}; blobs = {}; mids = {}; dense = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; j = g["json"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        nd = g[nm]["node"]; pr = j["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]
        tex = j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]; bv = j["bufferViews"][j["images"][j["textures"][tex["index"]]["source"]]["bufferView"]]; o = bv.get("byteOffset", 0)
        img = np.asarray(Image.open(io.BytesIO(binb[o:o + bv["byteLength"]])).convert("RGB"), float)
        uvb = g["acc"](at["TEXCOORD_0"]).astype(float); pos, col, area = places(g[nm]["P"], g[nm]["T"], uvb, img, weights(C["placesASide"]))
        if pic:
            pp, pc, _ = places(g[nm]["P"], g[nm]["T"], uvb, img, weights(C["picturePlacesASide"]["tier"])); dense[(tier, side)] = (unit(pp), pc)
        built[(tier, side)] = (unit(pos), col, {"picturePx": [int(img.shape[1]), int(img.shape[0])], "ballsPoints": int(len(g[nm]["P"])), "ballsTriangles": int(len(g[nm]["T"])),
                                                  "ballsRadiusMm": round(float(np.median(np.linalg.norm(g[nm]["P"], axis=1))) * 1e3, 2), "restTurnXYZW": [round(float(x), 6) for x in nd.get("rotation", [0, 0, 0, 1])]})
        mids.setdefault(side, {})[tier] = np.array(nd["translation"], float)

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
P0 = acc(pr["attributes"]["POSITION"], "<f4", 3); UV0 = acc(pr["attributes"]["TEXCOORD_0"], "<f4", 2)
EP = (P0[used].astype(np.float64) - origin) * s; EUV = UV0[used].astype(np.float64)
texel_mm = None

rows = {}; tiles = {}; FH = json.load(open(os.path.join(folder, "fit_head.json")))
for side, sgn in (("left", 1), ("right", -1)):
    c = mids[side]["film"]; T_ = eye_t[np.sign(EP[eye_t[:, 0], 0]) == sgn]
    pos, col, area = places(EP, T_, EUV, HIS_PIC, weights(C["placesASide"])); d = unit(pos - c); li = col @ LUM
    wm = float(np.median(li[li > C["lightOver"]])); dm = float(np.median(li[li < C["darkUnder"]])); dark = li < 0.5 * (wm + dm)
    near, _ = cKDTree(d[~dark]).query(d[dark]); e = d[dark][near < np.radians(C["rimWithinDeg"])]
    e_all = len(e)
    for _ in range(C["rimRounds"]):                                    # his lid's edge across the disc is no rim: places off the circle by rimOffMostDeg go, and the circle is laid again
        n = np.linalg.lstsq(e, np.ones(len(e)), rcond=None)[0]; ax = unit(n); alpha = float(np.degrees(np.arccos(1 / np.linalg.norm(n))))
        offc = np.degrees(np.arccos(np.clip(e @ ax, -1, 1))) - alpha; keep = np.abs(offc) <= C["rimOffMostDeg"]
        if keep.all():
            break
        e = e[keep]
    offc = np.degrees(np.arccos(np.clip(e @ ax, -1, 1))) - alpha
    rb_ = FH["eyeballs"]["painted"][side]["paintedDiscMiddleFromTheBallsFrontDeg"]; u_, l_ = np.radians(rb_["up"]), np.radians(rb_["toHisLeft"]); ax_b = np.array([np.cos(u_) * np.sin(l_), np.sin(u_), np.cos(u_) * np.cos(l_)])
    # a texel's size on his surface here: the triangles' area on his surface against their area in his picture
    uvpx = EUV[T_] * np.array([HIS_PIC.shape[1], HIS_PIC.shape[0]]); u1_ = uvpx[:, 1] - uvpx[:, 0]; u2_ = uvpx[:, 2] - uvpx[:, 0]; a_px = np.abs(u1_[:, 0] * u2_[:, 1] - u1_[:, 1] * u2_[:, 0]) / 2
    a_m = np.linalg.norm(np.cross(EP[T_[:, 1]] - EP[T_[:, 0]], EP[T_[:, 2]] - EP[T_[:, 0]]), axis=1) / 2
    rr, summ = rings(d, col, ax)
    # the same read only under the disc's middle, where no lid stands over his painted eye
    upv = unit(np.array([0.0, 1.0, 0.0]) - ax * ax[1]); rt = np.cross(upv, ax); ang = np.degrees(np.arctan2(d @ rt, -(d @ upv))); low = np.abs(ang) < C["underSectorDeg"]
    rr_low, summ_low = rings(d[low], col[low], ax)
    rows[side] = {"hisFile": {"eyeKindsTriangles": int(len(T_)), "placesRead": int(len(d)), "placesFromTheBallsMiddleMm": {"middle": round(float(np.median(np.linalg.norm(pos - c, axis=1))) * 1e3, 2)},
                              "texelsAMm": round(float(np.sqrt(a_px.sum() / a_m.sum())) / 1e3, 2), "hisPicturePx": [int(HIS_PIC.shape[1]), int(HIS_PIC.shape[0])],
                              "paintedDiscsMiddleFromTheBallsFrontDeg": {"up": round(float(np.degrees(np.arcsin(ax[1]))), 2), "toHisLeft": round(float(np.degrees(np.arctan2(ax[0], ax[2]))), 2)},
                              "paintedDiscsHalfAngleDeg": round(alpha, 2), "rimPlaces": int(len(e)), "rimPlacesBeforeTheLidsEdgeWentOut": int(e_all),
                              "middleOffTheBuildsOwnReadingDeg": round(float(np.degrees(np.arccos(np.clip(ax @ ax_b, -1, 1)))), 2), "theBuildsOwnReading": FH["eyeballs"]["painted"][side]["paintedDiscMiddleFromTheBallsFrontDeg"] | {"halfAngleDeg": FH["eyeballs"]["painted"][side]["paintedDiscHalfAngleDeg"]}, "rimOffTheCircleDegRms": round(float(np.sqrt((offc ** 2).mean())), 2),
                              "allRound": summ, "underTheMiddleOnly": summ_low, "rings": rr, "ringsUnderTheMiddleOnly": rr_low}}
    if pic:
        pp, pc, _ = places(EP, T_, EUV, HIS_PIC, weights(C["picturePlacesASide"]["his"])); tiles[(side, "his")] = tile((unit(pp - c), pc), ax, C["picturePx"])
    for tier in ("film", "rough"):
        db, cb, meta = built[(tier, side)]; z = np.array([0.0, 0.0, 1.0]); rb, sb = rings(db, cb, z)
        rows[side][tier] = dict(meta, allRound=sb, rings=rb, ballsMiddleFromFilmsMm=round(float(np.linalg.norm(mids[side][tier] - c)) * 1e3, 3))
        if pic:
            tiles[(side, tier)] = tile(dense[(tier, side)], z, C["picturePx"])

mm_a_deg = float(np.radians(1) * np.median([built[("film", s_)][2]["ballsRadiusMm"] for s_ in ("left", "right")]))
cells = {}
if pic:
    N = C["picturePx"]; gap = 8; sheet = Image.new("RGB", (3 * N + 2 * gap, 2 * N + gap), (255, 255, 255)); dr = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    except OSError:
        font = ImageFont.load_default()
    for r, side in enumerate(("right", "left")):
        for q, kind in enumerate(("his", "film", "rough")):
            L = "ABCDEF"[r * 3 + q]; x, y = q * (N + gap), r * (N + gap)
            sheet.paste(Image.fromarray(np.clip(tiles[(side, kind)] + 0.5, 0, 255).astype(np.uint8)), (x, y)); dr.rectangle([x + 4, y + 4, x + 40, y + 32], fill=(255, 255, 255)); dr.text((x + 12, y + 5), L, fill=(0, 0, 0), font=font)
            cells[L] = {"eye": "his " + side, "what": {"his": "his file's painted eye, his own texels", "film": "the pair's film ball, its own picture", "rough": "the pair's rough ball, its own picture"}[kind]}
    sheet.save(pic, quality=90, subsampling=0)
doc = {"what": C["what"], "commit": commit, "changes": "zero +changes" if int(changes) == 0 else "+%d changes" % int(changes), "headMirrored": False, "pair": blobs, "hisFile": {"sha256": sha(src), "inTheTree": False},
       "numbers": {k: C[k] for k in C if k not in ("what",)}, "mmADegOnTheBall": round(mm_a_deg, 3), "rows": rows}
if pic:
    doc["picture"] = {"file": pic, "cells": cells, "how": "each cell %d px, %g degrees from the disc's line to the cell's edge, seen down the disc's line from the ball's middle, flat and unlit; grey %s where his file has no painted eye (his lids stand there)" % (C["picturePx"], C["pictureHalfAngleDeg"], C["pictureEmptyRgb"])}
json.dump(doc, open(out, "w"), indent=1); open(out, "a").write("\n")
for side in ("left", "right"):
    for k_, v in (("his file", rows[side]["hisFile"]["allRound"]), ("his file under the middle", rows[side]["hisFile"]["underTheMiddleOnly"]), ("film", rows[side]["film"]["allRound"]), ("rough", rows[side]["rough"]["allRound"])):
        print("%-5s %-25s disc %s white %s rim at %.2f deg, 10 to 90 in a hundred over %.2f deg (%.2f mm); most spread %d at %.1f deg %s; rings with spread over the bar %d" % (
            side, k_, v["discsMiddleRgb"], v["whitesRgb"], v["rimAtDeg"], v["rimsWidthDeg"], v["rimsWidthDeg"] * mm_a_deg, v["ringOfMostSpread"]["spread"], v["ringOfMostSpread"]["fromDeg"], v["ringOfMostSpread"]["rgb"], v["ringsBetweenDiscAndWhiteWithSpreadOverTheBar"]))
