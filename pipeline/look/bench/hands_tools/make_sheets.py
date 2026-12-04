#!/usr/bin/env python3
"""The hands' proof sheets of a pass: each remade view beside its approved picture, build left, approved right,
at one size and one crop. No words are drawn on a picture.

  python3 pipeline/look/bench/hands_tools/make_sheets.py --raw out/work/hands_passNN --out pipeline/look/bench/hands_passNN \
      --approved /tmp/appr [--tiers film,rough]

--approved is a folder of COPIES of references/approved (H3.png, H4.png, H5.png): the approved files themselves are
never opened by a tool (AGENTS.md). The raw pictures are the runner's (run_views.ts); each sheet gets a .record.json
that carries the commit of the raw pictures it was made from.
"""
import argparse
import json
import os
import sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
GAP = 16
PAPER = (255, 255, 255)
BLANK = (214, 214, 216)
W, H = 2752, 1536

# The 3x frames: name -> (approved sheet, centre pixel on it). The same numbers are in run_views.ts.
X3 = {
    "x3_fingers": ("H3", 370, 560),
    "x3_palm": ("H3", 370, 800),
    "x3_cuff": ("H3", 340, 1130),
    "x3_pinch": ("H3", 840, 660),
    "x3_nails": ("H3", 2390, 780),
    "x3_knuckles": ("H4", 360, 800),
    "x3_cuff_button": ("H4", 1490, 1010),
}
# The seat's 3x frames beside 3x crops of H5 (2720x1530): centre pixel on H5.
SEAT_X3 = {"seat_x3_right": (1770, 1270), "fan_close": (800, 1100)}
# Each core grip's column in the three grip frames, and where the approved pictures show that grip (sheet, wrist pixel).
GRIPS = [
    ["card fan", "single card", "banded stack", "roll", "whiskey glass", "whiskey bottle"],
    ["beer bottle", "bottle opener", "lighter", "peanut", "dice", "car keys"],
    ["lamp chain", "ranking card", "cigar", "cigar cutter", "house card"],
]
GRIP_APPROVED = {
    "card fan": ("H3", 1360, 965),
    "whiskey glass": ("H3", 1870, 975),
    "cigar": ("H3", 2380, 975),
    "roll": ("H4", 960, 900),
    "lighter": ("H4", 1500, 895),
    "peanut": ("H4", 1970, 900),
    "beer bottle": ("H4", 2490, 915),
    "banded stack": ("H4", 330, 1026),
}
GRIP_COLS = 6
GRIP_WRIST_PY = 768 + round(0.075 / 0.000291)  # the wrist's row in a grip frame (run_views.ts: STUDIO_Y - 0.075)
GRIP_ROWS = (230, 1330)  # the rows of a grip frame kept in the sheet


def side_by_side(left, right):
    h = max(left.height, right.height)
    sheet = Image.new("RGB", (left.width + GAP + right.width, h), PAPER)
    sheet.paste(left, (0, 0))
    sheet.paste(right, (left.width + GAP, 0))
    return sheet


