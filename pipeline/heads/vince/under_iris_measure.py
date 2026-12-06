"""under_iris_measure.py <blind pack A, tile left and render right> : for the tile half and the render half, each eye: the iris blob's box, its width, its
height, the chord of its lowest rows (how wide the iris still is 2 px over its bottom: a lid across it leaves a long
chord, a round bottom standing in white a short one), and the white under it (rows of eye-white straight under the
iris's middle third). Also the mean colour of two smooth patches (the upper lid's dome and the bag) over the forehead's."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
im = Image.open(sys.argv[1]).convert('RGB'); W = im.size[0] // 2; out = {}
for nm, x0 in (('tile', 0), ('render', W)):
    A = np.asarray(im.crop((x0, 0, x0 + W, im.size[1])).resize((W * 4, im.size[1] * 4), Image.BICUBIC)).astype(float)
    H, WW, _ = A.shape; mx = A.max(2)
    dark = mx < 105; white = (A[:, :, 2] / np.maximum(A[:, :, 0], 1) > 0.73) & (mx > 100)
    band = np.zeros((H, WW), bool); band[int(0.39 * H):int(0.50 * H), int(0.33 * WW):int(0.67 * WW)] = True
    lab, n = ndi.label(dark & band); eyes = []
    for half in (0, 1):
        best, bd = None, 1e9; cx0 = (0.43 if half == 0 else 0.57) * WW
        for i in range(1, n + 1):
            ys, xs = np.nonzero(lab == i)
            if len(ys) < 60 * 16 or (xs.mean() < WW / 2) != (half == 0): continue
            d = abs(xs.mean() - cx0) + abs(ys.mean() - 0.44 * H) - 0.02 * len(ys) / 4
            if d < bd: best, bd = i, d
        m = lab == best; ys, xs = np.nonzero(m)
        xa, xb, ya, yb = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        roww = m[:, xa:xb].sum(1)
        chord_bottom = roww[yb - 8 - 1]; chord_top = roww[ya + 8]
        c0, c1 = xa + (xb - xa) // 3, xb - (xb - xa) // 3
        under = white[yb:yb + 60, c0:c1]; white_under = under.sum(0).mean() / 4
        eyes.append({'irisWidePx': (xb - xa) / 4, 'irisHighPx': (yb - ya) / 4, 'chord2pxOverBottomShare': round(float(chord_bottom / (xb - xa)), 3), 'chord2pxUnderTopShare': round(float(chord_top / (xb - xa)), 3),
                     'whiteUnderIrisPx': round(float(white_under), 2), 'irisBox': [xa / 4, ya / 4, xb / 4, yb / 4]})
    pd = abs((eyes[1]['irisBox'][0] + eyes[1]['irisBox'][2]) / 2 - (eyes[0]['irisBox'][0] + eyes[0]['irisBox'][2]) / 2)
    def patch(cx, cy, w, h):
        b = A[int((cy - h / 2) * 4):int((cy + h / 2) * 4), int((cx - w / 2) * 4):int((cx + w / 2) * 4)].reshape(-1, 3); return b.mean(0)
    ey = np.mean([(e['irisBox'][1] + e['irisBox'][3]) / 2 for e in eyes]); mid = np.mean([(e['irisBox'][0] + e['irisBox'][2]) / 2 for e in eyes])
    fh = patch(mid, ey - 0.62 * pd, 0.30 * pd, 0.10 * pd)
    for e in eyes:
        cx = (e['irisBox'][0] + e['irisBox'][2]) / 2
        e['lidDomeOverForehead'] = [round(float(v), 3) for v in patch(cx, ey - 0.20 * pd, 0.16 * pd, 0.05 * pd) / fh]
        e['bagOverForehead'] = [round(float(v), 3) for v in patch(cx, ey + 0.21 * pd, 0.16 * pd, 0.05 * pd) / fh]
    out[nm] = {'pd': pd, 'forehead': [round(float(v), 1) for v in fh], 'eyes': eyes}
print(json.dumps(out, indent=1))
