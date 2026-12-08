#!/usr/bin/env python3
"""fold_at_corner_print.py: where does a fold of the skin at a mouth corner come from, the file as it came or a shape? (reads only; numpy)

    python3 -B second_builder/fold_at_corner_print.py --glb donnie-head.film.glb --tris "1556,1701,1611;1470,1611,1612"
        --eye -0.677,-0.008,0.736 [--line public/faces/E3.04.json --frames 60,71|all] [--tripo HIS.glb] [--out r.json]

WHY (the lead, B4077 (1); the second mouth's Report 114): at the far frame's tick 71 two skin triangles at his right mouth corner that
share one point lie as two sheets 0.18 mm apart on the eye's line, one with its back to the eye.
WHAT IT PRINTS for each triangle of --tris (three point rows of the draw `head`): its middle and its face normal at rest (mm, the head's
frame), the normal's dot with --eye (the way from the head to the eye, in the head's frame AT REST: the seat's line, no look laid; over 0
faces the eye), then every
shape alone at weight 1 that turns a face normal by 20 degrees or more or brings its dot with --eye under 0, and the frames of --line
with every curve of the line laid by its byte over 255 (shapes the file does not carry are named and left out); with --frames all
only the frames where a triangle has its back to the eye are kept, and for each frame the shapes are named that, taken out alone,
leave every triangle facing the eye.
It lays no look, no bone and no mouth's piece: a facing here is the file's and the shapes' alone. It judges nothing and mends nothing."""
import argparse, json, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--tris', required=True); ap.add_argument('--eye', default='-0.677,-0.008,0.736')
ap.add_argument('--line', default=''); ap.add_argument('--frames', default=''); ap.add_argument('--tripo', default=''); ap.add_argument('--out', default=''); a = ap.parse_args()
J, B = glbio.load(a.glb); m = glbio.read_mesh(J, B, 'head'); k = 1000.0 if np.abs(m['P']).max() < 5 else 1.0; P = m['P'] * k; S = m['S'] * k; names = m['names']
eye = np.array([float(x) for x in a.eye.split(',')]); eye /= np.linalg.norm(eye); tris = [[int(x) for x in t.split(',')] for t in a.tris.split(';')]
def nrm(Q, t):
    n = np.cross(Q[t[1]] - Q[t[0]], Q[t[2]] - Q[t[0]]); return n / (np.linalg.norm(n) or 1.0)
def ang(u, v): return float(np.degrees(np.arccos(np.clip(u @ v, -1, 1))))
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/fold_at_corner_print.py', 'glb': os.path.basename(a.glb), 'eyeInTheHeadsFrameAtRest': eye.round(3).tolist(), 'triangles': []}
rest = [nrm(P, t) for t in tris]
for t, n0 in zip(tris, rest):
    e = {'points': t, 'restMiddleMm': P[t].mean(0).round(2).tolist(), 'restNormal': n0.round(3).tolist(), 'restDotEye': round(float(n0 @ eye), 3), 'shapesAloneAtWeight1': []}
    for i, nm in enumerate(names):
        n1 = nrm(P + S[i], t); d = ang(n0, n1)
        if d >= 20 or n1 @ eye < 0 <= n0 @ eye: e['shapesAloneAtWeight1'].append({'shape': nm, 'turnsDeg': round(d, 1), 'dotEye': round(float(n1 @ eye), 3), 'mostMoveMm': round(float(np.linalg.norm(S[i][t], axis=1).max()), 2)})
    rep['triangles'].append(e)
rep['restAngleBetweenTheTwoDeg'] = round(ang(rest[0], rest[1]), 1) if len(tris) == 2 else None
if a.tripo:
    sys.exit('--tripo is not read by this print yet: his file stands in its own frame and size')
if a.line:
    import base64; L = json.load(open(a.line)); cur = {q: (base64.b64decode(v) if isinstance(v, str) else bytes([v]) * L['frames']) for q, v in L['curves'].items()}   # a number is one byte held the whole line (as chin_px_by_part.py reads it)
    rep['line'] = {'id': L['id'], 'frames': []}
    for f in (range(L['frames']) if a.frames == 'all' else [int(x) for x in a.frames.split(',') if x]):
        w = {nm: (v[f] / 255.0) for nm, v in cur.items() if f < len(v) and v[f]}; Q = P.copy(); left = []
        for nm, x in w.items():
            if nm in names: Q += x * S[names.index(nm)]
            else: left.append(nm)
        ns = [nrm(Q, t) for t in tris]
        if a.frames == 'all' and min(float(n @ eye) for n in ns) >= 0: continue          # with all, only the frames where a triangle has its back to the eye are kept
        back = {}                                                                         # each shape of the frame taken out alone: does every triangle then face the eye?
        for nm, x in w.items():
            if nm in names: back[nm] = [round(float(nrm(Q - x * S[names.index(nm)], t) @ eye), 3) for t in tris]
        rep['line']['frames'].append({'frame': f, 'weights': {nm: round(x, 3) for nm, x in w.items()}, 'notInTheFile': left, 'dotEye': [round(float(n @ eye), 3) for n in ns], 'turnedDeg': [round(ang(n0, n), 1) for n0, n in zip(rest, ns)], 'angleBetweenTheTwoDeg': round(ang(ns[0], ns[1]), 1) if len(ns) == 2 else None, 'dotEyeWithOneShapeTakenOut': {nm: v for nm, v in back.items() if min(v) >= 0}})
print(json.dumps(rep, indent=1)[:6000])
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
