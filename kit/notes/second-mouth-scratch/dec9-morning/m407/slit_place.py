# Reads one still: the opening (dark Lum<50 or tooth-coloured G/R>=0.80 and Lum>=120, the joined piece holding the box's middle),
# its upper edge by column, and one-column breaks in it (edge 2 px or more off the 7-column median, depth under 0 = the edge lies lower there). ka7's rule on m407, as he states it.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
p, box = sys.argv[1], [int(v) for v in sys.argv[2].split(',')]
a = np.asarray(Image.open(p).convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]
R, G, B = a[..., 0], a[..., 1], a[..., 2]; L = 0.2126*R + 0.7152*G + 0.0722*B
dark = L < 50; tooth = (G/np.maximum(R, 1) >= 0.80) & (L >= 120); m = dark | tooth
lab, n = ndi.label(m, structure=np.ones((3, 3)))
h, w = m.shape; cy, cx = h//2, w//2
ids = [lab[y, cx] for y in range(h) if lab[y, cx]]
big = max(set(ids), key=lambda i: (lab == i).sum()); o = lab == big
xs = np.where(o.any(0))[0]; x0, x1 = xs[0], xs[-1]; W = x1 - x0 + 1
top = np.array([np.where(o[:, x])[0][0] if o[:, x].any() else -1 for x in range(w)])
print(f'{p}: box {box}; opening W {W} px on x {x0}-{x1} (still x {x0+box[0]}-{x1+box[0]}); dark {int((o&dark).sum())} px, tooth-coloured {int((o&tooth).sum())} px')
ut = tooth & o; rows = np.where(ut.any(1))[0]
for x in range(x0+3, x1-2):
    med = np.median(top[x-3:x+4]); d = med - top[x]
    if abs(d) >= 2:
        y_a, y_b = sorted((int(top[x]), int(med))); col = L[y_a:y_b+1, x]; rgb = a[y_a:y_b+1, x].mean(0).astype(int)
        print(f'  break at cell x {x} (still x {x+box[0]}), y {top[x]} (still y {top[x]+box[1]}), depth {d:.0f} px; share across the opening {(x-x0)/(W-1):.3f}; Lum of its px {" ".join(str(int(v)) for v in col)}; mean RGB {tuple(int(v) for v in rgb)}')
