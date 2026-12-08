#!/usr/bin/env python3
"""chin_depth_by_parts.py: a PRINT (reads only; numpy, glbio): where the marks of chin_depth_and_dark_band.py's reading stand in the
head file's own points, at rest and in a face, and which shape of the face moves each of them how far.

    python3 -B chin_depth_by_parts.py NAME=HEAD.glb [...] [--face JSON] [--band-mm 6] [--out r.json]

mm in the draw head's own frame (x to his left, y up, z forward), the hair (_PART 6) left out. The face defaults to the laugh's peak
(laughPeakA62f's mouth and cheek shapes). THE MARKS, each picked AT REST and then followed by its own points:
  lipLowerEdge   the skin's points within --band-mm of the middle with rest y from -108 to -103 and z over 20: the lower lip's
                 lower edge as the trace of the film laugh's still names it (the px of cell row 99 lie on rest y -104 to -106).
  padFront       rest y from -140 to -120, z over 15: the chin's pad, its lit front.
  bandTop        rest y from -163 to -157, z from 0 to 15: where the underside turns down (the dark band's upper rows in the trace).
  edge           rest y from -176 to -168, z from -20 to -8: where the still's dark band ends and the skin is lit again (the trace:
                 the px of the reader's "chin's lower edge" lie on triangles with rest y -170 to -183, z -13 to -23). It is no
                 outline: the head's own skin is drawn on both sides of it.
  edgeLow        rest y from -186 to -180, z from -26 to -18: the lower corners of those same triangles.
  cornerLeft, cornerRight   the 12 points that mouthSmileLeft (Right) moves farthest.
Said of each mark: how many points, their mean place at rest and in the face, and the face's step in x, y, z shape by shape.
Then: the mouth's width between the corners at rest and in the face, and lipLowerEdge to edge in y at rest and in the face.
Nothing here says pass or fail."""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
LAUGH = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25}
ap = argparse.ArgumentParser(); ap.add_argument('heads', nargs='+'); ap.add_argument('--face', default=json.dumps(LAUGH)); ap.add_argument('--band-mm', type=float, default=6.0); ap.add_argument('--out')
a = ap.parse_args(); face = json.loads(a.face); out = {'tool': 'pipeline/heads/donnie/tripo/chin_depth_by_parts.py', 'face': face, 'bandMm': a.band_mm, 'heads': {}}
r1 = lambda v: [round(float(x), 2) for x in v]
for h in a.heads:
    name, p = h.split('=', 1); J, B = glbio.load(p); m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]
    nm = (m.get('extras') or {}).get('targetNames') or []; P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0
    part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None; skin = np.ones(len(P), bool) if part is None else part != 6
    S = {k: np.asarray(glbio.acc(J, B, pr['targets'][nm.index(k)]['POSITION']), float) * 1000.0 for k in face if k in nm}; D = sum((face[k] * S[k] for k in S), np.zeros_like(P))
    mid = skin & (np.abs(P[:, 0]) <= a.band_mm); y, z = P[:, 1], P[:, 2]
    marks = {'lipLowerEdge': mid & (y >= -108) & (y <= -103) & (z > 20), 'padFront': mid & (y >= -140) & (y <= -120) & (z > 15),
             'bandTop': mid & (y >= -163) & (y <= -157) & (z >= 0) & (z <= 15), 'edge': mid & (y >= -176) & (y <= -168) & (z >= -20) & (z <= -8),
             'edgeLow': mid & (y >= -186) & (y <= -180) & (z >= -26) & (z <= -18)}
    for side in ('Left', 'Right'):
        k = 'mouthSmile' + side; c = np.zeros(len(P), bool)
        if k in S: c[np.argsort(-np.linalg.norm(S[k], axis=1))[:12]] = True
        marks['corner' + side] = c
    R = {'file': os.path.basename(p), 'sha256': __import__('hashlib').sha256(open(p, 'rb').read()).hexdigest(), 'shapesNotInTheFile': [k for k in face if k not in nm], 'marks': {}}
    for k, s in marks.items():
        if not s.any(): R['marks'][k] = {'points': 0}; continue
        R['marks'][k] = {'points': int(s.sum()), 'atRest': r1(P[s].mean(0)), 'inTheFace': r1((P + D)[s].mean(0)), 'stepByShape': {q: r1(face[q] * S[q][s].mean(0)) for q in S if np.abs(face[q] * S[q][s].mean(0)).max() >= 0.05}}
    M = R['marks']
    if M['cornerLeft']['points'] and M['cornerRight']['points']:
        R['betweenTheCornersInX'] = {'atRest': round(M['cornerLeft']['atRest'][0] - M['cornerRight']['atRest'][0], 2), 'inTheFace': round(M['cornerLeft']['inTheFace'][0] - M['cornerRight']['inTheFace'][0], 2)}
    if M['lipLowerEdge']['points'] and M['edge']['points']:
        R['lipLowerEdgeToEdgeInY'] = {'atRest': round(M['lipLowerEdge']['atRest'][1] - M['edge']['atRest'][1], 2), 'inTheFace': round(M['lipLowerEdge']['inTheFace'][1] - M['edge']['inTheFace'][1], 2)}
        R['lipLowerEdgeToEdgeInZ'] = {'atRest': round(M['lipLowerEdge']['atRest'][2] - M['edge']['atRest'][2], 2), 'inTheFace': round(M['lipLowerEdge']['inTheFace'][2] - M['edge']['inTheFace'][2], 2)}
    out['heads'][name] = R
    print(name, R['sha256'][:8]); [print('  %-13s %3d pts  rest %-24s face %-24s %s' % (k, v['points'], v.get('atRest'), v.get('inTheFace'), json.dumps(v.get('stepByShape')))) for k, v in M.items()]
    print('  between the corners in x', R.get('betweenTheCornersInX'), '| lip lower edge to edge in y', R.get('lipLowerEdgeToEdgeInY'), 'in z', R.get('lipLowerEdgeToEdgeInZ'))
if a.out: json.dump(out, open(a.out, 'w'), indent=1); print(a.out)
