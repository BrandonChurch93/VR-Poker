"""How the light falls on the two halves of a pair made by compose_pack.py (the sheet's tile left, the render right):
the mean of red, green and blue (0 to 255) in the same patches of skin on both halves.

    python3 pipeline/heads/donnie/measure_light.py --pair <pack>/rest_front.png

The patches, in pixels of a 600 x 680 half [x0, x1, y0, y1]; "left" is the viewer's left:
  forehead left  [125, 165, 135, 165]    forehead right [435, 475, 135, 165]    forehead middle [280, 320, 135, 165]
  cheek left     [120, 160, 330, 370]    cheek right    [440, 480, 330, 370]
  jaw left       [150, 190, 450, 490]    jaw right      [410, 450, 450, 490]
Each patch is all skin on F3's rest tile and on the render (looked at; the fringe's tips end above row 120).
"""
import sys, json
import numpy as np
from PIL import Image

PATCHES = {"foreheadLeft": [125, 165, 135, 165], "foreheadRight": [435, 475, 135, 165], "foreheadMiddle": [280, 320, 135, 165],
           "cheekLeft": [120, 160, 330, 370], "cheekRight": [440, 480, 330, 370], "jawLeft": [150, 190, 450, 490], "jawRight": [410, 450, 450, 490]}


def read(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    W = im.shape[1] - 600                 # the right half starts after the left half and the gap between them
    out = {}
    for name, off in (("F3", 0), ("render", W)):
        out[name] = {k: [round(float(v), 1) for v in im[y0:y1, off + x0:off + x1].reshape(-1, 3).mean(0)] + [round(float(im[y0:y1, off + x0:off + x1].mean()), 1)]
                     for k, (x0, x1, y0, y1) in PATCHES.items()}
    f, r = out["F3"], out["render"]
    out["renderOverF3"] = {k: round(r[k][3] / f[k][3], 3) for k in PATCHES}
    out["rightOverLeftForehead"] = {"F3": round(f["foreheadRight"][3] / f["foreheadLeft"][3], 3), "render": round(r["foreheadRight"][3] / r["foreheadLeft"][3], 3)}
    return out


if __name__ == "__main__":
    p = sys.argv[sys.argv.index("--pair") + 1]
    print(json.dumps(read(p), indent=1))
