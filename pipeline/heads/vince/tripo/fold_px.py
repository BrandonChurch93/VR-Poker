"""What each px of the mouth is, in a picture holes.mjs drew (pipeline/heads/vince/tripo; it reads, it changes no file).

  python3 fold_px.py <vince-head.TIER.glb> <fit_head.py's cache/laid_TIER.npz> <holes.mjs's FACE.PLACE.dump.json> <its rows.json> <face> <place> [out.png or -] [the page's own lit picture of that face and place]

The dump holds the head's points where the face and the game's pose put them in the room; the rows file the camera (place, aim, upright
field of view; the picture is square, 960 px). A place that follows the head (every place but seat3x; holes.mjs --aim2follows) aims at
tripo.json's mouthProof.aimHeadM carried by the dump's own matrix of the head. Every triangle of the head's skin mesh is drawn into a depth buffer of the picture's own
size, and each px takes the kind of the nearest: upper lip showing, lower lip showing, other showing skin, upper fold (the upper lip's
skin behind the lips), lower fold, upper teeth, lower teeth, tongue, gums, the hollow (the mouth's dark lining), hair or brow.

The bar read here is the mouth's builder's (lead's B1383): between the canines, in each px column, the px from the upper lip's lowest
showing px down to the upper row's top px that are the hollow or a fold. "Between the canines" is the columns whose upper teeth px lie
within canineHalfWidthMm of the head's middle in the head's own frame (the place the px's triangle has at rest). A triangle with one
corner in a fold counts as fold, so the lip's own turn-in at its rim is counted with it. With the page's lit picture given, each such px
is also read for whether it is UNLIT: its brightness (the mean of its three channels) under UNLIT_SHARE of the middle brightness of the
upper lip's showing px in the LIP_PX px over the lip's edge in the same columns. That share is this reader's own reading of the bar's
word "unlit", not the lead's number.
"""
import base64, json, sys
import numpy as np
from scipy.spatial import cKDTree
sys.dont_write_bytecode = True
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

KINDS = ["none", "upper lip", "lower lip", "other skin", "upper fold", "lower fold", "upper teeth", "lower teeth", "tongue", "gums", "hollow", "hair or brow"]
COL = np.array([[40, 40, 40], [230, 170, 150], [200, 130, 120], [170, 150, 140], [255, 0, 0], [255, 0, 255], [255, 255, 255], [200, 200, 255], [255, 140, 0], [0, 200, 0], [0, 0, 0], [90, 60, 30]], dtype=np.uint8)


def kinds(glb, laid):
    g = mr.load(glb); h = g["head"]; part = h["part"]; dd = np.load(laid)
    dist, ii = cKDTree(dd["Y"]).query(h["P"]); st = np.where(dist < 2e-5, dd["st"][ii], -1)
    jo = g["acc"](h["targets"][h["names"].index("jawOpen")]["POSITION"]).astype(float); jm = np.linalg.norm(jo, axis=1); up = jm < 0.5 * jm.max()
    P = h["P"] * 1e3; lipbox = (P[:, 2] > 15) & (P[:, 1] > -150) & (P[:, 1] < -80) & (np.abs(P[:, 0]) < 45)
    k = np.full(len(part), 3)
    sk = part == 0
    k[sk & (st == 2) & up] = 4; k[sk & (st == 2) & ~up] = 5
    # a lip's showing skin: showing skin within the fold's rim's reach, taken as the showing points of the mouth's box by the jaw's rule
    k[sk & (st != 2) & lipbox & up] = 1; k[sk & (st != 2) & lipbox & ~up] = 2
    k[part == 1] = 6; k[part == 2] = 7; k[part == 3] = 8; k[part == 4] = 9; k[part == 5] = 10; k[part >= 6] = 11
    return h, k


UNLIT_SHARE = 0.5; LIP_PX = 12


def draw(Pw, T, cam, size=960):
    eye = np.array(cam["placeM"], float); aim = np.array(cam["aimM"], float); f = aim - eye; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    d = Pw - eye; z = d @ f; s = (size / 2) / np.tan(np.radians(cam["fovDeg"]) / 2)
    x = size / 2 + s * (d @ r) / z; y = size / 2 - s * (d @ u) / z
    zb = np.full((size, size), np.inf); tb = np.full((size, size), -1, dtype=np.int64)
    for ti, (a, b, c) in enumerate(T):
        xs = x[[a, b, c]]; ys = y[[a, b, c]]
        x0 = max(int(np.floor(xs.min())), 0); x1 = min(int(np.ceil(xs.max())), size - 1); y0 = max(int(np.floor(ys.min())), 0); y1 = min(int(np.ceil(ys.max())), size - 1)
        if x0 > x1 or y0 > y1:
            continue
        den = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(den) < 1e-12:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        w0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / den; w1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any():
            continue
        zz = 1.0 / (w0 / z[a] + w1 / z[b] + w2 / z[c]); sub = zb[y0:y1 + 1, x0:x1 + 1]; tsub = tb[y0:y1 + 1, x0:x1 + 1]
        nearer = ins & (zz < sub); sub[nearer] = zz[nearer]; tsub[nearer] = ti
    return tb


def place_follows(place):
    return place != "seat3x"                                           # mouth_proof.sh's pages: the second place follows the head, the seat's does not


