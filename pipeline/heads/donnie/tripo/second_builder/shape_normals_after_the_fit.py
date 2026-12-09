#!/usr/bin/env python3
"""shape_normals_after_the_fit.py: a PRINT, read-only (B4605 bar (3)): what the join's fit (pipeline/mouth/fit_mouth.py, then
teeth_nodes.py) does to the shape NORMAL rows of a trial head file. It writes no head file, changes nothing and judges nothing.

    python3 -B second_builder/shape_normals_after_the_fit.py --raw TRIAL.glb --fitted TRIAL.n.glb --shapes mouthSmileLeft,mouthSmileRight
            [--standing-fitted STANDING.n.glb] [--limit 10000000] [--moved-mm 1.5] [--says ".."] --out r.json

BOTH FILES' draw named "head" is read. A point of the fitted file is matched to the raw file's point that has the same bytes of
POSITION, NORMAL and TEXCOORD_0 at rest (a fitted point with more than one such raw point is counted as matchedToMoreThanOne
and compared with the first whose row is equal, else the first). A fitted point with no such raw point is then matched to the
raw point with the same bytes of TEXCOORD_0 and a rest normal within 0.1 deg of its own that lies nearest, if within --moved-mm
(the fit moves points of the lips at rest and keeps their normals): counted as matchedAsMovedAtRest. What is left is the fit's
own new point (fit_mouth.py gives its new points normals of its own and a NORMAL row of 0 in every shape); theFitsOwnNewPoints
WithinMovedMmOfARawPointWithARow counts, per shape, those that lie within --moved-mm of a raw point whose row is not 0.
A shape's row is read as the page reads it: a normalized signed byte is c/127 (not less than -1), a float is itself.
PER NAMED SHAPE: the accessor's componentType, normalized flag and sparse count in each file; the raw rows that are not 0; of
those, how many the fitted file still holds at a matched point with a row that is not 0 (rowsKept), how many raw points the
fitted file does not hold at all (rawPointsTheFittedFileDoesNotHold), how many are 0 after (rowsLostToZero); the greatest
difference of a part between the two rows; and the greatest angle between the normal at weight 1 the raw file gives (rest normal
plus row, made one long) and the one the fitted file gives at the same point (turnedByThePassDeg; a point whose normal at weight 1 is 0 long in either
file has no angle and is counted apart). THE OTHER SHAPES: the count
whose NORMAL has any row not 0 in each file. THE BYTES: each file's bytes, the bytes under --limit, the bytes of the fitted
file's NORMAL accessors of the head's shapes (sparse indices and values, each bufferView counted once), and with
--standing-fitted the bytes the trial's fitted file has over the standing fitted file. numpy, scipy and this folder's glbio.py
(one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--raw', required=True); ap.add_argument('--fitted', required=True); ap.add_argument('--shapes', required=True)
ap.add_argument('--standing-fitted'); ap.add_argument('--limit', type=int, default=10000000); ap.add_argument('--moved-mm', type=float, default=1.5); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def read(path):
    J, B = glbio.load(path); mi, pr = glbio.mesh(J, B, 'head'); at = pr['attributes']
    P = np.asarray(glbio.acc(J, B, at['POSITION'])); N = np.asarray(glbio.acc(J, B, at['NORMAL'])); U = np.asarray(glbio.acc(J, B, at['TEXCOORD_0']))
    assert P.dtype == np.float32 and N.dtype == np.float32, 'the rest rows are not floats'
    names = J['meshes'][mi].get('extras', {}).get('targetNames'); assert names and len(names) == len(pr['targets']), 'no names of the shapes'
    return J, B, pr, P, N, U, names

def row(J, B, i):
    A = J['accessors'][i]; v = np.asarray(glbio.acc(J, B, i)).astype(float)
    if A['componentType'] == 5120: assert A.get('normalized'), 'a signed byte that is not normalized'; v = np.maximum(v / 127.0, -1.0)
    else: assert A['componentType'] == 5126, 'a row that is neither a float nor a signed byte'
    return v, dict(componentType=A['componentType'], normalized=bool(A.get('normalized', False)), sparseCount=(A['sparse']['count'] if 'sparse' in A else None), hasABufferViewUnderIt=('bufferView' in A))

Jr, Br, prr, Pr, Nr, Ur, namr = read(a.raw); Jf, Bf, prf, Pf, Nf, Uf, namf = read(a.fitted); assert namr == namf, 'the shapes differ in name or order'
key = lambda P, N, U, i: P[i].tobytes() + N[i].tobytes() + U[i].tobytes()
byk = {}
for i in range(len(Pr)): byk.setdefault(key(Pr, Nr, Ur, i), []).append(i)
cand = [byk.get(key(Pf, Nf, Uf, j), []) for j in range(len(Pf))]
many = int(sum(1 for c in cand if len(c) > 1)); byu = {}; moved = 0
for i in range(len(Pr)): byu.setdefault(Ur[i].tobytes(), []).append(i)
for j, c in enumerate(cand):
    if c: continue
    u = byu.get(Uf[j].tobytes(), [])
    if u:
        u = [i for i in u if float(Nr[i].astype(float) @ Nf[j].astype(float)) >= np.cos(np.radians(0.1))]
    if u:
        dd = np.linalg.norm(Pr[u].astype(float) - Pf[j].astype(float), axis=1); k = int(dd.argmin())
        if dd[k] * 1000 <= a.moved_mm: cand[j] = [u[k]]; moved += 1
new = int(sum(1 for c in cand if not c)); held = set(i for c in cand for i in c)
which = a.shapes.split(','); assert all(n in namr for n in which), 'a shape named is not in the file'
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-20)
out = []; others = dict(raw=0, fitted=0, rawHasNoNORMAL=0, fittedHasNoNORMAL=0); nacc = set()
for si, n in enumerate(namr):
    tr, tf = prr['targets'][si], prf['targets'][si]
    if 'NORMAL' in tf: nacc.add(tf['NORMAL'])
    if n not in which:
        if 'NORMAL' in tr: others['raw'] += int(np.abs(row(Jr, Br, tr['NORMAL'])[0]).max() > 0)
        else: others['rawHasNoNORMAL'] += 1
        if 'NORMAL' in tf: others['fitted'] += int(np.abs(row(Jf, Bf, tf['NORMAL'])[0]).max() > 0)
        else: others['fittedHasNoNORMAL'] += 1
        continue
    assert 'NORMAL' in tr, 'the raw file holds no NORMAL for ' + n; dr, ar = row(Jr, Br, tr['NORMAL']); nzr = np.abs(dr).max(1) > 0
    e = dict(shape=n, raw=ar, rawRowsNot0=int(nzr.sum()))
    if 'NORMAL' not in tf: e.update(fitted=None, fittedHoldsNoNORMAL=True); out.append(e); continue
    df, af = row(Jf, Bf, tf['NORMAL']); nzf = np.abs(df).max(1) > 0; e.update(fitted=af, fittedRowsNot0=int(nzf.sum()))
    pick = np.full(len(Pf), -1)
    for j, c in enumerate(cand):
        if not c: continue
        eq = [i for i in c if np.array_equal(dr[i], df[j])]; pick[j] = eq[0] if eq else c[0]
    from scipy.spatial import cKDTree
    nw = np.nonzero(pick < 0)[0]; rr = np.nonzero(nzr)[0]; near = int((cKDTree(Pr[rr].astype(float)).query(Pf[nw].astype(float))[0] * 1000 <= a.moved_mm).sum()) if len(nw) and len(rr) else 0
    m = np.nonzero(pick >= 0)[0]; ri = pick[m]; both = nzr[ri]; kept = set(ri[both & nzf[m]].tolist()); zero = set(ri[both & ~nzf[m]].tolist()) - kept
    diff = np.abs(df[m] - dr[ri]); s1r = Nr[ri].astype(float) + dr[ri]; s1f = Nf[m].astype(float) + df[m]; has = (np.linalg.norm(s1r, axis=1) > 1e-6) & (np.linalg.norm(s1f, axis=1) > 1e-6); ang = np.where(has, np.degrees(np.arccos(np.clip((unit(s1r) * unit(s1f)).sum(1), -1, 1))), 0.0)
    e.update(rowsKept=len(kept), rowsLostToZero=len(zero), rawPointsWithARowTheFittedFileDoesNotHold=int((nzr & ~np.isin(np.arange(len(Pr)), list(held))).sum()),
             fittedRowsNot0AtTheFitsOwnNewPoints=int(nzf[pick < 0].sum()), theFitsOwnNewPointsWithinMovedMmOfARawPointWithARow=near, fittedRowsNot0WhereTheRawRowIs0=int((nzf[m] & ~nzr[ri]).sum()),
             greatestDifferenceOfAPart=round(float(diff.max()), 6), rowsWithAnyDifference=int((diff.max(1) > 0).sum()), turnedByThePassDeg=dict(greatest=round(float(ang.max()), 4), rowsOver1Deg=int((ang > 1).sum()), pointsLeftOutForTheirNormalAtWeight1Is0Long=int((~has).sum())))
    out.append(e)
bv = set()
for i in nacc:
    A = Jf['accessors'][i]
    if 'bufferView' in A: bv.add(A['bufferView'])
    if 'sparse' in A: bv.add(A['sparse']['indices']['bufferView']); bv.add(A['sparse']['values']['bufferView'])
nb = int(sum(Jf['bufferViews'][v]['byteLength'] for v in bv))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normals_after_the_fit.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says,
           raw=dict(file=os.path.basename(a.raw), sha256=sha(a.raw), bytes=os.path.getsize(a.raw), headsPoints=len(Pr), extensionsRequired=Jr.get('extensionsRequired', [])),
           fitted=dict(file=os.path.basename(a.fitted), sha256=sha(a.fitted), bytes=os.path.getsize(a.fitted), bytesUnderTheLimit=a.limit - os.path.getsize(a.fitted), headsPoints=len(Pf), extensionsUsed=Jf.get('extensionsUsed', []), extensionsRequired=Jf.get('extensionsRequired', []),
                       pointsMatchedToARawPoint=len(Pf) - new, ofThoseMatchedAsMovedAtRest=moved, movedMm=a.moved_mm, theFitsOwnNewPoints=new, matchedToMoreThanOne=many, rawPointsItDoesNotHold=len(Pr) - len(held),
                       normalAccessorsOfTheHeadsShapes=len(nacc), theirBytes=nb),
           limit=a.limit, shapes=out, otherShapesWhoseNORMALHasARowNot0=others,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
if a.standing_fitted: rep['standingFitted'] = dict(file=os.path.basename(a.standing_fitted), sha256=sha(a.standing_fitted), bytes=os.path.getsize(a.standing_fitted)); rep['fitted']['bytesOverTheStandingFittedFile'] = os.path.getsize(a.fitted) - os.path.getsize(a.standing_fitted)
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
f = rep['fitted']; print('fitted', f['sha256'][:8], f['bytes'], 'B, under the limit', f['bytesUnderTheLimit'], 'over standing', f.get('bytesOverTheStandingFittedFile'), '| points', f['headsPoints'], 'matched', f['pointsMatchedToARawPoint'], 'moved', moved, 'new', new, 'many', many, 'raw not held', f['rawPointsItDoesNotHold'], '| NORMAL accessors', len(nacc), nb, 'B')
for e in out: print(' ', e['shape'], 'raw', e['raw']['componentType'], e['rawRowsNot0'], '| fitted', (e['fitted'] or {}).get('componentType'), e.get('fittedRowsNot0'), '| kept', e.get('rowsKept'), 'to zero', e.get('rowsLostToZero'), 'raw point gone', e.get('rawPointsWithARowTheFittedFileDoesNotHold'), 'new points near a row', e.get('theFitsOwnNewPointsWithinMovedMmOfARawPointWithARow'), 'new with a row', e.get('fittedRowsNot0AtTheFitsOwnNewPoints'), '| part diff', e.get('greatestDifferenceOfAPart'), 'turned', e.get('turnedByThePassDeg'))
print('  other shapes with a row not 0:', others)
