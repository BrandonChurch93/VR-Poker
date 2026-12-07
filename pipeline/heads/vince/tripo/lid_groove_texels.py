#!/usr/bin/env python3
"""lid_groove_texels.py <folder with a pair> <his file> <out json> <commit> <changes>

The row of what the pictures hold on the top of the upper lids, at rest (lead's B2172 (3), B2255 (2), (5)): the colour
over his groove above the lids, and the showing triangles whose normal picture is flat;
lid_groove_texels.json says what is read and holds the bar. Reads the two head files and his file itself where it lies
(its places round the eyes in the game head's frame as tripo.json's frame gives it, each place's facing from his own
triangles, its kind from the kinds' file, its colour from his own picture through his own UVs); nothing is drawn, his
file is not written and not copied into the tree. Ends 1 where a bound reading stands over its bar.
"""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_groove_texels.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
folder, src, out, commit, changes = sys.argv[1:6]
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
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


# ---- his surface round the eyes, with his colour at each place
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
g0 = mr.load(os.path.join(folder, "vince-head.film.glb")); balls0 = [np.array(g0[nm]["node"]["translation"], float) for nm in ("eyeball_L", "eyeball_R")]
nearp = np.zeros(len(P0), bool)
for c in balls0:
    nearp |= np.linalg.norm(P0 - c, axis=1) < C["withinM"] + C["hisSurfaceBeyondM"]
tsel = nearp[I0].all(1); It = I0[tsel]; kt = kind_t[tsel]; used = np.unique(It)
Pu, first, inv = np.unique(P0[used], axis=0, return_index=True, return_inverse=True); re = -np.ones(len(P0), dtype=np.int64); re[used] = inv.reshape(-1); Tt = re[It]   # a place his file writes twice (a seam of his pictures) is one place
whole = (Tt[:, 0] != Tt[:, 1]) & (Tt[:, 1] != Tt[:, 2]) & (Tt[:, 0] != Tt[:, 2]); Tt = Tt[whole]; kt = kt[whole]
fn = np.cross(Pu[Tt[:, 1]] - Pu[Tt[:, 0]], Pu[Tt[:, 2]] - Pu[Tt[:, 0]]); N = np.zeros_like(Pu)
for k_ in range(3):
    np.add.at(N, Tt[:, k_], fn)
H = Pu; N = unit(N); kind = np.ones(len(H), dtype=np.int8)
for k_ in (3, 6, 7, 2, 5):                                           # as fit_head.py has it: the later named win where two kinds meet at a place
    kind[np.unique(Tt[kt == k_])] = k_
