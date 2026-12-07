"""ball_rings.py: the eyeballs' own rings as they stand in a head file: each ring's angle off the pupil's middle, its distance from
the ball's middle in mm, and its base colour. Reading only; nothing is written to the head file.

    python3 ball_rings.py --head donnie-head.rough.glb [--out rings.json]

The pupil's middle is the mean of the points whose base colour's luminance is under 0.006 (linear), as eye_axis.py takes it.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', default=''); a = ap.parse_args()
J, B = glbio.load(a.head); out = {'head': os.path.basename(a.head), 'sha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'balls': {}}
for name in ('eyeball_L', 'eyeball_R'):
    nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float); C = C / (65535.0 if C.max() > 1.5 else 1.0)
    N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float) if 'NORMAL' in pr['attributes'] else None
    r = np.linalg.norm(P, axis=1); lum = C[:, :3] @ np.array([.2126, .7152, .0722]); f = P[lum < 0.006].mean(0); f /= np.linalg.norm(f)
    ang = np.round(np.degrees(np.arccos(np.clip(P @ f / np.maximum(r, 1e-12), -1, 1))), 1); rings = []
    for k in sorted(set(ang)):
        m = ang == k; row = {'degOffThePupilsMiddle': float(k), 'points': int(m.sum()), 'mmFromTheBallsMiddle': round(float(r[m].mean()) * 1000, 2), 'baseColourLinear': [round(float(v), 3) for v in C[m, :3].mean(0)]}
        if N is not None: row['normalOffThePointsOwnOutwardDeg'] = round(float(np.degrees(np.arccos(np.clip((N[m] * (P[m] / r[m][:, None])).sum(1), -1, 1))).max()), 1)
        rings.append(row)
    out['balls'][name] = {'points': int(len(P)), 'mmLeast': round(float(r.min()) * 1000, 2), 'mmMost': round(float(r.max()) * 1000, 2), 'rings': rings}
    print(name, 'points', len(P), 'mm from the middle', out['balls'][name]['mmLeast'], 'to', out['balls'][name]['mmMost'])
    for q in rings:
        if q['degOffThePupilsMiddle'] < 40: print('   %5.1f deg  n=%3d  %.2f mm  base %s  normal off outward %s' % (q['degOffThePupilsMiddle'], q['points'], q['mmFromTheBallsMiddle'], q['baseColourLinear'], q.get('normalOffThePointsOwnOutwardDeg')))
if a.out:
    out['commit'] = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
    json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
