"""dark_px_in_a_fixed_box_one_draw.py: on ONE still, the px of lum under 40 inside a fixed box (x1 and y1 not counted, as far_eye_dark.py
counts), the box's darkest and mean lum, and the same over a wider crop with the dark px's own span, so that it can be told whether a
row's fixed box still holds what it was laid on when the page turns the head otherwise. Writes the crop px for px times N (nearest) for
looking at. Lum = 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px. One draw: not the row's three draws on two drawers; it stands
against no bar and says nothing of how the eye looks.

    python3 dark_px_in_a_fixed_box_one_draw.py --still A.png --box x0,y0,x1,y1 --crop x0,y0,x1,y1 --times 6 --view V.png --out O.json
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--still', required=True)
ap.add_argument('--box', required=True)
ap.add_argument('--crop', required=True)
ap.add_argument('--times', type=int, default=6)
ap.add_argument('--view', required=True)
ap.add_argument('--out', required=True)
a = ap.parse_args()
im = Image.open(a.still).convert('RGB')
px = np.asarray(im).astype(np.float64)
lum = 0.2126 * px[:, :, 0] + 0.7152 * px[:, :, 1] + 0.0722 * px[:, :, 2]
bx = [int(v) for v in a.box.split(',')]
cr = [int(v) for v in a.crop.split(',')]


def part(b):
    x0, y0, x1, y1 = b
    L = lum[y0:y1, x0:x1]
    d = L < 40
    ys, xs = np.nonzero(d)
    span = [int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()), int(y0 + ys.max())] if d.any() else None
    return {'corners': b, 'px': int(L.size), 'darkPxLumUnder40': int(d.sum()), 'darkestLum': round(float(L.min()), 2),
            'meanLum': round(float(L.mean()), 2), 'darkPxSpan': span}


rec = a.still + '.record.json'
r = json.load(open(rec)) if os.path.exists(rec) else None
doc = {'tool': 'pipeline/heads/donnie/tripo/second_builder/dark_px_in_a_fixed_box_one_draw.py',
       'says': 'one draw; not the three draws on two drawers of far_eye_dark.py; no bar',
       'still': a.still, 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(), 'stillPx': list(im.size),
       'record': None if r is None else {'checkout': r.get('checkout'), 'page': r.get('page'), 'camera': r.get('camera'),
                                         'head': r.get('head'), 'drawerAsked': r.get('drawerAsked'), 'eyeballs': r.get('eyeballs')},
       'box': part(bx), 'crop': part(cr), 'view': a.view, 'viewTimes': a.times}
c = im.crop((cr[0], cr[1], cr[2], cr[3]))
c.resize((c.width * a.times, c.height * a.times), Image.NEAREST).save(a.view)
json.dump(doc, open(a.out, 'w'), indent=1)
print(os.path.basename(a.still), 'box dark', doc['box']['darkPxLumUnder40'], 'of', doc['box']['px'], 'darkest', doc['box']['darkestLum'],
      '| crop dark', doc['crop']['darkPxLumUnder40'], 'span', doc['crop']['darkPxSpan'])
