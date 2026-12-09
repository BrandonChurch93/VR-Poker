#!/usr/bin/env python3
"""lipskin.py <fitted head.glb>...: a print (B4775 (1)) for the 3 px mark on Vince's upper lip: in the rest shape and the recipe's laughs (vince.VT78.json), the
skin's and hollow's edges held by one triangle only (points welded by their rest place), skin points that share a rest place and stand apart in the face,
and the skin triangles in the upper lip's middle that turn their back to the front in the face. Reads only; run from the repo's root."""
import sys, json, struct, numpy as np
from collections import Counter
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; WD = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def load(src, face):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; names = mesh['extras']['targetNames']
    def rv(bvi, off, dt, n, w): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, dt, n * w, b0 + bv.get('byteOffset', 0) + off).reshape(-1, w)
    def acc(i):
        a = g['accessors'][i]; w = WD[a['type']]
        out = np.array(rv(a['bufferView'], a.get('byteOffset', 0), DT[a['componentType']], a['count'], w), float) if 'bufferView' in a else np.zeros((a['count'], w))
        if 'sparse' in a:
            s = a['sparse']; idx = rv(s['indices']['bufferView'], s['indices'].get('byteOffset', 0), DT[s['indices']['componentType']], s['count'], 1).ravel(); out[idx] = rv(s['values']['bufferView'], s['values'].get('byteOffset', 0), DT[a['componentType']], s['count'], w)
        return out
    P0 = acc(pr['attributes']['POSITION']); P = P0.copy()
    for k, w in face.items():
        if k in names: P += w * acc(pr['targets'][names.index(k)]['POSITION'])
    part = acc(pr['attributes']['_PART']).ravel().round().astype(int) if '_PART' in pr['attributes'] else np.zeros(len(P), int); F = acc(pr['indices']).ravel().astype(int).reshape(-1, 3)
    return P0, P, part, F
recipe = json.load(open('pipeline/mouth/trials/vince.VT78.json'))
for src in sys.argv[1:]:
    for fn in ('rest', 'laugh', 'laughNow'):
        P0, P, part, F = load(src, recipe['faces'].get(fn, {})); soft = F[np.isin(part[F[:, 0]], (0, 5))]
        # weld by rest place
        key = {}; wid = np.zeros(len(P0), int)
        for i, p in enumerate(np.round(P0 * 1e6).astype(np.int64)): wid[i] = key.setdefault(tuple(p), len(key))
        E = Counter()
        for t in soft:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E[tuple(sorted((wid[a], wid[b])))] += 1
        first = {}
        for i in range(len(P0)): first.setdefault(wid[i], i)
        rows_of = {}
        for i in range(len(P0)): rows_of.setdefault(wid[i], []).append(i)
        bnd = [e for e, c in E.items() if c == 1]; near = []
        for a, b in bnd:
            pa, pb = P[first[a]], P[first[b]]; m = (pa + pb) / 2
            if abs(m[0] + 0.0009) < 0.006 and -0.106 < m[1] < -0.088 and m[2] > 0.040: near.append((first[a], first[b], (pa * 1000).round(2).tolist(), (pb * 1000).round(2).tolist()))
        # welded points whose copies stand apart in the posed face
        apart = []
        for w, rs in rows_of.items():
            if len(rs) > 1 and (part[rs] == 0).all():
                d = np.linalg.norm(P[rs] - P[rs[0]], axis=1).max()
                if d > 1e-6: apart.append((rs, round(d * 1000, 4), (P[rs[0]] * 1000).round(1).tolist()))
        nm = [x for x in apart if abs(x[2][0] + 0.9) < 6 and -106 < x[2][1] < -88 and x[2][2] > 40]
        print(f"{src.split('/')[-2]}/{src.split('/')[-1]} face {fn}: points {len(P0)}, skin+hollow triangles {len(soft)}; edges held by one triangle only (welded by rest place): {len(bnd)}, of them in the box (x within 6 mm of -0.9, y -106 to -88, z over 40 mm): {len(near)} {near[:6]}; skin points that share a rest place and stand apart in this face: {len(apart)} (greatest {max([a[1] for a in apart], default=0)} mm), in the box {len(nm)} {nm[:6]}")
print("\nSkin triangles that turn their back to the front in a face (the normal's z over 0 at rest and under 0 in the face), in the box x within 8 mm of -0.9, y -104 to -88, z over 38 mm:")
for src in sys.argv[1:]:
    for fn in ('laugh', 'laughGame', 'laughNow'):
        P0, P, part, F = load(src, recipe['faces'].get(fn, {})); sk = F[part[F[:, 0]] == 0]
        n0 = np.cross(P0[sk[:, 1]] - P0[sk[:, 0]], P0[sk[:, 2]] - P0[sk[:, 0]]); n1 = np.cross(P[sk[:, 1]] - P[sk[:, 0]], P[sk[:, 2]] - P[sk[:, 0]]); c = P[sk].mean(1)
        box = (np.abs(c[:, 0] + 0.0009) < 0.008) & (c[:, 1] > -0.104) & (c[:, 1] < -0.088) & (c[:, 2] > 0.038)
        fl = box & (n0[:, 2] > 0) & (n1[:, 2] < 0); bk = box & (n1[:, 2] < 0)
        print(f"  {src.split('/')[-2]} face {fn}: skin triangles in the box {int(box.sum())}; with their back to the front in the face {int(bk.sum())}; turned by the face {int(fl.sum())}")
        for t, a, cc, nn in zip(sk[fl], np.linalg.norm(n1[fl], axis=1) / 2, c[fl], n1[fl]):
            print(f"      points {t.tolist()}, area {a * 1e6:.3f} mm2, middle {(cc * 1000).round(2).tolist()} mm, normal {(nn / np.linalg.norm(nn)).round(2).tolist()}, corners {(P[t] * 1000).round(2).tolist()}")
