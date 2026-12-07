#!/usr/bin/env python3
"""disc_shown.py <folder with a pair> <his file> <out json> <commit> <changes>

The files-only row of how much of each ball's painted disc the head shows with no look and no shape, against how much
his surface would show of the same disc (lead's B2578 (2)); disc_shown.json says what is read and holds the lenses and
the bar. Reads the two head files and his file itself where it lies; nothing is drawn, his file is not written and not
copied into the tree. Ends 1 where a bound reading stands under its bar.
"""
import hashlib, io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "disc_shown.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
folder, src, out, commit, changes = sys.argv[1:6]; PX = C["px"]
Image.MAX_IMAGE_PIXELS = None


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def px_of(P, lens):
    """places of the head's axes in the still's px and their distance from the lens"""
    HC = np.array(lens["headToClip"], float).reshape(4, 4); q = np.hstack([P, np.ones((len(P), 1))]) @ HC.T
    return (q[:, 0] / q[:, 3] + 1) / 2 * PX, (1 - q[:, 1] / q[:, 3]) / 2 * PX, np.linalg.norm(P - np.array(lens["lensInTheHeadsAxes"], float), axis=1)


def laid(P, T, lens, box, far, extra=None):
    """places every placeEveryM over the triangles that reach the box of px and have a corner nearer the lens than far: (x, y, distance, triangle's number, extra blended)"""
    x, y, dd = px_of(P, lens); m = 60
    inb = (x > box[0] - m) & (x < box[2] + m) & (y > box[1] - m) & (y < box[3] + m); ti = np.nonzero(inb[T].any(1) & (dd[T].min(1) < far))[0]
    if not len(ti):
        return np.zeros(0), np.zeros(0), np.zeros(0), np.zeros(0, np.int64), None
    A, B, D = P[T[ti, 0]], P[T[ti, 1]], P[T[ti, 2]]
    kk = np.clip(np.ceil(np.maximum.reduce([np.linalg.norm(B - A, axis=1), np.linalg.norm(D - B, axis=1), np.linalg.norm(A - D, axis=1)]) / C["placeEveryM"]), 1, 400).astype(int)
    S, SI, SX = [], [], []
    for k in np.unique(kk):
        mk = kk == k; t = T[ti[mk]]; a_, b_ = np.meshgrid(np.arange(k + 1), np.arange(k + 1), indexing="ij"); ok = a_ + b_ <= k; a_ = a_[ok] / k; b_ = b_[ok] / k
        W = np.stack([1 - a_ - b_, a_, b_], 1)                                   # (places a triangle, 3)
        S.append(np.einsum("pc,tcd->tpd", W, P[t]).reshape(-1, 3)); SI.append(np.repeat(ti[mk], len(W)))
        if extra is not None:
            SX.append(np.einsum("pc,tcd->tpd", W, extra[t]).reshape(-1, extra.shape[1]))
    S = np.vstack(S); x, y, d = px_of(S, lens)
    return x, y, d, np.concatenate(SI), (np.vstack(SX) if extra is not None else None)


def nearest(layers, box):
    """per px of the box: the label and the distance of the place nearest the lens; layers: (x, y, distance, labels)"""
    w = box[2] - box[0]; h = box[3] - box[1]; X = np.concatenate([l[0] for l in layers]); Y = np.concatenate([l[1] for l in layers]); Dd = np.concatenate([l[2] for l in layers]); L = np.concatenate([l[3] for l in layers])
    xi = np.floor(X).astype(np.int64) - box[0]; yi = np.floor(Y).astype(np.int64) - box[1]; ok = (xi >= 0) & (xi < w) & (yi >= 0) & (yi < h); idx = np.nonzero(ok)[0]
    flat = yi[idx] * w + xi[idx]; o = np.lexsort((Dd[idx], flat)); flat = flat[o]; idx = idx[o]; first = np.ones(len(flat), bool); first[1:] = flat[1:] != flat[:-1]
    lab = np.zeros(w * h, np.int64); dist = np.full(w * h, np.inf); lab[flat[first]] = L[idx[first]]; dist[flat[first]] = Dd[idx[first]]
    return lab.reshape(h, w), dist.reshape(h, w)


def picture(img, uv):
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


# ---- his surface, whole, in the head's frame; his eye's own triangles (kind 5) set apart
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
HIS_HIDES = I0[kind_t != 5]; HIS_EYE = I0[kind_t == 5]

