"""Sal's outline put to a measure: how wide the silhouette is, as a share of its height, at each twentieth of the height.

  python3 pipeline/blender/sal/outline.py out/work/sal [film]

It reads the COPY of P1 (out/work/sal/ref/P1.png; three figures: front, side, back) and the built standing stills
(front and side, drawn straight on with no perspective). It writes out/work/sal/outline.json and out/work/sal/sheets/outline.png.
The mask of a figure is every pixel that differs from the picture's plain ground by more than a number (below).
"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
LEVEL = sys.argv[2] if len(sys.argv) > 2 else 'film'
N = 20
P1_DIFF, BUILT_DIFF = 80, 14          # how far from the ground's colour a pixel must be to count as the figure


def mask_of(im, diff):
    a = np.asarray(im.convert('RGB')).astype(int)
    ground = np.median(np.vstack([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    return np.abs(a - ground).sum(2) > diff


def figures(m, min_w):
    """Split a mask into figures at the columns that hold almost nothing."""
    cols = m.sum(0) > max(3, m.shape[0] * 0.004)
    out, start = [], None
    for x, c in enumerate(list(cols) + [False]):
        if c and start is None:
            start = x
        if not c and start is not None:
            if x - start >= min_w:
                out.append((start, x))
            start = None
    return out


def widths(m):
    """Rows from the top of the head to the soles; the width at the middle of each twentieth, as a share of the height."""
    rows = np.where(m.sum(1) > max(2, m.shape[1] * 0.01))[0]
    top, bot = rows.min(), rows.max()
    h = bot - top + 1
    out = []
    for k in range(N):
        y0, y1 = top + int(h * k / N), top + int(h * (k + 1) / N)
        band = m[y0:y1]
        w = []
        for r in band:
            xs = np.where(r)[0]
            w.append((xs.max() - xs.min() + 1) if len(xs) else 0)
        out.append(round(float(np.median(w)) / h, 4))
    return out, int(h)


res = {}
p1 = Image.open(os.path.join(OUT, 'ref', 'P1.png'))
m = mask_of(p1, P1_DIFF)
figs = figures(m, p1.width // 20)
Image.fromarray((m * 255).astype('uint8')).resize((p1.width // 3, p1.height // 3)).save(os.path.join(OUT, 'outline.p1mask.png'))
res['p1Figures'] = figs
names = ['front', 'side', 'back']
for name, (x0, x1) in zip(names, figs[:3]):
    sub = m[:, x0:x1].copy()
    res['P1.' + name], res['P1.' + name + '.heightPx'] = widths(sub)
for v in ('front', 'side'):
    im = Image.open(os.path.join(OUT, 'stills', f'standing.{LEVEL}.{v}.png'))
    mm = mask_of(im, BUILT_DIFF)
    res['built.' + v], res['built.' + v + '.heightPx'] = widths(mm)
for v in ('front', 'side'):
    a, b = np.array(res['P1.' + v]), np.array(res['built.' + v])
    g = b - a
    k = int(np.argmax(np.abs(g)))
    kb = 4 + int(np.argmax(np.abs(g[4:])))          # twentieths 5 to 20: the body (1 to 4 are the head, the head builder's)
    res['gap.' + v] = {'largest': round(float(g[k]), 4), 'atTwentieth': k + 1, 'fromTopShare': round((k + 0.5) / N, 3),
                       'meanAbs': round(float(np.abs(g).mean()), 4), 'bodyLargest': round(float(g[kb]), 4), 'bodyAtTwentieth': kb + 1,
                       'bodyMeanAbs': round(float(np.abs(g[4:]).mean()), 4)}
json.dump(res, open(os.path.join(OUT, 'outline.json'), 'w'), indent=1)

# the chart: height down the page, width to the right, P1 in white, the build in orange
W, Hh = 760, 620
ch = Image.new('RGB', (W * 2, Hh), (40, 40, 44))
d = ImageDraw.Draw(ch)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception:
    f = ImageFont.load_default()
for i, v in enumerate(('front', 'side')):
    ox = i * W + 60
    d.text((ox, 6), f"{v}: white P1, orange build", fill=(230, 230, 230), font=f)
    for k in range(N + 1):
        y = 40 + k * (Hh - 60) / N
        d.line([(ox, y), (ox + 420, y)], fill=(70, 70, 76))
    for t in (0.0, 0.2, 0.4, 0.6):
        x = ox + t * 600
        d.line([(x, 40), (x, Hh - 20)], fill=(70, 70, 76))
        d.text((x - 8, Hh - 18), str(t), fill=(200, 200, 200), font=f)
    for key, col in (('P1.' + v, (255, 255, 255)), ('built.' + v, (255, 150, 40))):
        pts = [(ox + w * 600, 40 + (k + 0.5) * (Hh - 60) / N) for k, w in enumerate(res[key])]
        d.line(pts, fill=col, width=3)
    g = res['gap.' + v]
    d.text((ox, 22), f"body (twentieths 5 to 20): largest gap {g['bodyLargest']:+.3f} of height at twentieth {g['bodyAtTwentieth']}; mean {g['bodyMeanAbs']:.3f}", fill=(230, 230, 230), font=f)
os.makedirs(os.path.join(OUT, 'sheets'), exist_ok=True)
ch.save(os.path.join(OUT, 'sheets', 'outline.png'))
print('P1 figures', figs)
for v in ('front', 'side'):
    print(v, 'P1   ', ' '.join(f'{x:.2f}' for x in res['P1.' + v]))
    print(v, 'built', ' '.join(f'{x:.2f}' for x in res['built.' + v]))
    print(v, res['gap.' + v])
