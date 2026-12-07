#!/usr/bin/env python3
"""names.py <his head.glb> <fitted head.glb> <out.json>: the head's skin points (part 0) that the fitted file does not hold, each named
(his number, place in mm, uv, what uses it in his file), and every matched skin point that differs, with its move at rest and at
each shape's full step. Matching as byparts.py: by uv, nearest in place where several share one."""
import sys, json, hashlib, numpy as np
from scipy.spatial import cKDTree
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
def load(p):
    g, b = glbio.load(p); n = [n for n in g['nodes'] if n.get('name') == 'head'][0]; m = g['meshes'][n['mesh']]; pr = m['primitives'][0]
    A = lambda i: glbio.acc(g, b, i)
    return dict(g=g, b=b, m=m, pr=pr, P=A(pr['attributes']['POSITION']).astype(float), UV=A(pr['attributes']['TEXCOORD_0']).astype(float),
                N=A(pr['attributes']['NORMAL']).astype(float), part=A(pr['attributes']['_PART']).ravel().round().astype(int),
                F=A(pr['indices']).reshape(-1, 3).astype(int), names=m.get('extras', {}).get('targetNames', []), A=A)
h, m = load(sys.argv[1]), load(sys.argv[2])
sh, sm = np.nonzero(h['part'] == 0)[0], np.nonzero(m['part'] == 0)[0]
th = cKDTree(h['UV'][sh]); pair = {}; taken = set()
for q in sm:
    c = th.query_ball_point(m['UV'][q], 1e-7)
    if c:
        c = sh[np.array(c)]; o = c[np.argsort(np.linalg.norm(h['P'][c] - m['P'][q], axis=1), kind='stable')]
        free = [int(x) for x in o if int(x) not in taken]   # one of his for one of mine: where his file holds doubles, each is given once
        pick = free[0] if free else int(o[0]); pair[int(q)] = pick; taken.add(pick)
his_matched = set(pair.values())
out = {"his": os.path.basename(sys.argv[1]), "mine": os.path.basename(sys.argv[2]), 'his skin points': int(len(sh)), 'mine skin points': int(len(sm)), 'mine matched': len(pair),
       'his points matched by more than one of mine': int(len(pair) - len(his_matched))}
gone = [int(i) for i in sh if int(i) not in his_matched]
# what uses each of his gone points
tpart = h['part'][h['F']]; tcls = np.where((tpart == tpart[:, :1]).all(1), tpart[:, 0], tpart.max(1))
use = {i: [] for i in gone}
for r, tri in enumerate(h['F']):
    for v in tri:
        if int(v) in use: use[int(v)].append(r)
tm = cKDTree(m['P'])
unused, used = [], []
for i in gone:
    d, j = tm.query(h['P'][i])
    rec = {'his number': i, 'place mm': np.round(h['P'][i] * 1000, 2).tolist(), 'uv': np.round(h['UV'][i], 5).tolist(),
           'his triangles on it': len(use[i]), 'of those by greatest part': {str(int(k)): int((tcls[use[i]] == k).sum()) for k in sorted(set(tcls[use[i]].tolist()))} if use[i] else {},
           'nearest point of mine': {'number': int(j), 'part': int(m['part'][j]), 'mm away': round(float(d * 1000), 3)}}
    (used if use[i] else unused).append(rec)
out['his skin points not in mine'] = {'all': len(gone), 'used by no triangle of his': len(unused), 'used by a triangle of his': len(used)}
if used:
    U = np.array([r['place mm'] for r in used])
    out['box of the used ones, mm'] = [U.min(0).tolist(), U.max(0).tolist()]
    c = {}
    for r in used:
        k = '+'.join(sorted(r['of those by greatest part'])); c[k] = c.get(k, 0) + 1
    out['used ones by the parts of the triangles on them'] = c
    # are they doubles (in place) of a point of mine or of another of his?
    out['used ones with a point of mine at the same place (under 0.001 mm)'] = int(sum(r['nearest point of mine']['mm away'] < 0.001 for r in used))
    out['used ones by part of the nearest point of mine'] = {str(k): int(sum(r['nearest point of mine']['part'] == k for r in used)) for k in sorted({r['nearest point of mine']['part'] for r in used})}