DISC, WHITE, HIS = 1, 2, 3
PARTS = ["the upper lid", "the lower lid", "the inner corner", "the nose's bridge", "another part of the skin", "hair or brow", "another part of the head"]
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; T = h["T"]; part = h["part"]; j = g["json"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    raw = open(p, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; binb = raw[20 + n0 + 8:]; pn = j["nodes"][[n.get("name") for n in j["nodes"]].index("head")]["extras"]["partNumbers"]
    tpart = part[T[:, 0]]; rows[tier] = {}
    for side, nm, blink in (("left", "eyeball_L", "eyeBlinkLeft"), ("right", "eyeball_R", "eyeBlinkRight")):
        b = g[nm]; c = np.array(b["node"]["translation"], float); BP = b["P"] @ quat(b["node"].get("rotation", [0, 0, 0, 1])).T + c; BT = b["T"]
        prb = j["meshes"][b["node"]["mesh"]]["primitives"][0]; BUV = g["acc"](prb["attributes"]["TEXCOORD_0"]).astype(np.float64)
        bv = j["bufferViews"][j["images"][j["textures"][j["materials"][prb["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
        EPIC = np.asarray(Image.open(io.BytesIO(binb[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB"), float)
        # the parts of the head's skin that can hide the disc, each triangle named once
        dB = g["acc"](h["targets"][h["names"].index(blink)]["POSITION"]).astype(np.float64); tm = P[T].mean(1); down = dB[T][:, :, 1].mean(1)
        upper = (tpart == pn["skin"]) & (down <= -C["upperLidBlinkDownM"]) & (np.linalg.norm(tm - c, axis=1) < C["lidWithinM"])
        ends = P[np.unique(T[upper])]; inner = ends[np.argmin(np.abs(ends[:, 0]))]                         # the upper lid's end at the nose
        med = np.abs(inner[0]) - np.abs(tm[:, 0]); cls = np.full(len(T), 6, np.int64); sk = tpart == pn["skin"]
        cls[sk] = 4; cls[sk & (tm[:, 1] < c[1])] = 1; cls[sk & (np.linalg.norm(tm - inner, axis=1) <= C["innerCornerWithinM"])] = 2; cls[sk & (med > C["bridgeBeyondTheCornerM"])] = 3; cls[upper] = 0
        cls[(tpart == pn["hair"]) | (tpart == pn["brow"])] = 5
        for tick, lens in C["lenses"].items():
            bx, by, _ = px_of(BP, lens); box = [int(np.floor(bx.min())) - 4, int(np.floor(by.min())) - 4, int(np.ceil(bx.max())) + 4, int(np.ceil(by.max())) + 4]
            far = float(np.linalg.norm(c - np.array(lens["lensInTheHeadsAxes"], float))) + 0.028      # nothing farther than the ball's far side hides its disc
            x, y, d, ti, uv = laid(BP, BT, lens, box, far, BUV); col = picture(EPIC, uv); dark = (0.2126 * col[:, 0] + 0.7152 * col[:, 1] + 0.0722 * col[:, 2]) < C["darkUnderLumaOf255"]
            ball = (x, y, d, np.where(dark, DISC, WHITE))
            alone, dist0 = nearest([ball], box); disc0 = alone == DISC
            hx, hy, hd, hti, _ = laid(P, T, lens, box, far); mine, _ = nearest([ball, (hx, hy, hd, 10 + cls[hti])], box)
            sx, sy, sd, _, _ = laid(P0, HIS_HIDES, lens, box, far); his, _ = nearest([ball, (sx, sy, sd, np.full(len(sx), HIS))], box)
            ex, ey, ed, _, euv = laid(P0, HIS_EYE, lens, box, far, UV0); _, diste = nearest([(ex, ey, ed, np.full(len(ex), HIS))], box)
            # his own painted disc as his own surface shows it: his eye triangles' places whose colour in his own picture is under the same luma
            hc = picture(HIS_PIC, euv); hdark = (0.2126 * hc[:, 0] + 0.7152 * hc[:, 1] + 0.0722 * hc[:, 2]) < C["darkUnderLumaOf255"]
            own, _ = nearest([(sx, sy, sd, np.full(len(sx), HIS)), (ex, ey, ed, np.where(hdark, DISC, WHITE))], box); own_d = own == DISC; oy, ox = np.nonzero(own_d)
            m_shows = mine == DISC; h_shows = his == DISC; both = m_shows & h_shows; lost = h_shows & ~m_shows
            by_part = {PARTS[k]: int((mine[lost] == 10 + k).sum()) for k in range(len(PARTS)) if (mine[lost] == 10 + k).any()}
            if (lost & (mine == WHITE)).any():
                by_part["the ball's own white (the disc's edge at another px)"] = int((lost & (mine == WHITE)).sum())
            deep = dist0[disc0 & np.isfinite(diste)] - diste[disc0 & np.isfinite(diste)]
            # the ball's depth: the same count with the ball's places brought toward the lens by the middle depth its disc stands behind his eye's own surface
            fwd = float(np.median(deep)) if len(deep) else 0.0
            mine2, _ = nearest([(x, y, d - fwd, ball[3]), (hx, hy, hd, 10 + cls[hti])], box); m2 = mine2 == DISC; my, mx = np.nonzero(m_shows)
            e = {"tick": int(tick), "look": lens["look"], "discsPxWithNothingBeforeIt": int(disc0.sum()), "discsPxHisSurfaceShows": int(h_shows.sum()), "discsPxThisHeadShows": int(m_shows.sum()),
                 "ofThePxHisSurfaceShowsThisHeadShows": int(both.sum()), "share": round(float(both.sum()) / max(int(h_shows.sum()), 1), 3), "countOverCount": round(float(m_shows.sum()) / max(int(h_shows.sum()), 1), 3),
                 "pxHisSurfaceShowsAndThisHeadHides": int(lost.sum()), "hiddenByWhichPartOfThisHead": by_part, "pxThisHeadShowsAndHisSurfaceHides": int((m_shows & ~h_shows).sum()),
                 "theDiscBehindHisEyesOwnSurfaceMm": {"middle": round(fwd * 1000, 2), "most": round(float(deep.max()) * 1000, 2) if len(deep) else None, "least": round(float(deep.min()) * 1000, 2) if len(deep) else None, "pxRead": int(len(deep))},
                 "discsPxThisHeadShowsWithTheBallsPlacesThatMuchNearerTheLens": int(m2.sum()),
                 "hisOwnPaintedDisc": {"what": "no bar: the dark px of his own eye triangles as his own whole surface shows them through the same lens", "px": int(own_d.sum()), "boxPx": [int(ox.max() - ox.min() + 1), int(oy.max() - oy.min() + 1)] if len(ox) else None,
                                       "thisHeadsShowingDiscOverIt": round(float(m_shows.sum()) / max(int(own_d.sum()), 1), 3), "thisHeadsShowingDiscsBoxPx": [int(mx.max() - mx.min() + 1), int(my.max() - my.min() + 1)] if len(mx) else None,
                                       "pxOfItWhereThisHeadShowsItsDisc": int((own_d & m_shows).sum()), "theMiddlesApartPx": [round(float(mx.mean() - ox.mean()), 1), round(float(my.mean() - oy.mean()), 1)] if len(ox) and len(mx) else None}}
            bar = (C["bar"][tier] or {}).get("share"); e["bar"] = bar
            if bar is not None:
                e["met"] = bool(e["share"] >= bar)
                if not e["met"]:
                    worst = max(by_part.items(), key=lambda kv: kv[1]) if by_part else ("nothing", 0)
                    not_met.append("%s, tick %s (%s), his %s eye: this head shows %.3f of the disc's px his surface shows (%d of %d; most hidden by %s, %d px), bar %.2f" % (tier, tick, lens["look"], side, e["share"], both.sum(), h_shows.sum(), worst[0], worst[1], bar))
            rows[tier].setdefault(tick, {"eyes": {}})["eyes"][side] = e
res = {"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False,
       "ran": "python3 -B pipeline/heads/vince/tripo/disc_shown.py <folder with the pair> <Brandon's file> <out json> <commit> <changes>",
       "brandonsFile": {"sha256": K["sha256"], "inGit": False, "triangles": int(len(I0)), "ofThemHisEyesOwn": int(len(HIS_EYE))}, "pair": blobs, "lensesFrom": C["lensesFrom"],
       "numbers": {k: C[k] for k in ("px", "placeEveryM", "darkUnderLumaOf255", "upperLidBlinkDownM", "lidWithinM", "innerCornerWithinM", "bridgeBeyondTheCornerM")}, "bar": C["bar"], "barNote": C["barNote"],
       "rows": rows, "notMet": not_met, "met": not not_met}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for tick in rows[tier]:
        for side, e in rows[tier][tick]["eyes"].items():
            print(tier, tick, side, "alone", e["discsPxWithNothingBeforeIt"], "his", e["discsPxHisSurfaceShows"], "mine", e["discsPxThisHeadShows"], "share", e["share"], "count/count", e["countOverCount"], json.dumps(e["hiddenByWhichPartOfThisHead"]), "deep", e["theDiscBehindHisEyesOwnSurfaceMm"]["middle"], "fwd", e["discsPxThisHeadShowsWithTheBallsPlacesThatMuchNearerTheLens"], "his own", json.dumps({k: v for k, v in e["hisOwnPaintedDisc"].items() if k != "what"}))
for l in not_met:
    print("NOT MET:", l)
sys.exit(1 if not_met else 0)
