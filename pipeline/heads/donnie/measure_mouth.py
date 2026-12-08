#!/usr/bin/env python3
"""The open mouth of a front pair (the sheet's tile left, the render right), in shares of the distance between the pupils.

  python3 pipeline/heads/donnie/measure_mouth.py --pair <laugh pair> [--mask out.png]

It reads pictures only. A half is 600 x 680 at 2 px a mm, eye line on row 250, middle on column 300, the pupils
184.3 px apart. In the box columns 150..450, rows 380..540 of each half a pixel belongs to the opening when it is
  inside   red over green above 2.0 and lightness (mean of the three) under 110: the mouth's inside and the tongue, or
  tooth    lightness over 120, red minus green under 36 and red minus blue between 22 and 95: the teeth (the skin's
           red minus green is 40 or more; the grey ground has no colour).
Lips (red over green about 1.5 to 1.9), skin and mustache are neither. The joined patch of such pixels that holds most of the box's middle
(columns 250..350, rows 400..500) is the opening. Read from it:
  wide            its widest row's width (corner to corner), and the corners' columns and rows (the outermost column
                  of the patch on each side and the middle row of the patch in that column)
  tall            its height down the middle (the mean of the columns 296..304), down to the lower teeth where they
                  show under the tongue
  cornersOverMiddle  how far the corners' rows lie above (+) the lowest row of the opening's upper edge at the middle
  upperTeeth      the run of tooth pixels down from the upper edge at the middle (median of the columns 280..320)
  lowerTeeth      tooth pixels in the lower half of the opening, or under it within its columns and 45 rows: how many, the columns they span, and their rows at
                  five columns (an arc reads as rows that fall toward the middle)
  inside          the median colour of the inside pixels
  greyAtTheSides  inside the opening's outer fifths, the pixels whose red minus green is under 25 and whose lightness
                  is 60..140 (grey, neither tooth nor inside), a count
--mask writes the two masks side by side (white tooth, red inside)."""
import argparse, json
import numpy as np
from PIL import Image
from scipy import ndimage

HALF, GAP, IPD = 600, 12, 184.3
X0, X1, Y0, Y1 = 150, 450, 380, 540


