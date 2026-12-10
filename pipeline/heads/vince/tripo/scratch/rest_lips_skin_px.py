#!/usr/bin/env python3
"""rest_lips_skin_px.py <draw A's folder (the placed film)> <draw B's folder (the made film)>: R7 of rest_lips_skin_film.bars.txt. Writes nothing.
The slit's place in a still: the box of the five points' px in draw A's still (weights.jsonl, foldRead.fourPx), widened by 4 px each way
in a close still and 2 px in a seat still. Lum is Rec. 709 of 255. R7a: seat stills, px that differ at all outside the slit's place: 0.
R7b: close stills, px that differ outside it: counted and named. R7c: in every still, outside the slit's place, 8-joined sets of 4 px
or more, each darker in the make than in draw A by more than 10.0 Lum: 0. Inside the slit's place: counted, no bar."""
import hashlib, json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
A, B = sys.argv[1:3]
W = {os.path.basename(json.loads(l)['cell']): json.loads(l) for l in open(A + '/weights.jsonl')}
WB = {os.path.basename(json.loads(l)['cell']): json.loads(l) for l in open(B + '/weights.jsonl')}
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
box = lambda m: (lambda ys, xs: 'x %d..%d y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()) if len(xs) else 'none')(*np.nonzero(m))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
ok7a = ok7c = True
for nm in sorted(W):
    w = W[nm]; fr = w['foldRead']; px = {int(k): v for k, v in fr['fourPx'].items()}
    a = np.asarray(Image.open(A + '/' + nm).convert('RGB')).astype(float); b = np.asarray(Image.open(B + '/' + nm).convert('RGB')).astype(float)
    assert a.shape == b.shape == (720, 1280, 3)
    close = '_close_' in nm; pad = 4 if close else 2
    xs = [v[0] for v in px.values()]; ys = [v[1] for v in px.values()]
    x0, x1, y0, y1 = int(np.floor(min(xs))) - pad, int(np.floor(max(xs))) + pad, int(np.floor(min(ys))) - pad, int(np.floor(max(ys))) + pad
    slit = np.zeros(a.shape[:2], bool); slit[max(y0, 0):y1 + 1, max(x0, 0):x1 + 1] = True
    df = np.abs(a - b).max(2); dl = lum(b) - lum(a); out = (df > 0) & ~slit; ins = (df > 0) & slit
    lab, n = ndi.label((dl < -10.0) & ~slit, structure=np.ones((3, 3))); sizes = np.bincount(lab.ravel())[1:] if n else np.array([]); sets = int((sizes >= 4).sum())
    print('%s   draw A sha256 %s.. | draw B %s..' % (nm, sha(A + '/' + nm), sha(B + '/' + nm)))
    print('   the page: tick %s, line %s, action %s; mesh %s of %d points; triangles 36927 %s, 16763 %s; camera fov %s; shapes in draw A and draw B equal: %s' % (w['tick'], w['lineId'], w['action'], fr['meshName'], fr['meshPoints'], fr['tri4022'], fr['tri4023'], fr['camFov'], w['shapes'] == WB[nm]['shapes']))
    print('   mouth weights: %s' % json.dumps({k: v for k, v in w['shapes'].items() if not k.startswith(('eye', 'brow', 'cheek', 'nose'))}))
    print('   the five points px: %s; the slit\'s place: x %d..%d y %d..%d' % (json.dumps(px), x0, x1, y0, y1))
    print('   px that differ at all: %d in the still; INSIDE the slit\'s place %d (greatest %d levels; paler by over 3.0 Lum %d, darker %d); OUTSIDE %d' % ((df > 0).sum(), ins.sum(), df[slit].max(), ((dl > 3) & slit).sum(), ((dl < -3) & slit).sum(), out.sum()))
    if close:
        print('   R7b (counted and named, no bar): outside the slit\'s place %d px differ, %s, greatest %d levels; paler by over 3.0 Lum %d, darker by over 3.0 Lum %d; greatest paler %+.1f, greatest darker %+.1f' % (out.sum(), box(out), df[~slit].max(), ((dl > 3) & ~slit).sum(), ((dl < -3) & ~slit).sum(), dl[~slit].max(), dl[~slit].min()))
    else:
        ok7a &= out.sum() == 0
        print('   R7a (bar 0): outside the slit\'s place %d px differ%s: %s' % (out.sum(), '' if not out.sum() else ' (%s, greatest %d levels)' % (box(out), df[~slit].max()), 'MET' if out.sum() == 0 else 'NOT MET'))
    ok7c &= sets == 0
    print('   R7c (bar 0): outside the slit\'s place, joined sets of 4 px or more darker by over 10.0 Lum: %d (px darker by over 10.0 Lum: %d; the largest set %d px): %s' % (sets, ((dl < -10) & ~slit).sum(), int(sizes.max()) if len(sizes) else 0, 'MET' if sets == 0 else 'NOT MET'))
print('R7a over the four seat stills: %s. R7c over the eight stills: %s.' % ('MET' if ok7a else 'NOT MET', 'MET' if ok7c else 'NOT MET'))
