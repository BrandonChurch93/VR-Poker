"""mouth_parts.py <glb> <faces json> <face> [mouthLowerDown or -] [out.png or -] [a page's dump json of the head from the seat]
mouth_parts.py --f2 <a copy of F2, never the approved file itself> [out.png]

What stands in the mouth's opening, by the head's own parts (lead's B1460 (3) (a)): the head is posed with the face's
weights (mouthLowerDownLeft/Right set to the fourth argument when given), drawn with no light from a place turnDeg to the
seat's side of straight ahead of the mouth, and every px is named by the part of the triangle drawn there (the head's
_PART: 0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 the hollow, 6 hair, 7 brows; 9 the toothpick, which is
its own mesh). For each part inside the mouth: its px, the triangles and the points drawn, and where the points lie across
the face. A reading tool: it moves nothing and writes only the picture it is asked for.
"""
import json, sys
import numpy as np
import mouth_read as mr, fold_px as fp

AIM_M = [0.012, -0.118, 0.03]; TURN_DEG = 17.0; DOWN = -0.12; FAR_M = 0.6; FOV_DEG = 9.0; SIZE = 960
NAMES = {1: "upperTeeth", 2: "lowerTeeth", 3: "tongue", 4: "gums", 5: "hollow", 9: "toothpick"}
COLOURS = {-1: (40, 40, 40), 0: (215, 150, 130), 1: (240, 240, 200), 2: (120, 200, 255), 3: (255, 0, 255), 4: (230, 90, 110), 5: (120, 20, 30), 6: (20, 20, 20), 7: (60, 40, 20), 9: (255, 170, 0)}


STRIP_SHARE = 0.1; SEAT_M = [0, 1.2, 0.9]; SEAT_FOV_DEG = 5.2; F2_BOX = (1690, 500, 1930, 640); F2_DARK = 95; F2_PALE = 140; F2_SAT = 0.28


def strip(opening, low):
    colh = np.array([np.ptp(np.where(opening[:, x])[0]) + 1 if opening[:, x].any() else 0 for x in range(opening.shape[1])]); cols = low.sum(0)
    if not colh.max() or not cols.max():
        return {"openingsWidthPx": int((colh >= STRIP_SHARE * max(colh.max(), 1)).sum()), "openingsHeightPx": int(colh.max()), "stripsWidthPx": 0, "stripsHeightPx": 0, "widthShare": 0.0, "heightShare": 0.0}
    w = int((colh >= STRIP_SHARE * colh.max()).sum()); sw = int((cols > 0).sum()); sh = float(np.median(cols[cols > 0]))
    return {"openingsWidthPx": w, "openingsHeightPx": int(colh.max()), "stripsWidthPx": sw, "stripsHeightPx": sh, "widthShare": round(sw / w, 3), "heightShare": round(sh / colh.max(), 3)}


def f2(copy, png=None):
    from PIL import Image
    from scipy import ndimage
    im = np.asarray(Image.open(copy).convert("RGB").crop(F2_BOX), float); br = im.mean(2); sat = (im.max(2) - im.min(2)) / np.maximum(im.max(2), 1)
    dark = br < F2_DARK; lab, n = ndimage.label(dark); hollow = lab == (np.argmax(ndimage.sum(dark, lab, range(1, n + 1))) + 1)
    near = ndimage.binary_dilation(hollow, iterations=4); lt, nt = ndimage.label((br > F2_PALE) & (sat < F2_SAT)); teeth = np.zeros_like(dark)
    for i in range(1, nt + 1):
        m = lt == i
        if (m & near).any() and m.sum() > 20:
            teeth |= m
    op = hollow | teeth; rows = np.where(op.any(1))[0]; low = teeth.copy(); low[:int((rows.min() + rows.max()) / 2) + 1] = False
    ll, nl = ndimage.label(low); low = ll == (np.argmax(ndimage.sum(low, ll, range(1, nl + 1))) + 1) if nl else low
    if png:
        out = np.zeros(im.shape, np.uint8); out[hollow] = COLOURS[5]; out[teeth] = COLOURS[1]; out[low] = COLOURS[2]; Image.fromarray(out).save(png)
    return {"picture": "F2's laughing mouth, from the front", "boxOfTheCopyPx": list(F2_BOX), "lowerRowAsAStrip": strip(op, low)}


