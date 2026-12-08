#!/usr/bin/env python3
"""upper_lip_by_parts.py: a READER (B3548 (1), (2), (3)): the upper lip's lowest front point, in bands of x, shape by shape.

    python3 -B upper_lip_by_parts.py NAME=HEAD.glb [...] --face 'NAME=JSON' [...] [--band 8] [--bands 3] [--lips-line -90.7] [--out r.json]

In the head's own frame, mm, y up, z forward. The upper lip's front, as upper_row_under_the_lip.py picks it, band by band: the draw
head's points that at rest stand from the lips' line (the node `mouth`'s y in a fitted file, --lips-line in a raw one) to 14 mm above
it, within 12 mm in z of the band's foremost such point, and that jawOpen 1 lowers by less than 15 mm (so no point of the lower lip).
Bands: --bands bands of --band mm each side of x 0 (x -24..-16, -16..-8, -8..0, 0..8, 8..16, 16..24), and the middle 16 mm (|x| <= 8)
as one. For each face (the draw's own shapes at the face's weights): the lowest y of the band's points, and how far that is from the
same band's lowest y at rest (minus: lower than rest). It judges nothing and holds no bar."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--face', action='append', default=[]); ap.add_argument('--band', type=float, default=8.0); ap.add_argument('--bands', type=int, default=3); ap.add_argument('--lips-line', type=float, default=-90.7); ap.add_argument('--out', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); faces = [('rest', {})] + [(s.split('=', 1)[0], json.loads(s.split('=', 1)[1])) for s in a.face]
B_ = [('x %g to %g' % (i * a.band, (i + 1) * a.band), i * a.band, (i + 1) * a.band) for i in range(-a.bands, a.bands)] + [('the middle %g mm' % (2 * a.band), -a.band, a.band)]
doc = dict(tool='pipeline/heads/donnie/tripo/upper_lip_by_parts.py', bandMm=a.band, files={})
for s in a.files:
    nm, p = s.split('=', 1); assert '/references/' not in os.path.abspath(p); J, B = glbedit.load(p)
    mouth = next((n for n in J['nodes'] if n.get('name') == 'mouth' and 'mesh' not in n and 'translation' in n), None); ly = mouth['translation'][1] * 1000 if mouth else a.lips_line
    m = glbedit.read(J, B, 'head'); t = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * 1000
    P = np.asarray(m['P'], float) * 1000 + t; S = np.asarray(m['S'], float) * 1000; names = list(m['names'])
    e = dict(sha256=sha(p), lipsLineYmm=round(ly, 1), bands={})
    for bn, x0, x1 in B_:
        band = (P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= ly) & (P[:, 1] <= ly + 14); lip = band & (P[:, 2] >= P[band][:, 2].max() - 12) & (S[names.index('jawOpen')][:, 1] > -15.0); rest = float(P[lip][:, 1].min())
        r = dict(points=int(lip.sum()), restYmm=round(rest, 2), faces={})
        for fn, f in faces[1:]:
            y = float((P + sum(w * S[names.index(k)] for k, w in f.items() if k in names))[lip][:, 1].min()); r['faces'][fn] = dict(yMm=round(y, 2), fromRestMm=round(y - rest, 2))
        e['bands'][bn] = r
    doc['files'][nm] = e; print(nm, e['sha256'][:8])
    for bn, _, _ in B_: print('  %-18s %3d pts rest %7.2f |' % (bn, e['bands'][bn]['points'], e['bands'][bn]['restYmm']), ' | '.join('%s %+.2f' % (fn, v['fromRestMm']) for fn, v in e['bands'][bn]['faces'].items()))
doc['faces'] = dict(faces[1:])
if a.out: json.dump(doc, open(a.out, 'w'), indent=1, allow_nan=False)
