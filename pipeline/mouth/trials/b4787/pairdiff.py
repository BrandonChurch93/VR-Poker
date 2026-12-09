#!/usr/bin/env python3
"""pairdiff.py <unfitted.glb> <fitted.glb>: B4787 (8). What of a fitted head file differs from the head file it is fitted over, read from the two
files alone (no draw):
  the pictures' bytes and the materials' json;
  the head mesh by part (_PART): points, triangles;
  the SKIN (part 0): points matched by rest place (to 0.001 mm); the unfitted skin points whose place the fitted skin has not, split into those
  in no triangle of the unfitted file and the rest, with their box; for the places both hold: twins (points at one place), uv, normal, colour,
  and every shape's delta (place; the normals' delta where both files hold one), each fitted point against the unfitted twin nearest in uv and normal;
  the skin's triangles as triples of (place, uv): those only in one file, with the box of their middles;
  THE BROW'S BOX of tests/scene.sal.b2518-brow-fold-nostril (|x| 10 to 62 mm, y 12 to 36 mm, z over 40 mm) widened by 20 mm each way, left side
  (x over 0) and right: the same counts inside it."""
import sys, json, struct, hashlib, numpy as np
from collections import defaultdict
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[20 + n + 8:]
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(g, raw, i):
    a = g['accessors'][i]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
    if 'bufferView' in a:
        v = g['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); assert not v.get('byteStride') or v['byteStride'] == dt.itemsize * n
        out = np.frombuffer(raw, dt, a['count'] * n, o).reshape(-1, n).copy()
    else: out = np.zeros((a['count'], n), dt)
    sp = a.get('sparse')
    if sp:
        iv = g['bufferViews'][sp['indices']['bufferView']]; idx = np.frombuffer(raw, np.dtype(CT[sp['indices']['componentType']]), sp['count'], iv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
        vv = g['bufferViews'][sp['values']['bufferView']]; out[idx] = np.frombuffer(raw, dt, sp['count'] * n, vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, n)
    return out.astype(float) / (np.iinfo(dt).max if a.get('normalized') else 1)
def head(p):
    g, raw = load(p); m = next(m for m in g['meshes'] if 'jawOpen' in (m.get('extras') or {}).get('targetNames', [])); pr = m['primitives'][0]; A = pr['attributes']
    d = dict(P=acc(g, raw, A['POSITION']), N=acc(g, raw, A['NORMAL']), UV=acc(g, raw, A['TEXCOORD_0']), C=acc(g, raw, A['COLOR_0']), part=acc(g, raw, A['_PART']).ravel().astype(int),
             F=acc(g, raw, pr['indices']).ravel().astype(int).reshape(-1, 3), names=m['extras']['targetNames'], T=[acc(g, raw, t['POSITION']).astype(np.float32) for t in pr['targets']],
             TN=[acc(g, raw, t['NORMAL']).astype(np.float32) if 'NORMAL' in t else None for t in pr['targets']])
    d['img'] = {}
    for im in g.get('images', []):
        v = g['bufferViews'][im['bufferView']]; d['img'][im.get('name')] = (hashlib.sha256(raw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]).hexdigest()[:12], v['byteLength'])
    d['mat'] = json.dumps(g['materials'], sort_keys=True) + json.dumps(g.get('textures'), sort_keys=True) + json.dumps(g.get('samplers'), sort_keys=True)
    return d
a, b = head(sys.argv[1]), head(sys.argv[2])
box = lambda P: ('x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f mm' % tuple(v * 1000 for j in range(3) for v in (P[:, j].min(), P[:, j].max()))) if len(P) else 'none'
print('PICTURES: ' + '; '.join(f"{k} {b['img'][k][1]} B {'the same bytes' if a['img'].get(k) == b['img'][k] else 'DIFFERS (' + str(a['img'].get(k)) + ' against ' + str(b['img'][k]) + ')'}" for k in b['img']))
print(f"   pictures whose bytes differ: {sum(a['img'].get(k) != b['img'][k] for k in b['img'])} of {len(b['img'])}; the materials', textures' and samplers' json: {'the same' if a['mat'] == b['mat'] else 'DIFFERS'}")
for n, d in (('unfitted', a), ('fitted', b)):
    al = np.array([len(set(d['part'][t])) == 1 for t in d['F']]); fp = d['part'][d['F'][:, 0]]
    print(f"{n}: points {len(d['P'])}, triangles {len(d['F'])} (of them {int((~al).sum())} that join two parts), shapes {len(d['T'])} ({sum(t is not None for t in d['TN'])} with a normals' delta); " + ', '.join(f"part {k}: {int((d['part'] == k).sum())} points, {int((al & (fp == k)).sum())} triangles" for k in sorted(set(d['part']))))
print('shape names only in the fitted:', [n for n in b['names'] if n not in a['names']], '; only in the unfitted:', [n for n in a['names'] if n not in b['names']], '; the shared names in the same order:', b['names'][:len(a['names'])] == a['names'])
kp = lambda d, i: tuple(np.round(d['P'][i] * 1e6).astype(int))
def report(title, sela, selb):
    ia, ib = np.nonzero((a['part'] == 0) & sela(a['P']))[0], np.nonzero((b['part'] == 0) & selb(b['P']))[0]
    pa = defaultdict(list); [pa[kp(a, i)].append(i) for i in ia]; pb = defaultdict(list); [pb[kp(b, i)].append(i) for i in ib]
    used = np.zeros(len(a['P']), bool); used[a['F'].ravel()] = True
    gone = [i for k in pa if k not in pb for i in pa[k]]; new = [i for k in pb if k not in pa for i in pb[k]]
    g0 = [i for i in gone if not used[i]]; g1 = [i for i in gone if used[i]]
    print(f"{title}: skin points unfitted {len(ia)} at {len(pa)} places, fitted {len(ib)} at {len(pb)} places")
    print(f"   unfitted skin points at places the fitted skin has not: {len(gone)}: {len(g0)} in no triangle of the unfitted file (box {box(a['P'][g0])}); {len(g1)} in its triangles (box {box(a['P'][g1])})")
    print(f"   fitted skin points at places the unfitted skin has not: {len(new)} (box {box(b['P'][new])})")
    tb = {n: i for i, n in enumerate(b['names'])}; pair = []; fewer = 0
    for k in pb:
        if k not in pa: continue
        fewer += len(pa[k]) > len(pb[k])
        for j in pb[k]:
            i = min(pa[k], key=lambda i: np.abs(a['UV'][i] - b['UV'][j]).sum() + np.abs(a['N'][i] - b['N'][j]).sum()); pair.append((i, j))
    A = np.array([p[0] for p in pair]); B = np.array([p[1] for p in pair])
    duv = np.abs(a['UV'][A] - b['UV'][B]).max(axis=1); dn = np.degrees(np.arccos(np.clip((a['N'][A] * b['N'][B]).sum(axis=1) / np.linalg.norm(a['N'][A], axis=1) / np.linalg.norm(b['N'][B], axis=1), -1, 1))); dc = np.abs(a['C'][A] - b['C'][B]).max(axis=1)
    print(f"   fitted skin points at shared places {len(pair)}: with another uv than every unfitted twin {int((duv > 1e-6).sum())} (box {box(b['P'][B[duv > 1e-6]])}); with a normal turned over 0.01 degree {int((dn > 0.01).sum())}, greatest {dn.max():.2f} degrees (box {box(b['P'][B[dn > 0.01]])}); with another colour {int((dc > 1e-6).sum())}; places where the fitted holds fewer twins than the unfitted {fewer}")
    moved = np.zeros(len(pair), bool); gm = 0.0; shapes = []; gn = 0.0
    for i, n in enumerate(a['names']):
        d = np.linalg.norm(a['T'][i][A].astype(float) - b['T'][tb[n]][B], axis=1); m = d > 1e-7
        ta = a['TN'][i][A] if a['TN'][i] is not None else 0.0; tn = b['TN'][tb[n]][B] if b['TN'][tb[n]] is not None else 0.0   # a file that holds none counts as 0
        gn = max(gn, float(np.abs(ta - tn).max()))
        if m.any(): moved |= m; gm = max(gm, d.max()); shapes.append(f"{n} ({int(m.sum())} points, {d.max() * 1000:.4f} mm)")
    print(f"   the {len(a['names'])} shared shapes' deltas on those points: points with any delta differing {int(moved.sum())}, greatest {gm * 1000:.4f} mm, in {shapes if shapes else 'no shape'} (box {box(b['P'][B[moved]])}); the normals' deltas differ at most {gn:.6f}")
    ka = lambda i: (kp(a, i), tuple(np.round(a['UV'][i] * 1e6).astype(int))); kb = lambda j: (kp(b, j), tuple(np.round(b['UV'][j] * 1e6).astype(int)))
    def tris(d, sel, kf):
        s = defaultdict(list)
        for t in d['F']:
            if (d['part'][t] == 0).all() and sel(d['P'][t]).all():
                k = [kf(v) for v in t]; m = min(range(3), key=lambda q: k[q]); s[(k[m], k[(m + 1) % 3], k[(m + 2) % 3])].append(d['P'][t].mean(axis=0))
        return s
    sa, sb = tris(a, sela, ka), tris(b, selb, kb); oa = [v[0] for k, v in sa.items() if k not in sb]; ob = [v[0] for k, v in sb.items() if k not in sa]
    print(f"   skin triangles (all three points in the skin and in this box): unfitted {sum(len(v) for v in sa.values())}, fitted {sum(len(v) for v in sb.values())}; only in the unfitted {len(oa)} (middles' box {box(np.array(oa).reshape(-1, 3))}); only in the fitted {len(ob)} (middles' box {box(np.array(ob).reshape(-1, 3))})")
every = lambda P: np.ones(len(P), bool)
report('THE WHOLE SKIN', every, every)
out = lambda P: ~((np.abs(P[:, 0]) < 0.045) & (P[:, 1] > -0.105) & (P[:, 1] < -0.015) & (P[:, 2] > -0.060))
report("THE SKIN OUTSIDE THE MOUTH'S BOX (the box: |x| under 45 mm, y -105 to -15 mm, z over -60 mm)", out, out)
for side, sg in (('LEFT (x over 0)', 1), ('RIGHT (x under 0)', -1)):
    brow = lambda P, sg=sg: (P[:, 0] * sg > -0.010) & (P[:, 0] * sg < 0.082) & (P[:, 1] > -0.008) & (P[:, 1] < 0.056) & (P[:, 2] > 0.020)
    report(f"THE {side} BROW'S BOX (the test's box widened by 20 mm each way)", brow, brow)
