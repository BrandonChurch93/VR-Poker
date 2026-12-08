#!/usr/bin/env python3
"""teeth_row_centre.py: where the teeth's two rows stand from side to side in a head file, at rest and in a face (reads only; numpy, glbio).

    python3 teeth_row_centre.py HEAD.glb [HEAD2.glb ..] --mixes mixes.json [--report r.json]

For the upper and the lower row (film: the draws teeth_upper and teeth_lower; rough: the draw mouth's _PART 1 and 2), with the node's own
translation added, in mm in the head's frame (x 0 is the head's middle, +x the head's left): the least and the greatest x of the row's
points, the middle between them, and the mean x of the points; at rest and in every mix of --mixes (a json of name -> shape weights; a
draw takes the shapes it carries). What it does not say: what the page shows of the row, or what hides it there. It builds nothing.
"""
import json, sys, hashlib, numpy as np, glbio
av = sys.argv[1:]
def opt(k, d):
    if k in av:
        i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
    return d
mixes = json.load(open(opt('--mixes', None))); rep = opt('--report', None); out = {}
def draw(J, B, name, face):
    i = [k for k, m in enumerate(J['meshes']) if m.get('name') == name]
    if not i: return None
    m = J['meshes'][i[0]]; pr = m['primitives'][0]; nm = (m.get('extras') or {}).get('targetNames') or []
    t = [n.get('translation', [0, 0, 0]) for n in J['nodes'] if n.get('mesh') == i[0]][0]
    P = (np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) + np.array(t)) * 1000.0
    for k, w in face.items():
        if k in nm: P = P + w * np.asarray(glbio.acc(J, B, pr['targets'][nm.index(k)]['POSITION']), float) * 1000.0
    part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None
    return P, part
def says(P):
    x = P[:, 0]; return dict(points=int(len(x)), leastXmm=round(float(x.min()), 2), greatestXmm=round(float(x.max()), 2), middleOfTheBoxXmm=round(float((x.min() + x.max()) / 2), 2), meanXmm=round(float(x.mean()), 2))
for p in av:
    J, B = glbio.load(p); row = dict(headSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), faces={})
    for name, face in [('rest', {})] + list(mixes.items()):
        if any(m.get('name') == 'teeth_upper' for m in J['meshes']):
            U = draw(J, B, 'teeth_upper', face)[0]; L = draw(J, B, 'teeth_lower', face)[0]
        else:
            P, part = draw(J, B, 'mouth', face); U, L = P[part == 1], P[part == 2]
        row['faces'][name] = dict(upperRow=says(U), lowerRow=says(L))
        print(p.split('/')[-1], name, 'upper', json.dumps(says(U)), 'lower', json.dumps(says(L)))
    out[p.split('/')[-1]] = row
if rep: json.dump(dict(tool='pipeline/heads/donnie/tripo/teeth_row_centre.py', mixes=mixes, files=out), open(rep, 'w'), indent=1)
