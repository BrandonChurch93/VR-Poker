# where_sum.py: B5612, one read, no build. From the five pictures run M1c handed out (the mended lip-crossing test's own passes, 640x480, the
# toothpick make's pair): of the stick's interior px (5x5 erosion of the stick alone, the test's rule), which the flat head stands over, and what the
# flat upper-teeth part reads on them: full value, rim (128 <= lum < full) or no tooth px. Usage: python3 -B where_sum.py <folder> <name>
import sys, numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter
D, N = sys.argv[1], sys.argv[2]
for tier in ['film', 'rough']:
    im = {k: np.asarray(Image.open(f'{D}/{N}.{tier}.{k}.png').convert('RGB')).astype(int) for k in ['with', 'no', 'part', 'alone', 'lip']}
    g = lambda a: (a[..., 1] > a[..., 0] + 35) & (a[..., 1] > a[..., 2] + 35)
    m = lambda a: (a[..., 0] > a[..., 1] + 35) & (a[..., 2] > a[..., 1] + 35)
    inter = minimum_filter(g(im['alone']).astype(np.uint8), size=5, mode='constant', cval=0).astype(bool)
    p = im['part']; pl = np.round(0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]).astype(int)
    full = pl == pl.max(); rim = (pl >= 128) & (pl < pl.max()); ty = int(np.nonzero(full)[0].max())
    vis = inter & g(im['lip']); mag = inter & m(im['lip']) & ~g(im['lip']); oth = inter & ~g(im['lip']) & ~m(im['lip'])
    Y = np.arange(p.shape[0])[:, None] * np.ones((1, p.shape[1]), int)
    print(f'{tier}: full value {pl.max()}, full px {full.sum()}, rim px {rim.sum()}, teethYMax {ty}; interior stick px {inter.sum()}, seen green {vis.sum()}, flat head over it {mag.sum()}, neither colour {oth.sum()}')
    for nm, sel in [('flat head over the stick', mag), ('neither colour', oth)]:
        print(f'  {nm}: on full tooth px {(sel & full).sum()}, on rim px {(sel & rim).sum()}, on no tooth px {(sel & ~full & ~rim).sum()}; rows under {ty}: {(sel & (Y < ty)).sum()}, rows {ty} and on: {(sel & (Y >= ty)).sum()}')
        if nm.startswith('flat'):
            for y, x in zip(*np.nonzero(sel & (Y >= ty))):
                print(f'    px ({x}, {y}): part lum {pl[y, x]} {tuple(int(v) for v in p[y, x])}, flat {tuple(int(v) for v in im["lip"][y, x])}, lit without the stick {tuple(int(v) for v in im["no"][y, x])}, lit with it {tuple(int(v) for v in im["with"][y, x])}')
        s = sel & ~full & ~rim
        if s.any():
            ys, xs = np.nonzero(s); print(f'    on no tooth px: box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}')
