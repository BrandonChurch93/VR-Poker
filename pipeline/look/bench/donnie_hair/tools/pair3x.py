"""The 3x pair: the sheet's copy left, the render right, the same millimetres to the pixel (6 px/mm, three times the
proofs' 2), eye lines level, cut to the hair. Nothing is written into the picture.

    python3 pipeline/look/bench/donnie_hair/tools/pair3x.py --renders <folder of render3x.sh> --out <folder> --tag <name>

The sheet's panel is cut by the head's own compose_proofs.panel (imported, not copied) from copies in /tmp/ref.
"""
import argparse
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))
sys.path.insert(0, os.path.join(ROOT, "pipeline/heads/donnie"))
import compose_proofs as cp  # noqa: E402

# what is kept of each view, in mm from the picture's middle column and the eye line: x0, z0 (low), x1, z1 (high)
BOX = {"front": ("F3_rest", (-150, -40, 150, 205)), "side": ("P3_profile", (-230, -175, 190, 205))}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--renders", required=True); ap.add_argument("--out", required=True); ap.add_argument("--tag", required=True)
    ap.add_argument("--sheets", default="/tmp/ref")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    shots = json.load(open(os.path.join(a.renders, "shots3x.json")))
    px = shots["pxPerMm"]
    for view, (pn, (x0, z0, x1, z1)) in BOX.items():
        if not os.path.exists(os.path.join(a.renders, view + ".png")):
            continue
        v = shots["views"][view]
        rec = json.load(open(os.path.join(a.renders, view + ".json")))
        right = Image.open(os.path.join(a.renders, view + ".png")).convert("RGB")
        left = cp.panel(a.sheets, pn, px, v["frameMm"], v["centreMm"][1])
        mid = right.width / 2.0
        box = [int(round(t)) for t in (mid + x0 * px, rec["eyeRow"] - z1 * px, mid + x1 * px, rec["eyeRow"] - z0 * px)]
        out = cp.beside([left.crop(box), right.crop(box)])
        name = f"{a.tag}.{view}.3x"
        out.save(os.path.join(a.out, name + ".jpg"), quality=90)
        json.dump(dict(file=name + ".jpg", layout="left: the sheet's panel " + pn + " (a copy); right: the render", pxPerMm=px,
                       boxMm=dict(x0=x0, z0=z0, x1=x1, z1=z1, of="the picture's middle column and the eye line"), render=rec),
                  open(os.path.join(a.out, name + ".record.json"), "w"), indent=1)
        print("WROTE", name, out.size)


if __name__ == "__main__":
    main()
