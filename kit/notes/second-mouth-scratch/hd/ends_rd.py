# SCRATCH (B2823 (4)): how the upper lit row's lightness and height fall from its middle to each end, and how the last tooth ends.
# Teeth by mo2's rule (green >= 0.74 red, red 95..250, blue >= 0.45 red); the upper row: the lit px above the row's own lower edge found from the middle.
import sys, json, numpy as np
from PIL import Image
f, box, name = sys.argv[1], [int(v) for v in sys.argv[2].split(',')], sys.argv[3]
a = np.asarray(Image.open(f).convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
lit = (g >= 0.74 * r) & (r >= 95) & (r <= 250) & (b >= 0.45 * r)
if len(sys.argv) > 4:
    u = np.asarray(Image.open(sys.argv[4]).convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]
    gm = (u[..., 1] > 60) & (u[..., 1] > 2 * u[..., 0]) & (u[..., 1] > 2 * u[..., 2]); ys, xs = np.nonzero(gm)
    keep = np.zeros(lit.shape, bool); keep[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3] = True; lit &= keep
lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
# the upper row: the highest joined piece of lit px with more than 300 px
from collections import deque
lab = np.zeros(lit.shape, int); best = None; n = 0
for y, x in zip(*np.nonzero(lit)):
    if lab[y, x]: continue
    n += 1; q = deque([(y, x)]); lab[y, x] = n; pts = []
    while q:
        cy, cx = q.popleft(); pts.append((cy, cx))
        for dy in (-1, 0, 1):
            for dx in (-2, -1, 0, 1, 2):
                yy, xx = cy + dy, cx + dx
                if 0 <= yy < lit.shape[0] and 0 <= xx < lit.shape[1] and lit[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; q.append((yy, xx))
    if len(pts) > 300:
        top = np.mean([p[0] for p in pts])
        if best is None or top < best[0]: best = (top, n, len(pts))
m = lab == best[1]
cols = np.where(m.sum(0) >= 3)[0]; x0, x1 = int(cols[0]), int(cols[-1]); w = x1 - x0 + 1
def seg(lo, hi):
    mm = m[:, lo:hi]; 
    if mm.sum() == 0: return None
    hs = mm.sum(0); return dict(lum=int(round(lum[:, lo:hi][mm].mean())), tall=round(float(hs[hs > 0].mean()), 1) if (hs > 0).any() else 0, bottom=round(float(np.mean([np.nonzero(mm[:, i])[0].max() for i in range(mm.shape[1]) if mm[:, i].any()])), 1))
k = 8; edges = [x0 + round(i * w / k) for i in range(k + 1)]
segs = [seg(edges[i], edges[i + 1]) for i in range(k)]
mid = (segs[3]['lum'] + segs[4]['lum']) / 2; midt = (segs[3]['tall'] + segs[4]['tall']) / 2
end = lambda cs: [dict(x=int(c), tall=int(m[:, c].sum()), lum=int(round(lum[:, c][m[:, c]].mean())) if m[:, c].any() else 0) for c in cs]
print(json.dumps(dict(name=name, row=[x0, x1], width=w, px=int(m.sum()), eighths_lum=[s['lum'] for s in segs], eighths_tall=[s['tall'] for s in segs], eighths_bottom=[s['bottom'] for s in segs],
  endOverMiddle_lum=[round(segs[0]['lum'] / mid, 2), round(segs[-1]['lum'] / mid, 2)], endOverMiddle_tall=[round(segs[0]['tall'] / midt, 2), round(segs[-1]['tall'] / midt, 2)],
  left6=[(e['tall'], e['lum']) for e in end(range(x0, x0 + 6))], right6=[(e['tall'], e['lum']) for e in end(range(x1 - 5, x1 + 1))])))
