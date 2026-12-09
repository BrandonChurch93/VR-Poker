#!/usr/bin/env python3
"""lining_colour.py <label=head.glb> <weights file> [--yaw deg] [--elev deg] [--px mm]: the mouth's lining's colour with no light on it (B4317, B4388 (3); Vince (3), B4238).
No draw, no browser. The mouth's inside is points of the head's own mesh; its colour in the file is COLOR_0 (linear) times the colour picture's texel at the point's
TEXCOORD_0, and the material's metal and roughness are read at the same texel. Printed for each part of the mouth: the points' colour as the file holds it, as Lum of
0..255 after the screen's curve (Lum = 0.2126 R + 0.7152 G + 0.0722 B), that is what a px would read if the surface gave back all of a white light of strength 1 with
no shade; then the same over the lining's px in sight in the pose named, seen from --yaw and --elev as zcount.py sees (each px takes its triangle's colour laid across
it), whole, by fifths of the opening's width, and by thirds of its height. Beside each the drawn Lum is not read here: it is on the stills' own prints."""
import sys, os, io, json, struct, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def opt(n, d): return float(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
lab, src = sys.argv[1].split('=', 1); wts = dict((k, float(v)) for k, v in (p.split('=') for p in open(sys.argv[2]).read().strip().split(',')))
yaw = np.radians(opt('--yaw', 0)); elev = np.radians(opt('--elev', 3.7)); s = opt('--px', 0.25)
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; WD = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def view(bvi, o, d, n): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, d, n, b0 + bv.get('byteOffset', 0) + o)
def acc(i):
    ac = g['accessors'][i]; dt = DT[ac['componentType']]; w = WD[ac['type']]
    bv = g['bufferViews'][ac['bufferView']] if 'bufferView' in ac else None
    if bv is not None and bv.get('byteStride', 0) not in (0, np.dtype(dt).itemsize * w):
        st = bv['byteStride']; base = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); out = np.stack([np.frombuffer(raw, dt, w, base + k * st) for k in range(ac['count'])])
    else: out = view(ac['bufferView'], ac.get('byteOffset', 0), dt, ac['count'] * w).reshape(-1, w).copy() if bv is not None else np.zeros((ac['count'], w), dt)
    if 'sparse' in ac:
        sp = ac['sparse']; ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), DT[sp['indices']['componentType']], sp['count'])
        out[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, sp['count'] * w).reshape(-1, w)
    if ac.get('normalized'): out = out.astype(float) / {5121: 255.0, 5123: 65535.0}[ac['componentType']]
    return out
m, p = [(m, q) for m in g['meshes'] for q in m['primitives'] if '_PART' in q['attributes']][0]; A = p['attributes']; tn = (m.get('extras') or {}).get('targetNames', [])
P = acc(A['POSITION']).astype(float); P0 = P.copy() * 1000.0; C = acc(A['COLOR_0']).astype(float)[:, :3]; UV = acc(A['TEXCOORD_0']).astype(float); part = acc(A['_PART']).astype(int).ravel(); F = acc(p['indices']).astype(int).reshape(-1, 3)
miss = [k for k in wts if k not in tn]
for k, w in wts.items():
    if k in tn and w: P = P + w * acc(p['targets'][tn.index(k)]['POSITION']).astype(float)
P = P * 1000.0; mat = g['materials'][p['material']]; pbr = mat['pbrMetallicRoughness']
def img(ti):
    im = g['images'][g['textures'][ti]['source']]; bv = g['bufferViews'][im['bufferView']]; return np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get('byteOffset', 0): b0 + bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(float)