out['the used ones named'] = used
out['the unused ones named'] = unused
# the matched points that differ
b_ = np.array(sorted(pair)); a_ = np.array([pair[int(q)] for q in b_])
rest = np.linalg.norm(h['P'][a_] - m['P'][b_], axis=1); nd = np.abs(h['N'][a_] - m['N'][b_]).max(1)
steps = {}
for i, nm in enumerate(h['names']):
    x = h['A'](h['pr']['targets'][i]['POSITION']).astype(float)[a_]; y = m['A'](m['pr']['targets'][m['names'].index(nm)]['POSITION']).astype(float)[b_]
    dd = np.linalg.norm(x - y, axis=1)
    if (dd > 1e-6).any(): steps[nm] = dd
    for k in ('NORMAL', 'TANGENT'):
        if k in h['pr']['targets'][i] and k in m['pr']['targets'][m['names'].index(nm)]:
            xn = h['A'](h['pr']['targets'][i][k]).astype(float)[a_]; yn = m['A'](m['pr']['targets'][m['names'].index(nm)][k]).astype(float)[b_]
            dn = np.abs(xn - yn).max(1)
            if (dn > 1e-6).any(): steps[nm + ' ' + k] = dn
out['target keys his/mine'] = [sorted({k for t in h['pr']['targets'] for k in t}), sorted({k for t in m['pr']['targets'] for k in t})]
ch = rest > 1e-6
for v in steps.values(): ch |= v > 1e-6
ch |= nd > 1e-6
out['matched points that differ'] = {'points': int(ch.sum()), 'moved at rest': int((rest > 1e-6).sum()), 'farthest at rest mm': round(float(rest.max() * 1000), 3),
    'rest move mm, counts': {'0': int((rest[ch] <= 1e-6).sum()), '0 to 0.25': int(((rest > 1e-6) & (rest <= .00025)).sum()), '0.25 to 0.5': int(((rest > .00025) & (rest <= .0005)).sum()), '0.5 to 0.75': int(((rest > .0005) & (rest <= .00075)).sum()), '0.75 to 1.0': int(((rest > .00075) & (rest <= .0010005)).sum()), 'over 1.0': int((rest > .0010005).sum())},
    'normal differs': int((nd > 1e-6).sum()), 'greatest normal difference': round(float(nd.max()), 4),
    'shapes whose full step differs: [points, greatest mm or unit]': {k: [int((v > 1e-6).sum()), round(float(v.max() * (1000 if ' ' not in k else 1)), 3)] for k, v in steps.items()},
    'shapes whose full step is the same on every matched point': len(h['names']) - len({k.split(' ')[0] for k in steps})}
rows = []
for k in np.nonzero(ch)[0]:
    r = {'mine': int(b_[k]), 'his': int(a_[k]), 'place mm (his)': np.round(h['P'][a_[k]] * 1000, 2).tolist(), 'rest mm': round(float(rest[k] * 1000), 3)}
    for nm, v in steps.items(): r[nm + (' step mm' if ' ' not in nm else '')] = round(float(v[k] * (1000 if ' ' not in nm else 1)), 3)
    if nd[k] > 1e-6: r['normal'] = round(float(nd[k]), 4)
    rows.append(r)
out['the differing points named'] = rows
# images by bytes
def imgs(x): return [hashlib.sha256(glbio.image_bytes(x['g'], x['b'], i)).hexdigest()[:16] for i in range(len(x['g'].get('images', [])))]
ih, im_ = imgs(h), imgs(m); out['images: same bytes, in order'] = ih == im_; out['images sha256 his'] = ih; out['images sha256 mine'] = im_
json.dump(out, open(sys.argv[3], 'w'), indent=1)
for k, v in out.items():
    if 'named' in k: continue
    print(k, ':', json.dumps(v))
