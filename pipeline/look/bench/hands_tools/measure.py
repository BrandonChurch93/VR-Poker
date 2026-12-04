#!/usr/bin/env python3
"""The numbers of a hands pass: what the remade views measure beside the approved pictures.

  python3 pipeline/look/bench/hands_tools/measure.py --raw out/work/hands_passNN --approved /tmp/appr --out pipeline/look/bench/hands_passNN/metrics.json

Everything here is read from pixels or from the runner's records; nothing is judged. --approved is a folder of COPIES.
The studio frames are drawn at H3's scale (0.291 mm to the pixel), each hand's wrist on the pixel where the approved
hand's cuff meets the hand, so one rectangle of pixels is the same part of the hand in both pictures.
"""
import argparse
import json
import math
import os
import sys

import numpy as np
from PIL import Image

MM = 0.291  # mm to the pixel in H3, H4 and the studio frames
W, H = 2752, 1536


def load(p):
    return np.asarray(Image.open(p).convert("RGB")).astype(np.float32)


def srgb_to_lab(rgb):
    c = rgb / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = lin @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def background(img, box):
    """The backdrop's colour beside a hand: the median of the box's two side strips."""
    x0, y0, x1, y1 = box
    strip = np.concatenate([img[y0:y1, x0:x0 + 12].reshape(-1, 3), img[y0:y1, x1 - 12:x1].reshape(-1, 3)])
    return np.median(strip, 0)


def masks(img, box):
    """Skin and denim inside a box, told from the backdrop by how red or blue a pixel is against the backdrop's own red-to-blue."""
    x0, y0, x1, y1 = box
    px = img[y0:y1, x0:x1]
    bg = background(img, box)
    rb = (px[..., 0] + 4) / (px[..., 2] + 4)
    bg_rb = (bg[0] + 4) / (bg[2] + 4)
    skin = (rb > bg_rb * 1.22) & (px[..., 0] > 60)
    denim = (rb < bg_rb / 1.22) & (px.sum(-1) > 40)
    return skin, denim, bg


def runs(row):
    out, start = [], None
    for i, v in enumerate(row):
        if v and start is None:
            start = i
        if not v and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(row)))
    return [(s, e) for s, e in out if e - s >= 12]


def open_hand(img, wrist_px):
    """The open hand (H3's first): its outline's numbers, mm."""
    wx, wy = wrist_px
    box = (max(wx - 290, 0), 300, wx + 330, min(wy + 40, H))
    skin, _, _ = masks(img, box)
    ys = np.where(skin.any(1))[0]
    if len(ys) == 0:
        return None
    top = int(ys.min())
    out = {"tipToWristMm": round((wy - (box[1] + top)) * MM, 1)}
    for below in (40, 50, 60):
        r = runs(skin[top + round(below / MM)])
        out[f"fingerWidthsMm_{below}mmBelowTip"] = [round((e - s) * MM, 1) for s, e in r]
    r = runs(skin[top + round(110 / MM)])
    out["widthMm_110mmBelowTip"] = [round((e - s) * MM, 1) for s, e in r]
    r = runs(skin[min(top + round(140 / MM), skin.shape[0] - 1)])
    out["widthMm_140mmBelowTip"] = [round((e - s) * MM, 1) for s, e in r]
    cols = np.where(skin.any(0))[0]
    out["spanAcrossMm"] = round((cols.max() - cols.min()) * MM, 1)
    return out


def blur(x, sigma):
    """A Gaussian blur of a 2D array (separable, edges repeated)."""
    r = max(1, int(round(sigma * 3)))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    p = np.pad(x.astype(np.float64), r, mode="edge")
    p = np.apply_along_axis(lambda v: np.convolve(v, k, mode="valid"), 0, p)
    return np.apply_along_axis(lambda v: np.convolve(v, k, mode="valid"), 1, p)


def detail(lum, mask, lo, hi):
    """How much the brightness varies at sizes between two blur widths (pixels), inside a mask: the clay's surface relief as the light shows it."""
    a, b = blur(lum, lo), blur(lum, hi)
    return float(np.std((a - b)[mask]))


def patch(img, box):
    x0, y0, x1, y1 = box
    px = img[y0:y1, x0:x1]
    lab = srgb_to_lab(px)
    lum = lab[..., 0]
    whole = np.ones(lum.shape, bool)
    return {
        "box": list(box),
        "meanRgb": [round(float(v), 1) for v in px.reshape(-1, 3).mean(0)],
        "meanLab": [round(float(v), 1) for v in lab.reshape(-1, 3).mean(0)],
        "fineDetail_0.3to1.5mm": round(detail(lum, whole, 1.0, 5.0), 2),
        "creaseDetail_1.5to6mm": round(detail(lum, whole, 5.0, 20.0), 2),
    }


def delta_e(a, b):
    return round(float(np.linalg.norm(np.array(a) - np.array(b))), 1)


