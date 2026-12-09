"""raw_head_against_fitted_head_points_in_order.py RAW.glb FITTED.glb FACES.json OUT.json: a READER; it holds no bar and judges
nothing. The head draw of a raw head file against the same file after the mouth's fit; the fitted head's points are matched to
the raw head's IN ORDER (the fit takes points out and keeps the rest in their order): the next raw point with the same TEXCOORD_0
that stands within 1.5 mm at rest. Printed: how many matched, the shapes whose rows differ, and at each face of FACES.json the
points that stand over 0.05 mm apart, the most, by the picture's half (x under 0 is the picture's left from the seat)."""
import sys, json, numpy as np
import os, hashlib; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    P = np.array(glbio.acc(J, B, p['attributes']['POSITION']), dtype=np.float64) * 1000; U = np.array(glbio.acc(J, B, p['attributes']['TEXCOORD_0']), dtype=np.float64)
    T = {n: np.array(glbio.acc(J, B, p['targets'][i]['POSITION']), dtype=np.float64) * 1000 for i, n in enumerate(tn)}
    return P, U, T
A = head(sys.argv[1]); F = head(sys.argv[2]); faces = json.loads(open(sys.argv[3]).read())
match = np.full(len(F[0]), -1); i = 0
for k in range(len(F[0])):
    j = i
    while j < len(A[0]) and not (np.abs(A[1][j] - F[1][k]).max() < 1e-6 and np.linalg.norm(A[0][j] - F[0][k]) < 1.5): j += 1
    if j < len(A[0]): match[k] = j; i = j + 1
ok = match >= 0; m = match[ok]; ks = np.nonzero(ok)[0]
out = dict(raw=len(A[0]), fitted=len(F[0]), fittedPointsMatchedInOrder=int(ok.sum()), firstFittedPointNotMatched=int(np.nonzero(~ok)[0][0]) if (~ok).any() else None, lastFittedPointMatched=int(ks[-1]))
at = lambda H, w: H[0] + sum(v * H[2][n] for n, v in w.items()) if w else H[0]
sh = {}
for n in A[2]:
    if n not in F[2]: continue
    nn = np.linalg.norm(F[2][n][ok] - A[2][n][m], axis=1)
    if (nn > 0.05).any(): sh[n] = [int((nn > 0.05).sum()), round(float(nn.max()), 3)]
out['shapesWhoseRowsDifferPointsAndMostMm'] = sh; fa = {}
for name, w in faces.items():
    X = at(F, w)[ok]; d = X - at(A, w)[m]; nn = np.linalg.norm(d, axis=1); big = nn > 0.05; e = dict(pointsOver0_05mm=int(big.sum()), over0_5mm=int((nn > 0.5).sum()), mostMm=round(float(nn.max()), 3))
    for side, sel in (('pictureLeft', X[:, 0] < 0), ('pictureRight', X[:, 0] >= 0)):
        s = big & sel; e[side] = dict(points=int(s.sum()), mostMm=round(float(nn[s].max()), 3) if s.any() else 0.0)
        if s.any(): q = int(np.nonzero(s)[0][np.argmax(nn[s])]); e[side]['theMostAtMm'] = [round(float(v), 1) for v in X[q]]; e[side]['itsStepMm'] = [round(float(v), 2) for v in d[q]]; e[side]['fittedPoint'] = int(ks[q])
    fa[name] = e
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); out['atFaces'] = fa; out['faces'] = faces; out['rawSha256'] = sha(sys.argv[1]); out['fittedSha256'] = sha(sys.argv[2]); out['tool'] = 'pipeline/heads/donnie/tripo/second_builder/raw_head_against_fitted_head_points_in_order.py'
json.dump(out, open(sys.argv[4], 'w'), indent=1); print(json.dumps({k: (v if k != 'atFaces' else {n: [e['pointsOver0_05mm'], e['over0_5mm'], e['mostMm']] for n, e in v.items()}) for k, v in out.items() if k != 'faces'}))
