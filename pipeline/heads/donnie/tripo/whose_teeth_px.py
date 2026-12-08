#!/usr/bin/env python3
"""whose_teeth_px.py: a READER (B3568 (4)): which draws of a head file carry what tests/scene.donnie.mouth-inside counts as upper teeth
(1) and lower teeth (2). That test marks a triangle 1 or 2 when it is of a draw named teeth_upper or teeth_lower, or when its points
carry 1 or 2 in the draw head's _PART. Printed for each file: the draws' names with their triangles, and how many points of the draw
head carry each _PART value. It reads only (numpy, glbio); it judges nothing.

    python3 -B whose_teeth_px.py NAME=FILE.glb [...] [--out r.json]"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--out', default=''); a = ap.parse_args(); doc = dict(tool='pipeline/heads/donnie/tripo/whose_teeth_px.py', files={})
for s in a.files:
    nm, p = s.split('=', 1); assert '/references/' not in os.path.abspath(p); J, B = glbedit.load(p); e = dict(sha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), draws={}, pointsOfTheDrawHeadByPartValue=None)
    for x in J['meshes']:
        m = glbedit.read(J, B, x['name']); e['draws'][x['name']] = dict(points=int(len(m['P'])), triangles=int(len(np.asarray(m['T']).reshape(-1, 3))))
        if x['name'] == 'head' and m.get('part') is not None:
            v, c = np.unique(np.asarray(m['part']).reshape(-1).round().astype(int), return_counts=True); e['pointsOfTheDrawHeadByPartValue'] = {str(int(k)): int(n) for k, n in zip(v, c)}
    e['trianglesTheTestMarksUpperTeeth'] = e['draws'].get('teeth_upper', {}).get('triangles', 0); e['trianglesTheTestMarksLowerTeeth'] = e['draws'].get('teeth_lower', {}).get('triangles', 0)
    e['pointsOfTheDrawHeadMarked1Or2'] = sum((e['pointsOfTheDrawHeadByPartValue'] or {}).get(k, 0) for k in ('1', '2')); doc['files'][nm] = e
    print(nm, e['sha256'][:8], 'draws', {k: v['triangles'] for k, v in e['draws'].items()}, '| head _PART', e['pointsOfTheDrawHeadByPartValue'])
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
