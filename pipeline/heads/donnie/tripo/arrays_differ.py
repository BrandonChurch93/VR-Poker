#!/usr/bin/env python3
"""arrays_differ.py: which arrays of two head files differ (reads only; numpy, glbio).

    python3 arrays_differ.py A.glb B.glb [--report r.json]

For each draw: every attribute, the index list and every shape's every entry are read from both files and compared value for value;
each picture inside the files is compared by the sha256 of its bytes. Prints the names of those that differ and the count of the hair's
points on a draw that carries _PART (the hair is _PART 6).
"""
import argparse, hashlib, json
import numpy as np
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('a'); ap.add_argument('b'); ap.add_argument('--report'); g = ap.parse_args()
def rd(p):
    J, B = glbio.load(p); out = {}
    for m in J['meshes']:
        for pr in m['primitives']:
            d = {k: glbio.acc(J, B, v) for k, v in pr['attributes'].items()}; d['indices'] = glbio.acc(J, B, pr['indices'])
            names = m.get('extras', {}).get('targetNames', [])
            for i, t in enumerate(pr.get('targets', [])):
                for k, v in t.items(): d['%s.%s' % (names[i] if names else i, k)] = glbio.acc(J, B, v)
            out[m['name']] = d
    pics = {}
    for im in J.get('images', []):
        v = J['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
        pics[im.get('name')] = hashlib.sha256(bytes(B[o:o + v['byteLength']])).hexdigest()
    return out, pics, hashlib.sha256(open(p, 'rb').read()).hexdigest()
a, pa, sa = rd(g.a); b, pb, sb = rd(g.b); draws = {}
for m in sorted(set(a) | set(b)):
    if m not in a or m not in b: draws[m] = dict(onlyIn='a' if m in a else 'b'); continue
    keys = sorted(set(a[m]) | set(b[m]))
    diff = [k for k in keys if k not in a[m] or k not in b[m] or a[m][k].shape != b[m][k].shape or not np.array_equal(a[m][k], b[m][k])]
    draws[m] = dict(arraysRead=len(keys), arraysThatDiffer=diff)
    if '_PART' in a[m]: draws[m]['hairPointsInA'] = int((a[m]['_PART'].reshape(-1) == 6).sum())
out = dict(tool='pipeline/heads/donnie/tripo/arrays_differ.py', a=dict(file=g.a, sha256=sa), b=dict(file=g.b, sha256=sb), draws=draws,
           picturesThatDiffer=sorted(k for k in set(pa) | set(pb) if pa.get(k) != pb.get(k)), picturesRead=sorted(set(pa) | set(pb)))
print(json.dumps(out))
if g.report: json.dump(out, open(g.report, 'w'), indent=1)