HC = picture(HIS_PIC, UV0[used[first]])                              # his colour at each place (the first of a seam's two)
tree = cKDTree(H)
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; T = h["T"]; T = T[(h["part"][T] == 0).all(1)]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; j = g["json"]
    pr = j["meshes"][h["node"]["mesh"]]["primitives"][0]; UV = g["acc"](pr["attributes"]["TEXCOORD_0"]).astype(np.float64)
    bv = j["bufferViews"][j["images"][j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
    PIC = np.asarray(Image.open(io.BytesIO(binb[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB"), float)
    bn = j["bufferViews"][j["images"][j["textures"][j["materials"][pr["material"]]["normalTexture"]["index"]]["source"]]["bufferView"]]
    NPIC = np.asarray(Image.open(io.BytesIO(binb[bn.get("byteOffset", 0):bn.get("byteOffset", 0) + bn["byteLength"]])).convert("RGB"), float); FL = C["flat"]
    fa = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); _, wv = np.unique(np.round(P, 6), axis=0, return_inverse=True); wv = wv.reshape(-1)
    vw = np.zeros((int(wv.max()) + 1, 3))
    for k_ in range(3):
        np.add.at(vw, wv[T[:, k_]], fa)
    VN = unit(vw)[wv]; rows[tier] = {"eyes": {}}; bar = (C["bar"][tier] or {}).get("lumOffHisStraightIn"); bar_f = (C["bar"][tier] or {}).get("showingTrianglesWithAFlatNormalPicture")
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        c = np.array(g[nm]["node"]["translation"], float); tm = P[T].mean(1)
        Tn = T[(np.linalg.norm(tm - c, axis=1) < C["withinM"]) & (tm[:, 1] - c[1] > C["aboveM"])]
        A, B, D = P[Tn[:, 0]], P[Tn[:, 1]], P[Tn[:, 2]]
        kk = np.clip(np.ceil(np.maximum.reduce([np.linalg.norm(B - A, axis=1), np.linalg.norm(D - B, axis=1), np.linalg.norm(A - D, axis=1)]) / C["placeEveryM"]), 2, 80).astype(int)
        S, SN, SUV = [], [], []
        for k in np.unique(kk):
            m = kk == k; t = Tn[m]
            for a_ in range(k + 1):
                for b_ in range(k + 1 - a_):
                    w = np.array([1 - (a_ + b_) / k, a_ / k, b_ / k])
                    S.append((P[t] * w[None, :, None]).sum(1)); SN.append((VN[t] * w[None, :, None]).sum(1)); SUV.append((UV[t] * w[None, :, None]).sum(1))
        S = np.vstack(S); SN = unit(np.vstack(SN)); SUV = np.vstack(SUV)
        d, nb = tree.query(S); sd = ((S - H[nb]) * N[nb]).sum(1); skin = (kind[nb] == 1) & (d < C["reachM"])
        over = np.where(skin & (sd > C["overM"]))[0]; on = skin & (np.abs(sd) <= C["onM"])
        hit = -np.ones(len(over), dtype=np.int64); open_ = np.ones(len(over), dtype=bool); deep = np.zeros(len(over))
        for t_ in np.arange(1, int(round(C["deepM"] / C["marchM"])) + 1) * C["marchM"]:
            o_ = np.where(open_)[0]
            if not len(o_):
                break
            q = S[over[o_]] - SN[over[o_]] * t_; _, nq = tree.query(q); at = ((q - H[nq]) * N[nq]).sum(1) <= C["restM"]; sk = at & (kind[nq] == 1)
            hit[o_[sk]] = nq[sk]; deep[o_[sk]] = t_; open_[o_[at]] = False
        ok = hit >= 0; ov = over[ok]
        fileC = picture(PIC, SUV); tone = float((lum(fileC[on]) - lum(HC[nb[on]])).mean()) if on.any() else None
        r = {"placesRead": int(len(S)), "ofThemOnHisSurface": int(on.sum()), "ofThemOverTheGroove": int(len(over)), "ofThoseWithHisSkinStraightIn": int(ok.sum())}
        if ok.any() and tone is not None:
            fc = fileC[ov].mean(0); hn = HC[nb[ov]].mean(0); hs = HC[hit[ok]].mean(0)
            r.update({"deepestStraightInMm": round(float(deep[ok].max() * 1e3), 2), "middleDepthStraightInMm": round(float(np.median(deep[ok]) * 1e3), 2),
                      "theFilesTextureThereRgb": [round(float(x), 1) for x in fc], "hisAtHisNearestPlaceRgb": [round(float(x), 1) for x in hn], "hisStraightInRgb": [round(float(x), 1) for x in hs],
                      "theBuildsToneLum": round(tone, 2), "theFilesLumThere": round(float(lum(fileC[ov]).mean()), 2), "hisLumAtHisNearestPlace": round(float(lum(HC[nb[ov]]).mean()), 2), "hisLumStraightIn": round(float(lum(HC[hit[ok]]).mean()), 2),
                      "hisFacingUpShareAtNearestAndStraightIn": [round(float((N[nb[ov], 1] > 0.3).mean()), 3), round(float((N[hit[ok], 1] > 0.3).mean()), 3)],
                      "lumOffHisNearestPlace": round(float(lum(fileC[ov]).mean() - tone - lum(HC[nb[ov]]).mean()), 2), "lumOffHisStraightIn": round(float(lum(fileC[ov]).mean() - tone - lum(HC[hit[ok]]).mean()), 2)})
            r["bar"] = bar; r["met"] = None if bar is None else bool(abs(r["lumOffHisStraightIn"]) <= bar)
            if r["met"] is False:
                not_met.append("%s %s: the file's lum over the groove lies %+.2f off his straight in, bar %.1f" % (tier, side, r["lumOffHisStraightIn"], bar))
        # the facings: showing triangles whose normal picture is flat
        k6 = 6; fl = np.zeros(len(Tn)); nn = 0
        for a_ in range(k6 + 1):
            for b_ in range(k6 + 1 - a_):
                w = np.array([k6 + 1 - a_ - b_, a_ + 0.5, b_ + 0.5]) / (k6 + 2.0); uv = (UV[Tn] * w[None, :, None]).sum(1); hh_ = NPIC.shape[0]; ww_ = NPIC.shape[1]
                t = NPIC[np.clip((uv[:, 1] * hh_).astype(int), 0, hh_ - 1), np.clip((uv[:, 0] * ww_).astype(int), 0, ww_ - 1)]; nn += 1
                fl += (np.abs(t[:, 0] - 127.5) <= FL["withinOfTheMiddle"]) & (np.abs(t[:, 1] - 127.5) <= FL["withinOfTheMiddle"]) & (t[:, 2] >= FL["blueAtLeast"])
        assert nn == FL["placesInATriangle"]
        mid = P[Tn].mean(1); dm, nm_ = tree.query(mid); sdm = ((mid - H[nm_]) * N[nm_]).sum(1); showing = (kind[nm_] == 1) & (dm < C["reachM"]) & (sdm > -C["behindM"])
        flat_t = showing & (fl / nn >= FL["shareOfATriangle"]); area = np.linalg.norm(np.cross(B - A, D - A), axis=1) / 2 * 1e6
        nmid = unit(VN[Tn].sum(1)); off = np.degrees(np.arccos(np.clip((nmid * N[nm_]).sum(1), -1, 1))); flat_off = flat_t & (off > FL["hisFacingOffDeg"])
        r.update({"trianglesRead": int(len(Tn)), "ofThemShowing": int(showing.sum()), "showingTrianglesWithAFlatNormalPicture": int(flat_t.sum()), "theirAreaMm2": round(float(area[flat_t].sum()), 1), "showingAreaMm2": round(float(area[showing].sum()), 1),
                  "noBar": {"ofThoseWhereHisFacingStandsOverHisFacingOffDegOffTheNets": int(flat_off.sum()), "theirAreaMm2": round(float(area[flat_off].sum()), 1),
                            "middleDegOffHisFacing": {"theFlatOnes": round(float(np.median(off[flat_t])), 2) if flat_t.any() else None, "theOtherShowingOnes": round(float(np.median(off[showing & ~flat_t])), 2)}},
                  "flatBar": bar_f, "flatMet": None if bar_f is None else bool(flat_t.sum() <= bar_f)})
        if r["flatMet"] is False:
            not_met.append("%s %s: %d showing triangles with a flat normal picture (%.1f mm2 of %.1f), bar %d" % (tier, side, flat_t.sum(), area[flat_t].sum(), area[showing].sum(), bar_f))
        rows[tier]["eyes"][side] = r
        print("%-5s %-5s %d places, %d over the groove (%d with his skin straight in, deepest %s mm); lum: the file %s, the build's tone %s, his nearest %s, his straight in %s; off his nearest %s, off his straight in %s (bar %s); showing triangles %d, of them with a flat normal picture %d, %s mm2 (bar %s), of those %d with his facing over %s degrees off the net's (no bar)" % (
            tier, side, r["placesRead"], r["ofThemOverTheGroove"], r["ofThoseWithHisSkinStraightIn"], r.get("deepestStraightInMm"), r.get("theFilesLumThere"), r.get("theBuildsToneLum"), r.get("hisLumAtHisNearestPlace"), r.get("hisLumStraightIn"), r.get("lumOffHisNearestPlace"), r.get("lumOffHisStraightIn"), bar, r["ofThemShowing"], r["showingTrianglesWithAFlatNormalPicture"], r["theirAreaMm2"], bar_f, r["noBar"]["ofThoseWhereHisFacingStandsOverHisFacingOffDegOffTheNets"], FL["hisFacingOffDeg"]))
print("\n".join(not_met) if not_met else "all bound readings met")
json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "+%s changes" % changes, "headMirrored": False,
           "ran": "python3 -B pipeline/heads/vince/tripo/lid_groove_texels.py <folder with the pair> <Brandon's file> <out json> <commit> <changes>",
           "brandonsFile": {"sha256": K["sha256"], "inGit": False}, "pair": blobs, "bar": C["bar"], "barNote": C["barNote"], "flatNote": C["flatNote"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
sys.exit(1 if not_met else 0)
