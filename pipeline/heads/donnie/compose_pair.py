"""One fault, one picture: the same view before and after a change, beside the sheet's panel.

    python3 pipeline/heads/donnie/compose_pair.py --before out/work/donnie_head/pair_<commit> --after out/work/donnie_head/pair_<commit> \
        --view preset_open_laugh --panel F3_laugh --name laugh_eyes --out pipeline/look/bench/<folder>/pairs [--crop x0,y0,x1,y1]

Left: the render of the commit before. Middle: the render of the commit after. Right: the sheet's panel, cut to the
same frame at the same millimetres to the pixel (compose_proofs.panel). Nothing is written into the picture; the
two commits are in the file name and in the record beside it. --crop is in millimetres about the middle of the
frame and the eye line (x to his left of picture, up is plus), the same for all three.
"""
import argparse
import json
import os

from PIL import Image

import compose_proofs as cp

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    ap = argparse.ArgumentParser()
    for k in ("before", "after", "view", "panel", "name", "out"):
        ap.add_argument("--" + k, required=True)
    ap.add_argument("--sheets", default="/tmp/ref")
    ap.add_argument("--crop", default="")
    ap.add_argument("--zoom", type=float, default=1.0)
    a = ap.parse_args()
    shots = json.load(open(os.path.join(HERE, "shots.json")))
    px = shots["pxPerMm"]
    v = shots["views"][a.view]
    recs = [json.load(open(os.path.join(d, a.view + ".json"))) for d in (a.before, a.after)]
    assert all(r["changes"] == 0 for r in recs), "a render was not made from a clean commit"
    ims = [Image.open(os.path.join(d, a.view + ".png")).convert("RGB") for d in (a.before, a.after)]
    ims.append(cp.panel(a.sheets, a.panel, px, v["frameMm"], v["centreMm"][1]))
    if a.crop:
        x0, z0, x1, z1 = (float(t) for t in a.crop.split(","))
        r = recs[1]
        box = [r["midColumn"] + x0 * px, r["eyeRow"] - z1 * px, r["midColumn"] + x1 * px, r["eyeRow"] - z0 * px]
        ims = [i.crop([int(round(t)) for t in box]) for i in ims]
        if a.zoom != 1.0:
            ims = [i.resize((int(round(i.width * a.zoom)), int(round(i.height * a.zoom))), Image.LANCZOS) for i in ims]
    os.makedirs(a.out, exist_ok=True)
    name = f"{a.name}__{recs[0]['commit'][:8]}_then_{recs[1]['commit'][:8]}"
    cp.beside(ims).save(os.path.join(a.out, name + ".png"))
    json.dump(dict(file=name + ".png", layout="left: the commit before; middle: the commit after; right: the sheet's panel " + a.panel,
                   view=a.view, cropMm=a.crop or None, zoom=a.zoom, before=recs[0], after=recs[1]),
              open(os.path.join(a.out, name + ".record.json"), "w"), indent=1)
    print("WROTE", name)


if __name__ == "__main__":
    main()
