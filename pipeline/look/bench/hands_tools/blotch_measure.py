import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
# python3 blotch_measure.py REF.png "FILE|name" ... [--band OUT.png] : from the seat. The sleeves' cloth is masked on REF (blue over
# red, in the two sleeve crops 0.24-0.46 and 0.54-0.76 by 0.80-1.0 of the picture) and worn in by 10 px so no edge is read; the
# mask is held for every file. In it: luma between two blurs kept inside the mask (2.5 px, which takes the ribs out, and 15 px,
# which takes the light's slope out) over the local luma: its sd (the mottle number) and its dark spots: joined px under -0.05,
# 20 to 700 px in area, counted, with the share of the cloth they cover and how many are round (long side under 2.5 short sides)
ref = np.asarray(Image.open(sys.argv[1]).convert('RGB'), dtype=float); H, W = ref.shape[:2]
r, g, b = ref[..., 0], ref[..., 1], ref[..., 2]
cloth = (b > r * 1.12) & (b > g * 1.0) & (b > 25)
boxes = {'L': (0.24, 0.46), 'R': (0.54, 0.76)}; y0 = int(0.80 * H)
bandOut = sys.argv[sys.argv.index('--band') + 1] if '--band' in sys.argv else None
for a in [a for a in sys.argv[2:] if '|' in a]:
    f, name = a.split('|'); L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]; out = {}; pics = []
    for s, (fx0, fx1) in boxes.items():
        x0, x1 = int(fx0 * W), int(fx1 * W); m0 = ndi.binary_opening(cloth[y0:H, x0:x1], iterations=2); lab, n = ndi.label(m0)
        if n > 1: m0 = lab == (1 + int(np.argmax(ndi.sum(m0, lab, range(1, n + 1)))))
        m0 = ndi.binary_fill_holes(m0); m = ndi.binary_erosion(m0, iterations=10); c = L[y0:H, x0:x1]; w = m0.astype(float)
        def blur(sig): return ndi.gaussian_filter(c * w, sig) / np.maximum(ndi.gaussian_filter(w, sig), 1e-6)
        lo, hi = blur(2.5), blur(15.0); band = (lo - hi) / np.maximum(hi, 1.0)
        lab, n = ndi.label((band < -0.05) & m); spots = rnd = area = 0
        for i, sl in enumerate(ndi.find_objects(lab)):
            k = lab[sl] == i + 1; ar = int(k.sum())
            if ar < 20 or ar > 700: continue
            h, wd = k.shape; spots += 1; area += ar; rnd += int(max(h, wd) < 2.5 * min(h, wd))
        out[s] = {'px': int(m.sum()), 'lum': round(float(np.median(c[m])), 1), 'under30': int((c[m0] < 30).sum()), 'mottle': round(float(band[m].std()), 4),
                  'spots': spots, 'round': rnd, 'cover%': round(100.0 * area / max(1, m.sum()), 2)}
        pics.append(np.where(m, np.clip(128 + band * 600, 0, 255), 255))
    print(name, json.dumps(out))
    if bandOut: Image.fromarray(np.hstack(pics).astype(np.uint8)).save(bandOut.replace('.png', '.' + name.replace(' ', '_') + '.png'))
