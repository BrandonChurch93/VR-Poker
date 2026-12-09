# B3657 (2) SCRATCH: beside tally.py: the camera-space normal at each place and what is drawn there with one mesh left out.
import json, numpy as np
from PIL import Image
src = open('tally.py').read().split("LEV = ")[0]; exec(src)
D7 = 'out7'
def load7(n): return np.asarray(Image.open(f'{D7}/{n}.png').convert('RGB')).astype(np.float64)
def ids(im, T):
    q = np.rint(im / 36).astype(int); ok = (np.abs(im - q * 36) <= 3).all(1); idx = q[:, 0] + 8 * q[:, 1] + 64 * q[:, 2] - 1
    cnt = {}
    for i, o in zip(idx, ok):
        k = (T['table'][int(i)]['name'].split(' <')[0] if 0 <= i < len(T['table']) else 'nothing') if o else 'edge'
        cnt[k] = cnt.get(k, 0) + 1
    return ', '.join(f'{k} {c}' for k, c in sorted(cnt.items(), key=lambda kv: -kv[1])[:4])
for tier, name, (x0, x1, y0, y1), kind in PLACES:
    T = json.load(open(f'{D}/{tier}.table.json'))
    st = load(f'{tier}.stands'); lum, collar, skin, redbrown = classes(st)
    assert (np.abs(st - load7(f'{tier}.stands')).max() == 0), 'the second draw is not the first'
    box = np.zeros(lum.shape, bool); box[OY + y0:OY + y1 + 1, OX + x0:OX + x1 + 1] = True
    m = box & {'dark': ~skin & ~collar, 'collar': collar, 'black': (lum < 45) & ~skin & ~collar, 'redbrown': redbrown}[kind]
    n = (load7(f'{tier}.normal')[m] / 255 * 2 - 1)
    print(f'== {tier}: {name}: {int(m.sum())} px; normal to the eye (x right, y up, z to the eye) mean {np.round(n.mean(0), 2).tolist()}; px with z under 0: {int((n[:, 2] < 0).sum())}')
    for tag in ('id', 'id.nohead', 'id.nojacket', 'id.nocloth'):
        print(f'   {tag}: {ids(load7(f"{tier}.{tag}")[m], T)}')
