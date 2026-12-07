import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
# python3 blotch_measure.py "FILE|name|x0,y0,x1,y1[|lo,hi]" ... : in the box, luma between two blurs (lo and hi px, 2.5 and 15 unless said) over the
# box's median luma: its sd (the mottle number), and the dark spots in it: joined px under -0.05 of the median, 20 to 700 px in
# area, counted, with how many are round (longer side under 2.5 times the shorter) and the deepest one's depth in lum
for a in sys.argv[1:]:
    p = a.split('|'); f, name, bx = p[0], p[1], [float(v) for v in p[2].split(',')]
    lo, hi = ([float(v) for v in p[3].split(',')] if len(p) > 3 else (2.5, 15.0))
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float); H, W = im.shape[:2]
    L = im @ [0.2126, 0.7152, 0.0722]
    x0, y0, x1, y1 = int(bx[0] * W), int(bx[1] * H), int(bx[2] * W), int(bx[3] * H)
    pad = int(3 * hi); X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
    S = L[Y0:Y1, X0:X1]; band = (ndi.gaussian_filter(S, lo) - ndi.gaussian_filter(S, hi))[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]
    box = L[y0:y1, x0:x1]; med = float(np.median(box)); lab, n = ndi.label(band < -0.05 * med); spots = round_ = 0; deep = 0.0; area = 0
    for i, sl in enumerate(ndi.find_objects(lab)):
        m = lab[sl] == i + 1; ar = int(m.sum())
        if ar < 20 or ar > 700: continue
        h, w = m.shape; spots += 1; area += ar; round_ += int(max(h, w) < 2.5 * min(h, w)); deep = min(deep, float(band[sl][m].min()))
    print(name, json.dumps({'px': box.size, 'lumMedian': round(med, 1), 'lumP5': round(float(np.percentile(box, 5)), 1), 'under30': int((box < 30).sum()),
        'mottle': round(float(band.std() / med), 4), 'spots': spots, 'round': round_, 'spotsPer10kPx': round(1e4 * spots / box.size, 2), 'spotArea%': round(100 * area / box.size, 2), 'deepest': round(deep, 1)}))
