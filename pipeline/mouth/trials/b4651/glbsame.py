#!/usr/bin/env python3
"""glbsame.py <A.glb> <B.glb> <label A> <label B>: the joiner's row tests/scene.sal.eyewhite-film.browser.test.ts:190 (lampOutMax 37 against 35 on the fit
bd865c5d's film, 33.1 on the film before it): two head files laid over each other without a draw, to say what differs at and round the eyes.
  1. the file's json part by part: nodes (names, places, turns, sizes), materials, textures, samplers, skins, and every picture's bytes by sha256;
  2. every draw (mesh, primitive) by name: its points' count, and by sha256 each attribute's bytes, its triangles' bytes and each shape's deltas' bytes;
  3. the draw `head` round the eyes: the eyeballs' middles are read off the nodes eyeball_L and eyeball_R (the test aims its eye at their middle); the rows
     of the head's draw within 45 mm of either middle, matched from A to B by their number where the two draws hold the same places row for row, else by the nearest place, texture place and normal together: how many stand the same (within 0.0001),
     and of those how many differ in normal, in colour, in texture place, in any shape's delta and in any shape's normal delta, with the greatest step.
No file is written; the print is the record."""
import sys, json, hashlib, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, 'pipeline/mouth'); import glbio
pa, pb, la, lb = sys.argv[1:5]
ga, ba = glbio.load(pa); gb, bb = glbio.load(pb)
h = lambda x: hashlib.sha256(np.ascontiguousarray(x).tobytes()).hexdigest()[:12]
print(f"{la} against {lb}")
for k in sorted(set(ga) | set(gb)):
    if k in ('meshes', 'accessors', 'bufferViews', 'buffers', 'images'): continue
    x, y = ga.get(k), gb.get(k)
    if isinstance(x, list) and isinstance(y, list):
        if k == 'nodes':
            strip = lambda n: {q: v for q, v in n.items() if q not in ('mesh', 'children', 'skin')}
            na = {n.get('name', i): strip(n) for i, n in enumerate(x)}; nb = {n.get('name', i): strip(n) for i, n in enumerate(y)}
            d = [n for n in na if n in nb and na[n] != nb[n]]
            print(f" 1. nodes {len(x)} and {len(y)}; in A alone {sorted(map(str, set(na) - set(nb)))[:12]}; in B alone {sorted(map(str, set(nb) - set(na)))[:12]}; of the same name with another place, turn, size or extras: {len(d)} {d[:8]}")
        else: print(f" 1. {k}: {len(x)} and {len(y)}; the same: {x == y}" + ("" if x == y else f"; differing entries {[i for i in range(min(len(x), len(y))) if x[i] != y[i]][:10]}"))
    else: print(f" 1. {k}: the same: {x == y}")
ia = [hashlib.sha256(glbio.image_bytes(ga, ba, i)).hexdigest()[:12] for i in range(len(ga.get('images', [])))]; ib = [hashlib.sha256(glbio.image_bytes(gb, bb, i)).hexdigest()[:12] for i in range(len(gb.get('images', [])))]
print(f" 1. pictures {len(ia)} and {len(ib)}; bytes the same: {ia == ib}; {list(zip(ia, ib))}")
def draws(g, b):
    out = {}
    for m in g['meshes']:
        for j, p in enumerate(m['primitives']):
            e = {'points': g['accessors'][p['attributes']['POSITION']]['count'], 'material': p.get('material')}
            for a, i in p['attributes'].items(): e[a] = h(glbio.acc(g, b, i))
            if 'indices' in p: e['triangles'] = h(glbio.acc(g, b, p['indices'])); e['triangleCount'] = g['accessors'][p['indices']]['count'] // 3
            e['shapes'] = [tuple(sorted((a, h(glbio.acc(g, b, i))) for a, i in t.items())) for t in p.get('targets', [])]
            e['extras'] = sorted((m.get('extras') or {}).keys())
            out[f"{m.get('name')}#{j}"] = e
    return out
