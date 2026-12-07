#!/usr/bin/env python3
"""glb_rows_diff.py: what differs between two head files, draw by draw and row by row (read only; numpy).
    python3 glb_rows_diff.py --a A.glb --b B.glb [--out READING.json]
For every mesh: each point row (POSITION, NORMAL, TEXCOORD_0, COLOR_0, _PART, any other), the indices and every shape's rows: equal, or how
many points differ and by how much at most (positions in mm, normals in degrees, others in the row's own units); rows only one file has;
the materials' numbers and pictures (bytes, sha256); the nodes' turns and places."""
import argparse, hashlib, json, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
A, BA = glbio.load(a.a); B, BB = glbio.load(a.b); res = {'tool': 'pipeline/heads/donnie/tripo/glb_rows_diff.py', 'a': {'file': os.path.basename(a.a), 'sha256': sha(a.a), 'bytes': os.path.getsize(a.a)}, 'b': {'file': os.path.basename(a.b), 'sha256': sha(a.b), 'bytes': os.path.getsize(a.b)}, 'draws': {}}
def cmp(name, x, y):
    if x.shape != y.shape: return {'equal': False, 'shapes': [list(x.shape), list(y.shape)]}
    x = x.astype(np.float64); y = y.astype(np.float64)
    if np.array_equal(x, y): return {'equal': True}
    d = np.abs(x - y).max(1) if x.ndim > 1 else np.abs(x - y); out = {'equal': False, 'pointsThatDiffer': int((d > 0).sum()), 'rows': np.nonzero(d > 0)[0][:40].tolist()}
    if name == 'POSITION' or name.endswith(':POSITION'): out['mostMm'] = round(float(np.linalg.norm(x - y, axis=1).max()) * 1000, 3)
    elif name == 'NORMAL':
        c = np.clip((x * y).sum(1) / np.maximum(np.linalg.norm(x, axis=1) * np.linalg.norm(y, axis=1), 1e-12), -1, 1); out['mostDeg'] = round(float(np.degrees(np.arccos(c)).max()), 3)
    else: out['most'] = round(float(d.max()), 6)
    return out
ma = {m['name']: m for m in A['meshes']}; mb = {m['name']: m for m in B['meshes']}
for n in sorted(set(ma) | set(mb)):
    if n not in ma or n not in mb: res['draws'][n] = 'only in ' + ('a' if n in ma else 'b'); continue
    pa = ma[n]['primitives']; pb = mb[n]['primitives']; r = {'primitives': [len(pa), len(pb)], 'rows': {}}
    p, q = pa[0], pb[0]
    for k in sorted(set(p['attributes']) | set(q['attributes'])):
        if k not in p['attributes'] or k not in q['attributes']:
            only = 'a' if k in p['attributes'] else 'b'; v = glbio.acc(A if only == 'a' else B, BA if only == 'a' else BB, (p if only == 'a' else q)['attributes'][k]).astype(np.float64)
            r['rows'][k] = {'onlyIn': only, 'pointsNotZero': int((np.abs(v).reshape(len(v), -1).max(1) > 0).sum()), 'of': len(v)}; continue
        r['rows'][k] = cmp(k, glbio.acc(A, BA, p['attributes'][k]), glbio.acc(B, BB, q['attributes'][k]))
    r['rows']['indices'] = cmp('indices', glbio.acc(A, BA, p['indices']), glbio.acc(B, BB, q['indices']))
    ta, tb = p.get('targets', []), q.get('targets', []); na = ma[n].get('extras', {}).get('targetNames', []); r['shapes'] = {'count': [len(ta), len(tb)], 'differ': {}}
    for i in range(min(len(ta), len(tb))):
        for k in sorted(set(ta[i]) | set(tb[i])):
            if k not in ta[i] or k not in tb[i]: r['shapes']['differ'][f'{na[i] if i < len(na) else i}:{k}'] = 'only in ' + ('a' if k in ta[i] else 'b'); continue
            c = cmp(f':{k}', glbio.acc(A, BA, ta[i][k]), glbio.acc(B, BB, tb[i][k]))
            if not c['equal']: r['shapes']['differ'][f'{na[i] if i < len(na) else i}:{k}'] = c
    r['shapeNamesEqual'] = ma[n].get('extras', {}).get('targetNames') == mb[n].get('extras', {}).get('targetNames')
    res['draws'][n] = r
def img(J, Bf, i):
    v = J['bufferViews'][J['images'][i]['bufferView']]; b = bytes(Bf[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); return {'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest()[:16]}
def mats(J, Bf):
    out = {}
    for m in J.get('materials', []):
        pm = m.get('pbrMetallicRoughness', {}); d = {k: pm.get(k) for k in ('baseColorFactor', 'metallicFactor', 'roughnessFactor')}; d['doubleSided'] = m.get('doubleSided', False)
        for k, t in (('baseColorTexture', pm.get('baseColorTexture')), ('metallicRoughnessTexture', pm.get('metallicRoughnessTexture')), ('normalTexture', m.get('normalTexture')), ('occlusionTexture', m.get('occlusionTexture'))):
            if t: d[k] = img(J, Bf, J['textures'][t['index']]['source'])
        if 'normalTexture' in m: d['normalScale'] = m['normalTexture'].get('scale', 1)
        d['extensions'] = m.get('extensions'); out[m.get('name')] = d
    return out
A_m, B_m = mats(A, BA), mats(B, BB); res['materials'] = {k: ('equal' if A_m.get(k) == B_m.get(k) else {'a': A_m.get(k), 'b': B_m.get(k)}) for k in sorted(set(A_m) | set(B_m), key=str)}
res['pictures'] = {'a': [img(A, BA, i) for i in range(len(A.get('images', [])))], 'b': [img(B, BB, i) for i in range(len(B.get('images', [])))]}
used = lambda J: sorted({J['textures'][t['index']]['source'] for m in J.get('materials', []) for t in [m.get('pbrMetallicRoughness', {}).get('baseColorTexture'), m.get('pbrMetallicRoughness', {}).get('metallicRoughnessTexture'), m.get('normalTexture'), m.get('occlusionTexture'), m.get('emissiveTexture')] if t})
res['picturesNoMaterialUses'] = {'a': [i for i in range(len(A.get('images', []))) if i not in used(A)], 'b': [i for i in range(len(B.get('images', []))) if i not in used(B)]}
key = lambda nd: {k: nd.get(k) for k in ('name', 'translation', 'rotation', 'scale', 'mesh', 'skin', 'children')}
res['nodesEqual'] = [key(n) for n in A['nodes']] == [key(n) for n in B['nodes']]; res['skinsEqual'] = json.dumps(A.get('skins')) == json.dumps(B.get('skins'))
print(json.dumps(res, indent=1)[:6000])
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
