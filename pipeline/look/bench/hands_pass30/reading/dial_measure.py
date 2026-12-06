# The watch's dial in the two reading stills (ruling B904, 2): its brightness and the hands' contrast against it,
# measured the same way on both tiers. Run from the repo's root: python3 pipeline/look/bench/hands_pass30/reading/dial_measure.py
import json
import numpy as np
from PIL import Image
D = 'pipeline/look/bench/hands_pass30/reading/'
out = {}
for tier, c, r in (('rough', (1210, 764), 112.8), ('film', (1209, 767), 102.5)):  # the face's centre and radius, read_measure.json
    a = np.asarray(Image.open(D + 'end_watch_x3_%s.png' % tier).convert('RGB')).astype(float)
    L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    d = np.hypot(xx - c[0], yy - c[1])
    face = d < 0.80 * r   # the face inside its ring of marks' outer edge
    inner = d < 0.62 * r  # where the hands lie
    gy, gx = np.gradient(L)
    o = {
        'face_mean_luma_0_255': round(float(L[face].mean()), 1),
        'face_median_luma_0_255': round(float(np.median(L[face])), 1),
        'face_mean_rgb': [round(float(x), 1) for x in a[face].mean(axis=0)],
        'darkest_1pct_luma_where_the_hands_lie': round(float(np.percentile(L[inner], 1)), 1),
        'px_under_half_the_face_median_where_the_hands_lie': int((L[inner] < 0.5 * np.median(L[face])).sum()),
        'px_where_the_hands_lie': int(inner.sum()),
        'steepest_step_luma_a_px_99_9pct': round(float(np.percentile(np.hypot(gx, gy)[face], 99.9)), 1),
        'skin_ring_1_6_to_1_9_radii_median_luma': round(float(np.median(L[(d > 1.6 * r) & (d < 1.9 * r)])), 1),
    }
    o['hands_contrast_face_median_less_darkest_over_face_median'] = round((o['face_median_luma_0_255'] - o['darkest_1pct_luma_where_the_hands_lie']) / o['face_median_luma_0_255'], 3)
    out[tier] = o
# the film tier's lens (config/look.json, lens): the blur of a point at the watch's distance from the eyes
look = json.load(open('config/look.json'))['lens']
dist = float(np.linalg.norm(np.array([0, 1.2, 0.9]) - np.array([-0.08, 1.035, 0.56])))
out['lens'] = {'radiusM': look['radiusM'], 'focusM': look['focusM'], 'watch_from_the_eyes_m': round(dist, 3),
               'blur_disc_across_at_the_watch_mm': round(2 * look['radiusM'] * abs(1 - dist / look['focusM']) * 1000, 2)}
json.dump(out, open(D + 'dial_measure.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