def crop_x3(img, cx, cy):
    """The third of the picture about a pixel, made three times as large (Lanczos)."""
    w, h = img.width // 3, img.height // 3
    x0 = min(max(cx - w // 2, 0), img.width - w)
    y0 = min(max(cy - h // 2, 0), img.height - h)
    return img.crop((x0, y0, x0 + w, y0 + h)).resize((w * 3, h * 3), Image.LANCZOS)


def padded_crop(img, box, fill=BLANK):
    x0, y0, x1, y1 = box
    out = Image.new("RGB", (x1 - x0, y1 - y0), fill)
    sx0, sy0, sx1, sy1 = max(x0, 0), max(y0, 0), min(x1, img.width), min(y1, img.height)
    if sx1 > sx0 and sy1 > sy0:
        out.paste(img.crop((sx0, sy0, sx1, sy1)), (sx0 - x0, sy0 - y0))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--approved", required=True)
    ap.add_argument("--tiers", default="film,rough")
    ap.add_argument("--quality", type=int, default=88)
    a = ap.parse_args()
    for name in ("H3", "H4", "H5"):
        p = os.path.realpath(os.path.join(a.approved, name + ".png"))
        if "/references/approved/" in p:
            sys.exit("give copies of the approved pictures, never the files of references/approved")
    appr = {n: Image.open(os.path.join(a.approved, n + ".png")).convert("RGB") for n in ("H3", "H4", "H5")}
    os.makedirs(os.path.join(a.out, "raw"), exist_ok=True)
    made = []

    def raw(name, tier):
        p = os.path.join(a.raw, f"{name}_{tier}.png")
        return (Image.open(p).convert("RGB"), json.load(open(p + ".record.json"))) if os.path.exists(p) else (None, None)

    def keep_raw(name, tier, img, rec):
        """The raw picture goes into the pass's folder as a JPEG (the PNG is too heavy to keep), its record beside it."""
        p = os.path.join(a.out, "raw", f"{name}_{tier}.jpg")
        img.save(p, quality=92, subsampling=0)
        json.dump({**rec, "keptAs": "JPEG quality 92 of the runner's PNG"}, open(p + ".record.json", "w"), indent=2)

    def save(name, tier, sheet, recs, what):
        p = os.path.join(a.out, f"hands_{name}_{tier}.jpg")
        sheet.save(p, quality=a.quality, subsampling=0)
        commits = sorted({r["commit"] for r in recs})
        json.dump({"what": what, "layout": "build left, approved right" if "approved" in what else what, "tier": tier,
                   "commit": commits[0] if len(commits) == 1 else commits, "madeFrom": [f"raw/{r['view']}_{tier}.jpg" for r in recs],
                   "made": recs[0]["made"], "size": list(sheet.size)}, open(p + ".record.json", "w"), indent=2)
        made.append(os.path.basename(p))

    for tier in a.tiers.split(","):
        for view, sheet_name in (("h3", "H3"), ("h4", "H4"), ("seat", "H5")):
            img, rec = raw(view, tier)
            if img is None:
                continue
            keep_raw(view, tier, img, rec)
            save(view, tier, side_by_side(img, appr[sheet_name]), [rec], f"the view {view} beside the approved picture {sheet_name}, one size")
        for view, (sheet_name, cx, cy) in X3.items():
            img, rec = raw(view, tier)
            if img is None:
                continue
            keep_raw(view, tier, img, rec)
            save(view, tier, side_by_side(img, crop_x3(appr[sheet_name], cx, cy)), [rec], f"3x: the build at three times the scale beside the same third of the approved picture {sheet_name} about pixel {cx},{cy}, made three times as large")
        for view, (cx, cy) in SEAT_X3.items():
            img, rec = raw(view, tier)
            if img is None:
                continue
            keep_raw(view, tier, img, rec)
            save(view, tier, side_by_side(img, crop_x3(appr["H5"], cx, cy)), [rec], f"3x from the seat beside a third of the approved picture H5 about pixel {cx},{cy}, made three times as large")
        img, rec = raw("fan", tier)
        if img is not None:
            keep_raw("fan", tier, img, rec)
            save("fan", tier, img, [rec], "the view hands.fan from the seat (no approved picture is beside it: kit/07-QUALITY-BAR.md)")
        for f, names in enumerate(GRIPS):
            palm, prec = raw(f"grips{f + 1}_palm", tier)
            side, srec = raw(f"grips{f + 1}_side", tier)
            if palm is None or side is None:
                continue
            keep_raw(f"grips{f + 1}_palm", tier, palm, prec)
            keep_raw(f"grips{f + 1}_side", tier, side, srec)
            y0, y1 = GRIP_ROWS
            rows = [palm.crop((0, y0, W, y1)), side.crop((0, y0, W, y1))]
            third = Image.new("RGB", (W, y1 - y0), BLANK)
            cell = W // GRIP_COLS
            for i, g in enumerate(names):
                if g not in GRIP_APPROVED:
                    continue
                sheet_name, wx, wy = GRIP_APPROVED[g]
                # the same scale; the approved wrist where the build's wrist is in its cell
                cx = round((i + 0.5) * cell)
                box = (wx - cell // 2, wy - (GRIP_WRIST_PY - y0), wx - cell // 2 + cell - 4, wy - (GRIP_WRIST_PY - y0) + (y1 - y0))
                third.paste(padded_crop(appr[sheet_name], box), (cx - cell // 2 + 2, 0))
            sheet = Image.new("RGB", (W, 3 * (y1 - y0) + 2 * GAP), PAPER)
            for r, im in enumerate(rows + [third]):
                sheet.paste(im, (0, r * (y1 - y0 + GAP)))
            save(f"grips{f + 1}", tier, sheet, [prec, srec], "each core grip holding its thing: top row palm to the viewer, middle row from the thumb's side, bottom row the approved picture of that grip where there is one (blank where there is none), one scale; columns left to right: " + ", ".join(names))
    print("\n".join(made))


if __name__ == "__main__":
    main()
