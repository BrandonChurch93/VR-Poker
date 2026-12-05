"""How the light falls on the two halves of a pair made by blind_pack.py (the sheet's tile left, the render right):
the mean of red, green and blue (0 to 255) in the same seven patches of skin on both halves.

    python3 pipeline/heads/vince/measure_light.py <pair.png> [--paint <out.png>]

The rule is Donnie's (pipeline/heads/donnie/measure_light.py on agent/head-donnie, aba87f47), with the patches set for
Vince's panel. The patches, in pixels of a 1200 x 896 half [x0, x1, y0, y1]; "left" is the viewer's left:
  forehead left  [480, 520, 215, 245]    forehead middle [580, 620, 215, 245]    forehead right [680, 720, 215, 245]
  cheek left     [450, 490, 455, 495]    cheek right     [710, 750, 455, 495]
  jaw left       [500, 540, 615, 650]    jaw right       [660, 700, 615, 650]
Each patch is all skin on F2's rest tile and on the render (looked at with --paint, which draws the boxes on a copy).
Prints one JSON object: each patch's mean red, green, blue and the mean of the three, for the tile and for the render;
the render over the tile, patch by patch; and the forehead's right over its left on both.
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw

W = 1200
PATCHES = {"foreheadLeft": [480, 520, 215, 245], "foreheadMiddle": [580, 620, 215, 245], "foreheadRight": [680, 720, 215, 245],
           "cheekLeft": [450, 490, 455, 495], "cheekRight": [710, 750, 455, 495], "jawLeft": [500, 540, 615, 650], "jawRight": [660, 700, 615, 650]}


def read(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    out = {}
    for name, off in (("tile", 0), ("render", im.shape[1] - W)):
        out[name] = {k: [round(float(v), 1) for v in im[y0:y1, off + x0:off + x1].reshape(-1, 3).mean(0)] + [round(float(im[y0:y1, off + x0:off + x1].mean()), 1)]
                     for k, (x0, x1, y0, y1) in PATCHES.items()}
    t, r = out["tile"], out["render"]
    out["renderOverTile"] = {k: round(r[k][3] / t[k][3], 3) for k in PATCHES}
    out["foreheadRightOverLeft"] = {"tile": round(t["foreheadRight"][3] / t["foreheadLeft"][3], 3), "render": round(r["foreheadRight"][3] / r["foreheadLeft"][3], 3)}
    return out


if __name__ == "__main__":
    p = sys.argv[1]
    print(json.dumps(read(p), indent=1))
    if "--paint" in sys.argv:
        im = Image.open(p).convert("RGB"); d = ImageDraw.Draw(im)
        for off in (0, im.size[0] - W):
            for x0, x1, y0, y1 in PATCHES.values():
                d.rectangle([off + x0, y0, off + x1 - 1, y1 - 1], outline=(0, 255, 0), width=2)
        im.save(sys.argv[sys.argv.index("--paint") + 1])
