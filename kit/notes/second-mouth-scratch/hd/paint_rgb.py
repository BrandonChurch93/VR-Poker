#!/usr/bin/env python3
"""paint_rgb.py <head.glb> <gradeR> <gradeG> <gradeB> <cx> <cy> <cz> <rx> <ry> <rz>: pipeline/mouth/paint_tone.py's reading (the head's colour
picture at each point's uv x the point's colour x the skin grade through the page's mask and mouth box), told as three channels and not
as lum alone: for the tongue (3), the gums (4) and the hollow (5; whole, and its front, middle and back thirds by z), the median paint as
drawn before any lamp, as a picture holds it (sRGB 0..255), and red over green. Prints; judges nothing."""
import io, sys, numpy as np
from PIL import Image
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth')
import glbio
W = np.array([0.2126, 0.7152, 0.0722])
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def picture(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
glb = sys.argv[1]; grade = np.array(sys.argv[2:5], float); box = np.array(sys.argv[5:11], float)
g, b = glbio.load(glb); D = glbio.read_draw(g, b, "head"); A = D["attrs"]
pbr = g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]
al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g["textures"][pbr["baseColorTexture"]["index"]]["source"]))).convert("RGB")).astype(float) / 255
lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4)
uv = A["TEXCOORD_0"]; H, Wd = lin.shape[:2]
paint = lin[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1)]
paint = paint * A["COLOR_0"][:, :3] * np.array((pbr.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
P = A["POSITION"]; part = np.round(A["_PART"][:, 0]).astype(int)
keep = 1 - ss(0.75, 1.15, np.linalg.norm((P - box[:3]) / box[3:], axis=1))
mask = ss(0.14, 0.26, paint @ W) * ss(0.03, 0.09, paint[:, 0] - paint[:, 2]) * (1 - keep)
drawn = paint * (1 + (grade - 1) * mask[:, None])
def tell(name, sel):
    if not sel.sum(): print(name, 'no points'); return
    p = np.median(picture(drawn[sel]) * 255, axis=0); l = np.median(drawn[sel], axis=0)
    print('%-14s %5d points: picture RGB %3.0f %3.0f %3.0f, red over green %.2f, lum %5.1f; linear %.3f %.3f %.3f; grade share %.2f' % (name, sel.sum(), p[0], p[1], p[2], p[0] / max(p[1], 1), p @ W, l[0], l[1], l[2], np.median(mask[sel])))
tell('tongue', part == 3); tell('gums', part == 4); h = part == 5; tell('hollow', h)
z = P[h, 2]; q = np.quantile(z, [1 / 3, 2 / 3])
tell('hollow front', h & (P[:, 2] >= q[1])); tell('hollow middle', h & (P[:, 2] < q[1]) & (P[:, 2] >= q[0])); tell('hollow back', h & (P[:, 2] < q[0]))
