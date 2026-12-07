# Which part of the house card's face is under a hand in a picture: the card's quad is found from the record's camera
# and the card's pose; a pixel inside it is "hand" when its colour is nearer the skin's than the card's.
import json, sys, numpy as np
from PIL import Image
pic, rec, fing = sys.argv[1], sys.argv[2], sys.argv[3]
im = np.asarray(Image.open(pic).convert('RGB')).astype(float); H, W = im.shape[:2]
def rot(q, v):
    x, y, z, w = q; u = np.array([x, y, z]); v = np.array(v, float); return v + 2 * np.cross(u, np.cross(u, v) + w * v)
r = json.load(open(rec)); t = json.load(open(fing))['ticks'][0]
if 'camera' in r:
    cam = r['camera']; E = np.array(cam['place']); A = np.array(cam['aim']); fov = np.radians(cam['fov'])
    f = (A - E); f /= np.linalg.norm(f); rt = np.cross(f, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, f)
else:
    hd = t['head']; E = np.array(hd['p']); fov = np.radians(70.0)
    f = rot(hd['q'], [0, 0, -1]); rt = rot(hd['q'], [1, 0, 0]); up = rot(hd['q'], [0, 1, 0])
p = np.array(t['pose']['p']); q = np.array(t['pose']['q'])
CW, CH, CT = 0.19, 0.125, 0.0016
def point(u, v): return p + rot(q, np.array([(u - 0.5) * CW, CT / 2, (0.5 - v) * CH]))
def px(P):
    d = P - E; z = d @ f; k = (H / 2) / np.tan(fov / 2); return np.array([W / 2 + k * (d @ rt) / z, H / 2 - k * (d @ up) / z])
print('corners px', [px(point(u, v)).round(1).tolist() for u, v in ((0, 0), (1, 0), (1, 1), (0, 1))])
N = 400
grid = np.zeros((N, N), bool); col = np.zeros((N, N, 3))
for i in range(N):
    for j in range(N):
        u = (j + 0.5) / N; v = (i + 0.5) / N; x, y = px(point(u, v)); xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < W and 0 <= yi < H: col[i, j] = im[yi, xi]
R, G, B = col[..., 0], col[..., 1], col[..., 2]
skin = (R >= 150) & (R - G >= 55) & (B >= 55) & (G >= 85)
cloth = (B > R + 20) & (B > 120)
hand = skin | cloth
np.save(sys.argv[4], hand)
# by column band of u: highest v under a hand, for the lower half only (the holding hand comes from below)
for u0 in np.arange(0, 1, 0.05):
    j0, j1 = int(u0 * N), int((u0 + 0.05) * N); sub = hand[: N // 2 + 20, j0:j1]
    rows = np.where(sub.any(axis=1))[0]
    # the run of rows from the lower edge upward
    top = 0
    for i in range(N // 2 + 20):
        if sub[i].mean() > 0.2: top = i + 1
        elif i > top + 12: break
    print(f"u {u0:.2f}-{u0+0.05:.2f}: hand from the lower edge up to v {top / N:.3f}")
low = hand[: int(N * 0.45)]
ii, jj = np.where(low)
print('in the lower 0.45 of the face: hand between u %.3f and %.3f, up to v %.3f; share of the whole face %.4f' % (jj.min() / N, (jj.max() + 1) / N, (ii.max() + 1) / N, hand.mean()))
if len(sys.argv) > 5:
    out = np.zeros((N, N, 3), np.uint8); out[...] = col.astype(np.uint8); out[hand] = (255, 0, 255); Image.fromarray(out[::-1]).save(sys.argv[5])
