import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
# python3 pipeline/look/bench/hands_tools/fold_span.py "FILE|name|x0,y0,x1,y1[|poly]" ... : the fold span of a sleeve's forearm: the luma blurred BL px (the weave out), 10 px inside the cloth's outline:
# (95th - 5th percentile) over the median
BL = float(sys.argv[sys.argv.index('--blur') + 1]) if '--blur' in sys.argv else 6.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    p = a.split('|'); f, name = p[0], p[1]; x0, y0, x1, y1 = [int(v) for v in p[2].split(',')]
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1]; r, g, b = im[..., 0], im[..., 1], im[..., 2]; L = im @ [0.2126, 0.7152, 0.0722]
    m0 = (b > r * 1.12) & (b > g) & (b > 25); m0 = ndi.binary_opening(m0, iterations=2); lab, n = ndi.label(m0)
    m0 = ndi.binary_fill_holes(lab == (1 + int(np.argmax(ndi.sum(m0, lab, range(1, n + 1))))))
    whole = m0.copy()
    if len(p) > 3:
        poly = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(poly).polygon([(float(q.split(',')[0]) - x0, float(q.split(',')[1]) - y0) for q in p[3].split(';')], fill=255); m0 &= np.asarray(poly) > 0
    o = []
    for mm, nm in ((m0, 'forearm'), (whole, 'whole sleeve')):
        inner = ndi.binary_erosion(mm, iterations=10); w = mm.astype(float); B = ndi.gaussian_filter(L * w, BL) / np.maximum(ndi.gaussian_filter(w, BL), 1e-6); v = B[inner]
        o.append('%s span %.2f (5th %.0f median %.0f 95th %.0f, %d px)' % (nm, (np.percentile(v, 95) - np.percentile(v, 5)) / np.median(v), np.percentile(v, 5), np.median(v), np.percentile(v, 95), inner.sum()))
    print('%-8s' % name, ' ; '.join(o))
