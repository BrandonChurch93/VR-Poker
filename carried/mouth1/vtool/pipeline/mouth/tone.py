#!/usr/bin/env python3
# B1383 (2) (ii)'s number: the upper row's mean brightness over the cheek's mean brightness, on a COPY of a face
# sheet or on a still of the game. Brightness is Rec. 709 luma of the picture's own (sRGB) values, 0 to 255.
# The row's pixels are the brightest class of --teeth (a box round the upper row holding teeth, lip and hollow), split
# twice by Otsu's threshold on brightness (hollow, lip, teeth), and of those only the ones no redder than --pale ((red - blue) / red); the
# cheek's are all of --cheek (a box on the lit cheek beside the mouth's corner).
#   python3 pipeline/mouth/tone.py /tmp/ref/F1.png --teeth 1720,500,1860,540 --cheek 1600,440,1660,500
import argparse, json
import numpy as np
from PIL import Image


def measure(path, teeth, cheek, pale=0.45):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    luma = im @ np.array([0.2126, 0.7152, 0.0722])
    t = im[teeth[1]:teeth[3], teeth[0]:teeth[2]]; tl = luma[teeth[1]:teeth[3], teeth[0]:teeth[2]]
    def otsu(v):
        h, _ = np.histogram(v, bins=256, range=(0, 256)); p = h / h.sum(); w = np.cumsum(p); mu = np.cumsum(p * np.arange(256))
        with np.errstate(divide="ignore", invalid="ignore"):
            return int(np.nanargmax((mu[-1] * w - mu) ** 2 / (w * (1 - w))))
    cut0 = otsu(tl); cut = otsu(tl[tl > cut0])          # hollow | lip | teeth: the row is the brightest of three
    m = (tl > cut) & ((t[..., 0] - t[..., 2]) / np.maximum(t[..., 0], 1) < pale)
    c = im[cheek[1]:cheek[3], cheek[0]:cheek[2]]; cl = luma[cheek[1]:cheek[3], cheek[0]:cheek[2]]
    return {"cut": cut, "rowPixels": int(m.sum()), "rowBrightness": round(float(tl[m].mean()), 1) if m.any() else None,
            "rowColour": [round(float(x)) for x in t[m].mean(0)] if m.any() else None,
            "cheekBrightness": round(float(cl.mean()), 1), "cheekColour": [round(float(x)) for x in c.reshape(-1, 3).mean(0)],
            "rowOverCheek": round(float(tl[m].mean() / cl.mean()), 3) if m.any() else None}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("picture"); ap.add_argument("--teeth", required=True); ap.add_argument("--cheek", required=True); ap.add_argument("--pale", type=float, default=0.45)
    a = ap.parse_args()
    assert "references/approved" not in a.picture, "work on a copy"
    print(json.dumps(measure(a.picture, [int(x) for x in a.teeth.split(",")], [int(x) for x in a.cheek.split(",")], a.pale)))
