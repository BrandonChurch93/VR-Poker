#!/usr/bin/env python3
"""head_points_of_two_files_at_poses.py (second builder): a PRINT, read-only. For two head files of one tier (the same points
in the same order on the draw "head"), at each pose of --poses (a name and its shape weights): how many points of the draw
stand apart by more than 0.001 mm, the greatest distance (mm) and the rest place (mm) of the point that stands furthest.
It also says, per shape that differs between the files, how many POSITION rows differ and the greatest difference (mm).

    python3 -B second_builder/head_points_of_two_files_at_poses.py --a NAME=A.glb --b NAME=B.glb --poses poses.json --out r.json

It changes nothing and judges nothing. numpy; glbio.py."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('a', 'b', 'poses', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head(spec):
    name, path = spec.split('=', 1); J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]
    m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    P = np.array(glbio.acc(J, B, p['attributes']['POSITION']), dtype=np.float64)
    T = {n: np.array(glbio.acc(J, B, p['targets'][i]['POSITION']), dtype=np.float64) for i, n in enumerate(tn)}
    return name, path, P, T
na, pa, Pa, Ta = head(a.a); nb, pb, Pb, Tb = head(a.b)
assert Pa.shape == Pb.shape, 'the two files do not hold the same number of points'; assert list(Ta) == list(Tb), 'the two files do not hold the same shapes'
poses = json.load(open(a.poses)); out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/head_points_of_two_files_at_poses.py', 'toolSha256': sha(os.path.abspath(__file__)),
       'says': 'read-only print: the points of the draw "head" of two files at each pose; over 0.001 mm counted as apart',
       'files': {na: {'file': os.path.basename(pa), 'sha256': sha(pa)}, nb: {'file': os.path.basename(pb), 'sha256': sha(pb)}}, 'points': int(len(Pa)), 'shapes': len(Ta)}
d0 = np.linalg.norm(Pa - Pb, axis=1) * 1000; out['restPointsApart'] = int((d0 > 0.001).sum())
out['shapesThatDiffer'] = {}
for n in Ta:
    d = np.linalg.norm(Ta[n] - Tb[n], axis=1) * 1000
    if (d > 0.001).any(): out['shapesThatDiffer'][n] = {'rowsThatDiffer': int((d > 0.001).sum()), 'greatestMm': round(float(d.max()), 3)}
out['poses'] = {}
for name, w in poses.items():
    A = Pa.copy(); Bq = Pb.copy()
    for k, v in w.items(): A += v * Ta[k]; Bq += v * Tb[k]
    d = np.linalg.norm(A - Bq, axis=1) * 1000; i = int(d.argmax())
    out['poses'][name] = {'weights': w, 'pointsApart': int((d > 0.001).sum()), 'greatestMm': round(float(d.max()), 3),
                          'restPlaceMmOfThePointFurthestApart': [round(float(x) * 1000, 1) for x in Pa[i]] if d.max() > 0.001 else None}
    print(name, 'points apart', out['poses'][name]['pointsApart'], 'of', len(d), 'greatest mm', out['poses'][name]['greatestMm'])
print('shapes that differ', {k: (v['rowsThatDiffer'], v['greatestMm']) for k, v in out['shapesThatDiffer'].items()}, 'rest points apart', out['restPointsApart'])
json.dump(out, open(a.out, 'w'), indent=1)