def read(glb, laid, dumpf, rowsf, face, place, png=None, canine=18.0, aim_head=None, lit=None):
    h, k = kinds(glb, laid); T = h["T"]; dump = json.load(open(dumpf))
    hd = [m for m in dump["head"] if m["name"] == "head"][0]; Pw = np.frombuffer(base64.b64decode(hd["points"]), "<f4").reshape(-1, 3).astype(float)
    assert len(Pw) == len(h["P"]), (len(Pw), len(h["P"]))
    cam = dict([r for r in json.load(open(rowsf)) if r["face"] == face and r["place"] == place][0])
    if aim_head is not None:                                           # holes.mjs --aim2follows: the camera aims at this point of the head's frame as the face holds it
        M = np.array(hd["matrixWorld"], float).reshape(4, 4).T; cam["aimM"] = [round(float(v), 5) for v in (M @ np.r_[aim_head, 1.0])[:3]]
    # only the triangles near the mouth are drawn, with what could stand before them: all within 60 mm of the mouth's middle at rest
    P0 = h["P"] * 1e3; nearm = np.linalg.norm(P0 - np.array([0, -112, 45.0]), axis=1) < 75; Ts = np.where(nearm[T].all(1))[0]
    tb = draw(Pw, T[Ts], cam); px = np.where(tb >= 0, 0, -1)
    # a triangle's kind: a fold if any corner is a fold's; else its first corner's
    tk = k[T[Ts, 0]].copy()
    for kk in (4, 5):
        tk[(k[T[Ts]] == kk).any(1)] = kk
    kind = np.where(tb >= 0, tk[np.clip(tb, 0, None)], 0); x0t = np.where(tb >= 0, P0[T[Ts[np.clip(tb, 0, None)], 0], 0], np.nan)
    n_fold = n_hollow = n_gum = 0; ncol = 0; worst = 0; strip = np.zeros(kind.shape, dtype=bool); lip = np.zeros(kind.shape, dtype=bool)
    for cx in range(kind.shape[1]):
        col = kind[:, cx]; ut = np.where(col == 6)[0]; ul = np.where(col == 1)[0]
        if not len(ut) or not len(ul):
            continue
        if not (np.abs(x0t[ut, cx]) < canine).all():
            continue
        top = ul[ul < ut.min()]
        if not len(top):
            continue
        a, b = top.max() + 1, ut.min(); seg = col[a:b]; ncol += 1
        f_ = int(np.isin(seg, (4, 5)).sum()); h_ = int((seg == 10).sum()); g_ = int((seg == 9).sum()); n_fold += f_; n_hollow += h_; n_gum += g_; worst = max(worst, f_ + h_)
        strip[a:b, cx] = True; lip[max(a - LIP_PX, 0):a, cx] = col[max(a - LIP_PX, 0):a] == 1
    out = {"face": face, "place": place, "camera": {k_: cam[k_] for k_ in ("placeM", "aimM", "fovDeg")}, "gameTurn": cam.get("gameTurn"), "canineHalfWidthMm": canine,
           "columnsBetweenTheCanines": ncol, "pxOfAFoldBetweenTheLipsEdgeAndTheRowsTop": n_fold, "pxOfTheHollowThere": n_hollow, "pxOfTheGumsThere": n_gum, "mostInOneColumn": worst,
           "pxOfEachKindInThePicture": {KINDS[i]: int((kind == i).sum()) for i in range(1, len(KINDS)) if (kind == i).any()}}
    if lit:
        from PIL import Image
        L = np.asarray(Image.open(lit).convert("RGB"), dtype=float); assert L.shape[:2] == kind.shape, L.shape
        br = L.mean(2); mid = float(np.median(br[lip])) if lip.any() else 0.0; dark = strip & (br < UNLIT_SHARE * mid)
        cnt = lambda ks: int((dark & np.isin(kind, ks)).sum())
        out["unlit"] = {"rule": "brightness under %.2f of the middle brightness of the upper lip's showing px in the %d px over its edge in the same columns" % (UNLIT_SHARE, LIP_PX),
                        "theLipsMiddleBrightnessOf255": round(mid, 1), "pxOfAnUnlitFoldThere": cnt((4, 5)), "pxOfTheHollowThereUnlit": cnt((10,)), "pxOfTheGumsThereUnlit": cnt((9,)),
                        "pxOfAnythingElseThereUnlit": int((dark & ~np.isin(kind, (4, 5, 9, 10))).sum()),
                        "aFoldsPxThereMiddleAndDarkestBrightness": [round(float(np.median(br[strip & np.isin(kind, (4, 5))])), 1), round(float(br[strip & np.isin(kind, (4, 5))].min()), 1)] if (strip & np.isin(kind, (4, 5))).any() else None}
    if png and png != "-":
        from PIL import Image
        Image.fromarray(COL[kind]).save(png)
    return out


if __name__ == "__main__":
    a = sys.argv[1:]
    K = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tripo.json")))["mouthProof"]
    print(json.dumps(read(a[0], a[1], a[2], a[3], a[4], a[5], a[6] if len(a) > 6 else None, aim_head=K["aimHeadM"] if place_follows(a[5]) else None, lit=a[7] if len(a) > 7 else None)))
