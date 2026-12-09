#!/usr/bin/env python3
"""lightshare.py <label=head.glb> <lights.json> [--yaw deg] [--elev deg] [--px mm]: the light's share by parts, a print (the lead, B4432: "print the light's share by
parts (your piece's normals against the room's lamps) before any change"). No draw, no browser: the lamps are read from a file the page wrote beside a still
(proofP.mjs --lights: every light of the scene the head stands in, as set at that still, and the head mesh's place in the room), the head from its file.
For each part of the mouth, over its px in sight in the pose (seen as lining_colour.py sees, --yaw, --elev), and for each lamp: the cosine between the part's normal
and the way to the lamp (0 where the part faces away), and the light that lamp lays on the part by three's own rule for its kind (a spot: strength x colour x cone x
1 / distance^decay x cosine; a point lamp the same with no cone; a sky-and-ground light: ground + (sky - ground) x (0.5 + 0.5 x the normal's up part), x strength),
as Lum of the linear light (0.2126 R + 0.7152 G + 0.0722 B); then each lamp's share of the part's sum. NOT counted: any lamp's shadow (the lamps that throw one are
marked), the head's own steps in the room's shader after the lamps, the grade and the screen's curve. The normals are the file's NORMAL as it stands at rest: the
file's shapes move POSITION alone (printed), so the page lights a moved point with its rest normal."""
import sys, os, json, struct, hashlib, numpy as np
from scipy import ndimage as ndi
def opt(n, d): return float(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
lab, src = sys.argv[1].split('=', 1); D = json.load(open(sys.argv[2])); H = None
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
P = acc(A['POSITION']).astype(float); N = acc(A['NORMAL']).astype(float); part = acc(A['_PART']).astype(int).ravel(); F = acc(p['indices']).astype(int).reshape(-1, 3)
# the page holds three men's heads; this file's is the one whose shapes set at the still are all shapes of this file and whose mesh carries the file's own extras
for h in D['heads']:
    if all(k in tn for k in h['weights']) and all(k in h['material'][0]['userData'] for k in (g['nodes'][[n.get('mesh') for n in g['nodes']].index(g['meshes'].index(m))].get('extras') or {})): H = h
assert H is not None, 'no head of the page matches this file'
wts = H['weights']; kinds = sorted(set(k for t in p.get('targets', []) for k in t)); miss = [k for k in wts if k not in tn]
for k, w in wts.items():
    if k in tn and w: P = P + w * acc(p['targets'][tn.index(k)]['POSITION']).astype(float)
M = np.array(H['matrixWorld'], float).reshape(4, 4).T; Pw = P @ M[:3, :3].T + M[:3, 3]; Nw = N @ M[:3, :3].T; Nw /= np.linalg.norm(Nw, axis=1)[:, None]
LUM = np.array([0.2126, 0.7152, 0.0722]); NAMES = {0: 'skin by the mouth', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'lining'}
print("%s: %s, sha256 %s; the head mesh %s in the room, skinned %s; shapes set at the still: %s; shapes the file lacks: %s; what the file's shapes move: %s" % (lab, os.path.basename(src), hashlib.sha256(raw).hexdigest()[:12], H['name'], H['skinned'], ', '.join('%s %.3f' % (k, v) for k, v in sorted(wts.items(), key=lambda t: -t[1])[:8]) + (' and %d more' % (len(wts) - 8) if len(wts) > 8 else ''), miss or 'none', kinds))
print("   the head's own axes in the room: its right %s, its up %s, its front %s; the mouth's middle in the room %s m" % (np.round(M[:3, 0], 3).tolist(), np.round(M[:3, 1], 3).tolist(), np.round(M[:3, 2], 3).tolist(), np.round(Pw[part == 1].mean(0), 3).tolist()))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)) if a != b else (x >= a).astype(float)
def lamp(l, Q, Nn):
    c = np.array(l['colour'][:3], float); I = l['strength'] if l.get('visible', True) else 0.0
    if l['kind'] == 'HemisphereLight':
        w = 0.5 * Nn[:, 1] + 0.5; gr = np.array(l['ground'][:3], float); return (gr[None] + (c - gr)[None] * w[:, None]) * I, w
    if l['kind'] == 'AmbientLight': return np.tile(c * I, (len(Q), 1)), np.ones(len(Q))
    at = np.array(l['at'], float)
    if l['kind'] == 'DirectionalLight': Ld = at - np.array(l['aim'], float); Ld /= np.linalg.norm(Ld); cs = np.clip(Nn @ Ld, 0, None); return c[None] * (I * cs)[:, None], Nn @ Ld
    V = at[None] - Q; d = np.linalg.norm(V, axis=1); Lh = V / d[:, None]; cs = (Nn * Lh).sum(1); att = 1.0 / np.maximum(d ** l.get('decay', 2), 0.01)
    if l.get('distance', 0) > 0: att = att * np.clip(1 - (d / l['distance']) ** 4, 0, 1) ** 2
    if l['kind'] == 'SpotLight':
        dr = np.array(l['aim'], float) - at; dr /= np.linalg.norm(dr); att = att * sm(np.cos(l['angle']), np.cos(l['angle'] * (1 - l['penumbra'])), (-Lh) @ dr)
    return c[None] * (I * att * np.clip(cs, 0, None))[:, None], cs
