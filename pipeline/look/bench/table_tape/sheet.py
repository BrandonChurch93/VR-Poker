#!/usr/bin/env python3
"""The tape on the rail (the lead's B1538, Dec 6, 2026): the crops of the stills at 3840x2160 and the counts.
   python3 pipeline/look/bench/table_tape/sheet.py
Reads out/work/table_tape/{b3x_rough,a3x_rough,a3x_film}.png (still.mjs: room.v1, lamp on, preset
hand.before-draw, frame 33), each with still.mjs's own record, and the 20 draws of draws.mjs in
out/work/table_tape/{after_rough,after_film}. Writes beside this file:
  tape_3x.jpg       the box about the tape, each pixel drawn 2 by 2: the left tree's still on the left, the
                    right tree's on the right (which tree is which: tape_3x.jpg.record.json)
  tape_3x_film.jpg  the same box of the film tier's still, one tree
  counts.json       the numbers, all read from the PNGs
A still whose record says +changes stops the run. No picture carries a word."""
import glob, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = "out/work/table_tape"
BOX = (560, 1800, 1160, 2160)  # at 3840x2160: the grey tape on the front-left rail and the rail about it
POLY = [(728, 2010), (938, 1922), (980, 2015), (742, 2120)]  # at 3840x2160: inside the tape, clear of its edge
DRAW_BOX = (236, 640, 318, 712)  # at 1280x720, as read.py

def full(short):
    assert "+changes" not in short, short
    return subprocess.check_output(["git", "rev-parse", short], text=True).strip()
def still(name):
    rec = json.load(open(f"{WORK}/{name}.png.record.json"))
    return Image.open(f"{WORK}/{name}.png").convert("RGB"), rec, full(rec["commit"])
def crop2(im):
    c = im.crop(BOX)
    return c.resize((c.size[0] * 2, c.size[1] * 2), Image.NEAREST)
def brown(im):
    """Pixels of the rail's brown inside the tape: red over blue by more than 40 levels and by more than half."""
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).polygon(POLY, fill=255)
    m = np.asarray(mask) > 0
    a = np.asarray(im, dtype=np.int16)
    r, b = a[..., 0], a[..., 2]
    return int((((r - b) > 40) & (r > 1.5 * b) & m).sum()), int(m.sum())
def draws(folder):
    files = sorted(glob.glob(f"{WORK}/{folder}/f*.png"))
    commits = {full(json.load(open(f + ".record.json"))["commit"]) for f in files}
    assert len(commits) == 1, commits
    whole = np.stack([np.asarray(Image.open(f).convert("RGB"), dtype=np.int16) for f in files])
    def box(b):
        ap = (whole[:, b[1]:b[3], b[0]:b[2]].max(0) - whole[:, b[1]:b[3], b[0]:b[2]].min(0)).max(-1)
        return {"box": list(b), "pixelsInBox": int(ap.size), "pixelsOver8LevelsApartBetweenTwoDraws": int((ap > 8).sum()), "mostApartLevels": int(ap.max()), "pixelsThatDifferAtAll": int((ap > 0).sum())}
    # The rail's brown inside the tape in each draw (the polygon of the 3x stills, at a third).
    mask = Image.new("L", (1280, 720), 0)
    ImageDraw.Draw(mask).polygon([(x / 3, y / 3) for x, y in POLY], fill=255)
    m = np.asarray(mask) > 0
    r, bl = whole[..., 0], whole[..., 2]
    brownEach = (((r - bl) > 40) & (r > 1.5 * bl) & m[None]).reshape(len(files), -1).sum(1)
    all_ = (whole.max(0) - whole.min(0)).max(-1)
    return {"commit": commits.pop(), "draws": len(files), "frames": [int(os.path.basename(f)[1:4]) for f in files],
            "aboutTheTape": box(DRAW_BOX),
            "otherBoxesOfTheSameSize": {"the rail beside the tape, no tape in it": box((330, 640, 412, 712)), "the felt": box((600, 560, 682, 632)), "the wall": box((100, 100, 182, 172))},
            "wholeFrame": {"pixels": int(all_.size), "pixelsOver8LevelsApartBetweenTwoDraws": int((all_ > 8).sum())},
            "railBrownPixelsInsideTheTapeMostInOneDraw": int(brownEach.max())}

left, lrec, lfull = still("b3x_rough")
right, rrec, rfull = still("a3x_rough")
film, frec, ffull = still("a3x_film")
a, b = crop2(left), crop2(right)
gap = 12
pair = Image.new("RGB", (a.size[0] * 2 + gap, a.size[1]), (128, 128, 128))
pair.paste(a, (0, 0)); pair.paste(b, (a.size[0] + gap, 0))
pair.save(f"{HERE}/tape_3x.jpg", quality=90, subsampling=0)
crop2(film).save(f"{HERE}/tape_3x_film.jpg", quality=90, subsampling=0)
common = {"view": "room.v1", "lamp": 1, "preset": "hand.before-draw", "frame": 33, "format": "3840x2160", "box": list(BOX), "drawn": "each pixel of the box 2 by 2, nearest", "jpeg": "quality 90, no chroma subsampling",
          "heads": "no head is in the box", "madeBy": "src/world/bench/still.mjs in each tree, then pipeline/look/bench/table_tape/sheet.py", "numbers": "none is read from this JPEG's pixels; counts.json is read from the PNG stills"}
json.dump({"what": "the grey tape on the front-left rail from the seat; the left tree's still on the left, the right tree's on the right",
           "left": {"commit": lfull, "made": lrec["made"], "note": "the tape as the model has it"}, "right": {"commit": rfull, "made": rrec["made"], "note": "the tape stood off the rail on the rough tier (draw.ts, TAPE_LIFT_M)"},
           "commit": rfull, "tier": "rough", **common}, open(f"{HERE}/tape_3x.jpg.record.json", "w"), indent=1)
json.dump({"what": "the grey tape on the front-left rail from the seat, the film tier", "commit": ffull, "made": frec["made"], "tier": "film", **common}, open(f"{HERE}/tape_3x_film.jpg.record.json", "w"), indent=1)
lb, n = brown(left); rb, _ = brown(right); fb, _ = brown(film)
d = (np.abs(np.asarray(left, dtype=np.int16) - np.asarray(right, dtype=np.int16)).max(-1) > 8)
ys, xs = np.nonzero(d)
counts = {
    "note": "All read from PNGs drawn from clean trees (each record's commit has no +changes). Headset: UNKNOWN.",
    "stills3x": {"polygonInsideTheTape": POLY, "pixelsInPolygon": n,
                 "railBrownPixelsInsideTheTape": {"rough " + lfull: lb, "rough " + rfull: rb, "film " + ffull: fb},
                 "roughPair": {"pixelsOver8LevelsApart": int(d.sum()), "x": [int(xs.min()), int(xs.max())], "y": [int(ys.min()), int(ys.max())]}},
    "draws1x": {"rough": draws("after_rough"), "film": draws("after_film")},
}
json.dump(counts, open(f"{HERE}/counts.json", "w"), indent=1)
print(json.dumps(counts, indent=1))
