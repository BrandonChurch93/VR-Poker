#!/usr/bin/env python3
"""lips_gap_by_parts.py: a READER (B3582 (2)): how far the two lips stand apart in y, in bands of x, face by face.

    python3 -B lips_gap_by_parts.py NAME=HEAD.glb [...] --face 'NAME=JSON' [...] [--band 8] [--bands 3] [--lips-line -90.7] [--out r.json]

In the head's own frame, mm, y up, z forward. The upper lip's front is picked as upper_lip_by_parts.py picks it, band by band: the
draw head's points that at rest stand from the lips' line (the node `mouth`'s y in a fitted file, --lips-line in a raw one) to 14 mm
above it, within 12 mm in z of the band's foremost such point, and that jawOpen 1 lowers by less than 15 mm. The lower lip's front
the same way below the line: points that at rest stand from 14 mm under the lips' line to the line, within 12 mm in z of the band's
foremost such point, and that jawOpen 1 lowers by 15 mm or more. Bands as upper_lip_by_parts.py's (and the middle 2 x --band as one).
For each face (the draw's own shapes at the face's weights): the upper lip's lowest y, the lower lip's highest y, their difference
(the gap; minus: the two sets pass each other in y) and how far the gap is from the same band's gap at rest. The points picked are
points of the skin, not px: a point turned under a lip counts. It judges nothing and holds no bar."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--face', action='append', default=[]); ap.add_argument('--band', type=float, default=8.0); ap.add_argument('--bands', type=int, default=3); ap.add_argument('--lips-line', type=float, default=-90.7); ap.add_argument('--out', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); faces = [('rest', {})] + [(s.split('=', 1)[0], json.loads(s.split('=', 1)[1])) for s in a.face]
B_ = [('x %g to %g' % (i * a.band, (i + 1) * a.band), i * a.band, (i + 1) * a.band) for i in range(-a.bands, a.bands)] + [('the middle %g mm' % (2 * a.band), -a.band, a.band)]
doc = dict(tool='pipeline/heads/donnie/tripo/lips_gap_by_parts.py', bandMm=a.band, files={})
for s in a.files:
    nm, p = s.split('=', 1); assert '/references/' not in os.path.abspath(p); J, B = glbedit.load(p)
    mouth = next((n for n in J['nodes'] if n.get('name') == 'mouth' and 'mesh' not in n and 'translation' in n), None); ly = mouth['translation'][1] * 1000 if mouth else a.lips_line
    m = glbedit.read(J, B, 'head'); t = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * 1000
    P = np.asarray(m['P'], float) * 1000 + t; S = np.asarray(m['S'], float) * 1000; names = list(m['names']); jaw = S[names.index('jawOpen')][:, 1]
    e = dict(sha256=sha(p), lipsLineYmm=round(ly, 1), bands={})
    for bn, x0, x1 in B_:
        inx = (P[:, 0] >= x0) & (P[:, 0] <= x1); ub = inx & (P[:, 1] >= ly) & (P[:, 1] <= ly + 14); lb = inx & (P[:, 1] >= ly - 14) & (P[:, 1] <= ly)
        up = ub & (P[:, 2] >= P[ub][:, 2].max() - 12) & (jaw > -15.0); lo = lb & (P[:, 2] >= P[lb][:, 2].max() - 12) & (jaw <= -15.0)
        r = dict(upperPoints=int(up.sum()), lowerPoints=int(lo.sum()), faces={}); g0 = None
        for fn, f in faces:
            Q = P + sum(w * S[names.index(k)] for k, w in f.items() if k in names) if f else P
            uy = float(Q[up][:, 1].min()); lyy = float(Q[lo][:, 1].max()) if lo.any() else None; g = None if lyy is None else uy - lyy; g0 = g if fn == 'rest' else g0
            r['faces'][fn] = dict(upperLowestYmm=round(uy, 2), lowerHighestYmm=None if lyy is None else round(lyy, 2), gapMm=None if g is None else round(g, 2), gapFromRestMm=None if g is None or g0 is None else round(g - g0, 2))
        e['bands'][bn] = r
    doc['files'][nm] = e; print(nm, e['sha256'][:8])
    for bn, _, _ in B_: print('  %-18s %3d/%3d pts |' % (bn, e['bands'][bn]['upperPoints'], e['bands'][bn]['lowerPoints']), ' | '.join('%s %s' % (fn, v['gapMm']) for fn, v in e['bands'][bn]['faces'].items()))
doc['faces'] = dict(faces[1:])
if a.out: json.dump(doc, open(a.out, 'w'), indent=1, allow_nan=False)
