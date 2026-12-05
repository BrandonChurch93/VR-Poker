"""turn_read.py: on the page's stills of the head (dnorm.mjs): the pixels where the room would show through the head, and the skin's islands apart from the face.

    python3 turn_read.py <folder> <tier> <face> <name> [...]

Room: pixels the head covers when both sides of its triangles are drawn and does not cover when only their fronts are (a hole seen from inside it).
Skin: the skin's pixels (part 0 on rough, the face's material on film) in connected pieces (8 neighbours); the largest is the face; every other
piece is listed with its pixels, its box and its thickness (twice the greatest distance of one of its pixels from its own edge).
"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
d = sys.argv[1]; out = {}
for i in range(2, len(sys.argv), 3):
    tier, face, name = sys.argv[i:i + 3]; stem = f'{d}/{tier}.{face}.{name}'
    g = lambda k: np.asarray(Image.open(f'{stem}.{k}.png').convert('L')) > 127
    both, solo, skin = g('both'), g('solo'), g('skin')
    lab, n = ndi.label(skin, structure=np.ones((3, 3))); sizes = ndi.sum(skin, lab, range(1, n + 1)); big = int(np.argmax(sizes)) + 1 if n else 0
    isl = []
    for k in range(1, n + 1):
        if k == big: continue
        m = lab == k; ys, xs = np.nonzero(m); th = 2 * float(ndi.distance_transform_edt(m).max())
        isl.append(dict(px=int(m.sum()), box=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], thickPx=round(th, 1)))
    isl.sort(key=lambda r: -r['thickPx'])
    out[f'{tier}.{face}'] = dict(headPx=int(solo.sum()), roomThroughTheHeadPx=int((both & ~solo).sum()), skinPx=int(skin.sum()), skinPiecesApartFromTheFace=len(isl), ofThemThickerThan2Px=[r for r in isl if r['thickPx'] > 2.0], thinnerOnesPx=int(sum(r['px'] for r in isl if r['thickPx'] <= 2.0)))
print(json.dumps(out, indent=1))