da, db = draws(ga, ba), draws(gb, bb)
for n in sorted(set(da) | set(db)):
    if n not in da or n not in db: print(f" 2. draw {n}: in {'A' if n in da else 'B'} alone"); continue
    x, y = da[n], db[n]; keys = [k for k in sorted(set(x) | set(y)) if k not in ('shapes',)]
    dif = [k for k in keys if x.get(k) != y.get(k)]; sh = sum(1 for s, t in zip(x['shapes'], y['shapes']) if s != t)
    print(f" 2. draw {n}: points {x['points']} and {y['points']}, triangles {x.get('triangleCount')} and {y.get('triangleCount')}; " + ("every attribute, the triangles and every shape the same bytes" if not dif and not sh and len(x['shapes']) == len(y['shapes']) else f"differs in {dif}; shapes {len(x['shapes'])} and {len(y['shapes'])}, differing {sh}; mesh extras {x['extras']} and {y['extras']}"))
def world(g, name):
    par = {c: i for i, n in enumerate(g['nodes']) for c in n.get('children', [])}
    i = next(i for i, n in enumerate(g['nodes']) if n.get('name') == name); M = np.eye(4)
    while i is not None:
        n = g['nodes'][i]
        if 'matrix' in n: L = np.array(n['matrix'], float).reshape(4, 4).T
        else:
            L = np.eye(4); q = n.get('rotation', [0, 0, 0, 1]); x, y, z, w = q
            R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
            L[:3, :3] = R * np.array(n.get('scale', [1, 1, 1]), float); L[:3, 3] = n.get('translation', [0, 0, 0])
        M = L @ M; i = par.get(i)
    return M
def eyes(g):
    out = []
    for n in ('eyeball_L', 'eyeball_R'):
        try: out.append(world(g, n)[:3, 3] * 1000.0)
        except StopIteration: out.append(None)
    return out
ea, eb = eyes(ga), eyes(gb); print(f" 3. the eyeballs' middles in the file, mm: A {[None if e is None else np.round(e, 3).tolist() for e in ea]}; B {[None if e is None else np.round(e, 3).tolist() for e in eb]}")
A = glbio.read_draw(ga, ba, 'head'); B = glbio.read_draw(gb, bb, 'head')
def world_of_draw(g, d):
    try: return world(g, g['nodes'][d['node']].get('name')) if isinstance(d['node'], int) else world(g, 'head')
    except Exception: return np.eye(4)
PA = A['attrs']['POSITION'].astype(float) * 1000.0; PB = B['attrs']['POSITION'].astype(float) * 1000.0
partA = np.round(A['attrs']['_PART'][:, 0]).astype(int) if '_PART' in A['attrs'] else np.zeros(len(PA), int); partB = np.round(B['attrs']['_PART'][:, 0]).astype(int) if '_PART' in B['attrs'] else np.zeros(len(PB), int)
print(f" 3. the draw `head`: rows {len(PA)} and {len(PB)}; rows by part A {dict(zip(*map(lambda v: v.tolist(), np.unique(partA, return_counts=True))))}; B {dict(zip(*map(lambda v: v.tolist(), np.unique(partB, return_counts=True))))}")
# a seam holds two rows in one place: rows are matched by place (mm), texture place (x 1,000) and normal (x 10) together, so a row meets its own twin
KA = np.hstack([PA, np.asarray(A['attrs']['TEXCOORD_0']).astype(float)[:, :2] * 1000.0, np.asarray(A['attrs']['NORMAL']).astype(float) * 10.0]); KB = np.hstack([PB, np.asarray(B['attrs']['TEXCOORD_0']).astype(float)[:, :2] * 1000.0, np.asarray(B['attrs']['NORMAL']).astype(float) * 10.0])
tb = cKDTree(KB); dist, j = tb.query(KA)
if len(PA) == len(PB) and np.array_equal(PA, PB): j = np.arange(len(PA)); dist = np.zeros(len(PA)); print(" 3. the two draws hold the same places row for row: rows are laid over each other by their number")
headA = (partA == 0) | (partA > 5)
print(f" 3. rows of the head's parts of A: {int(headA.sum())}; with a row of B that stands the same within 0.0001: {int((headA & (dist <= 1e-4)).sum())}; without: {int((headA & (dist > 1e-4)).sum())}")
if all(e is not None for e in ea):
    Mw = world_of_draw(ga, A); Minv = np.linalg.inv(Mw)
    el = [(Minv @ np.append(e / 1000.0, 1.0))[:3] * 1000.0 for e in ea]
    near = np.minimum(np.linalg.norm(PA - el[0], axis=1), np.linalg.norm(PA - el[1], axis=1)) < 45.0
    print(f" 3. the eyeballs' middles in the draw's own frame, mm: {[np.round(e, 2).tolist() for e in el]}; rows of A within 45 mm of either: {int(near.sum())}, of the head's parts {int((near & headA).sum())}, of the mouth's piece {int((near & ~headA).sum())}")
