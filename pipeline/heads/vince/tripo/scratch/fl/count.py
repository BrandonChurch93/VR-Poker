"""count.py <lit png> <painted png (maskmine.py's head)> [<crop out png>]
The flake's row (lead's B2833 (1)), by the mouth's builder's own still and paint (proofb29.mjs, maskloop.py) with one colour more: the skin
the head file names behind the lips (extras.skinBehindTheLips) is painted blue, so that the lip's crest shows in the paint as the line
where blue runs out into grey. Lum is the Rec. 709 luma of the lit still's 8 bit values.
 UNDER THE LOWER ROW: in his crop x 520 to 720, y 520 to 640, each column that holds px of the lower row (green): the px of the head's skin
 (grey, or grey with blue in it) from under the row's lowest px down to the lowest px with blue in it, lit over 60.
 THE LEFT CORNER'S FOLD: in his crop x 430 to 560, y 410 to 530: the px of the head's skin with blue in it, lit over 60."""
import sys, numpy as np
from PIL import Image
L = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); M = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
tint = (b - r > 16) & (b - g > 8); green = (g - r > 40) & (g - b > 60); grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215); skin = tint | grey
x0, y0, x1, y1 = 520, 520, 720, 640; A = np.zeros(lum.shape, bool)
for x in range(x0, x1):
    gy = np.nonzero(green[y0:y1, x])[0]; ty = np.nonzero(tint[y0:y1, x])[0]
    if len(gy) and len(ty) and ty.max() > gy.max():
        A[y0 + gy.max() + 1:y0 + ty.max() + 1, x] = skin[y0 + gy.max() + 1:y0 + ty.max() + 1, x]
B = np.zeros(lum.shape, bool); B[410:530, 430:560] = tint[410:530, 430:560]
out = {}
for name, R in (('underTheLowerRow', A), ('theLeftCornersFold', B)):
    lit = R & (lum > 60); ys, xs = np.nonzero(lit); out[name] = {'skinPx': int(R.sum()), 'litOverLum60': int(lit.sum()), 'theirLumMiddle': round(float(np.median(lum[lit])), 1) if lit.any() else None, 'theirLumMost': round(float(lum[lit].max()), 1) if lit.any() else None,
                 'boxOfThemPx': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None}
import json; print(json.dumps(out))
if len(sys.argv) > 3:
    rows = []
    for box, R in (((520, 520, 720, 640), A), ((430, 410, 560, 530), B)):
        s = (slice(box[1], box[3]), slice(box[0], box[2])); a = L[s].astype(np.uint8); m = M[s].astype(np.uint8); c = a.copy(); c[R[s] & (lum[s] > 60)] = [0, 255, 0]
        rows.append(np.hstack([np.kron(z, np.ones((4, 4, 1), np.uint8)) for z in (a, m, c)]))
    W = max(r.shape[1] for r in rows); S = np.full((sum(r.shape[0] for r in rows) + 8, W, 3), 255, np.uint8); y = 0
    for r in rows: S[y:y + r.shape[0], :r.shape[1]] = r; y += r.shape[0] + 8
    Image.fromarray(S).save(sys.argv[3])
