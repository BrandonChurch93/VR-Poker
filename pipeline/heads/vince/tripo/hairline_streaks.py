#!/usr/bin/env python3
"""hairline_streaks.py <folder with a pair> <his file> <out json> <commit> <changes>

The row of the streaks under the front hairline (lead's B2055, B2361 (5), B2439 (6)); hairline_streaks.json says what
is read and holds the bar. Reads the two head files and his file itself where it lies (its places in the game head's
frame as tripo.json's frame gives it, its kind from the kinds' file, its colour from his own picture through his own
UVs); nothing is drawn, so the tree the heads are drawn on does not move this row. His file is not written and not
copied into the tree. Ends 1 where a bound reading stands over its bar.
"""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "hairline_streaks.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
folder, src, out, commit, changes = sys.argv[1:6]
lum = lambda c: 0.2126 * c[:, 0] + 0.7152 * c[:, 1] + 0.0722 * c[:, 2]
Image.MAX_IMAGE_PIXELS = None


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def picture(img, uv):
    """a picture between its four texels round a UV (v runs down the picture)"""
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1)
    fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


# ---- his surface over the eye line and before the head's middle, with his kind and his colour at each place
assert sha(src) == K["sha256"], "not the file Brandon sent"
f = open(src, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell(); f.close()
mm = np.memmap(src, dtype=np.uint8, mode="r", offset=off)


def acc0(i, dt, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)


pr0 = J["meshes"][0]["primitives"][0]; F = K["frame"]; s_ = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s_])
P0 = (acc0(pr0["attributes"]["POSITION"], "<f4", 3).astype(np.float64) - origin) * s_; I0 = acc0(pr0["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)
UV0 = acc0(pr0["attributes"]["TEXCOORD_0"], "<f4", 2).astype(np.float64)
bvp = J["bufferViews"][J["images"][J["textures"][J["materials"][pr0["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
HIS_PIC = np.asarray(Image.open(io.BytesIO(mm[bvp.get("byteOffset", 0):bvp.get("byteOffset", 0) + bvp["byteLength"]].tobytes())).convert("RGB"), float)
kind_t = np.load(os.path.join(here, K["fit"]["kinds"]["file"]))["kind"]; assert len(kind_t) == len(I0), "the kinds are not this file's triangles"
keep = (P0[:, 1] > C["aboveEyeLineM"] - C["bandM"] - C["reachM"]) & (P0[:, 2] > C["frontOfZM"] - C["bandM"] - C["reachM"])
tsel = keep[I0].all(1); It = I0[tsel]; kt = kind_t[tsel]; used = np.unique(It)
kind = np.ones(len(P0), dtype=np.int8)
for k_ in (3, 6, 7, 2, 5):                                           # as fit_head.py has it: the later named win where two kinds meet at a place
    kind[np.unique(It[kt == k_])] = k_
H = P0[used]; kind = kind[used]; HC = picture(HIS_PIC, UV0[used]); tree = cKDTree(H)
hair_tree = cKDTree(H[kind == 2]); skin_tree = cKDTree(H[kind == 1])
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; T = h["T"]
    blobs[tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; j = g["json"]
    pr = j["meshes"][h["node"]["mesh"]]["primitives"][0]; UV = g["acc"](pr["attributes"]["TEXCOORD_0"]).astype(np.float64)
    bv = j["bufferViews"][j["images"][j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
    PIC = np.asarray(Image.open(io.BytesIO(binb[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB"), float); hh, ww = PIC.shape[:2]
    tm = P[T].mean(1); lo = P[T].min(1); Tn_i = np.where((P[T][:, :, 1].max(1) > C["aboveEyeLineM"]) & (P[T][:, :, 2].max(1) > C["frontOfZM"]))[0]; Tn = T[Tn_i]
    A, B, D = P[Tn[:, 0]], P[Tn[:, 1]], P[Tn[:, 2]]; area = np.linalg.norm(np.cross(B - A, D - A), axis=1) / 2 * 1e6
    kk = np.clip(np.ceil(np.maximum.reduce([np.linalg.norm(B - A, axis=1), np.linalg.norm(D - B, axis=1), np.linalg.norm(A - D, axis=1)]) / C["placeEveryM"]), 2, 160).astype(int)
    S, SUV, ST, SA = [], [], [], []
    for k in np.unique(kk):
        m = np.where(kk == k)[0]; t = Tn[m]; n_in = (k + 1) * (k + 2) // 2
        for a_ in range(k + 1):
            for b_ in range(k + 1 - a_):
                w = np.array([1 - (a_ + b_) / k, a_ / k, b_ / k])
                S.append((P[t] * w[None, :, None]).sum(1)); SUV.append((UV[t] * w[None, :, None]).sum(1)); ST.append(m); SA.append(area[m] / n_in)
    S = np.vstack(S); SUV = np.vstack(SUV); ST = np.concatenate(ST); SA = np.concatenate(SA)
    ok = (S[:, 1] >= C["aboveEyeLineM"]) & (S[:, 2] >= C["frontOfZM"]); S, SUV, ST, SA = S[ok], SUV[ok], ST[ok], SA[ok]
    d, nb = tree.query(S); near = d < C["reachM"]; hp = H[nb]
    dh, _ = hair_tree.query(hp); ds, _ = skin_tree.query(hp)
    under = near & (kind[nb] == 1) & (dh <= C["bandM"]) & (dh >= C["clearM"])               # his skin under his hairline
    inhair = near & (kind[nb] == 2) & (ds <= C["bandM"]) & (ds >= C["clearM"])              # his hair over his hairline
    fileL = lum(picture(PIC, SUV)); hisL = lum(HC[nb]); tone = float(np.median((fileL - hisL)[under])); tone_h = float(np.median((fileL - hisL)[inhair])) if inhair.any() else 0.0
    off_ = fileL - tone - hisL; streak = under & (off_ <= -C["darkBy"]); pale = inhair & (fileL - tone_h - hisL >= C["darkBy"])
    by_t = np.bincount(ST[streak], weights=SA[streak], minlength=len(Tn)); order = np.argsort(-by_t)[:C["trianglesToldMost"]]
    # texels a mm the most and the least way across every triangle read (the two singular values of its unwrapping)
    pp = P[Tn] * 1e3; uu = UV[Tn] * [ww, hh]; e1 = pp[:, 1] - pp[:, 0]; e2 = pp[:, 2] - pp[:, 0]; n_ = np.cross(e1, e2); x_ = e1 / np.maximum(np.linalg.norm(e1, axis=1), 1e-12)[:, None]
    y_ = np.cross(n_ / np.maximum(np.linalg.norm(n_, axis=1), 1e-12)[:, None], x_)
    a2 = np.stack([np.stack([(e1 * x_).sum(1), (e1 * y_).sum(1)], 1), np.stack([(e2 * x_).sum(1), (e2 * y_).sum(1)], 1)], 1); b2 = np.stack([uu[:, 1] - uu[:, 0], uu[:, 2] - uu[:, 0]], 1)
    good = area > 1e-6; sv = np.zeros((len(Tn), 2)); sv[good] = np.linalg.svd(np.linalg.solve(a2[good], b2[good]), compute_uv=False)
    longest = np.maximum.reduce([np.linalg.norm(e1, axis=1), np.linalg.norm(e2, axis=1), np.linalg.norm(pp[:, 2] - pp[:, 1], axis=1)])
    stretched = sv[:, 1] < C["stretchedUnderTexelsAMm"]; in_str = streak & stretched[ST]
    told = [{"triangle": int(Tn_i[i_]), "streakMm2": round(float(by_t[i_]), 2), "areaMm2": round(float(area[i_]), 2), "longestSideMm": round(float(longest[i_]), 2),
             "texelsAMmMostAndLeast": [round(float(sv[i_, 0]), 2), round(float(sv[i_, 1]), 2)], "stretched": bool(stretched[i_]), "middleMm": [round(float(x), 1) for x in pp[i_].mean(0)]} for i_ in order if by_t[i_] > 0]
    bar = (C["bar"] or {}).get(tier)
    r = {"placesRead": int(near.sum()), "underTheHairline": {"places": int(under.sum()), "areaMm2": round(float(SA[under].sum()), 1), "theBuildsToneLum": round(tone, 2)},
         "streakMm2InStretchedTriangles": round(float(SA[in_str].sum()), 2), "stretchedTrianglesWithHalfAMm2OrMore": int(((by_t >= 0.5) & stretched).sum()), "bar": bar, "met": None if bar is None else bool(SA[in_str].sum() <= bar),
         "noBar": {"streakMm2": round(float(SA[streak].sum()), 2), "streakShareOfTheBand": round(float(SA[streak].sum() / max(SA[under].sum(), 1e-9)), 4),
                   "streakMm2InTheOtherTriangles": round(float(SA[streak & ~stretched[ST]].sum()), 2), "otherTrianglesWithHalfAMm2OrMore": int(((by_t >= 0.5) & ~stretched).sum()),
                   "placesBeyondReachOfHisSurfaceMm2": round(float(SA[~near & (dh <= C["bandM"]) & (ds <= C["bandM"])].sum()), 1), "trianglesWithHalfAMm2OrMore": int((by_t >= 0.5).sum()), "trianglesWithAnyStreak": int((by_t > 0).sum()), "theTrianglesWithTheMost": told,
                   "streakMm2ByDarkerThan": {str(v): round(float(SA[under & (off_ <= -v)].sum()), 2) for v in (20, 30, 45, 60)},
                   "streakMm2ByHisRightAndHisLeft": [round(float(SA[streak & (S[:, 0] < 0)].sum()), 2), round(float(SA[streak & (S[:, 0] >= 0)].sum()), 2)],
                   "inHisHair": {"places": int(inhair.sum()), "areaMm2": round(float(SA[inhair].sum()), 1), "theBuildsToneLum": round(tone_h, 2), "paleMm2": round(float(SA[pale].sum()), 2)}}}
    if r["met"] is False:
        not_met.append("%s: %.2f mm2 of streak under the hairline in %d stretched triangles, bar %s" % (tier, r["streakMm2InStretchedTriangles"], r["stretchedTrianglesWithHalfAMm2OrMore"], bar))
    rows[tier] = r
    if os.environ.get("HAIRLINE_STREAKS_DUMP"):                      # a trial's look at where the places lie; nothing of the row
        q_ = near & ((dh <= C["bandM"] * 2) | (ds <= C["bandM"])); np.savez(os.environ["HAIRLINE_STREAKS_DUMP"] + "." + tier + ".npz", S=S[q_].astype(np.float32), under=under[q_], streak=streak[q_], inhair=inhair[q_], pale=pale[q_], off=off_[q_].astype(np.float32), fileL=fileL[q_].astype(np.float32), hisL=hisL[q_].astype(np.float32), kind=kind[nb][q_], dh=dh[q_].astype(np.float32), ds=ds[q_].astype(np.float32), stretched=stretched[ST][q_], tri=Tn_i[ST][q_], least=sv[ST, 1][q_].astype(np.float32))
    print("%-5s %d places under the hairline (%.1f mm2), the build's tone %+.2f; streak in stretched triangles %.2f mm2 in %d of them with 0.5 mm2 or more (bar %s); told beside: all streak %.2f mm2, in the other triangles %.2f mm2 (%d with 0.5 mm2 or more); by darker than 20/30/45/60: %s; his right %s, his left %s; pale in his hair %.2f mm2 of %.1f; beyond reach of his surface %.1f mm2" % (
        tier, r["underTheHairline"]["places"], r["underTheHairline"]["areaMm2"], tone, r["streakMm2InStretchedTriangles"], r["stretchedTrianglesWithHalfAMm2OrMore"], bar, r["noBar"]["streakMm2"], r["noBar"]["streakMm2InTheOtherTriangles"], r["noBar"]["otherTrianglesWithHalfAMm2OrMore"],
        list(r["noBar"]["streakMm2ByDarkerThan"].values()), r["noBar"]["streakMm2ByHisRightAndHisLeft"][0], r["noBar"]["streakMm2ByHisRightAndHisLeft"][1], r["noBar"]["inHisHair"]["paleMm2"], r["noBar"]["inHisHair"]["areaMm2"], r["noBar"]["placesBeyondReachOfHisSurfaceMm2"]))
print("\n".join(not_met) if not_met else ("all bound readings met" if all(v is not None for v in (C["bar"] or {}).values()) else "no bar is set yet: a reading"))
json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "+%s changes" % changes, "headMirrored": False,
           "ran": "python3 -B pipeline/heads/vince/tripo/hairline_streaks.py <folder with the pair> <Brandon's file> <out json> <commit> <changes>",
           "brandonsFile": {"sha256": K["sha256"], "inGit": False}, "pairsBlobs": blobs, "read": {k: C[k] for k in ("placeEveryM", "reachM", "aboveEyeLineM", "frontOfZM", "bandM", "clearM", "darkBy", "stretchedUnderTexelsAMm")},
           "bar": C["bar"], "barNote": C["barNote"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
sys.exit(1 if not_met else 0)
