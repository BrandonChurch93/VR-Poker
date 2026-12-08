"""The fold from the nose's wing round the mouth's corner, read on a face pair (sheet half left, render half right,
`--pxmm` px a mm, the eye line on row `--eye-row`, the face's middle on each half's middle column).
Rule: on each row named (mm under the eye line) and each side, the grey (mean of R, G, B over 5 x 5 px) is read from
`--from-mm` to `--to-mm` from the middle. The fold is the lowest grey that has a higher grey on both sides of it;
its depth is that grey as a share of the lower of the two highest greys beside it (1 = no fold; no such lowest
point = 1). Columns darker than `--hair`, and those within `--off-hair-mm` of one, are the moustache or the nostril and are left out."""
import argparse, json
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
ap.add_argument('--pair', required=True); ap.add_argument('--half', type=int, default=600); ap.add_argument('--gap', type=int, default=12)
ap.add_argument('--pxmm', type=float, default=2.0); ap.add_argument('--eye-row', type=int, default=250)
ap.add_argument('--rows-mm', default='-50,-56,-62,-68'); ap.add_argument('--from-mm', type=float, default=24.0); ap.add_argument('--to-mm', type=float, default=80.0)
ap.add_argument('--hair', type=int, default=112); ap.add_argument('--off-hair-mm', type=float, default=2.5); ap.add_argument('--out')
a = ap.parse_args()
im = np.asarray(Image.open(a.pair).convert('RGB')).astype(float).mean(2)
def read(h):
    out = {}
    for z in [float(v) for v in a.rows_mm.split(',')]:
        r = a.eye_row - int(round(z * a.pxmm)); o = {}
        for side, sg in (('pictureLeft', -1), ('pictureRight', 1)):
            xs = np.arange(a.from_mm, a.to_mm + 0.01, 1.0 / a.pxmm)
            g = np.array([h[r - 2:r + 3, int(a.half / 2 + sg * x * a.pxmm) - 2:int(a.half / 2 + sg * x * a.pxmm) + 3].mean() for x in xs])
            dark = g < a.hair; n = int(round(a.off_hair_mm * a.pxmm))
            ok = ~np.array([dark[max(0, i - n):i + n + 1].any() for i in range(len(g))])
            best = None
            for i in range(2, len(g) - 2):
                if not ok[i] or not ok[:i].any() or not ok[i + 1:].any(): continue
                l = g[:i][ok[:i]].max(); rr = g[i + 1:][ok[i + 1:]].max()
                if g[i] < l and g[i] < rr:
                    sh = g[i] / min(l, rr)
                    if best is None or sh < best[0]: best = (sh, xs[i], g[i])
            o[side] = dict(greyShare=round(best[0], 3), atMm=round(float(best[1]), 1), grey=round(float(best[2]))) if best else dict(greyShare=1.0)
        out['%g' % z] = o
    return out
res = dict(pair=a.pair, rule=__doc__.strip(), sheet=read(im[:, :a.half]), render=read(im[:, a.half + a.gap:a.half * 2 + a.gap]))
for k in ('sheet', 'render'):
    print(k, json.dumps(res[k]))
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
