# read_e8_rest_b.py: the second sum of the eighth way's read from the seat at rest: the silhouette (blue over red, closed by a disc of
# 4 px, the largest joined piece touching the box, holes filled) on each still; outline flips, thread flips, px that differ outside.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
T = '/tmp/wp/thr2'
def img(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
yy, xx = np.mgrid[-4:5, -4:5]; disc = (xx * xx + yy * yy) <= 16
for tier in ('rough', 'film'):
    a = img(f'{T}/of_{tier}/as_it_stands.png'); b = img(f'{T}/ofr9a2_{tier}/as_it_stands.png')
    d = np.abs(a - b).max(axis=2); ys, xs = np.nonzero(d > 0); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    P = 60; win = (slice(max(0, y0 - P), min(1530, y1 + P + 1)), slice(max(0, x0 - P), x1 + P + 1))
    def sil(im):
        m = (im[:, :, 2] - im[:, :, 0]) > 0; m = nd.binary_closing(m[win], structure=disc); lab, n = nd.label(m)
        inner = lab[P:-P, P:-P] if y1 + P + 1 <= 1530 else lab[P:, P:-P]
        ids, cnt = np.unique(inner[inner > 0], return_counts=True); k = ids[np.argmax(cnt)]
        return nd.binary_fill_holes(lab == k), m
    sa, ma = sil(a); sb, mb = sil(b); dw = d[win]
    raw = (((a[:, :, 2] - a[:, :, 0]) > 0) ^ ((b[:, :, 2] - b[:, :, 0]) > 0))[win]
    fl = sa ^ sb; both = sa & sb; out = ~sa & ~sb
    fy, fx = np.nonzero(fl)
    print('== %s: silhouette px before %d, after %d' % (tier, int(sa.sum()), int(sb.sum())))
    print('(E5b) px inside one silhouette and outside the other: %d (in to out %d, out to in %d)' % (int(fl.sum()), int((sa & ~sb).sum()), int((~sa & sb).sum())))
    if fl.any():
        lab, n = nd.label(fl); sizes = nd.sum(fl, lab, range(1, n + 1)); o = np.argsort(-sizes)[:4]
        print('    pieces %d; the largest: %s' % (n, '; '.join('%d px about x %d y %d' % (int(sizes[i]), int(nd.center_of_mass(fl, lab, i + 1)[1]) + win[1].start, int(nd.center_of_mass(fl, lab, i + 1)[0]) + win[0].start) for i in o)))
        # how far the edge moves: the distance of each flipped px to the other still's silhouette edge
        da = nd.distance_transform_edt(~sa); db = nd.distance_transform_edt(~sb); ia = nd.distance_transform_edt(sa); ib = nd.distance_transform_edt(sb)
        dep = np.where(sa & ~sb, ia, 0) + np.where(~sa & sb, ib, 0)
        print('    the deepest flipped px lies %.1f px inside its own silhouette; flipped px deeper than 2 px: %d, than 4 px: %d' % (dep.max(), int((dep > 2).sum()), int((dep > 4).sum())))
    print('(E5c) flips of (E5) inside both silhouettes: %d; in the flipped band %d; outside both %d; all %d' % (int((raw & both).sum()), int((raw & fl).sum()), int((raw & out).sum()), int(raw.sum())))
    o = (dw > 0) & out
    print('(E8) px that differ outside both silhouettes: %d; greatest step %d; over 8: %d; over 16: %d; farthest from a silhouette %.1f px' % (int(o.sum()), int(dw[o].max()) if o.any() else 0, int((dw[o] > 8).sum()), int((dw[o] > 16).sum()), float(nd.distance_transform_edt(~(sa | sb))[o].max()) if o.any() else 0))
    print('    px that differ inside both silhouettes: %d; in the flipped band: %d' % (int(((dw > 0) & both).sum()), int(((dw > 0) & fl).sum())))
