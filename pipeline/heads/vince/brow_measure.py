"""brow_measure.py <front|side> <pair picture> [--mask]: the brows' edges on the sheet and on the head, read on a pair picture.

The pair picture has the sheet's tile in its left 1200 columns and the head's still, through the same frame, in its right
1200 (blind_pack.py's frames A and B). A brow is the largest dark, grey piece in its box that touches no side of the box
(the hair and the eye do). Five stations stand at 0.1, 0.3, 0.5, 0.7 and 0.9 of the SHEET's brow, by column; at each the
upper and the lower edge of both brows are given in mm over the eye line, as the picture shows them (no allowance for
the camera's nearness). From the front the station's place is mm to his left of the middle column; from the side it is
mm behind the eye's middle. The side camera stands on his LEFT (export_head.py shoot: centre + direction x distance,
direction [1, 0, 0], and +x is his left), so the side picture shows his left brow, the one F2 shows on the picture's right
with its outer end raised. System Python (numpy, scipy, Pillow). Lead's B563 (3)(b)."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
view, path = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(path).convert('RGB')).astype(int)
MPP = {'front': 0.548384 / 896 * 1000, 'side': 0.436211 / 896 * 1000}[view]
ROW0 = {'front': 448 + (-38.666) / MPP, 'side': 448 + (-4.0) / MPP}[view]       # the eye line's row
BOX = {'front': {'R': (405, 255, 600, 400), 'L': (600, 255, 800, 400)}, 'side': {'L': (330, 270, 640, 440)}}[view]
def brow(a, box):
    x0, y0, x1, y1 = box; r = a[y0:y1, x0:x1]
    m = (r.max(2) < 125) & (r[:, :, 0] - r[:, :, 1:].min(2) < 22)      # dark and grey: the skin's shade under the brow is dark and red
    m = ndi.binary_fill_holes(ndi.binary_closing(ndi.binary_opening(m, iterations=1), iterations=1))
    lab, n = ndi.label(m)
    if n == 0: return None
    # the brow: the largest dark piece that does not touch the box's outer side (the hair does) nor its bottom (the eye)
    best = None
    for k in range(1, n + 1):
        ys, xs = np.where(lab == k)
        if len(ys) < 150: continue
        if xs.min() <= 2 or xs.max() >= x1 - x0 - 3 or ys.max() >= y1 - y0 - 3 or ys.min() <= 2: continue      # the hair and the eye reach the box's sides, a brow does not
        if best is None or len(ys) > best[0]: best = (len(ys), k)
    if best is None: return None
    mk = np.zeros(a.shape[:2], bool); mk[y0:y1, x0:x1] = lab == best[1]
    return mk
def edges(mk, cols):
    out = []
    for c in cols:
        ys = np.where(mk[:, int(round(c))])[0]
        out.append((None, None) if len(ys) == 0 else (round((ROW0 - ys.min()) * MPP, 1), round((ROW0 - ys.max() - 1) * MPP, 1)))
    return out
res = {}
for side, box in BOX.items():
    S = brow(im[:, :1200], box); M = brow(im[:, 1200:2400], box)
    if S is None or M is None: res[side] = {'found': [S is not None, M is not None]}; continue
    def span(mk):
        ys, xs = np.where(mk); top = ys.min(); pc = xs[ys == top].mean()
        return {'cols': [int(xs.min()), int(xs.max())], 'longMm': round((xs.max() - xs.min() + 1) * MPP, 1), 'peakAtMm': round((pc - 600) * MPP + (56.333 if view == 'side' else 0.0), 1), 'endsAtMm': [round((xs.min() - 600) * MPP + (56.333 if view == 'side' else 0.0), 1), round((xs.max() + 1 - 600) * MPP + (56.333 if view == 'side' else 0.0), 1)], 'peakHighMm': round((ROW0 - top) * MPP, 1),
                'lowestMm': round((ROW0 - ys.max() - 1) * MPP, 1), 'pixels': int(mk.sum()), 'meanSrgb': None, 'thickestMm': round(float(mk.sum(0).max()) * MPP, 1), 'thickMeanMm': round(float(mk.sum(0)[mk.sum(0) > 0].mean()) * MPP, 1)}
    s, m = span(S), span(M)
    s['meanSrgb'] = [round(float(v), 1) for v in im[:, :1200][S].mean(0)]; m['meanSrgb'] = [round(float(v), 1) for v in im[:, 1200:2400][M].mean(0)]
    a, b = s['cols']; st = [a + (b - a) * f for f in (0.1, 0.3, 0.5, 0.7, 0.9)]
    es, em = edges(S, st), edges(M, st)
    res[side] = {'sheet': s, 'this': m, 'stationsAtColumns': [round(c, 1) for c in st], 'stationsMm': [round((c - 600) * MPP + (56.333 if view == 'side' else 0.0), 1) for c in st],
                 'upperEdge_sheet_this_mm': [[e[0], f[0]] for e, f in zip(es, em)], 'lowerEdge_sheet_this_mm': [[e[1], f[1]] for e, f in zip(es, em)],
                 'upperEdge_thisLessSheet_mm': [None if f[0] is None else round(f[0] - e[0], 1) for e, f in zip(es, em)], 'lowerEdge_thisLessSheet_mm': [None if f[1] is None else round(f[1] - e[1], 1) for e, f in zip(es, em)],
                 'peak_thisLessSheet_mm': [round(m['peakAtMm'] - s['peakAtMm'], 1), round(m['peakHighMm'] - s['peakHighMm'], 1)], 'long_thisLessSheet_mm': round(m['longMm'] - s['longMm'], 1)}
    if '--mask' in sys.argv:
        o = np.zeros((896, 2400, 3), np.uint8); o[:, :1200][S] = 255; o[:, 1200:][M] = 255; Image.fromarray(o).save(f'{path[:-4]}.brow_{side}.png')
print(json.dumps(res, indent=1))
