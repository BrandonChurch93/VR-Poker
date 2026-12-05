#!/usr/bin/env python3
"""The mouth at rest, read down three columns of a rest_front pair (the sheet's tile left, the render right).

  python3 pipeline/heads/donnie/lip_columns.py --pair <rest_front pair> [--full]

It reads pictures only. A half is 600 x 680 at 2 px a mm; column 300 is the middle of the face, 270 and 240 are
15 and 30 mm to the picture's left. At each column, for each half:
  line        the darkest row between the lips (rows 428..442) and its colour (mean of 5 pixels across)
  lipEnds     the first row under the line where red minus green has fallen half way from the lower lip's to the
              skin's under it (the lower lip's lower edge)
  lowerLip    the median colour of the rows from 6 under the line to 4 over lipEnds
  shadeUnder  the darkest row from lipEnds to row 482 and its colour, and the row where the skin is light again
              (within 10 of 255 of its lightness at row 482)
  paleBetweenTheLips   in the box columns 250..350, rows 428..440 of each half: the pixels that are neither lip, line nor
              skin, that is, lighter than 55 of 255 with red minus green under 30 (a tooth seen in a gap is; the lips',
              the dark line's and the skin's colours are not), the columns they span and the tallest run of them
--full adds every second row's colour."""
import argparse, json
import numpy as np
from PIL import Image

HALF, GAP = 600, 12


def column(im, x0, x):
    rows = {}
    for y in range(406, 484, 2):
        rows[y] = im[y, x0 + x - 2:x0 + x + 3].mean(0)
    return rows


def read(rows):
    ys = sorted(rows)
    light = {y: float(rows[y].mean()) for y in ys}
    rg = {y: float(rows[y][0] - rows[y][1]) for y in ys}
    line = min((y for y in ys if 428 <= y <= 442), key=lambda y: light[y])
    lip_rg = float(np.median([rg[y] for y in ys if line + 6 <= y <= line + 14]))
    skin_rg = rg[482]
    ends = next((y for y in ys if y > line + 6 and rg[y] < 0.5 * (lip_rg + skin_rg)), None)
    lip = [rows[y] for y in ys if line + 6 <= y <= (ends or 470) - 4]
    under = [y for y in ys if y >= (ends or 460)]
    dark = min(under, key=lambda y: light[y])
    again = next((y for y in under if y > dark and light[y] > light[482] - 10), 482)
    c = lambda v: [int(round(float(a))) for a in v]
    return dict(line=dict(row=line, colour=c(rows[line])), lipEnds=ends, lowerLip=c(np.median(np.array(lip), 0)) if lip else None,
                shadeUnder=dict(darkestRow=dark, colour=c(rows[dark]), lightAgainAtRow=again))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", required=True)
    ap.add_argument("--full", action="store_true")
    a = ap.parse_args()
    im = np.asarray(Image.open(a.pair).convert("RGB")).astype(float)
    out = {}
    for x in (300, 270, 240):
        s, r = column(im, 0, x), column(im, HALF + GAP, x)
        out[f"column{x}"] = dict(mmFromTheMiddle=(x - 300) / 2, sheet=read(s), render=read(r))
        if a.full:
            out[f"column{x}"]["rows"] = {str(y): dict(sheet=[int(round(v)) for v in s[y]], render=[int(round(v)) for v in r[y]]) for y in sorted(s)}
    for name, x0 in (("sheet", 0), ("render", HALF + GAP)):
        box = im[428:441, x0 + 250:x0 + 351]
        pale = (box.mean(2) > 55) & (box[..., 0] - box[..., 1] < 30)
        cols = np.where(pale.any(0))[0]
        out.setdefault("paleBetweenTheLips", {})[name] = dict(pixels=int(pale.sum()), columns=[int(cols.min()) + 250, int(cols.max()) + 250] if len(cols) else None,
                                                              tallestPx=int(pale.sum(0).max()))
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
