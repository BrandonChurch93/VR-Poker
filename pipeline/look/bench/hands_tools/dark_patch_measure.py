import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
# python3 dark_patch_measure.py "FILE|name" ... : in each sleeve's crop from the seat, px that are blue over red and under lum 30, joined; the
# largest joined patch's px, its box in the crop and its darkest lum, and all such px
for a in sys.argv[1:]:
    f, name = a.split('|'); im = np.asarray(Image.open(f).convert('RGB'), dtype=float); H, W = im.shape[:2]; out = []
    for s, (fx0, fx1) in (('L', (0.24, 0.46)), ('R', (0.54, 0.76))):
        c = im[int(0.80 * H):H, int(fx0 * W):int(fx1 * W)]; L = c @ [0.2126, 0.7152, 0.0722]
        m = (L < 30) & (c[..., 2] > c[..., 0] * 1.15); lab, n = ndi.label(m)
        if n == 0: out.append(f'{s} none'); continue
        sz = ndi.sum(m, lab, range(1, n + 1)); i = int(np.argmax(sz)); sl = ndi.find_objects(lab)[i]
        out.append(f'{s} all {int(m.sum())}, largest {int(sz[i])} px at x {sl[1].start}-{sl[1].stop} y {sl[0].start}-{sl[0].stop}, darkest {L[m].min():.0f}')
    print(name, ' | '.join(out))
