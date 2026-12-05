"""The redrawn normal picture read back the way three.js's shader reads it, beside the rays' own normals.

    python3 tripo_hair_redraw_back.py <stem>     (the --out stem of tripo_hair_redraw.py; needs <stem>.mesh.npz, .redraw.json, .normal.png and the two .raw.png)

For each texel whose centre lies in one of his triangles: the picture's value put through that triangle's frame (N his interpolated normal,
T and B the slopes of u and of v toward the picture's top, one scale) gives a normal in the file's frame; it is set beside the mean of the
texel's rays (degrees), and the dots (over 30 degrees off the middle of the eight neighbours) are counted on both in the file's frame.
"""
import sys, numpy as np, json
from PIL import Image
from scipy import ndimage
stem, over = sys.argv[1], 4
z = np.load(stem + ".mesh.npz"); co = z["co"].astype(np.float64); no = z["no"].astype(np.float64); uv = z["uv"].astype(np.float64); tri = z["tri"]
said = json.load(open(stem + ".redraw.json")); x0, y0, w, h = said["boxOfTheHair_x0_y0_w_h"]; W = H = 1024
pic = np.array(Image.open(stem + ".normal.png")); a = pic[..., 3] > 0; v = pic[..., :3].astype(np.float64) / 255 * 2 - 1
tid = np.full((H, W), -1, np.int32); ba = np.zeros((H, W)); bb = np.zeros((H, W)); q = uv[tri] * [W, H]
for t in range(len(tri)):
    p = q[t]; xa, ya = np.maximum(np.floor(p.min(0) - 0.5).astype(int), 0); xb, yb = np.minimum(np.ceil(p.max(0) + 0.5).astype(int), [W - 1, H - 1])
    d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
    if abs(d) < 1e-9 or xb < xa or yb < ya: continue
    xs, ys = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    wa = ((p[1, 1] - p[2, 1]) * (xs - p[2, 0]) + (p[2, 0] - p[1, 0]) * (ys - p[2, 1])) / d; wb = ((p[2, 1] - p[0, 1]) * (xs - p[2, 0]) + (p[0, 0] - p[2, 0]) * (ys - p[2, 1])) / d
    mk = (wa >= 0) & (wb >= 0) & (wa + wb <= 1); sub = (slice(ya, yb + 1), slice(xa, xb + 1))
    tid[sub] = np.where(mk, t, tid[sub]); ba[sub] = np.where(mk, wa, ba[sub]); bb[sub] = np.where(mk, wb, bb[sub])
mk = tid >= 0; t = tid[mk]; a_ = ba[mk][:, None]; b_ = bb[mk][:, None]
N = no[tri[t, 0]] * a_ + no[tri[t, 1]] * b_ + no[tri[t, 2]] * (1 - a_ - b_); N /= np.linalg.norm(N, axis=1, keepdims=True)
P = co[tri]; e1 = (P[:, 1] - P[:, 0])[t]; e2 = (P[:, 2] - P[:, 0])[t]; U = uv[tri]; du1 = (U[:, 1, 0] - U[:, 0, 0])[t][:, None]; du2 = (U[:, 2, 0] - U[:, 0, 0])[t][:, None]; dv1 = -(U[:, 1, 1] - U[:, 0, 1])[t][:, None]; dv2 = -(U[:, 2, 1] - U[:, 0, 1])[t][:, None]
sg = np.where((N * np.cross(e1, e2)).sum(1) >= 0, 1.0, -1.0)[:, None]; T = (np.cross(e2, N) * du1 + np.cross(N, e1) * du2) * sg; B = (np.cross(e2, N) * dv1 + np.cross(N, e1) * dv2) * sg
s = 1 / np.sqrt(np.maximum((T * T).sum(1), (B * B).sum(1)))[:, None]; T *= s; B *= s; m = v[mk]; wn = m[:, :1] * T + m[:, 1:2] * B + m[:, 2:] * N; wn /= np.linalg.norm(wn, axis=1, keepdims=True)
# the rays' own normals, box mean in the file's frame
rn = np.array(Image.open(stem + ".normal.raw.png").convert("RGBA")); rc = np.array(Image.open(stem + ".colour.raw.png").convert("RGBA")); f = rc[..., 3] > 127 if rc[..., 3].min() < 255 else None
r = rn[..., :3].astype(np.float64) / 255 * 2 - 1; r = np.stack([r[..., 0], r[..., 2], -r[..., 1]], -1); got = rn[..., 3] > 127
full = np.zeros((H * over, W * over, 3)); g = np.zeros((H * over, W * over), bool); hs, ws = r.shape[:2]; full[y0 * over:y0 * over + hs, x0 * over:x0 * over + ws] = r; g[y0 * over:y0 * over + hs, x0 * over:x0 * over + ws] = got
full *= g[..., None]; mean = full.reshape(H, over, W, over, 3).sum((1, 3)); ln = np.linalg.norm(mean, axis=2); ok = ln > 1e-6; mean[ok] /= ln[ok][:, None]
both = ok[mk]; ang = np.degrees(np.arccos(np.clip((wn[both] * mean[mk][both]).sum(1), -1, 1)))
world = np.zeros((H, W, 3)); world[mk] = wn; img = ((world * 0.5 + 0.5) * 255).astype(np.uint8)
med = np.stack([ndimage.median_filter(world[..., c], footprint=np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])) for c in range(3)], 2); med /= np.maximum(np.linalg.norm(med, axis=2, keepdims=True), 1e-6)
da = np.degrees(np.arccos(np.clip((world * med).sum(2), -1, 1))); inner = ndimage.binary_erosion(mk, iterations=2)
m2 = np.zeros((H, W, 3)); m2[ok] = mean[ok]; medr = np.stack([ndimage.median_filter(m2[..., c], footprint=np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])) for c in range(3)], 2); medr /= np.maximum(np.linalg.norm(medr, axis=2, keepdims=True), 1e-6)
dr = np.degrees(np.arccos(np.clip((m2 * medr).sum(2), -1, 1))); inr = ndimage.binary_erosion(mk & ok, iterations=2)
print(json.dumps(dict(stem=stem.split("/")[-1], texelsRead=int(mk.sum()), ofThemWithAlpha=int((a & mk).sum()), texelsWithAlpha=int(a.sum()),
      pictureReadBackAgainstTheRays_deg_50_95_99=[round(float(x), 2) for x in np.percentile(ang, [50, 95, 99])], shareOver10deg=round(float((ang > 10).mean()), 4),
      dotsReadBackInTheFilesFrame_in100=round(float((da[inner] > 30).mean()) * 100, 2), dotsOfTheRaysMeanInTheFilesFrame_in100=round(float((dr[inr] > 30).mean()) * 100, 2),
      tiltOfTheRaysFromHisNormal_deg_50_95=[round(float(x), 1) for x in np.percentile(np.degrees(np.arccos(np.clip((mean[mk][both] * N[both]).sum(1), -1, 1))), [50, 95])])))
