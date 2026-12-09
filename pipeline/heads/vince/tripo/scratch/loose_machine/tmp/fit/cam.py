"""scratch: fit the seat's eye of the laugh's still to the paint (rough), then a z-buffer of any pair's file through it."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/aa'); import soft
from PIL import Image
def basis(yaw, pitch, roll):
    a, b, c = np.radians([yaw, pitch, roll]); v = np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)]); r = np.cross([0, 1, 0], v); r /= np.linalg.norm(r); u = np.cross(v, r)
    return np.cos(c) * r + np.sin(c) * u, -np.sin(c) * r + np.cos(c) * u, v
def raster(Q, tris, attr, p, box, near):
    """p = yaw, pitch, roll, px per unit, x of the head's (0,-0.1,0.04) on the picture, y of it. box = x0,y0,x1,y1 of the picture. attr n x k blended. returns who, blended attr."""
    r, u, v = basis(*p[:3]); O = np.array([0, -0.1, 0.04]); X = (Q - O) @ r * p[3] + p[4] - box[0]; Y = -((Q - O) @ u) * p[3] + p[5] - box[1]; Z = Q @ v
    Wd = box[2] - box[0]; Hd = box[3] - box[1]; zb = np.full((Hd, Wd), -1e9); who = np.full((Hd, Wd), -1); out = np.zeros((Hd, Wd, attr.shape[1])); T = tris[near[tris].all(1)]
    for ti, t in enumerate(T):
        xs = X[t]; ys = Y[t]; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), Wd - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), Hd - 1))
        if xb < xa or yb < ya: continue
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-9: continue
        gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
        m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= z > sub
        if not m.any(): continue
        sub[m] = z[m]; who[ya:yb + 1, xa:xb + 1][m] = ti; out[ya:yb + 1, xa:xb + 1][m] = (l0[..., None] * attr[t[0]] + l1[..., None] * attr[t[1]] + l2[..., None] * attr[t[2]])[m]
    return who, out, T
def posed(glb, jaw=0.5):
    P, part, tris, T, sb, names = soft.load(glb); pre = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json'))
    lau = dict([v for k, v in pre.items() if isinstance(v, dict) and isinstance(v.get('laugh'), dict)][0]['laugh']); lau['jawOpen'] = jaw; Q = P.copy()
    for k, w in lau.items():
        if k in names: Q += w * T(k)
    return P, Q, part, tris, sb
def masks(paint, box):
    M = np.asarray(Image.open(paint).convert('RGB')).astype(int)[box[1]:box[3], box[0]:box[2]]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    return {'red': (r - g > 110) & (r - b > 110), 'green': (g - r > 40) & (g - b > 60), 'tint': (b - r > 16) & (b - g > 8), 'mag': (r > 150) & (b > 150) & (g < 110)}
