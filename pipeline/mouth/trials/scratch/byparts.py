#!/usr/bin/env python3
"""byparts.py <his head.glb> <my fitted head.glb>: what differs between a head as its builder made it and the same head with the
mouth's piece fitted, by part. Skin points are matched by place at rest (nearest, under 1e-6 m), then every attribute and every
shape's step is compared on the matched points; the other draws of the file (eyes, own things) are compared by their bytes."""
import sys, json, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
import glbio
def load(p):
    g, bin_ = glbio.load(p)
    return g, (lambda i: glbio.acc(g, bin_, i))
gh, ah = load(sys.argv[1]); gm, am = load(sys.argv[2])
def head(g): 
    n = [n for n in g['nodes'] if n.get('name') == 'head'][0]; return g['meshes'][n['mesh']]
mh, mm = head(gh), head(gm); ph, pm = mh['primitives'][0], mm['primitives'][0]
out = {}
Ph, Pm = ah(ph['attributes']['POSITION']).astype(float), am(pm['attributes']['POSITION']).astype(float)
parth, partm = ah(ph['attributes']['_PART']).ravel().round().astype(int), am(pm['attributes']['_PART']).ravel().round().astype(int)
Fh, Fm = ah(ph['indices']).reshape(-1, 3).astype(int), am(pm['indices']).reshape(-1, 3).astype(int)
tph = np.where((parth[Fh] == parth[Fh][:, :1]).all(1), parth[Fh][:, 0], parth[Fh].max(1)); tpm = np.where((partm[Fm] == partm[Fm][:, :1]).all(1), partm[Fm][:, 0], partm[Fm].max(1))
out['points by part'] = {str(k): [int((parth == k).sum()), int((partm == k).sum())] for k in sorted(set(parth) | set(partm))}
out['triangles by greatest part of their points'] = {str(k): [int((tph == k).sum()), int((tpm == k).sum())] for k in sorted(set(tph) | set(tpm))}
sh, sm = np.nonzero(parth == 0)[0], np.nonzero(partm == 0)[0]
UVh, UVm = ah(ph['attributes']['TEXCOORD_0']).astype(float), am(pm['attributes']['TEXCOORD_0']).astype(float)
# a point of mine is matched to his point with the same place in the picture (uv), the nearest in place where several share it
th = cKDTree(UVh[sh]); pairs = []
for q in sm:
    c = th.query_ball_point(UVm[q], 1e-7)
    if c:
        c = np.array(c); pairs.append((sh[c[np.argmin(np.linalg.norm(Ph[sh[c]] - Pm[q], axis=1))]], q))
a_ = np.array([p[0] for p in pairs]); b_ = np.array([p[1] for p in pairs])
rest = np.linalg.norm(Ph[a_] - Pm[b_], axis=1)
out['skin points'] = {'his': int(len(sh)), 'mine': int(len(sm)), 'mine matched to his by uv': int(len(pairs)), 'mine with no match': int(len(sm) - len(pairs)), 'his used by no triangle': int(len(sh) - len(set(Fh.ravel().tolist()) & set(sh.tolist()))),
                      'matched and moved at rest': int((rest > 1e-6).sum()), 'farthest at rest, mm': round(float(rest.max() * 1000), 3)}
cmp = {}
for k in sorted(set(ph['attributes']) & set(pm['attributes'])):
    x, y = ah(ph['attributes'][k]).astype(float)[a_], am(pm['attributes'][k]).astype(float)[b_]; dd = np.abs(x - y).max(1); cmp[k] = [int((dd > 1e-6).sum()), round(float(dd.max()), 6)]
out['attributes on the matched skin points: [points that differ, greatest]'] = cmp
out['attributes in one file only'] = sorted(set(ph['attributes']) ^ set(pm['attributes']))
changed = rest > 1e-6
tn_h, tn_m = mh.get('extras', {}).get('targetNames', []), mm.get('extras', {}).get('targetNames', [])
out['shapes'] = {'his': len(tn_h), 'mine': len(tn_m), 'same names in the same order': tn_h == tn_m}
worst = {}
for i, nm in enumerate(tn_h):
    if nm not in tn_m: continue
    x = ah(ph['targets'][i]['POSITION']).astype(float)[a_]; y = am(pm['targets'][tn_m.index(nm)]['POSITION']).astype(float)[b_]; dd = np.linalg.norm(x - y, axis=1)
    changed |= dd > 1e-6
    if (dd > 1e-6).any(): worst[nm] = [int((dd > 1e-6).sum()), round(float(dd.max() * 1000), 3)]
out['shapes whose step differs on the matched skin points: [points, greatest mm]'] = worst
out['matched skin points that differ at rest or in any shape'] = {'points': int(changed.sum()), 'box at rest, mm': np.round(np.array([Ph[a_][changed].min(0), Ph[a_][changed].max(0)]) * 1000, 1).tolist() if changed.any() else None, 'my numbers': b_[changed].tolist()[:60]}
# skin triangles: as sets of places
key = lambda P, F: set(map(lambda t: tuple(sorted(t)), np.round(P[F] * 1e6).astype(np.int64).reshape(len(F), -1).tolist() and [tuple(map(tuple, r)) for r in np.round(P[F] * 1e6).astype(np.int64).tolist()]))
kh, km = key(Ph, Fh[tph == 0]), key(Pm, Fm[tpm == 0])
out['all-skin triangles'] = {'his': len(kh), 'mine': len(km), 'his not in mine': len(kh - km), 'mine not in his': len(km - kh)}
# the other draws
def others(g, acc, own):
    r = {}
    for n in g['nodes']:
        if 'mesh' not in n: continue
        for q, p in enumerate(g['meshes'][n['mesh']]['primitives']):
            if p is own: continue
            h = hashlib.sha256()
            for k in sorted(p['attributes']): h.update(acc(p['attributes'][k]).tobytes())
            if 'indices' in p: h.update(acc(p['indices']).tobytes())
            for t in p.get('targets', []):
                for k in sorted(t): h.update(acc(t[k]).tobytes())
            r[f"{n.get('name')}#{q}"] = h.hexdigest()[:16]
    return r
oh, om = others(gh, ah, ph), others(gm, am, pm)
out['other draws'] = {'his': len(oh), 'mine': len(om), 'same bytes of points, rows and shapes': sorted(k for k in oh if om.get(k) == oh[k]), 'differ or in one only': sorted(k for k in set(oh) | set(om) if oh.get(k) != om.get(k))}
out['draws (primitives in all meshes)'] = [sum(len(m['primitives']) for m in gh['meshes']), sum(len(m['primitives']) for m in gm['meshes'])]
out['images'] = [len(gh.get('images', [])), len(gm.get('images', []))]; out['materials'] = [[m.get('name') for m in gh['materials']], [m.get('name') for m in gm['materials']]]
print(json.dumps(out, indent=1))
