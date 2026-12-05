"""A normal picture in a head builder's atlas read back the way three.js's shader reads it when the file has no TANGENT.

    python3 tripo_hair_redraw_back.py <stem> [--picture <png in his atlas>] [--crownY 0.74] [--views <folder> --name donnie --colour <picture>]

<stem> is the --out stem of tripo_hair_redraw.py (needs <stem>.mesh.npz, <stem>.redraw.json and the two <stem>.*.raw.png of the rays).
--picture: the picture read (default <stem>.normal.png); any picture at the atlas's size can be given, so a picture laid in by another
tool is read the same way as one drawn here.

For each texel whose centre lies in one of his triangles the picture's value is put through that triangle's frame (N his interpolated
normal, T and B the slopes of u and of v toward the picture's top, one scale) to a normal in the file's frame. Printed: that normal set
beside the mean of the texel's own rays (degrees); the dots (a normal over 30 degrees off the middle of its eight neighbours, the covered
texels taken in 2) counted on the normals in the file's frame, over all, on the texels only crown triangles cover (three points' mean y
over --crownY), and on the rest; the same count on the rays' own means.
--views: writes the mesh and the read-back normals as a picture in the file's frame (Blender's axes) for tripo_hair_views.py --space object,
so that a still shows the hair lit by the normals the page would make of the picture.
"""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

sys.dont_write_bytecode = True
stem = sys.argv[1]; a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); Y = float(arg.get("--crownY", 0.74))
z = np.load(stem + ".mesh.npz"); co = z["co"].astype(np.float64); no = z["no"].astype(np.float64); uv = z["uv"].astype(np.float64); tri = z["tri"].reshape(-1, 3)
said = json.load(open(stem + ".redraw.json")); x0, y0, w, h = said["boxOfTheHair_x0_y0_w_h"]; W, H = said["atlas"]; over = said["raysATexelEachWay"]
pic = np.array(Image.open(arg.get("--picture", stem + ".normal.png")).convert("RGB")); assert pic.shape[:2] == (H, W); v = pic.astype(np.float64) / 255 * 2 - 1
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
s = 1 / np.sqrt(np.maximum(np.maximum((T * T).sum(1), (B * B).sum(1)), 1e-30))[:, None]; T *= s; B *= s; m = v[mk]; wn = m[:, :1] * T + m[:, 1:2] * B + m[:, 2:] * N; wn /= np.maximum(np.linalg.norm(wn, axis=1, keepdims=True), 1e-12)
world = np.zeros((H, W, 3)); world[mk] = wn
# the rays' own normals, meaned to the texel in the file's frame
rn = np.array(Image.open(stem + ".normal.raw.png").convert("RGBA")); r = rn[..., :3].astype(np.float64) / 255 * 2 - 1; r = np.stack([r[..., 0], r[..., 2], -r[..., 1]], -1); got = rn[..., 3] > 127
full = np.zeros((H * over, W * over, 3)); hs, ws = r.shape[:2]; full[y0 * over:y0 * over + hs, x0 * over:x0 * over + ws] = r * got[..., None]
mean = full.reshape(H, over, W, over, 3).sum((1, 3)); ln = np.linalg.norm(mean, axis=2); ok = ln > 1e-6; mean[ok] /= ln[ok][:, None]; del full
both = mk & ok; ang = np.degrees(np.arccos(np.clip((world[both] * mean[both]).sum(1), -1, 1)))
ct = co[tri][:, :, 1].mean(1) > Y; crown = mk & ct[np.maximum(tid, 0)]


def dots(n, cover):
    med = np.stack([ndimage.median_filter(n[..., c], footprint=np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])) for c in range(3)], 2); med /= np.maximum(np.linalg.norm(med, axis=2, keepdims=True), 1e-6)
    da = np.degrees(np.arccos(np.clip((n * med).sum(2), -1, 1))); inner = ndimage.binary_erosion(cover, iterations=2); f = lambda k: round(float((da[k] > 30).mean()) * 100, 2)
    return dict(all=f(inner), crown=f(inner & crown), rest=f(inner & ~crown))


m2 = np.zeros((H, W, 3)); m2[ok] = mean[ok]
out = dict(stem=os.path.basename(stem), picture=os.path.basename(arg.get("--picture", stem + ".normal.png")), texelsRead=int(mk.sum()), crownTexels=int(crown.sum()),
           pictureReadBackAgainstTheRays_deg_50_95_99=[round(float(x), 2) for x in np.percentile(ang, [50, 95, 99])], over10deg_in100=round(float((ang > 10).mean()) * 100, 2), over30deg_in100=round(float((ang > 30).mean()) * 100, 2),
           dotsReadBackInTheFilesFrame_in100=dots(world, mk), dotsOfTheRaysMeansInTheFilesFrame_in100=dots(m2, both),
           leanOfTheRaysFromHisNormal_deg_50_95=[round(float(x), 1) for x in np.percentile(np.degrees(np.arccos(np.clip((mean[mk][ok[mk]] * N[ok[mk]]).sum(1), -1, 1))), [50, 95])])
if "--views" in arg:
    V = arg["--views"].rstrip("/") + "/"; os.makedirs(V, exist_ok=True); n = arg["--name"]
    # filled outward from the read texels so that a still's sample between texels at the hair's border finds a normal
    idx = ndimage.distance_transform_edt(~mk, return_distances=False, return_indices=True); fw = world[idx[0], idx[1]]; bl = np.stack([fw[..., 0], -fw[..., 2], fw[..., 1]], -1)
    img = np.clip(np.round((bl * 0.5 + 0.5) * 255), 0, 255).astype(np.uint8); col = Image.open(arg["--colour"]).convert("RGB")
    for tier in ("film", "rough"):
        np.savez(V + "%s_hair.%s.npz" % (n, tier), co=z["co"], no=z["no"], uv=z["uv"], tri=z["tri"]); Image.fromarray(img).save(V + "%s_hair.%s.normal.object.png" % (n, tier)); col.save(V + "%s_hair.%s.colour.jpg" % (n, tier), quality=92, subsampling=0)
    out["views"] = V
print(json.dumps(out))