def tex(T, uv): h, w = T.shape[:2]; x = np.clip((uv[:, 0] % 1.0 if False else uv[:, 0]) * w - 0.5, 0, w - 1).round().astype(int); y = np.clip(uv[:, 1] * h - 0.5, 0, h - 1).round().astype(int); return T[y, x]
lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)
BC = img(pbr['baseColorTexture']['index']); MR = img(pbr['metallicRoughnessTexture']['index']) if 'metallicRoughnessTexture' in pbr else None
fac = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]); alb = C * lin(tex(BC, UV) / 255.0) * fac          # linear colour with no light
metal = pbr.get('metallicFactor', 1.0) * (tex(MR, UV)[:, 2] / 255.0 if MR is not None else 1.0); rough = pbr.get('roughnessFactor', 1.0) * (tex(MR, UV)[:, 1] / 255.0 if MR is not None else 1.0)
L = lambda a: (np.clip(srgb(a), 0, 1) * 255.0) @ np.array([0.2126, 0.7152, 0.0722])
NAMES = {1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'lining'}
print("%s: %s, sha256 %s; %d points; shapes the file lacks: %s; material %s: colour factor %s, metal factor %s, roughness factor %s" % (lab, os.path.basename(src), __import__('hashlib').sha256(raw).hexdigest()[:12], len(P), miss or 'none', mat.get('name'), [float(v) for v in fac], pbr.get('metallicFactor', 1.0), pbr.get('roughnessFactor', 1.0)))
for i in range(1, 6):
    k = part == i
    if not k.any(): continue
    a = alb[k]; l = L(a); t = tex(BC, UV)[k]
    print("   %-9s %5d points; COLOR_0 linear median %s, least %s, greatest %s; the colour picture's texel there median %s; with no light: Lum median %5.1f, least %5.1f, greatest %5.1f; points under Lum 10: %d, under 15: %d, under 40: %d; metal median %.2f, roughness median %.2f" % (NAMES[i], k.sum(), np.round(np.median(C[k], 0), 4).tolist(), np.round(C[k].min(0), 4).tolist(), np.round(C[k].max(0), 4).tolist(), np.round(np.median(t, 0)).astype(int).tolist(), np.median(l), l.min(), l.max(), (l < 10).sum(), (l < 15).sum(), (l < 40).sum(), np.median(metal[k]), np.median(rough[k])))
def cam(Q):
    cy, sy = np.cos(yaw), np.sin(yaw); x = Q[:, 0] * cy - Q[:, 2] * sy; z = Q[:, 0] * sy + Q[:, 2] * cy; y = Q[:, 1]
    ce, se = np.cos(elev), np.sin(elev); return np.stack([x, y * ce - z * se, y * se + z * ce], 1)
mid = P[part == 1].mean(0); Cc = cam(P); c0 = cam(mid[None])[0]; half = 60.0; n = int(2 * half / s)
U = (Cc[:, 0] - c0[0] + half) / s; V = (c0[1] + half - Cc[:, 1]) / s; Wd = Cc[:, 2]; zb = np.full((n, n), -1e9); pid = np.full((n, n), -1, int); col = np.zeros((n, n, 3)); rz = np.zeros((n, n)); ry = np.zeros((n, n))
tu = U[F]; tv = V[F]; keep = (tu.max(1) >= 0) & (tu.min(1) < n) & (tv.max(1) >= 0) & (tv.min(1) < n)
for f in np.nonzero(keep)[0]:
    a, b, c = F[f]; x0, x1 = int(max(np.floor(tu[f].min()), 0)), int(min(np.ceil(tu[f].max()), n - 1)); y0, y1 = int(max(np.floor(tv[f].min()), 0)), int(min(np.ceil(tv[f].max()), n - 1))
    if x1 < x0 or y1 < y0: continue
    xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); d = (V[b] - V[c]) * (U[a] - U[c]) + (U[c] - U[b]) * (V[a] - V[c])
    if abs(d) < 1e-12: continue
    l0 = ((V[b] - V[c]) * (xs - U[c]) + (U[c] - U[b]) * (ys - V[c])) / d; l1 = ((V[c] - V[a]) * (xs - U[c]) + (U[a] - U[c]) * (ys - V[c])) / d; l2 = 1 - l0 - l1
    mm = (l0 >= -1e-9) & (l1 >= -1e-9) & (l2 >= -1e-9)
    if not mm.any(): continue
    w = l0 * Wd[a] + l1 * Wd[b] + l2 * Wd[c]; sub = zb[y0:y1 + 1, x0:x1 + 1]; mm &= w > sub; sub[mm] = w[mm]; pid[y0:y1 + 1, x0:x1 + 1][mm] = part[a]
    cc = l0[..., None] * alb[a] + l1[..., None] * alb[b] + l2[..., None] * alb[c]; col[y0:y1 + 1, x0:x1 + 1][mm] = cc[mm]
    zz = l0 * P0[a, 2] + l1 * P0[b, 2] + l2 * P0[c, 2]; yy = l0 * P0[a, 1] + l1 * P0[b, 1] + l2 * P0[c, 2 - 1]; rz[y0:y1 + 1, x0:x1 + 1][mm] = zz[mm]; ry[y0:y1 + 1, x0:x1 + 1][mm] = yy[mm]
