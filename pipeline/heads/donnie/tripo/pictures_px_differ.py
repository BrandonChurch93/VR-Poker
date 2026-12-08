#!/usr/bin/env python3
"""pictures_px_differ.py: the pictures of two head files set px against px (reads only; numpy, PIL).

    python3 pictures_px_differ.py --a A.glb --b B.glb [--report r.json]

WHY (B2529 (1)): the hair's builder's step nc1 changes texels of the rough's normal picture and nothing else; glb_rows_diff.py says which
picture's bytes differ, this says how many px of it and where.
For each picture of the files, by its place in `images`: its name, kind (mimeType), bytes and sha256 in each file, its size in px, and when
the two decode to the same size the px whose value differs in any channel, their box (x0,y0,x1,y1, the far edge not counted), the greatest
change of 255 in a channel, and the px themselves when 64 or fewer (x, y, the value in A, the value in B).
What it does not read: the draws, the materials, the nodes (glb_rows_diff.py), or how the page looks.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--report', default=''); a = ap.parse_args()
for p in (a.a, a.b): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def pics(path):
    J, B = glbio.load(path); out = []
    for im in J.get('images', []):
        v = J['bufferViews'][im['bufferView']]; b = bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
        out.append(dict(name=im.get('name'), kind=im.get('mimeType'), bytes=len(b), sha256=hashlib.sha256(b).hexdigest(), px=np.asarray(Image.open(io.BytesIO(b)))))
    return out


A, Bp = pics(a.a), pics(a.b); rows = []
for i in range(max(len(A), len(Bp))):
    x = A[i] if i < len(A) else None; y = Bp[i] if i < len(Bp) else None; r = dict(picture=i)
    for k, p in (('a', x), ('b', y)): r[k] = None if p is None else dict(name=p['name'], kind=p['kind'], bytes=p['bytes'], sha256=p['sha256'], size=[int(p['px'].shape[1]), int(p['px'].shape[0])], channels=int(p['px'].shape[2]) if p['px'].ndim == 3 else 1)
    if x is not None and y is not None and x['px'].shape == y['px'].shape:
        d = np.abs(x['px'].astype(int) - y['px'].astype(int)); d2 = d.reshape(d.shape[0], d.shape[1], -1).max(2); ys, xs = np.nonzero(d2); r['pxThatDiffer'] = int(len(xs))
        if len(xs):
            r['box'] = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]; r['greatestChangeOf255'] = int(d2.max())
            if len(xs) <= 64: r['px'] = [dict(at=[int(u), int(v)], a=np.atleast_1d(x['px'][v, u]).astype(int).tolist(), b=np.atleast_1d(y['px'][v, u]).astype(int).tolist()) for u, v in sorted(zip(xs.tolist(), ys.tolist()))]
    else: r['pxThatDiffer'] = None
    rows.append(r)
out = dict(tool='pipeline/heads/donnie/tripo/pictures_px_differ.py', a=dict(file=os.path.basename(a.a), sha256=sha(a.a), bytes=os.path.getsize(a.a)), b=dict(file=os.path.basename(a.b), sha256=sha(a.b), bytes=os.path.getsize(a.b)), pictures=rows,
           picturesWithPxThatDiffer=[r['picture'] for r in rows if r['pxThatDiffer']], pxThatDifferInAll=sum(r['pxThatDiffer'] or 0 for r in rows), picturesNotSetAgainstEachOther=[r['picture'] for r in rows if r['pxThatDiffer'] is None])
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'pictures'})); print('; '.join(f"picture {r['picture']} {r['a'] and r['a']['name']}: {r['pxThatDiffer']} px differ" + (f", box {r['box']}, greatest change {r['greatestChangeOf255']} of 255" if r.get('box') else '') for r in rows))
