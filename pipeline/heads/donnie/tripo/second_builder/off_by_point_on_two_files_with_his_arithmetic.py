#!/usr/bin/env python3
"""off_by_point_on_two_files_with_his_arithmetic.py: read only.

    python3 -B off_by_point_on_two_files_with_his_arithmetic.py \
        --a A.glb --his-record-a RA.json --b B.glb --his-record-b RB.json \
        [--json TIER.json] [--ends=x0,y0,x1,y1 --ends=...] --out O.json

The first builder's reader pipeline/heads/donnie/tripo/shape_normals.py
(2138a2829) says, for a face, how many of the skin's points the face moves
are over 5, 10, 20, 30 degrees off (the shaded normal against the wanted
one). It says counts, not which points. This reader does the same
arithmetic (copied from his lines 28 to 52; his file is a script and cannot
be imported) on two files of the same points, A and B, at the face and box
of his own records, and sets the two offs beside each other point by
point: how many points are further off on B than on A, how many nearer,
by how much, how many cross 10 degrees either way, inside the box, outside
it, and inside each --ends box. Self-check: its counts over 10 degrees and
its largest off in the box are set beside his records' for both files.
It changes nothing; it says nothing of how a px looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser()
ap.add_argument('--a', required=True); ap.add_argument('--his-record-a', required=True)
ap.add_argument('--b', required=True); ap.add_argument('--his-record-b', required=True)
ap.add_argument('--json', default=''); ap.add_argument('--ends', action='append', default=[]); ap.add_argument('--out', required=True)
g = ap.parse_args()
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def read(head, rec):
    R = json.load(open(rec)); sha = hashlib.sha256(open(head, 'rb').read()).hexdigest()
    assert R['headSha256'] == sha, 'his record is of another file'
    J, B = glbio.load(head); mi, pr = glbio.mesh(J, B, 'head')
    names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float)
    N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
    T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
    tj = g.json or head[:-4] + '.json'
    own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else len(T)
    assert own == R['skinTriangles']; TS = T[:own]
    skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
    N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS)
    assert len(R['faces']) == 1; k = list(R['faces'])[0]; f = R['faces'][k]; sh = f['shapes']
    P1 = P0.copy(); dN = np.zeros_like(N0)
    for s, w in sh.items():
        if s not in names or not w: continue
        t = pr['targets'][names.index(s)]; P1 += w * glbio.acc(J, B, t['POSITION']).astype(float)
        if 'NORMAL' in t: dN += w * glbio.acc(J, B, t['NORMAL']).astype(float)
    with np.errstate(invalid='ignore'):
        shaded = N0 + dN; shaded /= np.linalg.norm(shaded, axis=1, keepdims=True)
    n1 = glbedit.normals(P1, TS)
    ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    off = ang(shaded, wanted); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05)
    return dict(R=R, k=k, f=f, sha=sha, P0=P0, P1=P1, off=off, moved=moved, sh=sh)
A = read(g.a, g.his_record_a); B = read(g.b, g.his_record_b)
assert A['k'] == B['k'] and A['sh'] == B['sh'] and A['R']['boxMm'] == B['R']['boxMm'], 'not the same face and box'
assert np.array_equal(A['P0'], B['P0']) and np.array_equal(A['P1'], B['P1']) and np.array_equal(A['moved'], B['moved']), 'not the same points'
x0, y0, x1, y1 = A['R']['boxMm']; mm = A['P0'] * 1000
def box(b): return (mm[:, 0] >= b[0]) & (mm[:, 0] <= b[2]) & (mm[:, 1] >= b[1]) & (mm[:, 1] <= b[3])
inbox = box((x0, y0, x1, y1)); mv = A['moved']; oa = A['off']; ob = B['off']; d = ob - oa
def said(sel):
    m = mv & sel; da = d[m]; a_ = oa[m]; b_ = ob[m]
    r = dict(pointsTheFaceMoves=int(m.sum()), over10OnA=int((a_ > 10).sum()), over10OnB=int((b_ > 10).sum()),
             over10OnBAndNotOnA=int(((b_ > 10) & ~(a_ > 10)).sum()), over10OnAAndNotOnB=int(((a_ > 10) & ~(b_ > 10)).sum()), over10OnBoth=int(((a_ > 10) & (b_ > 10)).sum()),
             **{'furtherOffOnBByOver%sDeg' % t: int((da > float(t)).sum()) for t in ('0.01', '1', '5', '10', '20')},
             **{'nearerOnBByOver%sDeg' % t: int((da < -float(t)).sum()) for t in ('0.01', '1', '5', '10', '20')},
             withinAHundredthOfADeg=int((np.abs(da) <= 0.01).sum()),
             largestOffOnA=round(float(a_.max()), 1) if len(a_) else None, largestOffOnB=round(float(b_.max()), 1) if len(b_) else None,
             greatestGainOnBDeg=round(float(da.max()), 1) if len(da) else None, greatestLossOnBDeg=round(float(da.min()), 1) if len(da) else None)
    if len(da):
        i = np.where(m)[0][int(np.argmax(b_))]; j = np.where(m)[0][int(np.argmax(da))]
        r['pointOfLargestOffOnB'] = dict(point=int(i), restMm=[round(float(v), 2) for v in mm[i]], offOnA=round(float(oa[i]), 1), offOnB=round(float(ob[i]), 1))
        r['pointOfGreatestGainOnB'] = dict(point=int(j), restMm=[round(float(v), 2) for v in mm[j]], offOnA=round(float(oa[j]), 1), offOnB=round(float(ob[j]), 1))
    return r
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/off_by_point_on_two_files_with_his_arithmetic.py',
           a=dict(file=os.path.basename(g.a), sha256=A['sha'], hisRecord=os.path.basename(g.his_record_a)),
           b=dict(file=os.path.basename(g.b), sha256=B['sha'], hisRecord=os.path.basename(g.his_record_b)),
           face=A['k'], shapes=A['sh'], boxMm=[x0, y0, x1, y1],
           selfCheck=dict(hisOver10InTheBoxOnA=A['f']['inTheBox']['offOver10Deg'], hisOver10InTheBoxOnB=B['f']['inTheBox']['offOver10Deg'],
                          hisLargestInTheBoxOnA=A['f']['inTheBox']['largestOffDeg'], hisLargestInTheBoxOnB=B['f']['inTheBox']['largestOffDeg'],
                          hisOver10AllOnA=A['f']['allOfTheHead']['offOver10Deg'], hisOver10AllOnB=B['f']['allOfTheHead']['offOver10Deg']),
           allOfTheHead=said(np.ones(len(mm), bool)), inTheBox=said(inbox), outsideTheBox=said(~inbox), ends={})
allends = np.zeros(len(mm), bool)
for e in g.ends:
    b = [float(v) for v in e.split(',')]; rep['ends'][e] = said(box(b)); allends |= box(b)
if g.ends: rep['inTheBoxAndInNoEnd'] = said(inbox & ~allends)
json.dump(rep, open(g.out, 'w'), indent=1)
for k in ('allOfTheHead', 'inTheBox', 'outsideTheBox', 'inTheBoxAndInNoEnd'):
    if k in rep: print(k, json.dumps({a: b for a, b in rep[k].items() if not isinstance(b, dict)}))
for e, v in rep['ends'].items(): print('end', e, json.dumps({a: b for a, b in v.items() if not isinstance(b, dict)}))
print('selfCheck', json.dumps(rep['selfCheck']))
