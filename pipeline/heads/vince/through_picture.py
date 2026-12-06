# The counted points of through_points.py drawn on a COPY of each close render: per face one sheet, the front above the
# side, the render untouched on the left and its marked copy on the right. No text in the picture. Ring colours: red =
# deeper than 0.2 mm, yellow = 0.2 mm or less, blue = counted by the old one-ray rule only (a miscount by today's rule).
#   python3 through_picture.py <work dir with iii_a and iii_b> <counted.json> <out dir>
import json, sys, numpy as np
from PIL import Image, ImageDraw
W = sys.argv[1]; C = json.load(open(sys.argv[2])); OUT = sys.argv[3]
LENS, SENSOR = 110.0, 24.0
def project(p, v):
    c = np.array(v['centreM']); d = np.array(v['direction'], float); d /= np.linalg.norm(d)
    dist = v['heightM'] * LENS / SENSOR
    cam = c + d * dist; f = -d; up = np.array([0, 0, 1.0]); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    rel = np.asarray(p) - cam; z = rel @ f
    s = dist / v['heightM'] * v['size'][1]
    return v['size'][0] / 2 + (rel @ r) / z * s, v['size'][1] / 2 - (rel @ u) / z * s
for nm, sub in (('scowl', 'iii_a'), ('smile', 'iii_b')):
    shots = json.load(open(f'{W}/{sub}/shots.json'))['views']
    tiles = []
    for view in ('front', 'side'):
        v = shots[f'{nm}_{view}']
        im = Image.open(f'{W}/{sub}/{nm}_{view}.png').convert('RGB'); cp = im.copy(); dr = ImageDraw.Draw(cp)
        for r in sorted(C[nm], key=lambda r: r['depthMm']):
            x, y = project(r['p'], v)
            col = (0, 200, 255) if not r['threeRays'] else ((255, 30, 30) if r['depthMm'] > 0.2 else (255, 220, 0))
            dr.ellipse((x - 4, y - 4, x + 4, y + 4), outline=col, width=1)
        tiles.append((im, cp))
    w, h = tiles[0][0].size
    sheet = Image.new('RGB', (2 * w + 6, 2 * h + 6), (255, 255, 255))
    for row, (im, cp) in enumerate(tiles):
        sheet.paste(im, (0, row * (h + 6))); sheet.paste(cp, (w + 6, row * (h + 6)))
    sheet.save(f'{OUT}/{nm}.png'); print(nm, sheet.size)