def cuff(img, wrist_px):
    """The cuff and sleeve under a hand: how far down the denim runs, how wide, its colour, the orange thread and the brass."""
    wx, wy = wrist_px
    box = (max(wx - 300, 0), wy - 60, min(wx + 300, W), H)
    _, denim, bg = masks(img, box)
    px = img[box[1]:box[3], box[0]:box[2]]
    rows = np.where(denim.sum(1) >= 40)[0]
    if len(rows) == 0:
        return {"denimRows": 0}
    top, bottom = int(rows.min()), int(rows.max())
    widths = denim.sum(1)
    lab = srgb_to_lab(px)
    orange = (px[..., 0] > 150) & (px[..., 0] - px[..., 2] > 70) & (px[..., 1] > 80) & (px[..., 1] < px[..., 0] - 25)
    near = np.zeros_like(denim)
    near[top:bottom + 1] = True
    cols = np.where(denim.any(0))[0]
    near[:, : cols.min()] = False
    near[:, cols.max() + 1:] = False
    return {
        "denimTopPy": box[1] + top,
        "denimBottomPy": box[1] + bottom,
        "runsToTheFramesBottom": bool(box[1] + bottom >= H - 2),
        "lengthBelowWristMm": round((box[1] + bottom - wy) * MM, 1),
        "widthMm_20mmBelowTop": round(float(widths[min(top + round(20 / MM), len(widths) - 1)]) * MM, 1),
        "widthMm_70mmBelowTop": round(float(widths[min(top + round(70 / MM), len(widths) - 1)]) * MM, 1),
        "meanRgb": [round(float(v), 1) for v in px[denim].mean(0)],
        "meanLab": [round(float(v), 1) for v in lab[denim].mean(0)],
        "weaveDetail_0.3to1.5mm": round(detail(lab[..., 0], denim, 1.0, 5.0), 2),
        "orangeThreadPixels": int((orange & near).sum()),
        "backdropRgb": [round(float(v), 1) for v in bg],
    }


def project(cam, p, w, h):
    """A room point's pixel under a camera of the runner (place, aim, upright fov)."""
    place, aim = np.array(cam["place"], float), np.array(cam["aim"], float)
    f = aim - place
    f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    d = np.array(p, float) - place
    z = d @ f
    k = (h / 2) / math.tan(math.radians(cam["fov"]) / 2)
    return [round(w / 2 + k * (d @ r) / z, 1), round(h / 2 - k * (d @ u) / z, 1)]


def quat_rot(q, v):
    x, y, z, w = q
    u = np.array([x, y, z])
    v = np.array(v, float)
    return v + 2 * np.cross(u, np.cross(u, v) + w * v)


def thing_axis(thing):
    """A drawn thing's long axis in the room: a disc's is its height; a box's is its longest side."""
    size = thing["size"]
    axis = [0, 1, 0] if thing["shape"] == "disc" else [[1, 0, 0], [0, 1, 0], [0, 0, 1]][int(np.argmax(size))]
    return quat_rot(thing["pose"]["q"], axis)


def pca_tilt(mask):
    """The tilt of a mask's long axis from the picture's upright, degrees (clockwise positive), by its second moments."""
    ys, xs = np.where(mask)
    if len(xs) < 200:
        return None
    c = np.cov(np.stack([xs, -ys.astype(float)]))
    vals, vecs = np.linalg.eigh(c)
    v = vecs[:, int(np.argmax(vals))]
    if v[1] < 0:
        v = -v
    return round(math.degrees(math.atan2(v[0], v[1])), 1), int(len(xs)), round(float(math.sqrt(vals.max() / max(vals.min(), 1e-9))), 2)


