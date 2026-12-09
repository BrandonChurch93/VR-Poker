import sys, json, numpy as np
from PIL import Image
a, b, pat = sys.argv[1:4]; K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/lip_crest_lit.json'))
for t in ('film', 'rough'):
    A = np.asarray(Image.open(a + '/' + pat.replace('T', t)).convert('RGB')).astype(int); B = np.asarray(Image.open(b + '/' + pat.replace('T', t)).convert('RGB')).astype(int)
    d = np.abs(A - B).max(2); ch = d > 8; inb = np.zeros(ch.shape, bool); out = {}
    for n in ('theLeftCornersFold', 'theRightCornersFold', 'overTheUpperRow', 'underTheLowerRow'):
        x0, y0, x1, y1 = K[n]['boxPx']; out[n] = int(ch[y0:y1, x0:x1].sum())
        if n != 'underTheLowerRow': inb[y0:y1, x0:x1] = True
    o = ch & ~inb; ys, xs = np.nonzero(o)
    print(t, 'px differing by more than 8:', int(ch.sum()), 'in the boxes', out, 'outside the two corner boxes and the upper strip:', int(o.sum()), 'their box', [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, 'greatest difference outside', int(d[o].max()) if o.any() else 0)
