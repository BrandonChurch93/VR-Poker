"""The light on the side pair made by blind_pack.py (P2's left-profile tile left, the side render right): the mean of
red, green and blue (0 to 255) in two patches of skin on both halves, and the render's share of P2's.

    python3 pipeline/heads/vince/measure_light_side.py <pair.png> [--paint out.png]

The rule is Donnie's (pipeline/heads/donnie/measure_light_side.py on agent/head-donnie), with the patches set for
Vince's panel. The patches, in pixels of a 1200 x 896 half [x0, x1, y0, y1]:
  forehead [430, 480, 255, 290]   between the hairline and the brow
  cheek    [470, 530, 520, 570]   behind the fold beside the nose, under the bag, before the ear
Each was looked at on both halves and is all skin (--paint writes the pair with the patches outlined, for looking).
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw

W = 1200
PATCHES = {"forehead": [430, 480, 255, 290], "cheek": [470, 530, 520, 570]}


def read(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    out = {}
    for name, off in (("P2", 0), ("render", im.shape[1] - W)):
        out[name] = {k: [round(float(v), 1) for v in im[y0:y1, off + x0:off + x1].reshape(-1, 3).mean(0)] + [round(float(im[y0:y1, off + x0:off + x1].mean()), 1)]
                     for k, (x0, x1, y0, y1) in PATCHES.items()}
    out["renderOverP2"] = {k: round(out["render"][k][3] / out["P2"][k][3], 3) for k in PATCHES}
    out["renderOverP2RedGreenBlue"] = {k: [round(out["render"][k][i] / out["P2"][k][i], 3) for i in range(3)] for k in PATCHES}
    out["cheekOverForehead"] = {n: round(out[n]["cheek"][3] / out[n]["forehead"][3], 3) for n in ("P2", "render")}
    return out


if __name__ == "__main__":
    p = sys.argv[1]
    print(json.dumps(read(p), indent=1))
    if "--paint" in sys.argv:
        im = Image.open(p).convert("RGB"); d = ImageDraw.Draw(im)
        for off in (0, im.width - W):
            for x0, x1, y0, y1 in PATCHES.values():
                d.rectangle([off + x0, y0, off + x1, y1], outline=(0, 255, 0))
        im.save(sys.argv[sys.argv.index("--paint") + 1])
