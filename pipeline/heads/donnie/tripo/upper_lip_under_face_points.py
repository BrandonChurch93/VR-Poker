#!/usr/bin/env python3
"""upper_lip_under_face_points.py: a PRINT (B3731 (3)); reads only. Which points of the head's skin carry the dark px that stand
between the upper lip's lit front and the tops of the upper teeth at one face from the seat, where they stand and how they lean.

    python3 -B upper_lip_under_face_points.py --trace T.json --glb HEAD.glb [--dark 100] [--out r.json]

THE COLUMNS, THE BAND and THE DARK RUN ABOVE THE BAND: dark_run_over_the_teeth_lit_and_unlit.py's own rules, word for word in the
code (the band: the px straight above the topmost px of the upper teeth that no texel-owning row of the head draws from its front;
the dark run above it: the skin's px whose lum as lit is under --dark, up to the first px at or over --dark). THE RIM: in each
column, the first px over the dark run (the lowest lit px of the lip's front).
Said for the dark run's skin (the under face), for the band and for the rim, each by the points of the triangles that draw its px:
  how many px, triangles and points; the points' place at rest and in the face (mm, the head's own frame, y up, z forward: least,
  middle, most of y and z);
  the lean of the points' own NORMAL in the file, degrees up from level (under 0: it looks down). The head's shapes carry places
  only, no normals (said: targetsCarry), so the page lights a point by this normal at rest and in every face alike;
  the lean of the triangles as they stand in the face (the trace's leansUpDeg, px by px: the middle);
  which shapes of the face move the points, mean step in mm (x, y, z) at the face's weights.
It changes nothing and judges nothing."""
import argparse, collections, hashlib, json, os, statistics, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--dark', type=float, default=100.0); ap.add_argument('--out'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); tier = T['head']['tier']; assert sha(a.glb) == T['head']['sha256'], 'the trace is of another head file'
own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
P = {tuple(p['at']): p for p in T['px']}; xs = sorted({x for x, y in P}); ys = sorted({y for x, y in P})
def kind(p):
    r = p.get('drawnByThatRule') or {}
    if not r: return 'no triangle'
    if r['draw'] == 'head':
        if r['triangleRow'] >= own: return "the head's own lining"
        return 'the skin' if r.get('faces') == 'front' else "the skin's back"
    if r['draw'] == 'teeth_upper' or (r['draw'] == 'mouth' and all(q == 1 for q in r.get('parts') or [0])): return 'the upper teeth'
    if r['draw'] == 'gums': return 'the gums'
    if r['draw'] in ('mouth', 'teeth_lower'): return "the mouth's other parts"
    return 'another draw: ' + r['draw']
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
band = []; above = []; rim = []; tops = []; cols = 0
for x in xs:
    top = next((y for y in ys if kind(P[(x, y)]) == 'the upper teeth'), None)
    if top is None: continue
    run = []; y = top - 1
    while (x, y) in P and kind(P[(x, y)]) != 'the skin': run.append(P[(x, y)]); y -= 1
    if (x, y) not in P: continue
    cols += 1; band += run; tops.append(top)
    while (x, y) in P and lum(P[(x, y)]['colour']) < a.dark: above.append(P[(x, y)]); y -= 1
    if (x, y) in P and kind(P[(x, y)]) == 'the skin': rim.append(P[(x, y)])
J, B = glbio.load(a.glb); m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]; nm = (m.get('extras') or {}).get('targetNames') or []
R0 = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0; N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float)
face = {k: v for k, v in T['shapesLaid'].items() if k in nm and abs(v) > 1e-6}; S = {k: np.asarray(glbio.acc(J, B, pr['targets'][nm.index(k)]['POSITION']), float) * 1000.0 for k in face}
D = sum((face[k] * S[k] for k in S), np.zeros_like(R0)); lmm = lambda v: [round(float(np.min(v)), 1), round(float(np.median(v)), 1), round(float(np.max(v)), 1)]
def said(px):
    px = [p for p in px if (p.get('drawnByThatRule') or {}).get('draw') == 'head']
    if not px: return dict(px=0)
    tri = {p['drawnByThatRule']['triangleRow'] for p in px}; pts = np.array(sorted({i for p in px for i in p['drawnByThatRule']['points']})); lean = np.degrees(np.arcsin(np.clip(N[pts, 1] / np.maximum(np.linalg.norm(N[pts], axis=1), 1e-9), -1, 1)))
    steps = {k: [round(float(v), 2) for v in face[k] * S[k][pts].mean(0)] for k in S}; steps = {k: v for k, v in steps.items() if max(abs(q) for q in v) >= 0.05}
    return dict(px=len(px), triangles=len(tri), points=int(len(pts)), atRestY=lmm(R0[pts, 1]), atRestZ=lmm(R0[pts, 2]), atRestAbsXMost=round(float(np.abs(R0[pts, 0]).max()), 1), inTheFaceY=lmm((R0 + D)[pts, 1]), inTheFaceZ=lmm((R0 + D)[pts, 2]),
                leanOfThePointsOwnNormalDeg=lmm(lean), pointsWhoseOwnNormalLooksDownMoreThan30Deg=int((lean < -30).sum()), leanOfTheTrianglesInTheFaceDegMiddle=round(float(statistics.median(p['drawnByThatRule']['leansUpDeg'] for p in px)), 1),
                litLumMiddle=round(float(statistics.median(lum(p['colour']) for p in px)), 1), meanStepByShapeMm=steps, thePoints=[int(i) for i in pts])
out = dict(tool='pipeline/heads/donnie/tripo/upper_lip_under_face_points.py', trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)), still=T['still'], head=T['head'], camera=T['camera'], shapesLaid=T['shapesLaid'],
           targetsCarry=sorted({k for t in pr.get('targets') or [] for k in t}), darkIsLumUnder=a.dark, columnsOverTheUpperTeeth=cols, toothTopsRowsLeastMiddleMost=[min(tops), int(statistics.median(tops)), max(tops)] if tops else None,
           theUnderFace=said(above), theBand=said(band), theRim=said(rim))
for k in ('theUnderFace', 'theBand', 'theRim'): print(k, json.dumps({q: v for q, v in out[k].items() if q != 'thePoints'}))
print('targets carry', out['targetsCarry'], 'columns', cols)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