print("   the room's lamps at the still: %d" % len(D['lights']))
for l in D['lights']:
    print("      %-28s %-16s strength %8.3f%s colour %s at %s%s%s%s%s" % (l['name'] or '(no name)', l['kind'], l['strength'], '' if l.get('visible', True) else ' (not shown)', np.round(l['colour'], 3).tolist(), np.round(l['at'], 2).tolist(), ' aimed at %s' % np.round(l['aim'], 2).tolist() if 'aim' in l else '', ' cone %.1f deg, soft %.2f' % (np.degrees(l['angle']), l['penumbra']) if 'angle' in l else '', ' decay %s reach %s' % (l['decay'], l['distance']) if 'decay' in l else '', ', throws a shadow' if l.get('castShadow') else ''))
def cam(Q):
    cy, sy = np.cos(yaw), np.sin(yaw); x = Q[:, 0] * cy - Q[:, 2] * sy; z = Q[:, 0] * sy + Q[:, 2] * cy; y = Q[:, 1]
    ce, se = np.cos(elev), np.sin(elev); return np.stack([x, y * ce - z * se, y * se + z * ce], 1)
Pm = P * 1000.0; mid = Pm[part == 1].mean(0); Cc = cam(Pm); c0 = cam(mid[None])[0]; half = 60.0; n = int(2 * half / s)
U = (Cc[:, 0] - c0[0] + half) / s; V = (c0[1] + half - Cc[:, 1]) / s; Wd = Cc[:, 2]; zb = np.full((n, n), -1e9); pid = np.full((n, n), -1, int); tri = np.full((n, n), -1, int); bar = np.zeros((n, n, 3))
tu = U[F]; tv = V[F]; keep = (tu.max(1) >= 0) & (tu.min(1) < n) & (tv.max(1) >= 0) & (tv.min(1) < n)
Nc = cam(N); front = np.cross(Cc[F[:, 1]] - Cc[F[:, 0]], Cc[F[:, 2]] - Cc[F[:, 0]])[:, 2] > 0    # the material draws the front side alone
for f in np.nonzero(keep & front)[0]:
    a, b, c = F[f]; x0, x1 = int(max(np.floor(tu[f].min()), 0)), int(min(np.ceil(tu[f].max()), n - 1)); y0, y1 = int(max(np.floor(tv[f].min()), 0)), int(min(np.ceil(tv[f].max()), n - 1))
    if x1 < x0 or y1 < y0: continue
    xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); d = (V[b] - V[c]) * (U[a] - U[c]) + (U[c] - U[b]) * (V[a] - V[c])
    if abs(d) < 1e-12: continue
    l0 = ((V[b] - V[c]) * (xs - U[c]) + (U[c] - U[b]) * (ys - V[c])) / d; l1 = ((V[c] - V[a]) * (xs - U[c]) + (U[a] - U[c]) * (ys - V[c])) / d; l2 = 1 - l0 - l1
    mm = (l0 >= -1e-9) & (l1 >= -1e-9) & (l2 >= -1e-9)
    if not mm.any(): continue
    w = l0 * Wd[a] + l1 * Wd[b] + l2 * Wd[c]; sub = zb[y0:y1 + 1, x0:x1 + 1]; mm &= w > sub; sub[mm] = w[mm]; pid[y0:y1 + 1, x0:x1 + 1][mm] = part[a]; tri[y0:y1 + 1, x0:x1 + 1][mm] = f
    bar[y0:y1 + 1, x0:x1 + 1][mm] = np.stack([l0, l1, l2], -1)[mm]
