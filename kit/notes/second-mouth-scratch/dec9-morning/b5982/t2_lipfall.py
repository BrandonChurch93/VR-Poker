#!/usr/bin/env python3
"""SCRATCH t2_lipfall.py <glbio dir> <shapes.json> <label=glb>...: line 7 of my list, film row 8 of the page (his lower lip's light from
its top band to its box: 160.7 over 151, 1.064 against the copy's 1.18 within 0.05). By files alone: no build, no draw, nothing written.
The question: is the fall the PAINT's (the head's colour picture times the points' colour) or the LIGHT's?
At the laugh's peak (the page's own shapes), skin points of the lower lip in front, on the middle of the lips' loop:
 the lip's top = the largest y of the lower lip's skin there; the page's band stands 2 to 9 px under its lip's top, its box 3 to 20 px,
 the crease 23 px; one px taken as 0.607 mm (the loop 100.80 mm wide over the opening's 166 px). That scale is a RECKONING: the tool
 lays no camera. Paint = picture lum (sRGB) of texture x COLOR_0 at each point, the page's skin grade NOT laid. Also printed: the mean
 of the points' own normals (y up, z to the front) at the pose, from the posed faces. Head-file mm."""
import io, json, sys
import numpy as np
from PIL import Image
sys.path.insert(0, sys.argv[1]); import glbio
W = np.array([0.2126, 0.7152, 0.0722]); MMPX = 100.80 / 166
def fwd(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def back(s): return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
S = json.load(open(sys.argv[2])); S = S.get('shapes', S)
for kv in sys.argv[3:]:
    lab, p = kv.split('=', 1); g, b = glbio.load(p); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P0 = A['POSITION'].astype(float)
    part = np.round(A['_PART'].reshape(len(P0), -1)[:, 0]).astype(int) if '_PART' in A else np.zeros(len(P0), int)
    P = P0.copy(); used = 0
    for n, w in S.items():
        if n in D['names'] and w: P += w * D['targets'][D['names'].index(n)].reshape(-1, 3); used += 1
    J = D['targets'][D['names'].index('jawOpen')].reshape(-1, 3); P = P * 1000; R = P0 * 1000
    m = g['materials'][D['prim']['material']]['pbrMetallicRoughness']
    tl = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g['textures'][m['baseColorTexture']['index']]['source']))).convert('RGB')).astype(float) / 255
    th, tw = tl.shape[:2]; uv = A['TEXCOORD_0']; tex = back(tl[np.clip((uv[:, 1] * th).astype(int), 0, th - 1), np.clip((uv[:, 0] * tw).astype(int), 0, tw - 1)])
    C = A['COLOR_0'].reshape(len(P0), -1)[:, :3].astype(float) if 'COLOR_0' in A else np.ones((len(P0), 3)); C = C / (65535.0 if C.max() > 255 else 255.0 if C.max() > 1.0001 else 1.0)
    lum = (fwd(tex * C) @ W) * 255
    T = D['idx'].reshape(-1, 3); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P)
    for i in range(3): np.add.at(N, T[:, i], fn)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    skin = part == 0; low = skin & (R[:, 2] > 10) & (J[:, 1] < -0.010) & (R[:, 1] > -115)
    xm = 0.5 * (P[low, 0].min() + P[low, 0].max()); mid = low & (np.abs(P[:, 0] - xm) < 17.5 * MMPX) & (N[:, 2] > 0)
    top = P[mid, 1].max(); d = (top - P[:, 1]) / MMPX
    print('%s: shapes laid %d of %d; lower lip skin points %d, on the middle (x %.1f +- %.1f mm, facing the front) %d; the lip\'s top y %.2f; COLOR_0 %.3f to %.3f' % (lab, used, len(S), int(low.sum()), xm, 17.5 * MMPX, int(mid.sum()), top, C.min(), C.max()))
    def rd(a, c): s = mid & (d >= a) & (d <= c); return int(s.sum()), float(lum[s].mean()) if s.any() else float('nan'), float(N[s, 1].mean()) if s.any() else float('nan'), float(N[s, 2].mean()) if s.any() else float('nan')
    nb, lb, yb, zb = rd(2, 9); nx, lx, yx, zx = rd(3, 20)
    print('   band (2 to 9 px under the top): %d points, paint lum %.1f, normal y %+.2f z %+.2f' % (nb, lb, yb, zb))
    print('   box  (3 to 20 px under the top): %d points, paint lum %.1f, normal y %+.2f z %+.2f' % (nx, lx, yx, zx))
    print('   PAINT: band over box %.3f. The page as lit: 1.064. The copy: 1.18. So of the page\'s fall the light carries %.3f (the page over the paint).' % (lb / lx, 1.064 / (lb / lx)))
    print('   by steps of 4 px under the top (points, paint lum, normal y): ' + '; '.join('%d-%d: %d, %.1f, %+.2f' % ((a, a + 4) + rd(a, a + 4)[:3]) for a in range(0, 24, 4)))
