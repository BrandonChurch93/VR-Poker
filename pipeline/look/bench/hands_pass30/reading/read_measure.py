import sys, json
import numpy as np
from PIL import Image
out = {}
for tier in ['rough', 'film']:
    im = np.asarray(Image.open(f'pipeline/look/bench/hands_pass30/reading/end_watch_x3_{tier}.png').convert('RGB')).astype(int)
    box = im[620:920, 1080:1360]
    r, g, b = box[..., 0], box[..., 1], box[..., 2]
    face = (r > 100) & (r - g < 52) & (r - g > 30) & (g - b > 35)
    ys, xs = np.nonzero(face)
    cx, cy = xs.mean() + 1080, ys.mean() + 620
    rad = np.sqrt(face.sum() / np.pi)
    # the sleeve's cloth: blue over red
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    cloth = (B > R + 6) & (B > G) & (R + G + B < 220) & (B > 25)
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]
    inside = (xx - cx) ** 2 + (yy - cy) ** 2 <= (rad * 1.25) ** 2
    row = cloth[int(cy) - 3:int(cy) + 4, :int(cx)]
    edge = max((np.nonzero(rw)[0].max() if rw.any() else -1) for rw in row)
    out[tier] = dict(face_px=int(face.sum()), face_centre=[round(cx), round(cy)], face_radius_px=round(rad, 1), cloth_px_within_1_25_radius=int((cloth & inside).sum()), cloth_edge_to_face_centre_px=int(round(cx - edge)), cloth_edge_to_face_rim_px=int(round(cx - edge - rad)))
print(json.dumps(out, indent=1))
json.dump(out, open('pipeline/look/bench/hands_pass30/reading/read_measure.json', 'w'), indent=1)