mouth = (pid >= 1) & (pid <= 5); lb, _ = ndi.label(mouth); op = lb == np.bincount(lb[pid == 1]).argmax(); xs = np.nonzero(op.any(0))[0]; ys = np.nonzero(op.any(1))[0]; W = xs.max() - xs.min() + 1; Hh = ys.max() - ys.min() + 1
near = ndi.binary_dilation(op, iterations=int(8 / s)) & (pid == 0)
print("   in sight in the pose, the eye %.1f deg to the side and %.1f deg over the level, %.2f mm a px, the front side alone: the opening %d px, %d wide, %d tall; skin by the mouth = the skin within 8 mm of the opening" % (np.degrees(yaw), np.degrees(elev), s, op.sum(), W, Hh))
X = np.arange(n)[None, :].repeat(n, 0); rows = [(NAMES[i], op & (pid == i)) for i in (1, 2, 3, 4, 5)] + [('lining, left fifth', op & (pid == 5) & (X < xs.min() + W / 5)), ('lining, middle three fifths', op & (pid == 5) & (X >= xs.min() + W / 5) & (X < xs.min() + 4 * W / 5)), ('lining, right fifth', op & (pid == 5) & (X >= xs.min() + 4 * W / 5)), (NAMES[0], near)]
up = M[:3, 1] / np.linalg.norm(M[:3, 1]); fr = M[:3, 2] / np.linalg.norm(M[:3, 2])
for name, k in rows:
    if not k.any(): print("   %-28s 0 px" % name); continue
    f = tri[k]; bb = bar[k]; Q = (Pw[F[f]] * bb[..., None]).sum(1); Nn = (Nw[F[f]] * bb[..., None]).sum(1); Nn /= np.linalg.norm(Nn, axis=1)[:, None]
    E = [lamp(l, Q, Nn) for l in D['lights']]; lum = np.array([(e @ LUM).mean() for e, _ in E]); tot = lum.sum()
    print("   %-28s %6d px; the normal's mean in the room %s (toward the head's front %.2f, the head's up %.2f, the room's up %.2f); the light laid on it, no shade counted: Lum %.4f" % (name, k.sum(), np.round(Nn.mean(0), 2).tolist(), (Nn @ fr).mean(), (Nn @ up).mean(), Nn[:, 1].mean(), tot))
    for l, (e, cs), v in zip(D['lights'], E, lum):
        if l['strength'] == 0 or not l.get('visible', True): continue
        print("        %-28s cosine mean %5.2f, px facing it %5.3f of the part; light %.4f, share %5.3f%s" % (l['name'] or l['kind'], cs.mean(), (cs > 0).mean(), v, v / tot if tot else 0, ' (0.5 + 0.5 x up, not a cosine)' if l['kind'] == 'HemisphereLight' else ''))
