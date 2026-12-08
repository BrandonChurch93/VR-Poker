#!/usr/bin/env python3
"""turned_under_the_lip_by_part.py: a READER (B3437 (2)): the skin triangles of shapes.test.mjs's row B1731 (6) that are TURNED OVER
at the page's two widest speech faces, by the part of the head file they stand in. It changes nothing, judges nothing, holds no bar.

    python3 -B turned_under_the_lip_by_part.py [--tier film|rough ...] [--out r.json]

The row's rule, word for word (unturn.py reads the same count): a triangle of the draw head (hair, _PART 6, left out) whose middle at
rest stands within 60 mm of x 0, from 180 to 75 mm under the head's origin, in front of 40 mm behind it, is turned over in a face when
its own normal in the face points more than 90 degrees away from its normal at rest. Faces: jawOpen 0.678; viseme_aa 1 + jawOpen 0.749.
Each turned triangle is put under ONE part, the first that holds:
  theHeadsOwnLining   its row owns no texels (row >= donnie-head.TIER.json fit.linings.trianglesThatOwnTexels: mouth_dark.py's and the
                      linings' rows); of them `insideTheJoinsMouthBox`: the middle at rest inside -48..48, -116..-66, -5..45 mm (the
                      box in which the join's mouth fit takes the head file's lining out: pipeline/mouth/fit/donnie.json mouthBoxMm)
  theFoldUnderTheLowerLip  a row that owns texels, middle at rest in -60..60, -155..-125, 0..40 mm (the second row's own box)
  theRestOfTheSkin    any other row that owns texels: written with its box at rest, its count by 10 mm of height, and how many stand
                      inside the join's mouth box
Area is the triangles' at rest, mm2.
--fitted NAME=F.glb (may be given more than once): the same row's count on a head file that carries a FITTED mouth (pipeline/mouth's
fit_mouth.py: the draw head marks _PART), by the mark of the triangle's three points: 'theHeadsSkinAsHandedToTheFit' (all 0),
of them in the fold's box; 'theFitsPiece' (any point marked 1 to 5). Written under fitted.NAME."""
import argparse, hashlib, json, os, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--tier', action='append'); ap.add_argument('--out'); ap.add_argument('--fitted', action='append', default=[]); a = ap.parse_args()
FACES = [('jawOpen 0.678 alone', {'jawOpen': 0.678}), ('viseme_aa 1 with jawOpen 0.749', {'viseme_aa': 1, 'jawOpen': 0.749})]; MB = np.array([-48, -116, -5, 48, -66, 45], float)
doc = dict(tool='pipeline/heads/donnie/tripo/turned_under_the_lip_by_part.py', rowsBoxMm=[-60, 60, -180, -75, -40, None], foldsBoxMm=[-60, 60, -155, -125, 0, 40], joinsMouthBoxMm=MB.tolist(), tiers={})
for tier in (a.tier or ['film', 'rough']):
    p = os.path.join(H, 'donnie-head.%s.glb' % tier); own = json.load(open(os.path.join(H, 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
    J, B = glbedit.load(p); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64); T = np.asarray(m['T']); names = list(m['names']); S = np.asarray(m['S'], np.float64)
    tr = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float)
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
    row = np.arange(len(T)); skinT = (part[T] != 6).all(1); mid = (P[T].mean(1) + tr) * 1000
    box = skinT & (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -180) & (mid[:, 1] < -75) & (mid[:, 2] > -40)
    nrm = lambda X: np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n0 = nrm(P); area = np.linalg.norm(n0, axis=1) / 2 * 1e6
    inmb = (mid >= MB[:3]).all(1) & (mid <= MB[3:]).all(1); fold = (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -155) & (mid[:, 1] < -125) & (mid[:, 2] > 0) & (mid[:, 2] <= 40)
    say = lambda k: dict(triangles=int(k.sum()), areaAtRestMm2=round(float(area[k].sum()), 1)); out = dict(headSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), rowsThatOwnTexels=own, faces={})
    for name, face in FACES:
        Q = P.copy()
        for k, w in face.items(): Q += w * S[names.index(k)]
        t = box & ((n0 * nrm(Q)).sum(1) < 0); lin = t & (row >= own); fo = t & ~lin & fold; rest = t & ~lin & ~fo
        r = dict(turnedInTheRowsBox=say(t), theHeadsOwnLining=dict(say(lin), insideTheJoinsMouthBox=int((lin & inmb).sum())), theFoldUnderTheLowerLip=say(fo), theRestOfTheSkin=dict(say(rest), insideTheJoinsMouthBox=int((rest & inmb).sum())))
        if rest.any():
            q = mid[rest]; r['theRestOfTheSkin'].update(boxAtRestMm=[[round(float(x), 1) for x in q.min(0)], [round(float(x), 1) for x in q.max(0)]], byHeightMm={'%d to %d' % (y, y + 10): int(((q[:, 1] >= y) & (q[:, 1] < y + 10)).sum()) for y in range(-180, -70, 10) if ((q[:, 1] >= y) & (q[:, 1] < y + 10)).any()},
                                         behindTheHeadsOriginZUnder0=int((q[:, 2] < 0).sum()), rows=[int(row[rest].min()), int(row[rest].max())])
        out['faces'][name] = r; print(tier, out['headSha256'][:8], name, '| turned', r['turnedInTheRowsBox']['triangles'], '| lining', r['theHeadsOwnLining']['triangles'], '(in the join\'s mouth box %d)' % r['theHeadsOwnLining']['insideTheJoinsMouthBox'], '| fold', r['theFoldUnderTheLowerLip']['triangles'], '| rest of the skin', r['theRestOfTheSkin']['triangles'], json.dumps({k: v for k, v in r['theRestOfTheSkin'].items() if k not in ('triangles', 'areaAtRestMm2')}))
    doc['tiers'][tier] = out
for spec in a.fitted:
    name, p = spec.split('=', 1); J, B = glbedit.load(p); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64); T = np.asarray(m['T']); names = list(m['names']); S = np.asarray(m['S'], np.float64)
    tr = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float); part = np.asarray(m['part']).reshape(-1).round().astype(int)
    skinT = (part[T] != 6).all(1); mid = (P[T].mean(1) + tr) * 1000; box = skinT & (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -180) & (mid[:, 1] < -75) & (mid[:, 2] > -40)
    nrm = lambda X: np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n0 = nrm(P); area = np.linalg.norm(n0, axis=1) / 2 * 1e6; say = lambda k: dict(triangles=int(k.sum()), areaAtRestMm2=round(float(area[k].sum()), 1))
    fold = (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -155) & (mid[:, 1] < -125) & (mid[:, 2] > 0) & (mid[:, 2] <= 40); head0 = (part[T] == 0).all(1); out = dict(file=os.path.basename(p), sha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), trianglesOfTheDrawHead=int(len(T)), faces={})
    for fname, face in FACES:
        Q = P.copy()
        for k, w in face.items(): Q += w * S[names.index(k)]
        t = box & ((n0 * nrm(Q)).sum(1) < 0); out['faces'][fname] = dict(turnedInTheRowsBox=say(t), theHeadsSkinAsHandedToTheFit=dict(say(t & head0), inTheFoldsBox=int((t & head0 & fold).sum())), theFitsPiece=say(t & ~head0))
        print('fitted', name, out['sha256'][:8], fname, '| turned', int(t.sum()), '| the head\'s skin as handed to the fit', int((t & head0).sum()), '(fold %d)' % int((t & head0 & fold).sum()), '| the fit\'s piece', int((t & ~head0).sum()))
    doc.setdefault('fitted', {})[name] = out
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
