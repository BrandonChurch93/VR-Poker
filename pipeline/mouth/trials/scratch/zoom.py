import sys, json, numpy as np
sys.path.insert(0, '.')
import glbio, look as L
from PIL import Image
tier, face, yaw, x0, x1, y0, y1, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), *map(float, sys.argv[4:8]), sys.argv[8]
fit = json.load(open('fit/sal.json'))
L.VIEWS['z'] = (yaw, 0.0, 24.0)
import os; g, b = glbio.load(os.environ.get('GLB') or f'../../public/assets/men/sal-head.{tier}.glb'); d = glbio.read_draw(g, b, 'head')
part = np.round(d['attrs']['_PART'][:, 0]).astype(int); F = d['idx'].astype(np.int64)
n = d['mesh']['extras']['mouthInside']['loopPoints']; N = len(part); loop = np.arange(N - n, N)
P = L.posed(d, fit['faces'].get(face, {}))
ids, depth, front, (sx, sy, zc, mm) = L.raster(P, F, P[loop].mean(0), 'z')
H, W = ids.shape
nrm = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
lit = 0.35 + 0.65 * np.clip(np.abs(nrm @ np.array([0.25, 0.45, 0.86])), 0, 1)
tp = part[F].max(1)
cols = np.array([[0.75, 0.6, 0.5], [0.95, 0.95, 0.9], [0.9, 0.9, 0.8], [0.8, 0.4, 0.4], [0.8, 0.5, 0.55], [0.45, 0.1, 0.1]])
img = np.zeros((H, W, 3)); img[:] = (0, 0.9, 0)
hit = ids >= 0; img[hit] = cols[tp[ids[hit]]] * lit[ids[hit], None]
# triangle edges of the skin, faint, and the loop in yellow
im = Image.fromarray((img * 255).astype(np.uint8))
from PIL import ImageDraw
dr = ImageDraw.Draw(im)
pts = [(float(sx[i]), float(sy[i])) for i in loop]
dr.line(pts + [pts[0]], fill=(255, 255, 0), width=1)
# open edges of the skin (an edge one skin triangle owns), points welded by place
skin = F[tp == 0]
key = np.round(d['attrs']['POSITION'].astype(float) * 1e6).astype(np.int64)
_, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel()
from collections import Counter
cnt = Counter(); own = {}
for t in skin:
    for a_, b_ in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
        k = (min(weld[a_], weld[b_]), max(weld[a_], weld[b_])); cnt[k] += 1; own[k] = (a_, b_)
isloop = set(int(weld[i]) for i in loop)
no = 0
for k, c in cnt.items():
    if c == 1:
        a_, b_ = own[k]
        onloop = (k[0] in isloop) and (k[1] in isloop)
        if not onloop:
            no += 1
        dr.line([(float(sx[a_]), float(sy[a_])), (float(sx[b_]), float(sy[b_]))], fill=(255, 0, 255) if not onloop else (0, 255, 255), width=1)
print('open skin edges not between two loop points:', no)
cx, cy = W / 2, H / 2
c0 = P[loop].mean(0)
# crop given in mm about the loop's middle (x right in the picture, y up)
box = (int(cx + x0 * mm), int(cy - y1 * mm), int(cx + x1 * mm), int(cy - y0 * mm))
im.crop(box).resize(((box[2] - box[0]) * 3, (box[3] - box[1]) * 3), Image.NEAREST).save(out); print(box, im.size, mm, c0 * 1000)
