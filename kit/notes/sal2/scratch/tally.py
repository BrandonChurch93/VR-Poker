# B3657 (2) SCRATCH: for each place the two readers name (px inside the sheet's close cell = the draw's px less (330, 60)),
# which mesh draws its px (the flat-colour draw), its paint with no light, back faces, and each light's share.
import json, sys
import numpy as np
from PIL import Image
D = 'out'; OX, OY = 330, 60
def load(n): return np.asarray(Image.open(f'{D}/{n}.png').convert('RGB')).astype(np.float64)
def classes(im):
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    lum = 0.2126 * R + 0.7152 * G + 0.0722 * B
    bg = B / np.maximum(G, 1); gr = G / np.maximum(R, 1)
    collar = ((R > 150) & (bg >= 0.60) & (bg <= 0.80) & (gr >= 0.72)) | ((R >= 254) & (G >= 235) & (bg < 0.90)) | ((lum >= 190) & (gr >= 0.85) & (bg < 1.0))
    skin = (R > 100) & (bg >= 0.62) & (bg <= 0.82) & (gr >= 0.50) & (gr < 0.72) & ~collar
    redbrown = (bg >= 0.78) & (bg < 0.90) & (lum < 115) & ~skin & ~collar
    return lum, collar, skin, redbrown
PLACES = [
  ('rough', 'the dark hole between jaw, point and bar', (270, 311, 194, 233), 'dark'),
  ('rough', 'the light bar over the dark cloth', (275, 318, 226, 252), 'collar'),
  ('film', 'the near-black sliver on the side block\'s top edge', (321, 344, 128, 139), 'black'),
  ('rough', 'the red-brown strip under the side piece', (277, 292, 247, 290), 'redbrown'),
  ('film', 'the red-brown strip under the side piece', (277, 302, 246, 299), 'redbrown'),
]
LEV = [0, 36, 72, 108, 144, 180, 216, 252]
for tier, name, (x0, x1, y0, y1), kind in PLACES:
    T = json.load(open(f'{D}/{tier}.table.json'))
    st = load(f'{tier}.stands'); lum, collar, skin, redbrown = classes(st)
    box = np.zeros(lum.shape, bool); box[OY + y0:OY + y1 + 1, OX + x0:OX + x1 + 1] = True
    m = box & {'dark': ~skin & ~collar, 'collar': collar, 'black': (lum < 45) & ~skin & ~collar, 'redbrown': redbrown}[kind]
    n = int(m.sum())
    print(f'\n== {tier}: {name}; box x {x0}-{x1}, y {y0}-{y1}; {n} px of the kind ({kind}); mean drawn colour {np.round(st[m].mean(0)).astype(int).tolist() if n else None}')
    if not n: continue
    idim = load(f'{tier}.id')[m]
    q = np.rint(idim / 36).astype(int); ok = (np.abs(idim - q * 36) <= 3).all(1)
    idx = q[:, 0] + 8 * q[:, 1] + 64 * q[:, 2] - 1
    cnt = {}
    for i, o in zip(idx, ok):
        k = int(i) if o else -99
        cnt[k] = cnt.get(k, 0) + 1
    for k, c in sorted(cnt.items(), key=lambda kv: -kv[1])[:6]:
        if k == -99: print(f'   {c:5d} px  on an edge between two flat colours'); continue
        if k < 0 or k >= len(T['table']): print(f'   {c:5d} px  nothing drawn (background)'); continue
        t = T['table'][k]
        print(f"   {c:5d} px  slot {k}: {t['name']} [{t['slot']}] {t['type']} '{t['mat']}' side {t['side']} vcol {t['vcol']} map {t['map']} colour {t['colour']} casts {t['casts']} receives {t['receives']}")
    f = load(f'{tier}.facing')[m]; back = int(((f[:, 0] > 200) & (f[:, 1] < 60)).sum()); front = int(((f[:, 1] > 120) & (f[:, 0] < 60)).sum())
    print(f'   faces: front {front} px, back {back} px, other {n - front - back}')
    print(f"   paint with no light: mean {np.round(load(f'{tier}.paint')[m].mean(0)).astype(int).tolist()}")
    def L(n_): 
        im = load(n_)[m]; return 0.2126 * im[:, 0].mean() + 0.7152 * im[:, 1].mean() + 0.0722 * im[:, 2].mean(), np.round(im.mean(0)).astype(int).tolist()
    print(f"   all lights {L(f'{tier}.stands')[0]:.1f} Lum; all lights, no shadows {L(f'{tier}.all.noshadow')[0]:.1f} {L(f'{tier}.all.noshadow')[1]}; no light {L(f'{tier}.none')[0]:.1f}")
    for l in T['lights']:
        try: a = L(f"{tier}.light{l['i']}")
        except FileNotFoundError: continue
        s = ''
        if l['casts']:
            b = L(f"{tier}.light{l['i']}.noshadow"); s = f"; its shadow off {b[0]:.1f} {b[1]}"
        if a[0] > 1.5 or s: print(f"   light {l['i']} {l['name'].split(' <')[0]} alone: Lum {a[0]:.1f} {a[1]}{s}")
