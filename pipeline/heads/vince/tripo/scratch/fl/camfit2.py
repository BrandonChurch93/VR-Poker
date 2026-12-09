import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
L = json.load(open('/tmp/vh/fl/lm.json')); obs = []; pts = []; ids = []
for s in 'AB':
    im = np.asarray(Image.open('/tmp/vh/fl/lm%s/vince_film_cam_laugh.png' % s).convert('RGB')).astype(float); sub = im[330:720, 380:820]
    for i, c in zip(L[s], L['cols']):
        on = [k for k in range(3) if c[2 * k:2 * k + 2] == 'ff']; off = [k for k in range(3) if k not in on]
        sc = sub[..., on].min(-1) - (sub[..., off].max(-1) if off else 0); sc = gaussian_filter(sc, 1.0); y, x = np.unravel_index(np.argmax(sc), sc.shape)
        obs.append([x + 380.5, y + 330.5]); pts.append(L['P'][str(i)]); ids.append(i)
obs = np.array(obs); pts = np.array(pts); A = np.c_[pts, np.ones(len(pts))]
def fit(m):
    M, *_ = np.linalg.lstsq(A[m], obs[m], rcond=None); return M
m = np.ones(len(pts), bool); M = fit(m); r = A @ M - obs
for i, p, o, e in zip(ids, pts, obs, r): print(i, np.round(p, 1), o, np.round(e, 1))
print('affine: rms %.2f px' % np.sqrt((r ** 2).sum(1).mean()))
lip = np.array([k in (5981, 5520, 6485, 5879, 5516, 6384) for k in ids]); print('lip ring landmarks alone: residuals', np.round(r[lip], 1).tolist())
np.save('/tmp/vh/fl/camA.npy', M); print('M rows (px per unit): x', np.round(M[:3, 0], 3), 'y', np.round(M[:3, 1], 3))