def read(glb, faces, face, mld=None, png=None, dump=None):
    W = dict(json.load(open(faces))[face]["shapes"])
    if mld is not None:
        W["mouthLowerDownLeft"] = mld; W["mouthLowerDownRight"] = mld
    g = mr.load(glb); h = g["head"]; P = mr.posed(g, W); T = h["T"]; part = h["part"]; tp = g["toothpick"]
    TP = tp["P"] + np.array(tp["node"].get("translation", [0, 0, 0]))
    allP = np.r_[P, TP]; allT = np.r_[T, tp["T"] + len(P)]; tpart = np.r_[part[T][:, 0], np.full(len(tp["T"]), 9)]
    a = np.radians(TURN_DEG); d = np.array([-np.sin(a), DOWN, np.cos(a)]); d /= np.linalg.norm(d); aim = np.array(AIM_M)
    cam = {"placeM": list(aim + FAR_M * d), "aimM": list(aim), "fovDeg": FOV_DEG}
    if dump:
        import base64
        dd = {m["name"]: np.array(m["matrixWorld"], float).reshape(4, 4).T for m in json.load(open(dump))["head"]}
        world = lambda X, M: (M @ np.c_[X, np.ones(len(X))].T).T[:, :3]
        allP = np.r_[world(P, dd["head"]), world(tp["P"], dd["toothpick"])]; cam = {"placeM": SEAT_M, "aimM": list(world(aim[None], dd["head"])[0]), "fovDeg": SEAT_FOV_DEG}
    tb = fp.draw(allP, allT, cam, SIZE)
    pm = np.where(tb >= 0, tpart[np.maximum(tb, 0)], -1)
    out = {"face": face, "mouthLowerDown": mld, "pxOfThePicture": SIZE, "camera": cam, "headAsThePageHeldIt": bool(dump), "lowerRowAsAStrip": strip((pm >= 1) & (pm <= 5), pm == 2), "parts": {}}
    allP0 = np.r_[P, TP]
    for pid, nm in NAMES.items():
        tri = np.unique(tb[pm == pid]); pts = np.unique(allT[tri]) if len(tri) else np.zeros(0, int)
        ys, xs = np.where(pm == pid)
        out["parts"][nm] = {"px": int(len(xs)), "trianglesDrawn": int(len(tri)), "pointsDrawn": int(len(pts)), "pointsOfThePart": int((part == pid).sum()) if pid != 9 else int(len(TP)),
                            "acrossTheFaceMm": [round(float(allP0[pts, 0].min() * 1e3), 1), round(float(allP0[pts, 0].max() * 1e3), 1)] if len(pts) else None,
                            "upTheFaceMm": [round(float(allP0[pts, 1].min() * 1e3), 1), round(float(allP0[pts, 1].max() * 1e3), 1)] if len(pts) else None,
                            "pxBox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None}
    if png:
        from PIL import Image
        img = np.zeros((SIZE, SIZE, 3), np.uint8)
        for k, c in COLOURS.items():
            img[pm == k] = c
        Image.fromarray(img).save(png)
    return out, pm, tb, allP, allT


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "--f2":
        out = f2(a[1], a[2] if len(a) > 2 else None)
    else:
        out = read(a[0], a[1], a[2], float(a[3]) if len(a) > 3 and a[3] != "-" else None, a[4] if len(a) > 4 and a[4] != "-" else None, a[5] if len(a) > 5 else None)[0]
    print(json.dumps(out, indent=1))
