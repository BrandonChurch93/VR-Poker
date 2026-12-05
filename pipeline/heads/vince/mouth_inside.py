"""The open mouth read off the 3x mouth pair (sheet half left, render half right): the opening's height, how much of
the lower teeth one sees, and how light and how even the inside is.
Rule: a tooth pixel is light and pale (least of R, G, B over `--light`, and R - G under `--pale`), as in teeth_count.py.
In every column within `--half-span-mm` of the middle, between `--from-mm` and `--to-mm` under the eye line, the runs
of tooth pixels at least `--least-mm` tall are found. A column counts when it has an upper run and a lower run with at
least `--apart-mm` of no tooth between them.
 - openingMm: the median over those columns of the distance from the upper run's top to the lower run's bottom (the
   upper lip's edge lies on the upper teeth and the lower lip's on the lower teeth, in both pictures).
 - lowerTeethSeenMm: the median height of the lower run; upperTeethSeenMm the upper's.
 - insideOverCheek: the mean grey of the pixels between the two runs, over the mean grey of the skin beside the mouth
   (two blocks `--cheek-mm` from the middle, `--cheek-rows-mm` under the eye line).
 - insideDarkShare: the share of those inside pixels darker than `--dark` of the inside's own median (dark wedges
   in an inside that is otherwise even).
 - lowerRowColumnsMm: how far along the lower row is seen at all (first to last column with a lower run of any height
   over 1 mm, within 45 mm of the middle).
Every length is also given in px on a pack pair (2 px a mm) and as a share of the distance between the irises (92.16 mm).
usage: mouth_inside.py --pair laughing_mouth_at_3x.png [--half 900 --gap 16 --pxmm 6 --top-mm -38] [--out file.json]"""
import argparse, json
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--pair', required=True); ap.add_argument('--half', type=int, default=900); ap.add_argument('--gap', type=int, default=16)
ap.add_argument('--pxmm', type=float, default=6.0); ap.add_argument('--top-mm', type=float, default=-38.0)
ap.add_argument('--from-mm', type=float, default=-78.0); ap.add_argument('--to-mm', type=float, default=-128.0)
ap.add_argument('--light', type=int, default=100); ap.add_argument('--pale', type=int, default=40)
ap.add_argument('--least-mm', type=float, default=1.0); ap.add_argument('--apart-mm', type=float, default=4.0)
ap.add_argument('--half-span-mm', type=float, default=10.0); ap.add_argument('--dark', type=float, default=0.6)
ap.add_argument('--cheek-mm', default='62,72'); ap.add_argument('--cheek-rows-mm', default='-100,-112')
ap.add_argument('--out')
a = ap.parse_args()
im = np.asarray(Image.open(a.pair).convert('RGB')).astype(float)
r0, r1 = int((a.top_mm - a.from_mm) * a.pxmm), int((a.top_mm - a.to_mm) * a.pxmm)
IPD = 92.16


def runs_of(col):
    ys = np.flatnonzero(col)
    if len(ys) == 0:
        return []
    return [(int(r[0]), int(r[-1]) + 1) for r in np.split(ys, np.flatnonzero(np.diff(ys) > 2) + 1) if len(r) >= a.least_mm * a.pxmm]


def lengths(mm):
    return dict(mm=round(mm, 1), pxOnThePack=round(mm * 2, 1), ofTheEyesDistance=round(mm / IPD, 3))


def read(h):
    W = h.shape[1]
    reg = h[r0:r1]
    tooth = (reg.min(2) > a.light) & (reg[:, :, 0] - reg[:, :, 1] < a.pale)
    grey = reg.mean(2)
    opening, low, up, inside = [], [], [], []
    for x in range(int(W / 2 - a.half_span_mm * a.pxmm), int(W / 2 + a.half_span_mm * a.pxmm)):
        rs = runs_of(tooth[:, x])
        if len(rs) < 2 or rs[-1][0] - rs[0][1] < a.apart_mm * a.pxmm:
            continue
        opening.append(rs[-1][1] - rs[0][0]); up.append(rs[0][1] - rs[0][0]); low.append(rs[-1][1] - rs[-1][0])
        seg = grey[rs[0][1] + 2:rs[-1][0] - 2, x]
        inside.append(seg[~tooth[rs[0][1] + 2:rs[-1][0] - 2, x]])
    if not opening:
        return dict(columns=0)
    inside = np.concatenate(inside)
    c0, c1 = [float(v) for v in a.cheek_mm.split(',')]; z0, z1 = [float(v) for v in a.cheek_rows_mm.split(',')]
    rows = slice(int((a.top_mm - z0) * a.pxmm), int((a.top_mm - z1) * a.pxmm))
    cheek = np.concatenate([h[rows, int(W / 2 + s * c1 * a.pxmm) if s < 0 else int(W / 2 + c0 * a.pxmm):int(W / 2 + s * c0 * a.pxmm) if s < 0 else int(W / 2 + c1 * a.pxmm)].mean(2).ravel() for s in (-1, 1)])
    lowrow = [x for x in range(int(W / 2 - 45 * a.pxmm), int(W / 2 + 45 * a.pxmm))
              if (lambda rs: len(rs) >= 2 and rs[-1][0] - rs[0][1] >= a.apart_mm * a.pxmm)(runs_of(tooth[:, x]))]
    return dict(columns=len(opening), opening=lengths(float(np.median(opening)) / a.pxmm), lowerTeethSeen=lengths(float(np.median(low)) / a.pxmm),
                upperTeethSeen=lengths(float(np.median(up)) / a.pxmm), insideGrey=round(float(inside.mean()), 1), cheekGrey=round(float(cheek.mean()), 1),
                insideOverCheek=round(float(inside.mean() / cheek.mean()), 3), insideDarkShare=round(float((inside < a.dark * np.median(inside)).mean()), 3),
                lowerRowColumnsMm=[round((min(lowrow) - W / 2) / a.pxmm, 1), round((max(lowrow) - W / 2) / a.pxmm, 1)] if lowrow else None)


res = dict(pair=a.pair, rule=__doc__.split('usage')[0].strip(), sheet=read(im[:, :a.half]), render=read(im[:, a.half + a.gap:a.half * 2 + a.gap]))
print(json.dumps({k: v for k, v in res.items() if k != 'rule'}))
if a.out:
    json.dump(res, open(a.out, 'w'), indent=1)
