"""The light on the side pair made by compose_pack.py (P3's tile left, the side render right): the mean of red, green
and blue (0 to 255) in two patches of skin on both halves, and the render's share of P3's.

    python3 pipeline/heads/donnie/measure_light_side.py --pair <pack>/rest_side.png [--show out.png]

The patches, in pixels of a 600 x 680 half [x0, x1, y0, y1]:
  forehead [170, 200, 205, 228]   between the fringe's tips, the hairline and the brow, on both halves
  cheek    [170, 210, 320, 360]   behind the mustache and the cheek's red, before the ear, on both halves
Each was looked at on both halves and is all skin (--show writes the pair with the patches outlined, for looking).
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw

PATCHES = {"forehead": [170, 200, 205, 228], "cheek": [170, 210, 320, 360]}


def read(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    W = im.shape[1] - 600
    out = {}
    for name, off in (("P3", 0), ("render", W)):
        out[name] = {k: [round(float(v), 1) for v in im[y0:y1, off + x0:off + x1].reshape(-1, 3).mean(0)] + [round(float(im[y0:y1, off + x0:off + x1].mean()), 1)]
                     for k, (x0, x1, y0, y1) in PATCHES.items()}
    out["renderOverP3"] = {k: round(out["render"][k][3] / out["P3"][k][3], 3) for k in PATCHES}
    out["cheekOverForehead"] = {n: round(out[n]["cheek"][3] / out[n]["forehead"][3], 3) for n in ("P3", "render")}
    return out


if __name__ == "__main__":
    p = sys.argv[sys.argv.index("--pair") + 1]
    print(json.dumps(read(p), indent=1))
    if "--show" in sys.argv:
        im = Image.open(p).convert("RGB"); d = ImageDraw.Draw(im); W = im.width - 600
        for off in (0, W):
            for x0, x1, y0, y1 in PATCHES.values():
                d.rectangle([off + x0, y0, off + x1, y1], outline=(0, 255, 0))
        im.save(sys.argv[sys.argv.index("--show") + 1])
