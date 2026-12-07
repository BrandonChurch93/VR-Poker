import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
# python3 fold_measure.py "FILE|name|x0,y0,x1,y1[|x,y;x,y;...]" ... : the folds of a sleeve's forearm in a box of a picture (a still
# from the seat or a /tmp copy of an approved picture). The cloth is masked in the box (blue over red), its largest piece kept and
# holes filled; with a polygon, only the cloth inside it (the forearm: the seam's run closed along the picture's edge). The luma is blurred by 3 px (ribs out) and set against a blur of 40 px kept inside the cloth (the light's slope out).
# A dent is a joined piece that lies DEPTH lum or more under (default 6), worn-in 10 px from the outline; its length is its longest
# reach, its width its area over that, its depth the median of how far under it lies. Counted: dents 60 px or longer. Also: px under
# lum 30 that lie more than 10 px inside the outline, and how far the outline's edge wanders from its own smooth run (the wave).
DEPTH = float(sys.argv[sys.argv.index('--depth') + 1]) if '--depth' in sys.argv else 6.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    p = a.split('|'); f, name = p[0], p[1]; x0, y0, x1, y1 = [int(v) for v in p[2].split(',')]
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1]; r, g, b = im[..., 0], im[..., 1], im[..., 2]; L = im @ [0.2126, 0.7152, 0.0722]
    m0 = (b > r * 1.12) & (b > g) & (b > 25); m0 = ndi.binary_opening(m0, iterations=2); lab, n = ndi.label(m0)
    m0 = ndi.binary_fill_holes(lab == (1 + int(np.argmax(ndi.sum(m0, lab, range(1, n + 1))))))
    if len(p) > 3:  # the forearm's part of the cloth: inside the polygon x,y;x,y;... (the seam's run closed along the picture's edge)
        from PIL import ImageDraw
        poly = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(poly).polygon([(float(q.split(',')[0]) - x0, float(q.split(',')[1]) - y0) for q in p[3].split(';')], fill=255)
        m0 &= np.asarray(poly) > 0
    inner = ndi.binary_erosion(m0, iterations=10); w = m0.astype(float)
    bl = lambda s: ndi.gaussian_filter(L * w, s) / np.maximum(ndi.gaussian_filter(w, s), 1e-6)
    under = bl(40.0) - bl(3.0); lab, n = ndi.label((under >= DEPTH) & inner); dents = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        k = lab[sl] == i + 1; ys, xs = np.nonzero(k); pts = np.stack([xs, ys], 1).astype(float); pts -= pts.mean(0)
        if len(pts) < 30: continue
        ev, evec = np.linalg.eigh(np.cov(pts.T)); pr = pts @ evec[:, 1]; length = float(pr.max() - pr.min()); width = float(k.sum() / max(length, 1))
        ang = float(np.degrees(np.arctan2(evec[1, 1], evec[0, 1])) % 180)
        dents.append((round(length), round(width), round(float(np.median(under[sl][k])), 1), round(ang)))
    long = sorted([d for d in dents if d[0] >= 60], reverse=True)
    print(name, json.dumps({'cloth px': int(m0.sum()), 'lum': round(float(np.median(L[inner])), 1), 'dents 60 px or longer': len(long), 'length, width, depth, slant': long[:8],
                            'shorter dents': len(dents) - len(long), 'px under 30, 10 px inside': int((L[inner] < 30).sum())}))
