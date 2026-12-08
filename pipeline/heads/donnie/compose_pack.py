"""A pack of pairs for a reviewer who has not seen the work: the sheet's tile on the left, the render on the right.

    python3 pipeline/heads/donnie/compose_pack.py --renders out/work/donnie_head/pair_<commit> --sheets /tmp/ref --out <folder>

Every picture is the same size; each half shows the same millimetres with the eye line on the same row. No
picture carries a word, a commit or a mark. `KEY.json` beside them says which tile each left half is cut
from, which view each right half is, and the commit the renders came from. The sheets are read from copies
(never from references/approved). After writing, each left half is cut again straight from the sheet's
copy by the tile's own numbers and compared with what was written (`targetHalfIsTheTileItClaims`).
"""
import argparse
import json
import os

import numpy as np
from PIL import Image

from compose_proofs import PAN, panel

HERE = os.path.dirname(os.path.abspath(__file__))
HALF = (600, 680)
GAP = 12
GAP_GREY = (120, 120, 120)
PAIRS = [("rest_front", "preset_neutral", "F3_rest"), ("rest_side", "side", "P3_profile"), ("laugh", "preset_open_laugh", "F3_laugh"),
         ("laugh_at_the_pages_peak", "page_laugh", "F3_laugh"),        # the page's own recipe at its peak (shots.json views.page_laugh), beside the same tile
         ("laugh_at_the_weights_proposed_for_the_page", "proposed_page_laugh", "F3_laugh"),   # shots.json views.proposed_page_laugh
         ("laugh_side_at_the_pages_peak", "page_laugh_side", "P3_profile"),   # B774: P3's is a laughing face, so the side pair is the page's peak laugh beside it
         ("scowl", "preset_scowl", "F3_scowl"), ("side_eye", "preset_side_eye", "F3_side_eye"), ("three_quarter", "threequarter", None)]


def fit(im):
    k = HALF[1] / im.height
    im = im.resize((int(round(im.width * k)), HALF[1]), Image.LANCZOS)
    x = (im.width - HALF[0]) // 2
    return im.crop((x, 0, x + HALF[0], HALF[1]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--renders", required=True); ap.add_argument("--sheets", default="/tmp/ref"); ap.add_argument("--out", required=True)
    ap.add_argument("--only", default="")         # some of the pictures only, e.g. rest_front,rest_side for a before-and-after pair
    ap.add_argument("--tag", default="")          # added to each file name (and to KEY's), e.g. __before_<commit>
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    shots = json.load(open(os.path.join(HERE, "shots.json")))
    key = dict(layout="left half: the sheet's tile (Target). right half: the render. Each half %d x %d pixels, %d grey pixels between." % (HALF + (GAP,)), pictures=[])
    for name, view, pn in PAIRS:
        if a.only and name not in a.only.split(","):
            continue
        v = shots["views"][view]
        name = name + a.tag
        rec = json.load(open(os.path.join(a.renders, view + ".json")))
        right = fit(Image.open(os.path.join(a.renders, view + ".png")).convert("RGB"))
        if pn is None:
            right.save(os.path.join(a.out, name + ".png"))
            key["pictures"].append(dict(file=name + ".png", target=None, view=view, commit=rec["commitLabel"], changes=rec["changes"], light=rec.get("light")))
            continue
        left = fit(panel(a.sheets, pn, shots["pxPerMm"], v["frameMm"], v["centreMm"][1]))
        out = Image.new("RGB", (HALF[0] * 2 + GAP, HALF[1]), GAP_GREY)
        out.paste(left, (0, 0)); out.paste(right, (HALF[0] + GAP, 0))
        out.save(os.path.join(a.out, name + ".png"))
        # the check: every tile of the sheets cut straight from the sheet by its own numbers, with no helper of the
        # composer, and compared at a quarter size with the left half that was written: the tile it claims to be
        # must be the nearest by far
        wrote = Image.open(os.path.join(a.out, name + ".png")).convert("RGB").crop((0, 0) + HALF)
        small = (HALF[0] // 4, HALF[1] // 4)
        wrote_s = np.asarray(wrote.resize(small, Image.BOX), float)
        diffs = {}
        for qn, p in PAN["panels"].items():
            sheet = Image.open(os.path.join(a.sheets, p["sheet"])).convert("RGB")
            mm = p["mmPerPx"]
            w_mm = v["frameMm"][1] * HALF[0] / HALF[1]
            cx = p["midX"] + p.get("centreMm", 0) / mm
            top = p["eyeY"] - (v["frameMm"][1] / 2 + v["centreMm"][1]) / mm
            box = (cx - w_mm / 2 / mm, top, cx + w_mm / 2 / mm, top + v["frameMm"][1] / mm)
            if box[0] < 0 or box[1] < 0 or box[2] > sheet.width or box[3] > sheet.height:
                continue                                     # this frame does not fit on that tile's sheet at all
            diffs[qn] = round(float(np.abs(np.asarray(sheet.resize(small, Image.BOX, box=box), float) - wrote_s).mean()), 2)
            if qn == pn:
                own_box = box
                inside = box[0] >= p["clip"][0] and box[1] >= p["clip"][1] and box[2] <= p["clip"][2] and box[3] <= p["clip"][3]
        diff = diffs[pn]
        others = min(d_ for q_, d_ in diffs.items() if q_ != pn)
        p = PAN["panels"][pn]
        key["pictures"].append(dict(file=name + ".png", target="%s, tile %s (pixels %s of the sheet)" % (p["sheet"], pn, [int(round(b)) for b in own_box]),
                                    view=view, preset=v.get("preset"), commit=rec["commitLabel"], changes=rec["changes"], light=rec.get("light"),
                                    targetHalfIsTheTileItClaims=dict(wholeFrameInsideTheTile=bool(inside), meanDifferenceOf255=diff, nearestOtherTileDiffers=others,
                                                                     same=bool(inside and diff < 2.0 and others > 5 * diff))))
        print(name, pn, "inside", inside, "diff", diff, "nearest other tile", others)
        assert key["pictures"][-1]["targetHalfIsTheTileItClaims"]["same"], name
    assert len({p["commit"] for p in key["pictures"]}) == 1, "renders from different commits"
    json.dump(key, open(os.path.join(a.out, "KEY%s.json" % a.tag), "w"), indent=1)


if __name__ == "__main__":
    main()
