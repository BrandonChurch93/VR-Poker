#!/usr/bin/env python3
"""targets_no_normals.py: a trial file whose shapes carry positions alone (pipeline/heads/donnie/tripo; B1605 (4)).

   python3 targets_no_normals.py --in IN.glb --out OUT.glb [--draw head] [--report out.json]

   WHAT IT CHANGES: the NORMAL entry of every shape (morph target) of the draw named is dropped and the byte ranges nothing then points at
   go; nothing else: the points at rest, the normals at rest, the colours, the triangles and every shape's moves stay the bytes they were
   (the report says how far each lies from the file read: 0). WHAT IS LOST, said by number in the report: for each shape, how many points
   had a normal addition and the largest turn that addition gave a normal (degrees between the rest normal and the rest normal plus the
   addition, both made one long). On the page the lit side of the skin then stays as at rest while a shape moves the points.
   It writes one new file; it changes no file it reads. No score."""
import argparse, hashlib, json, numpy as np
import glbedit, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True); ap.add_argument('--draw', default='head'); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.inp); m0 = glbedit.read(J, B, a.draw); me = glbio.mesh(J, B, a.draw) if False else next(x for x in J['meshes'] if x.get('name') == a.draw)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
lost = {}
if 'SN' in m0:
    n0 = unit(m0['N'].astype(np.float64))
    for k, name in enumerate(m0['names']):
        d = m0['SN'][k].astype(np.float64); moved = np.linalg.norm(d, axis=1) > 1e-9
        ang = np.degrees(np.arccos(np.clip((unit(n0 + d) * n0).sum(1), -1, 1)))
        lost[name] = {'pointsWithANormalAddition': int(moved.sum()), 'largestTurnDeg': round(float(ang.max()), 3), 'meanTurnOfThosePointsDeg': round(float(ang[moved].mean()), 3) if moved.any() else 0.0}
had = 0
for pr in me['primitives']:
    for t in pr.get('targets', []):
        if 'NORMAL' in t: del t['NORMAL']; had += 1
J, B = glbedit.prune(J, B); glbedit.save(a.out, J, B)
J2, B2 = glbedit.load(a.out); m1 = glbedit.read(J2, B2, a.draw)
far = lambda k: float(np.abs(m0[k].astype(np.float64) - m1[k].astype(np.float64)).max()) if m0[k].shape == m1[k].shape else None
rep = {'tool': 'pipeline/heads/donnie/tripo/targets_no_normals.py', 'draw': a.draw, 'in': {'file': a.inp, 'sha256': sha(a.inp), 'bytes': len(open(a.inp, 'rb').read())}, 'out': {'file': a.out, 'sha256': sha(a.out), 'bytes': len(open(a.out, 'rb').read())},
       'shapes': len(m0['names']), 'shapesThatCarriedANormalEntry': had, 'shapesThatCarryOneAfter': int('SN' in m1),
       'mostApartFromTheFileRead': {'pointsAtRest': far('P'), 'normalsAtRest': far('N'), 'shapesMoves': far('S'), 'triangles': far('T'), 'uv': far('UV')},
       'lostByShape': lost}
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('in', 'out', 'shapes', 'shapesThatCarriedANormalEntry', 'shapesThatCarryOneAfter', 'mostApartFromTheFileRead')}))
big = sorted(lost.items(), key=lambda kv: -kv[1]['largestTurnDeg'])[:8]; print('largest turns lost:', [(k, v['largestTurnDeg'], v['pointsWithANormalAddition']) for k, v in big]); print('shapes with no normal addition at all:', sum(1 for v in lost.values() if v['pointsWithANormalAddition'] == 0))
