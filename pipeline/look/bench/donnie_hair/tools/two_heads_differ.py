#!/usr/bin/env python3
"""Two head files, what differs between them and whether any of it is the hair's (when the pair moves under my readings).

  python3 -B two_heads_differ.py --a old.glb --b new.glb --json out.json [--mesh head] [--hair 6] [--texels a.npz-free: the pictures are compared by their bytes and, where they differ, px by px]

TOLD, for the mesh's first primitive: per attribute (POSITION, NORMAL, TEXCOORD_0, _PART, _FLOW, _FLOWG, ... and the rows' index list) whether the two files hold the
same values; if not, how many points differ, how many of those are hair points (`_PART` = --hair in file a), and the largest difference. Per shape (morph target),
by its name: the same, or how many points differ in its moves and normals and how many of those are hair points. Per picture: the same bytes, or the count of px
that differ, the largest difference, and the px box. Materials: the fields that differ. Other meshes: by name, same or not (every accessor's values).
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def img_bytes(J, B, i):
    v = J['bufferViews'][J['images'][i]['bufferView']]; o = v.get('byteOffset', 0); return bytes(B[o:o + v['byteLength']])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); Ja, Ba = g.load(a.a); Jb, Bb = g.load(a.b); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/two_heads_differ.py', 'a': {'file': a.a, 'sha256': sha(a.a), 'bytes': os.path.getsize(a.a)}, 'b': {'file': a.b, 'sha256': sha(a.b), 'bytes': os.path.getsize(a.b)}}
    _, pa = g.mesh(Ja, Ba, a.mesh); _, pb = g.mesh(Jb, Bb, a.mesh); ma = Ja['meshes'][g.mesh(Ja, Ba, a.mesh)[0]]; mb = Jb['meshes'][g.mesh(Jb, Bb, a.mesh)[0]]
    part = g.acc(Ja, Ba, pa['attributes']['_PART']).ravel() if '_PART' in pa['attributes'] else None; hair = (part == a.hair) if part is not None else None; out['points'] = [int(Ja['accessors'][pa['attributes']['POSITION']]['count']), int(Jb['accessors'][pb['attributes']['POSITION']]['count'])]; out['hairPointsInA'] = int(hair.sum()) if hair is not None else None
    def cmp(xa, xb):
        if xa.shape != xb.shape: return {'same': False, 'shapes': [list(xa.shape), list(xb.shape)]}
        d = np.abs(xa.astype(np.float64) - xb.astype(np.float64)).reshape(len(xa), -1).max(1) if len(xa) else np.zeros(0); n = int((d > 0).sum())
        r = {'same': n == 0}
        if n: r.update({'differ': n, 'largest': float(d.max())}); 
        if n and hair is not None and len(d) == len(hair): r['ofThoseHairPoints'] = int(((d > 0) & hair).sum()); r['largestOnHair'] = float(d[hair].max()) if hair.any() else 0.0
        return r
    att = {}
    for k in sorted(set(pa['attributes']) | set(pb['attributes'])):
        if k not in pa['attributes'] or k not in pb['attributes']: att[k] = {'same': False, 'onlyIn': 'a' if k in pa['attributes'] else 'b'}; continue
        att[k] = cmp(g.acc(Ja, Ba, pa['attributes'][k]), g.acc(Jb, Bb, pb['attributes'][k]))
    att['rows(indices)'] = cmp(g.acc(Ja, Ba, pa['indices']), g.acc(Jb, Bb, pb['indices'])); out['attributes'] = att
    na = (ma.get('extras') or {}).get('targetNames') or []; nb = (mb.get('extras') or {}).get('targetNames') or []; out['shapes'] = {'countA': len(pa.get('targets', [])), 'countB': len(pb.get('targets', [])), 'namesTheSame': na == nb, 'differ': {}}
    for i, (ta, tb) in enumerate(zip(pa.get('targets', []), pb.get('targets', []))):
        r = {}
        for k in sorted(set(ta) | set(tb)):
            if k in ta and k in tb:
                c = cmp(g.acc(Ja, Ba, ta[k]), g.acc(Jb, Bb, tb[k]))
                if not c['same']: r[k] = c
            else: r[k] = {'same': False, 'onlyIn': 'a' if k in ta else 'b'}
        if r: out['shapes']['differ'][na[i] if i < len(na) else str(i)] = r
    pics = {}
    for i in range(max(len(Ja.get('images', [])), len(Jb.get('images', [])))):
        if i >= len(Ja.get('images', [])) or i >= len(Jb.get('images', [])): pics[str(i)] = {'same': False, 'onlyInOne': True}; continue
        xa, xb = img_bytes(Ja, Ba, i), img_bytes(Jb, Bb, i); nm = Ja['images'][i].get('name', str(i)); r = {'same': xa == xb, 'sha256A': hashlib.sha256(xa).hexdigest()[:16], 'sha256B': hashlib.sha256(xb).hexdigest()[:16]}
        if xa != xb:
            from PIL import Image
            ia = np.asarray(Image.open(io.BytesIO(xa)).convert('RGBA')).astype(int); ib = np.asarray(Image.open(io.BytesIO(xb)).convert('RGBA')).astype(int)
            if ia.shape == ib.shape:
                d = np.abs(ia - ib).max(2); ys, xs = np.nonzero(d); r.update({'pxThatDiffer': int((d > 0).sum()), 'largest': int(d.max()), 'pxBox_x0_y0_x1_y1': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None, 'size': [ia.shape[1], ia.shape[0]]})
            else: r['sizes'] = [list(ia.shape), list(ib.shape)]
        pics[nm] = r
    out['pictures'] = pics; out['materialsTheSame'] = json.dumps(Ja.get('materials'), sort_keys=True) == json.dumps(Jb.get('materials'), sort_keys=True); out['samplersAndTexturesTheSame'] = json.dumps([Ja.get('samplers'), Ja.get('textures')], sort_keys=True) == json.dumps([Jb.get('samplers'), Jb.get('textures')], sort_keys=True)
    other = {}
    for m in Ja['meshes']:
        if m is ma: continue
        mm = next((q for q in Jb['meshes'] if q['name'] == m['name']), None)
        if mm is None: other[m['name']] = 'only in a'; continue
        ok = True
        for q, w in zip(m['primitives'], mm['primitives']):
            for k in q['attributes']:
                if k not in w['attributes'] or not cmp(g.acc(Ja, Ba, q['attributes'][k]), g.acc(Jb, Bb, w['attributes'][k]))['same']: ok = False
        other[m['name']] = 'the same' if ok else 'differs'
    out['otherMeshes'] = other; out['nodesTheSame'] = json.dumps(Ja.get('nodes'), sort_keys=True) == json.dumps(Jb.get('nodes'), sort_keys=True)
    json.dump(out, open(a.json, 'w'), indent=1)
    print({k: out[k] for k in ('points', 'hairPointsInA', 'materialsTheSame', 'samplersAndTexturesTheSame', 'nodesTheSame', 'otherMeshes')}); print('attributes', {k: v for k, v in att.items()}); print('shapes', {k: out['shapes'][k] for k in ('countA', 'countB', 'namesTheSame')}, 'differing', {k: v for k, v in out['shapes']['differ'].items()}); print('pictures', pics)

if __name__ == '__main__': main()