mouth = (pid >= 1) & (pid <= 5); lb, _ = ndi.label(mouth); op = lb == np.bincount(lb[pid == 1]).argmax(); xs = np.nonzero(op.any(0))[0]; ys = np.nonzero(op.any(1))[0]; W = xs.max() - xs.min() + 1; H = ys.max() - ys.min() + 1
LL = L(col.reshape(-1, 3)).reshape(n, n); li = op & (pid == 5)
def row(name, k):
    if not k.any(): print("      %-34s 0 px" % name); return
    v = LL[k]; print("      %-34s %6d px; with no light: Lum median %5.1f, 10th part %5.1f, 90th part %5.1f; px under Lum 10: %d, under 15: %d, under 40: %d" % (name, k.sum(), np.median(v), np.percentile(v, 10), np.percentile(v, 90), (v < 10).sum(), (v < 15).sum(), (v < 40).sum()))
print("   in sight in the pose, the eye %.1f deg to the side and %.1f deg over the level, %.2f mm a px: the opening %d px, %d wide, %d tall; the picture's left is the man's right" % (np.degrees(yaw), np.degrees(elev), s, op.sum(), W, H))
row('the lining, all in sight', li); X = np.arange(n)[None, :].repeat(n, 0); Y = np.arange(n)[:, None].repeat(n, 1)
for j, nm in enumerate(("outer fifth at the picture's left", 'second fifth', 'middle fifth', 'fourth fifth', "outer fifth at the picture's right")): row('the lining, ' + nm, li & (X >= xs.min() + j * W / 5) & (X < xs.min() + (j + 1) * W / 5))
for j, nm in enumerate(('top third', 'middle third', 'bottom third')): row('the lining, ' + nm, li & (Y >= ys.min() + j * H / 3) & (Y < ys.min() + (j + 1) * H / 3))
for i in (3, 4): row('the ' + NAMES[i] + ' in sight', op & (pid == i))
if '--depth' in sys.argv:   # B4432: where in the hollow the lining in sight stands at rest (the head's frame, mm: z toward the front, y up), for a lift that runs with the depth
    z = rz[li]; print("   the lining in sight by its points' depth at rest: z from %.1f to %.1f mm (5th part %.1f, middle %.1f, 95th part %.1f); the hollow's own points run z %.1f to %.1f; the upper row's front stands at z %.1f" % (z.min(), z.max(), np.percentile(z, 5), np.median(z), np.percentile(z, 95), P0[part == 5, 2].min(), P0[part == 5, 2].max(), P0[part == 1, 2].max()))
    ed = np.percentile(z, [0, 20, 40, 60, 80, 100])
    for j in range(5): row('   depth z %.1f to %.1f mm' % (ed[j], ed[j + 1]), li & (rz >= ed[j]) & (rz <= ed[j + 1]))
    print("   share of the opening under Lum 40 with no light: %.3f of the opening's %d px (the lining's px under 40: %d; other parts' px under 40: %d)" % ((op & (LL < 40)).sum() / op.sum(), op.sum(), (li & (LL < 40)).sum(), (op & ~li & (LL < 40)).sum()))
if '--paint' in sys.argv:
    im = (np.clip(srgb(col), 0, 1) * 255).astype(np.uint8); im[pid < 0] = (20, 20, 20); Image.fromarray(im[ys.min() - 20:ys.max() + 20, xs.min() - 20:xs.max() + 20]).save(sys.argv[sys.argv.index('--paint') + 1])
