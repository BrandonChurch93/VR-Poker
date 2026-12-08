import sys, json, numpy as np
sys.path.insert(0, '.')
import glbio, look as L
from PIL import Image
glb, out = sys.argv[1], sys.argv[2]; faces = sys.argv[3].split(',')
fit = json.load(open('fit/sal.json'))
g, b = glbio.load(glb); d = glbio.read_draw(g, b, 'head')
F = d['idx'].astype(np.int64)
P0 = d['attrs']['POSITION'].astype(float)
centre = np.array([0.0, -0.082, 0.045])
ims = []
for nm in faces:
    f = fit['faces'].get(nm) or {nm: 1.0}
    P = L.posed(d, f)
    for view in ('front', 'left34', 'right34'):
        ids, depth, front, _ = L.raster(P, F, centre, view)
        n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        lit = 0.35 + 0.65 * np.clip(np.abs(n @ np.array([0.25, 0.45, 0.86])), 0, 1)
        img = np.zeros(ids.shape + (3,)); img[:] = (0, 0.9, 0)
        hit = ids >= 0; img[hit] = np.array([0.75, 0.6, 0.5]) * lit[ids[hit], None]; img[hit & ~front] = (1, 0, 1)
        ims.append(Image.fromarray((img * 255).astype(np.uint8)))
W = sum(i.width for i in ims[:3]); H = ims[0].height
s = Image.new('RGB', (W, H * len(faces)))
for k, i in enumerate(ims): s.paste(i, ((k % 3) * i.width, (k // 3) * H))
s.save(out); print(s.size)