def read(rgb):
    b = rgb[Y0:Y1, X0:X1].astype(float)
    L = b.mean(2); r, g, bl = b[..., 0], b[..., 1], b[..., 2]
    inside = (r / np.maximum(g, 1) > 2.0) & (L < 110)
    tooth = (L > 120) & (r - g < 36) & (r - bl > 22) & (r - bl < 95)
    lab, n = ndimage.label(ndimage.binary_closing(inside | tooth, iterations=1))
    if not n:
        return None, None
    core = np.zeros_like(inside); core[400 - Y0:500 - Y0, 250 - X0:350 - X0] = True      # the patch that holds most of the middle of the box
    sizes = ndimage.sum(core, lab, range(1, n + 1))
    m = lab == (1 + int(np.argmax(sizes)))
    ys, xs = np.where(m)
    cols = np.where(m.any(0))[0]; rows = np.where(m.any(1))[0]
    widths = m.sum(1); wide_row = int(np.argmax(widths))
    xl, xr = int(cols.min()), int(cols.max())
    yl = float(np.mean(np.where(m[:, xl:xl + 3].any(1))[0])); yr = float(np.mean(np.where(m[:, xr - 2:xr + 1].any(1))[0]))
    mid = slice(300 - X0 - 4, 300 - X0 + 5)
    top_mid = [np.where(m[:, c])[0].min() for c in range(mid.start, mid.stop) if m[:, c].any()]
    bot_mid = [np.where(m[:, c])[0].max() for c in range(mid.start, mid.stop) if m[:, c].any()]
    tall = float(np.mean(bot_mid) - np.mean(top_mid) + 1) if top_mid else 0.0
    runs = []
    for c in range(280 - X0, 321 - X0):
        if not m[:, c].any():
            continue
        y = int(np.where(m[:, c])[0].min()); k = 0
        while y + k < m.shape[0] and (tooth[y + k, c] or (k < 3 and m[y + k, c])):
            k += 1
        runs.append(k)
    half_row = (rows.min() + rows.max()) // 2
    # the lower teeth may lie under the tongue's lighter top, apart from the patch: tooth pixels under the patch's
    # middle, within its columns and within 45 rows of its lower edge, are lower teeth, and the opening runs down to them
    lower = tooth & m; lower[:half_row] = False
    lab2, n2 = ndimage.label(tooth & ~m)
    for q in range(1, n2 + 1):
        yy, xx = np.where(lab2 == q)
        if len(yy) < 6 or xx.min() < xl or xx.max() > xr or yy.min() < half_row:
            continue
        under = [np.where(m[:, c])[0].max() for c in np.unique(xx) if m[:, c].any()]
        if under and yy.min() - float(np.mean(under)) < 45:
            lower |= lab2 == q
    if lower.any():
        for c in range(mid.start, mid.stop):
            yy = np.where(lower[:, c])[0]
            if len(yy) and bot_mid:
                bot_mid.append(int(yy.max()))
        low_mid = [np.where(lower[:, c])[0].max() for c in range(mid.start, mid.stop) if lower[:, c].any()]
        if low_mid:
            bot_mid = low_mid
            tall = float(np.mean(bot_mid) - np.mean(top_mid) + 1)
    lcols = np.where(lower.any(0))[0]
    arc = {}
    for dx in (-40, -20, 0, 20, 40):
        c = 300 - X0 + dx
        yy = np.where(lower[:, c - 1:c + 2].any(1))[0]
        arc[str(dx)] = [int(yy.min()) + Y0, int(yy.max()) + Y0] if len(yy) else None
    fifth = max((xr - xl) // 5, 1)
    side = np.zeros_like(m); side[:, xl:xl + fifth] = True; side[:, xr - fifth + 1:xr + 1] = True
    grey = m & side & (r - g < 25) & (L > 60) & (L < 140)
    ins = b[inside & m]
    out = dict(wide=dict(px=int(xr - xl + 1), ofPupils=round((xr - xl + 1) / IPD, 3), cornerColumns=[xl + X0, xr + X0], cornerRows=[round(yl + Y0, 1), round(yr + Y0, 1)], widestRow=wide_row + Y0),
               tall=dict(px=round(tall, 1), ofPupils=round(tall / IPD, 3), upperEdgeRowAtMiddle=round(float(np.mean(top_mid)) + Y0, 1) if top_mid else None,
                         lowerEdgeRowAtMiddle=round(float(np.mean(bot_mid)) + Y0, 1) if bot_mid else None),
               cornersOverMiddlePx=round(float(np.mean(top_mid)) - 0.5 * (yl + yr), 1) if top_mid else None,
               upperTeeth=dict(px=round(float(np.median(runs)), 1), ofPupils=round(float(np.median(runs)) / IPD, 3)) if runs else None,
               lowerTeeth=dict(pixels=int(lower.sum()), columns=[int(lcols.min()) + X0, int(lcols.max()) + X0] if len(lcols) else None, rowsAtColumnsFromTheMiddle=arc),
               inside=dict(colour=[int(round(v)) for v in np.median(ins, 0)] if len(ins) else None, pixels=int(len(ins))),
               greyAtTheSides=int(grey.sum()), openingPixels=int(m.sum()))
    mask = np.zeros(b.shape, np.uint8); mask[m & inside] = (200, 40, 40); mask[m & tooth] = (255, 255, 255)
    return out, mask


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", required=True); ap.add_argument("--mask")
    a = ap.parse_args()
    im = np.asarray(Image.open(a.pair).convert("RGB"))
    s, ms = read(im[:, :HALF]); r, mr = read(im[:, HALF + GAP:HALF + GAP + HALF])
    out = dict(sheet=s, render=r)
    if s and r:
        out["renderOverSheet"] = dict(wide=round(r["wide"]["px"] / s["wide"]["px"], 3), tall=round(r["tall"]["px"] / max(s["tall"]["px"], 1e-6), 3),
                                      upperTeeth=round(r["upperTeeth"]["px"] / max(s["upperTeeth"]["px"], 1e-6), 3) if r["upperTeeth"] and s["upperTeeth"] else None)
    if a.mask and ms is not None and mr is not None:
        Image.fromarray(np.hstack([ms, np.full((ms.shape[0], GAP, 3), 128, np.uint8), mr])).save(a.mask)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
