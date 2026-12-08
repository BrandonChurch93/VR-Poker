#!/usr/bin/env python3
"""farwhy.py <tagA>/<still> <tagB>/<still> [ref tagA/still tagB/still]: B3746 (3), the dots counted on a flat pair of farwhy.sh's stills
(/tmp/mouth-proof/fardots/why/<tag>/vince_rough_cam13.3_<still>.png): the piece shows = the pair differs by more than 8 in a channel; the opening = the
largest joined piece of that, holes filled, grown 2 px; a dot = a px where the piece shows outside the opening (fardots.py's rule, the flat pair)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
L = lambda p: np.asarray(Image.open(f"/tmp/mouth-proof/fardots/why/{p.split('/')[0]}/vince_rough_cam13.3_{p.split('/')[1]}.png").convert('RGB')).astype(float)
a, b = L(sys.argv[1]), L(sys.argv[2]); f = np.abs(a - b).max(2) > 8; l, n = ndi.label(f); s = ndi.sum(f, l, range(1, n + 1)); op = ndi.binary_dilation(ndi.binary_fill_holes(l == int(np.argmax(s)) + 1), iterations=2)
ys, xs = np.nonzero(f & ~op); print(f"{sys.argv[1]} against {sys.argv[2]}: the piece shows at {int(f.sum())} px, the opening {int(op.sum())} px, DOTS {len(xs)}: " + ' '.join(f'{x},{y}' for x, y in zip(xs.tolist(), ys.tolist())))
if len(sys.argv) > 4:
    for i in (1, 2): d = np.abs(L(sys.argv[i]) - L(sys.argv[i + 2])).max(2); print(f"  {sys.argv[i]} against {sys.argv[i + 2]}: {int((d > 0).sum())} px differ at all, {int((d > 8).sum())} by more than 8")
