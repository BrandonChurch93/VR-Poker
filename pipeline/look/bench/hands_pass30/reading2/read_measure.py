# The watch's face in the reading stills at 3x, both tiers (ruling B935, 2): its size in the picture, the cloth's
# pixels over it, and how sharp it is drawn, beside the same numbers read from the stills before the pose moved
# (hands_pass30/reading/, commit 6d1d2346). Run from the repo's root:
#   python3 pipeline/look/bench/hands_pass30/reading2/read_measure.py
import json
import numpy as np
from PIL import Image
R = 'pipeline/look/bench/hands_pass30/'

def measure(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(int)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    face = (r > 100) & (r - g < 52) & (r - g > 30) & (g - b > 35)  # the dial's cream, as in hands_pass30/reading/read_measure.py
    H, W = face.shape
    mid = np.zeros_like(face); mid[H // 4:3 * H // 4, W // 4:3 * W // 4] = True; face &= mid
    ys, xs = np.nonzero(face); cx, cy = xs.mean(), ys.mean(); rad = np.sqrt(face.sum() / np.pi)
    yy, xx = np.mgrid[0:H, 0:W]
    for _ in range(3):  # skin of the same colour away from the dial is dropped
        keep = face & ((xx - cx) ** 2 + (yy - cy) ** 2 <= (1.3 * rad) ** 2); ys, xs = np.nonzero(keep); cx, cy = xs.mean(), ys.mean(); rad = np.sqrt(keep.sum() / np.pi)
    cloth = (b > r + 6) & (b > g) & (r + g + b < 220) & (b > 25)  # the sleeve's cloth: blue over red
    d2 = (xx - cx) ** 2 + (yy - cy) ** 2
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    gx = np.abs(np.diff(lum, axis=1))[:-1, :]; gy = np.abs(np.diff(lum, axis=0))[:, :-1]
    grad = np.hypot(gx, gy); on = d2[:-1, :-1] <= (0.9 * rad) ** 2
    return {'face_px': int(keep.sum()), 'face_centre': [int(round(cx)), int(round(cy))], 'face_radius_px': round(float(rad), 1),
            'cloth_px_within_1_25_radius': int((cloth & (d2 <= (rad * 1.25) ** 2)).sum()),
            # sharpness: the brightness's step from one picture point to the next, within 0.9 of the dial's radius
            'step_mean_within_0_9_radius': round(float(grad[on].mean()), 2), 'step_99th_within_0_9_radius': round(float(np.percentile(grad[on], 99)), 1),
            'brightness_mean_within_0_9_radius': round(float(lum[:-1, :-1][on].mean()), 1)}

out = {}
for tier in ['rough', 'film']:
    out[tier] = {'now': measure(R + f'reading2/end_watch_x3_{tier}.png'), 'before': measure(R + f'reading/end_watch_x3_{tier}.png')}
print(json.dumps(out, indent=1))
json.dump(out, open(R + 'reading2/read_measure.json', 'w'), indent=1)
