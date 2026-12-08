#!/usr/bin/env python3
"""The laughing upper lip and the upper teeth, read down the middle of a pair (the sheet's tile left, the render right).

  python3 pipeline/heads/donnie/lip_band.py --pair <pair.png> [--half 600 --gap 12 --pxmm 2 --eyerow 250]
  python3 pipeline/heads/donnie/lip_band.py --pair <mouth pair at 3x> --half 900 --gap 16 --pxmm 6 --top-mm -38

It reads pictures only. The middle column of each half is the middle of the face; the colour of a row is the median
of the 3 mm about it (the seam between the two middle teeth lies on that column; a mean takes its dark in). Going UP from the dark inside
of the mouth (the first run of 3 mm or more, lower than 84 mm under the eye line, with lightness, the mean of r, g, b,
under 60):
  teeth       red less green under 48 and lightness over 100: the run that ends on the dark inside (or within 1.5 mm of it: a line of shade lies between)
  band        the upper lip's red: red less green 55 or more and lightness 132 or less (the reader's dark band; the
              lighter skin between the moustache and the lip is not in it): the run that ends on the teeth
Each is given in millimetres, in pixels of the pack's 1x pair (2 px a mm) and as a share of the distance between the
irises (92.16 mm on the built head). It also gives the row of the upper teeth's lower edge at 4 mm steps from 24 mm
left to 24 mm right of the middle (in mm under the eye line; nan where no tooth is seen) and its spread."""
import argparse, json
import numpy as np
from PIL import Image

IRISES_MM = 92.16


def runs(mask):
    out, s = [], None
    for i, m in enumerate(list(mask) + [False]):
        if m and s is None:
            s = i
        if not m and s is not None:
            out.append((s, i)); s = None
    return out


def read(im, x0, half, pxmm, top_mm):
    """top_mm: millimetres from the eye line (up is plus) of the half's top row."""
    row = lambda z: int(round((top_mm - z) * pxmm))            # z in mm from the eye line
    mm = lambda r: top_mm - r / pxmm
    def col(xmm):
        c = x0 + half // 2 + int(round(xmm * pxmm)); w = max(1, int(round(1.5 * pxmm)))
        return np.median(im[:, c - w:c + w + 1], axis=1)
    def read_col(c):
        """(band, teeth) as (first row, row after the last) or None: upward from the dark inside of the mouth."""
        lum, rg = c.mean(1), c[:, 0] - c[:, 1]
        dark = lum < 60
        dark[:row(-84)] = False
        dr = [r for r in runs(dark) if r[1] - r[0] >= 3 * pxmm]
        if not dr:
            return None, None
        gap = int(round(1.5 * pxmm))
        def up(end, ok):                                       # the run of `ok` rows that ends at `end` (or within 1 mm over it)
            e = end
            while e > end - gap and e > 0 and not ok[e - 1]:
                e -= 1
            s_ = e
            while s_ > 0 and ok[s_ - 1]:
                s_ -= 1
            return (s_, e) if e > s_ else None
        t = up(dr[0][0], (rg < 48) & (lum > 100))
        if t is None:
            return None, None
        return up(t[0], (rg >= 55) & (lum <= 132)), t
    b, t = read_col(col(0))
    if t is None:
        return dict(teeth=None)
    out = {}
    give = lambda n: dict(mm=round(n / pxmm, 1), pxOnThePack=round(n / pxmm * 2, 1), shareOfIrises=round(n / pxmm / IRISES_MM, 3))
    out["band"] = dict(fromMm=round(mm(b[0]), 1), toMm=round(mm(b[1]), 1), **give(b[1] - b[0])) if b else None
    out["teeth"] = dict(fromMm=round(mm(t[0]), 1), toMm=round(mm(t[1]), 1), **give(t[1] - t[0]))
    edge = []
    for x in range(-24, 25, 4):
        tt = read_col(col(x))[1]
        edge.append(round(mm(tt[1]), 1) if tt else float("nan"))
    out["upperTeethLowerEdgeMm"] = edge
    e = np.array(edge)[2:-2]                                    # 16 mm each side of the middle
    out["lowerEdgeSpreadWithin16Mm"] = round(float(np.nanmax(e) - np.nanmin(e)), 1) if np.isfinite(e).any() else None
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", required=True); ap.add_argument("--half", type=int, default=600); ap.add_argument("--gap", type=int, default=12)
    ap.add_argument("--pxmm", type=float, default=2.0); ap.add_argument("--eyerow", type=float, default=250.0); ap.add_argument("--top-mm", type=float, default=None)
    a = ap.parse_args()
    im = np.asarray(Image.open(a.pair).convert("RGB")).astype(float)
    top = a.top_mm if a.top_mm is not None else a.eyerow / a.pxmm
    out = dict(pair=a.pair, sheet=read(im, 0, a.half, a.pxmm, top), render=read(im, a.half + a.gap, a.half, a.pxmm, top))
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
