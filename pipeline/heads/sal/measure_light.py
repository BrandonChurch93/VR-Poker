"""How the light falls on the two halves of a pair (F1's rest tile left, the render right):
the mean of red, green and blue (0 to 255) in the same seven patches of skin on both halves.

    python3 pipeline/heads/sal/measure_light.py --pair <pack>/rest_front_pair.png

The patches, in pixels of a 600 x 680 half [x0, x1, y0, y1]; "left" is the viewer's left:
  foreheadLeft   [170, 210, 150, 180]    foreheadMiddle [280, 320, 150, 180]    foreheadRight [390, 430, 150, 180]
  cheekLeft      [155, 195, 315, 355]    cheekRight     [405, 445, 315, 355]
  jawLeft        [210, 250, 465, 505]    jawRight       [350, 390, 465, 505]
Each patch is all skin on F1's rest tile (jaw patches sit below the cigar) and on the render.
"""
import sys, json
import numpy as np
from PIL import Image

PATCHES = {
    "foreheadLeft":   [170, 210, 150, 180],
    "foreheadMiddle": [280, 320, 150, 180],
    "foreheadRight":  [390, 430, 150, 180],
    "cheekLeft":      [155, 195, 315, 355],
    "cheekRight":     [405, 445, 315, 355],
    "jawLeft":        [210, 250, 465, 505],
    "jawRight":       [350, 390, 465, 505],
}


def read(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    W = im.shape[1] - 600
    out = {}
    for name, off in (("F1", 0), ("render", W)):
        out[name] = {
            k: [round(float(v), 1) for v in im[y0:y1, off + x0:off + x1].reshape(-1, 3).mean(0)]
               + [round(float(im[y0:y1, off + x0:off + x1].mean()), 1)]
            for k, (x0, x1, y0, y1) in PATCHES.items()
        }
    f, r = out["F1"], out["render"]
    out["renderOverF1"] = {k: round(r[k][3] / f[k][3], 3) for k in PATCHES}
    out["rightOverLeftForehead"] = {
        "F1": round(f["foreheadRight"][3] / f["foreheadLeft"][3], 3),
        "render": round(r["foreheadRight"][3] / r["foreheadLeft"][3], 3),
    }
    return out


if __name__ == "__main__":
    p = sys.argv[sys.argv.index("--pair") + 1]
    print(json.dumps(read(p), indent=1))
