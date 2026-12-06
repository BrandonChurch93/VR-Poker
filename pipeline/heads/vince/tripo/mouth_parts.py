"""mouth_parts.py <glb> <faces json> <face> [mouthLowerDown] [out.png]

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


def read(glb, faces, face, mld=None, png=None):
    W = dict(json.load(open(faces))[face]["shapes"])
    if mld is not None:
        W["mouthLowerDownLeft"] = mld; W["mouthLowerDownRight"] = mld
    g = mr.load(glb); h = g["head"]; P = mr.posed(g, W); T = h["T"]; part = h["part"]; tp = g["toothpick"]
    TP = tp["P"] + np.array(tp["node"].get("translation", [0, 0, 0]))
    allP = np.r_[P, TP]; allT = np.r_[T, tp["T"] + len(P)]; tpart = np.r_[part[T][:, 0], np.full(len(tp["T"]), 9)]
    a = np.radians(TURN_DEG); d = np.array([-np.sin(a), DOWN, np.cos(a)]); d /= np.linalg.norm(d); aim = np.array(AIM_M)
    tb = fp.draw(allP, allT, {"placeM": list(aim + FAR_M * d), "aimM": list(aim), "fovDeg": FOV_DEG}, SIZE)
    pm = np.where(tb >= 0, tpart[np.maximum(tb, 0)], -1)
    out = {"face": face, "mouthLowerDown": mld, "pxOfThePicture": SIZE, "parts": {}}
    for pid, nm in NAMES.items():
        tri = np.unique(tb[pm == pid]); pts = np.unique(allT[tri]) if len(tri) else np.zeros(0, int)
        ys, xs = np.where(pm == pid)
        out["parts"][nm] = {"px": int(len(xs)), "trianglesDrawn": int(len(tri)), "pointsDrawn": int(len(pts)), "pointsOfThePart": int((part == pid).sum()) if pid != 9 else int(len(TP)),
                            "acrossTheFaceMm": [round(float(allP[pts, 0].min() * 1e3), 1), round(float(allP[pts, 0].max() * 1e3), 1)] if len(pts) else None,
                            "upTheFaceMm": [round(float(allP[pts, 1].min() * 1e3), 1), round(float(allP[pts, 1].max() * 1e3), 1)] if len(pts) else None,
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
    out = read(a[0], a[1], a[2], float(a[3]) if len(a) > 3 and a[3] != "-" else None, a[4] if len(a) > 4 else None)[0]
    print(json.dumps(out, indent=1))
