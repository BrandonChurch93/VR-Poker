import sys, json, numpy as np
from PIL import Image
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter
L = json.load(open('/tmp/vh/fl/lm.json')); obs = []; pts = []
for s in 'AB':
    im = np.asarray(Image.open('/tmp/vh/fl/lm%s/vince_film_cam_laugh.png' % s).convert('RGB')).astype(float)
    sub = im[330:720, 380:820]
    for i, c in zip(L[s], L['cols']):
        on = [k for k in range(3) if c[2 * k:2 * k + 2] == 'ff']; off = [k for k in range(3) if k not in on]
        sc = sub[..., on].min(-1) - (sub[..., off].max(-1) if off else 0); sc = gaussian_filter(sc, 1.0); y, x = np.unravel_index(np.argmax(sc), sc.shape)
        print(s, i, c, 'peak %.0f at' % sc[y, x], x + 380, y + 330)
        if sc[y, x] > 60: obs.append([x + 380 + 0.5, y + 330 + 0.5]); pts.append(L['P'][str(i)])
obs = np.array(obs); pts = np.array(pts) / 1e3
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.827, 1.26, 0]); f = 360 / np.tan(np.radians(13.3 / 2))
zc = eye - aim; zc /= np.linalg.norm(zc); xc = np.cross([0, 1, 0], zc); xc /= np.linalg.norm(xc); yc = np.cross(zc, xc)
def rot(r):
    th = np.linalg.norm(r)
    if th < 1e-12: return np.eye(3)
    k = r / th; Kx = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(th) * Kx + (1 - np.cos(th)) * Kx @ Kx
def proj(p, X):
    W = np.exp(p[0]) * (X @ rot(p[1:4]).T) + p[4:7]; d = W - eye; return np.stack([640 + f * (d @ xc) / -(d @ zc), 360 - f * (d @ yc) / -(d @ zc)], 1)
best = None
for yaw in (90, 60, 120, 45):
    p0 = np.array([np.log(0.6), 0, np.radians(yaw), 0, -0.859 - 0.03, 1.23 + 0.07, 0.0])
    r = least_squares(lambda p: (proj(p, pts) - obs).ravel(), p0)
    if best is None or r.cost < best.cost: best = r
res = (proj(best.x, pts) - obs); print('landmarks', len(obs), 'rms px %.2f' % np.sqrt((res ** 2).sum(1).mean()), 'worst %.2f' % np.abs(res).max(), 'scale %.4f' % np.exp(best.x[0]))
np.save('/tmp/vh/fl/cam.npy', best.x)
R = rot(best.x[1:4]); print('in the head frame: screen right', np.round(R.T @ xc, 3), 'screen up', np.round(R.T @ yc, 3), 'toward the eye', np.round(R.T @ zc, 3), 'px per file unit %.2f' % (f * np.exp(best.x[0]) * 1e-3 / np.linalg.norm(eye - aim)))