# Where the approved pictures show a held thing, and how its pixels are told from skin and backdrop (r, g, b arrays).
APPROVED_THINGS = {
    "beer_bottle": ("H4", (2260, 320, 2640, 960), lambda r, g, b: (r < 185) & (r - b > 45) & (g < 125) & (r > 45)),
    "roll": ("H4", (760, 480, 1160, 820), lambda r, g, b: (g > r + 6) & (g > b + 10)),
    "cigar": ("H3", (2200, 440, 2660, 740), lambda r, g, b: (r < 175) & (r - b > 35) & (r > 60) & (g < 125)),
}
# The whiskey glass is clear: its axis is read from two points picked on H3 (the middle of its rim and of its base).
APPROVED_GLASS = {"sheet": "H3", "rimMiddle": [1975, 560], "baseMiddle": [1930, 800]}
# The lighter's brass is dark where the hand shades it: its axis is read from two corners picked on H4 (its case's left edge).
APPROVED_LIGHTER = {"sheet": "H4", "topLeft": [1375, 573], "bottomLeft": [1357, 741]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True)
    ap.add_argument("--approved", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--tiers", default="film,rough")
    a = ap.parse_args()
    for name in ("H3", "H4", "H5"):
        if "/references/approved/" in os.path.realpath(os.path.join(a.approved, name + ".png")):
            sys.exit("give copies of the approved pictures, never the files of references/approved")
    appr = {n: load(os.path.join(a.approved, n + ".png")) for n in ("H3", "H4", "H5")}
    out = {"mmPerPx": MM, "approved": {}, "tiers": {}}

    H3_WRISTS = [(330, 965), (850, 965), (1360, 965), (1870, 975), (2380, 975)]
    PALM = (255, 770, 415, 900)       # inside the open hand's palm
    FINGER = (345, 520, 395, 640)     # along the middle finger
    SLEEVE = (250, 1250, 430, 1450)   # the sleeve under the first hand's cuff

    def studio(img):
        res = {"openHand": open_hand(img, H3_WRISTS[0]), "palmPatch": patch(img, PALM), "fingerPatch": patch(img, FINGER), "sleevePatch": patch(img, SLEEVE)}
        wide = (40, PALM[1], 640, PALM[3])
        skin, _, _ = masks(img, wide)
        res["palmPatch"]["skinShare"] = round(float(skin[:, PALM[0] - wide[0]:PALM[2] - wide[0]].mean()), 3)
        res["cuffs"] = [cuff(img, wpx) for wpx in H3_WRISTS]
        return res

    out["approved"]["H3"] = studio(appr["H3"])
    tilts = {}
    for kind, (sheet, box, key) in APPROVED_THINGS.items():
        px = appr[sheet][box[1]:box[3], box[0]:box[2]]
        t = pca_tilt(key(px[..., 0], px[..., 1], px[..., 2]))
        tilts[kind] = {"sheet": sheet, "box": list(box), "tiltFromUprightDeg": t[0] if t else None, "pixels": t[1] if t else 0, "longToShort": t[2] if t else None}
    g = APPROVED_GLASS
    tilts["glass"] = {"sheet": g["sheet"], "picked": g, "tiltFromUprightDeg": round(math.degrees(math.atan2(g["rimMiddle"][0] - g["baseMiddle"][0], g["baseMiddle"][1] - g["rimMiddle"][1])), 1)}
    l = APPROVED_LIGHTER
    tilts["lighter"] = {"sheet": l["sheet"], "picked": l, "tiltFromUprightDeg": round(math.degrees(math.atan2(l["topLeft"][0] - l["bottomLeft"][0], l["bottomLeft"][1] - l["topLeft"][1])), 1)}
    out["approved"]["thingTilt"] = tilts

    for tier in a.tiers.split(","):
        t = {}
        p = os.path.join(a.raw, f"h3_{tier}.png")
        if os.path.exists(p):
            img = load(p)
            t["H3"] = studio(img)
            ah, bh = out["approved"]["H3"], t["H3"]
            t["H3"]["against"] = {
                "palmDeltaE": delta_e(ah["palmPatch"]["meanLab"], bh["palmPatch"]["meanLab"]),
                "sleeveDeltaE": delta_e(ah["sleevePatch"]["meanLab"], bh["sleevePatch"]["meanLab"]),
                "backdropDeltaRgb": [round(x - y, 1) for x, y in zip(bh["cuffs"][0].get("backdropRgb", [0, 0, 0]), ah["cuffs"][0].get("backdropRgb", [0, 0, 0]))],
            }
        things = {}
        for view in ("h3", "h4", "grips1_palm", "grips2_palm", "grips3_palm", "grips1_side", "grips2_side", "grips3_side", "seat", "fan"):
            rp = os.path.join(a.raw, f"{view}_{tier}.png.record.json")
            if not os.path.exists(rp):
                continue
            rec = json.load(open(rp))
            cam = rec["camera"]
            look = np.array(cam["aim"], float) - np.array(cam["place"], float)
            look /= np.linalg.norm(look)
            rows = []
            for hnd in rec["hands"]:
                fingers = quat_rot(hnd["wrist"]["q"], [0, 0, -1])
                row = {"side": hnd["side"], "grip": hnd.get("grip"), "generic": hnd.get("gripName"), "worstTipErrorMm": max(hnd["tipErrs"].values()) if hnd["tipErrs"] else None, "inside": hnd["inside"]}
                rows.append(row)
            for th in rec["things"]:
                if th["kind"] in ("bench.slab", "card"):
                    continue
                ax = thing_axis(th)
                right = np.cross(look, [0, 1, 0])
                right /= np.linalg.norm(right)
                up = np.cross(right, look)
                inplane = np.array([ax @ right, ax @ up])
                rows.append({"thing": th["kind"], "axisToViewerDeg": round(math.degrees(math.asin(min(1, abs(ax @ look)))), 1),
                             "tiltFromUprightInPictureDeg": round(math.degrees(math.atan2(inplane[0], inplane[1])), 1) if np.linalg.norm(inplane) > 0.2 else None})
            things[view] = rows
        t["views"] = things
        out["tiers"][tier] = t
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    json.dump(out, open(a.out, "w"), indent=2)
    print(json.dumps(out["approved"], indent=1)[:3000])


if __name__ == "__main__":
    main()
