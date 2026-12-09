"""B5188 (3)(c), beside (N2): the px that differ between two sets of stills, by the paint each carries in the base's parts still and by how many levels.
diffby.py <base stills dir> <other stills dir> <stem> [...]: for each stem (e.g. vince_film_seat6_laugh) the lit stills are compared; printed: px that
differ, by the base's parts' paint (the pure paints named, all else 'other'), by the greatest channel step (1, 2, 3..5, 6..10, over 10), their box, and
the px over 5 levels with their boxes by joined piece (8 neighbours)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
PAINT = {'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219), 'not the piece': (208, 191, 191)}
A, B = sys.argv[1:3]
for stem in sys.argv[3:]:
    a = np.asarray(Image.open(f"{A}/{stem}.png").convert('RGB')).astype(int); b = np.asarray(Image.open(f"{B}/{stem}.png").convert('RGB')).astype(int)
    pa = np.asarray(Image.open(f"{A}/{stem}.parts.png").convert('RGB')).astype(int)
    st = np.abs(a - b).max(2); d = st > 0; ys, xs = np.nonzero(d)
    print(f"{stem}: px that differ {int(d.sum())}" + (f", x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest step {int(st.max())}" if d.any() else ""))
    if not d.any(): continue
    left = d.copy(); by = {}
    for n, c in PAINT.items():
        m = (np.abs(pa - np.array(c)).sum(2) <= 6) & d; by[n] = int(m.sum()); left &= ~m
    by['other'] = int(left.sum()); print("   by the base's parts' paint:", by)
    print("   by step:", {'1': int((st == 1).sum()), '2': int((st == 2).sum()), '3..5': int(((st >= 3) & (st <= 5)).sum()), '6..10': int(((st >= 6) & (st <= 10)).sum()), 'over 10': int((st > 10).sum())})
    lab, n = ndimage.label(st > 5, structure=np.ones((3, 3)))
    for i in range(1, n + 1):
        yy, xx = np.nonzero(lab == i); print(f"   over 5 levels: {len(yy)} px x {xx.min()}..{xx.max()} y {yy.min()}..{yy.max()} greatest {int(st[lab == i].max())}; base paint there {sorted(set(tuple(int(v) for v in pa[y, x]) for y, x in zip(yy, xx)))[:4]}")
