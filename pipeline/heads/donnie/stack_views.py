"""Close views set one above another, each from its own render folder, with the sheet's panel on top if asked.

    python3 pipeline/heads/donnie/stack_views.py --view eyes_blink --from <folder>[,<folder>...] --shots <shots.json> \
        [--panel F3_rest] [--beside 1] --name <name> --out <folder>

Top to bottom: the sheet's panel cut to the view's own frame (if --panel; the sheet has about 2 pixels a millimetre,
so at a closer view it is enlarged and soft), then each folder's render of the view in the order given. Nothing is
written into the picture. With --beside 1 the strips stand left to right instead (the sheet's panel LEFT). The record beside it lists, top to bottom, what each strip is, with the render's own record
(commit, changes, head file, shapes, light). It refuses a render that was not made from a clean commit.
"""
import argparse
import json
import os

from PIL import Image

import compose_proofs as cp


def main():
    ap = argparse.ArgumentParser()
    for k in ("view", "from", "shots", "name", "out"):
        ap.add_argument("--" + k, required=True)
    ap.add_argument("--panel", default=""); ap.add_argument("--sheets", default="/tmp/ref"); ap.add_argument("--beside", default="")
    a = ap.parse_args()
    shots = json.load(open(a.shots)); v = shots["views"][a.view]
    dirs = getattr(a, "from").split(",")
    recs = [json.load(open(os.path.join(d, a.view + ".json"))) for d in dirs]
    assert all(r["changes"] == 0 for r in recs), "a render was not made from a clean commit"
    ims = [Image.open(os.path.join(d, a.view + ".png")).convert("RGB") for d in dirs]
    strips = [dict(strip=i + 1 + bool(a.panel), **r) for i, r in enumerate(recs)]
    if a.panel:
        ims.insert(0, cp.panel(a.sheets, a.panel, shots["pxPerMm"], v["frameMm"], v["centreMm"][1]))
        strips.insert(0, dict(strip=1, sheetPanel=a.panel, note="cut from a copy of the sheet and enlarged to the view's pixels a millimetre"))
    os.makedirs(a.out, exist_ok=True)
    (cp.beside(ims) if a.beside else cp.above(ims)).save(os.path.join(a.out, a.name + ".png"))
    json.dump(dict(file=a.name + ".png", layout="strips left to right, 16 grey pixels between" if a.beside else "strips top to bottom, 16 grey pixels between", view=a.view, frameMm=v["frameMm"],
                   centreMm=v["centreMm"], pxPerMm=shots["pxPerMm"], strips=strips), open(os.path.join(a.out, a.name + ".record.json"), "w"), indent=1)
    print("WROTE", a.name)


if __name__ == "__main__":
    main()