else: near = np.ones(len(PA), bool); print(" 3. no eyeball node in the file: every row is read")
for label, m in (("round the eyes (45 mm)", near & headA), ("the whole head's parts", headA)):
    ok = m & (dist <= 1e-4); r = np.nonzero(ok)[0]; q = j[r]
    print(f" 3. {label}: rows {int(m.sum())}, standing the same {len(r)}, moved, turned or gone {int((m & (dist > 1e-4)).sum())}")
    for k in sorted(A['attrs']):
        if k in ('POSITION',) or k not in B['attrs']: continue
        e = np.abs(np.asarray(A['attrs'][k]).astype(float)[r] - np.asarray(B['attrs'][k]).astype(float)[q]).reshape(len(r), -1).max(1)
        print(f"      {k}: rows that differ {int((e > 1e-6).sum())}, greatest step {e.max() if len(e) else 0:.6g}")
    if True:
        nd = 0; worst = 0.0; nn = 0; worstn = 0.0; which = []
        print(f"      shapes in A alone {[n for n in A['names'] if n not in B['names']]}; in B alone {[n for n in B['names'] if n not in A['names']]}")
        for i, name in enumerate(A['names']):
            if name not in B['names']: continue
            ib_ = B['names'].index(name)
            e = np.abs(np.asarray(A['targets'][i]).astype(float)[r] - np.asarray(B['targets'][ib_]).astype(float)[q]).max(1) * 1000.0
            if (e > 1e-4).any(): nd += 1; worst = max(worst, float(e.max())); which.append((name, int((e > 1e-4).sum()), round(float(e.max()), 4)))
            if A.get('targetNormals') is not None and B.get('targetNormals') is not None and A['targetNormals'][i] is not None and B['targetNormals'][ib_] is not None:
                en = np.abs(np.asarray(A['targetNormals'][i]).astype(float)[r] - np.asarray(B['targetNormals'][ib_]).astype(float)[q]).max(1)
                if (en > 1e-6).any(): nn += 1; worstn = max(worstn, float(en.max()))
        print(f"      shapes of the same name: with a place delta differing over 0.0001 mm on these rows: {nd}, greatest {worst:.4f} mm {which[:8]}; with a normal delta differing: {nn}, greatest {worstn:.6g}")

from PIL import Image
import io
for i, (x, y) in enumerate(zip(ia, ib)):
    if x == y: continue
    use = [f"{m.get('name')}:{k}" for m in ga['materials'] for k, v in list(m.get('pbrMetallicRoughness', {}).items()) + list(m.items()) + [(e + '.' + kk, vv) for e, ev in (m.get('extensions') or {}).items() for kk, vv in ev.items()] if isinstance(v, dict) and 'index' in v and ga['textures'][v['index']].get('source', (ga['textures'][v['index']].get('extensions') or {}).get('EXT_texture_webp', {}).get('source')) == i]
    X = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(ga, ba, i))).convert('RGBA')).astype(int); Y = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(gb, bb, i))).convert('RGBA')).astype(int)
    if X.shape != Y.shape: print(f" 4. picture {i} ({ga['images'][i].get('name')}, {ga['images'][i].get('mimeType')}), used by {use}: sizes {X.shape} and {Y.shape}"); continue
    d = np.abs(X - Y).max(2); ys, xs = np.nonzero(d > 0)
    print(f" 4. picture {i} ({ga['images'][i].get('name')}, {ga['images'][i].get('mimeType')}), used by {use}: {X.shape[1]} by {X.shape[0]} px; px that differ {len(xs)} ({100.0 * len(xs) / d.size:.3f} percent), greatest step {int(d.max())} of 255, over 2: {int((d > 2).sum())}, over 8: {int((d > 8).sum())}" + (f"; their box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}" if len(xs) else ""))
