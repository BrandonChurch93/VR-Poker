# The watch's face in the reading still at 3x, rough tier (ruling B935, 2): its size in the picture and the cloth's
# pixels over it. Run from the repo's root: python3 pipeline/look/bench/hands_pass30/reading2/read_measure.py
import json
import numpy as np
from PIL import Image
R = 'pipeline/look/bench/hands_pass30/reading2/'
im = np.asarray(Image.open(R + 'end_watch_x3_rough.png').convert('RGB')).astype(int)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
face = (r > 100) & (r - g < 52) & (r - g > 30) & (g - b > 35)  # the dial's cream, as in hands_pass30/reading/read_measure.py
H, W = face.shape
mid = np.zeros_like(face); mid[H // 4:3 * H // 4, W // 4:3 * W // 4] = True; face &= mid
ys, xs = np.nonzero(face); cx, cy = xs.mean(), ys.mean(); rad = np.sqrt(face.sum() / np.pi)
yy, xx = np.mgrid[0:H, 0:W]
for _ in range(3):  # skin of the same colour away from the dial is dropped
    keep = face & ((xx - cx) ** 2 + (yy - cy) ** 2 <= (1.3 * rad) ** 2); ys, xs = np.nonzero(keep); cx, cy = xs.mean(), ys.mean(); rad = np.sqrt(keep.sum() / np.pi)
cloth = (b > r + 6) & (b > g) & (r + g + b < 220) & (b > 25)  # the sleeve's cloth: blue over red
inside = (xx - cx) ** 2 + (yy - cy) ** 2 <= (rad * 1.25) ** 2
out = {'rough': {'face_px': int(keep.sum()), 'face_centre': [int(round(cx)), int(round(cy))], 'face_radius_px': round(float(rad), 1), 'cloth_px_within_1_25_radius': int((cloth & inside).sum()), 'face_radius_px_before_in_hands_pass30_reading': 112.8}}
print(json.dumps(out, indent=1))
json.dump(out, open(R + 'read_measure.json', 'w'), indent=1)
