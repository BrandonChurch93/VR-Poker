"""B5094 (2): each px that fails (C3) by its letter (a px of another part's paint on the trial's parts' still whose lit colour differs at all from the base's
lit still): how far it lies from the rows' own edge on the parts' still, and its greatest change on a channel.
The distance is counted in whole px, the 8 neighbours being 1 (chessboard): to the nearest px of a row's pure paint (upper or lower row), and to the nearest px
that is a row's pure paint OR a mixed px (a px of the parts' still that is no part's pure paint: the parts' still's own blended edge).
usage: ring.py <base still.png> <trial still.png>"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_cdt
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
a, b = (np.array(Image.open(f).convert('RGB')).astype(int) for f in sys.argv[1:3]); M = np.array(Image.open(sys.argv[2][:-4] + '.parts.png').convert('RGB')).astype(int)
d = np.abs(a - b).max(2)
is_ = {n: np.abs(M - np.array(p)).max(2) < 14 for n, p in PAL.items()}
row = is_['upper row'] | is_['lower row']; pure = np.zeros_like(row)
for n in is_: pure |= is_[n]
mixed = ~pure
dr = distance_transform_cdt(~row, metric='chessboard'); dm = distance_transform_cdt(~(row | mixed), metric='chessboard')
print(f"{sys.argv[2].split('/')[-2]}/{sys.argv[2].split('/')[-1]} against {sys.argv[1].split('/')[-2]}: lit px differing at all {int((d > 0).sum())}: of a row's pure paint {int(((d > 0) & row).sum())}, mixed {int(((d > 0) & mixed).sum())}, of another part's pure paint {int(((d > 0) & pure & ~row).sum())}")
far = []
for n in ('tongue', 'skin', 'hollow', 'gums'):
    m = (d > 0) & is_[n]
    if not m.any(): print(f"   {n}: 0 px"); continue
    r, q, s = dr[m], dm[m], d[m]
    def bins(v): return ", ".join(f"{k}: {int((v == k).sum()) if k != 'more' else int((v > 3).sum())}" for k in (1, 2, 3, 'more'))
    print(f"   {n}: {int(m.sum())} px; px from a row's pure paint: {bins(r)} (farthest {int(r.max())}); px from a row's pure paint or a mixed px: {bins(q)} (farthest {int(q.max())})")
    for k in (1, 2, 3):
        if (r == k).any(): print(f"      at {k} px from a row's pure paint: {int((r == k).sum())} px, greatest change on a channel {int(s[r == k].max())}, median {int(np.median(s[r == k]))}")
    if (r > 3).any(): print(f"      at over 3 px: {int((r > 3).sum())} px, greatest change {int(s[r > 3].max())}, median {int(np.median(s[r > 3]))}")
    ys, xs = np.nonzero(m & (dr > 1))
    far += [(n, int(x), int(y), int(dr[y, x]), int(dm[y, x]), int(d[y, x])) for y, x in zip(ys, xs)]
print(f"   px of another part's pure paint over 1 px from a row's pure paint: {len(far)}; of them over 1 px from a row's pure paint or a mixed px: {sum(1 for f in far if f[4] > 1)}")
for f in sorted(far, key=lambda f: (-f[3], -f[5]))[:14]: print(f"      {f[0]} x {f[1]} y {f[2]}: {f[3]} px from a row's pure paint, {f[4]} from a row or a mixed px, change {f[5]}")
# the unchanged px, to say whether the change stops at the ring: px of another part's pure paint at 1 and at 2 px from a row's pure paint that do NOT differ
o = pure & ~row
for k in (1, 2, 3): print(f"   all px of another part's pure paint at {k} px from a row's pure paint: {int((o & (dr == k)).sum())}, of them differing {int((o & (dr == k) & (d > 0)).sum())}")
