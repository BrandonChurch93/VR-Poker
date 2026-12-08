#!/usr/bin/env python3
"""whole_file_box.py: a reader (the shop's builder's question by B3437 (4): the head's half depth in z). It judges nothing.

Per tier: the box of every draw under the root node donnie_head at rest, in the root's own frame (a child's own move added; +x to
his left, +y up, +z out of the face; mm), the box of all of them together, the box of the skin alone (the draw head; on a tier
whose draw head carries _PART, its vertices marked 0) and of the hair alone (the draw hair, or _PART 6). Each box: min, max,
half sizes. The half depth in z is half of max z less min z.

    python3 -B whole_file_box.py --tier film=donnie-head.film.glb --tier rough=donnie-head.rough.glb --out whole_file_box.json
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--tier', action='append', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); r1 = lambda v: [round(float(x), 1) for x in v]
box = lambda P: dict(minMm=r1(P.min(0)), maxMm=r1(P.max(0)), halfSizesMm=r1((P.max(0) - P.min(0)) / 2), middleMm=r1((P.max(0) + P.min(0)) / 2), vertices=int(len(P)))
out = dict(tool='pipeline/heads/donnie/tripo/whole_file_box.py', frame="the root node donnie_head's own frame; +x to his left, +y up, +z out of the face; mm", tiers={})
for spec in a.tier:
    name, glb = spec.split('='); J, B = glbio.load(glb); root = next(n for n in J['nodes'] if n.get('name') == 'donnie_head'); row = dict(head=dict(file=os.path.basename(glb), sha256=sha(glb)), rootsMoveToItsParentMm=r1(np.array(root.get('translation', [0, 0, 0])) * 1000), draws={}); allp = []; skin = hair = None
    for c in root['children']:
        nd = J['nodes'][c]; assert 'rotation' not in nd and 'scale' not in nd and 'matrix' not in nd and 'children' not in nd; t = np.array(nd.get('translation', [0, 0, 0]), float) * 1000; ps = []
        for pr in J['meshes'][nd['mesh']]['primitives']:
            P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000 + t; ps.append(P)
            if nd['name'] == 'head':
                part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None; skin = P if part is None else P[part == 0]
                if part is not None and (part == 6).any(): hair = P[part == 6]
            if nd['name'] == 'hair': hair = P
        P = np.concatenate(ps); row['draws'][nd['name']] = box(P); allp.append(P)
    row['allDraws'] = box(np.concatenate(allp)); row['skinAlone'] = box(skin); row['hairAlone'] = box(hair) if hair is not None else None
    row['halfDepthInZMm'] = dict(allDraws=row['allDraws']['halfSizesMm'][2], skinAlone=row['skinAlone']['halfSizesMm'][2], hairAlone=row['hairAlone']['halfSizesMm'][2] if hair is not None else None)
    out['tiers'][name] = row; print(name, row['head']['sha256'][:8], 'all', row['allDraws']['minMm'], row['allDraws']['maxMm'], 'half', row['allDraws']['halfSizesMm'], '| skin', row['skinAlone']['minMm'], row['skinAlone']['maxMm'], 'half', row['skinAlone']['halfSizesMm'], '| hair half z', row['halfDepthInZMm']['hairAlone'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
