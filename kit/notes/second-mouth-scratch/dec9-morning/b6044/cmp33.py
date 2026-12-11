#!/usr/bin/env python3
"""SCRATCH cmp33.py <file> <file> (B6044 (3); tri31b.py with ONE thing changed, the two files are its words): where the old base's film file and wt1's film file differ at all, since tri31.py found no point, triangle, part or shape of the head's
first primitive that differs. Every mesh's every primitive: each attribute, the triangles, each shape's attributes; each picture's bytes by sha256. A print; no draw."""
import sys, hashlib, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
A, bA = glbio.load(sys.argv[1]); B, bB = glbio.load(sys.argv[2])
print(f'nodes {len(A["nodes"])} and {len(B["nodes"])}; meshes {len(A["meshes"])} and {len(B["meshes"])}; pictures {len(A.get("images", []))} and {len(B.get("images", []))}; materials the same: {A.get("materials") == B.get("materials")}; nodes the same: {A["nodes"] == B["nodes"]}')
def cmp(i, j):
    x, y = np.asarray(glbio.acc(A, bA, i)), np.asarray(glbio.acc(B, bB, j))
    if x.shape != y.shape: return 'shape %s against %s' % (x.shape, y.shape)
    d = np.abs(x.astype(float) - y.astype(float)); n = int((d.reshape(len(x), -1).max(1) > 1e-7).sum()) if len(x) else 0
    return None if n == 0 else '%d of %d rows differ, largest %.4f' % (n, len(x), d.max())
for mi, (ma, mb) in enumerate(zip(A['meshes'], B['meshes'])):
    for pi, (pa, pb) in enumerate(zip(ma['primitives'], mb['primitives'])):
        out = []
        for k in sorted(set(pa['attributes']) | set(pb['attributes'])):
            if k not in pa['attributes'] or k not in pb['attributes']: out.append(k + ' in one file only'); continue
            r = cmp(pa['attributes'][k], pb['attributes'][k]);
            if r: out.append(f'{k}: {r}')
        r = cmp(pa['indices'], pb['indices']);
        if r: out.append('triangles: ' + r)
        ta, tb = pa.get('targets', []), pb.get('targets', []); ts = 0
        if len(ta) != len(tb): out.append(f'shapes {len(ta)} against {len(tb)}')
        for x, y in zip(ta, tb):
            for k in x:
                if k in y and cmp(x[k], y[k]): ts += 1
        if ts: out.append(f'{ts} shape attributes differ')
        print(f'mesh {mi} "{ma.get("name")}" primitive {pi} ({len(ta)} shapes): ' + ('; '.join(out) if out else 'no attribute, triangle or shape differs'))
for ii in range(min(len(A.get('images', [])), len(B.get('images', [])))):
    ha, hb = hashlib.sha256(bytes(glbio.image_bytes(A, bA, ii))).hexdigest()[:8], hashlib.sha256(bytes(glbio.image_bytes(B, bB, ii))).hexdigest()[:8]
    print(f'picture {ii} "{A["images"][ii].get("name")}": {ha} and {hb}: {"the same bytes" if ha == hb else "DIFFER"}')
