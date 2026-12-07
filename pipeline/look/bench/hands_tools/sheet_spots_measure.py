# python3 sheet_spots_measure.py SHEET.png ... : the denim's colour sheet above the cuff's band (its upper 0.74), the luma between a blur of
# 3 texels of a 1024 sheet (ribs out) and one of 15 (broad light and dark out) over the wider blur: its sd (mottle) and the share of
# texels 0.05 or more under (dark). The same sums as the row "the sleeve's cloth holds no spots" in tests/hands.denim-weave.test.ts.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB'), dtype=float); L = (a @ [0.2126, 0.7152, 0.0722])[:int(a.shape[0] * 0.74)]
    t = a.shape[1] / 1024; k = int(np.ceil(45 * t))
    hi = ndi.gaussian_filter(L, 15 * t, mode='nearest', truncate=3.0); lo = ndi.gaussian_filter(L, 3 * t, mode='nearest', truncate=3.0)
    b = ((lo - hi) / np.maximum(hi, 1))[k:-k, k:-k]
    print('%-28s mottle %.4f dark %.2f %%' % (f.split('/')[-1], b.std(), 100 * (b <= -0.05).mean()))
