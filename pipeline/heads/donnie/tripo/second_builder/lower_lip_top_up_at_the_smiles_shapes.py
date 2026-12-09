#!/usr/bin/env python3
"""lower_lip_top_up_at_the_smiles_shapes.py (second builder, trial h1, B4840 (6)): a TRIAL tool. In a copy of a head file the
lower lip's top stands higher when the shapes mouthSmileLeft and mouthSmileRight are laid, by as much as the lips are seen to
part at the page's closed smile, so that the upper teeth are not drawn between the lips there. It writes POSITION rows of those
two shapes of the mesh "head" alone, y alone, in place.

    python3 -B second_builder/lower_lip_top_up_at_the_smiles_shapes.py --in IN.glb --out OUT.glb --trace TRACE.json
        [--margin-mm 0.5] [--split-x 845] [--still-rows 900] --report r.json

THE GAPS, from TRACE.json (trace_box.py's of a still of the closed smile, mouthSmile 0.74 on both sides; the tool stops if the
trace's shapes say otherwise): a MOUTH px is drawn by a draw whose name begins teeth, tongue, gums or mouth, or by a triangle of
the draw head whose greatest _PART is 1 to 5. In each column left of --split-x that holds mouth px, and whose px next under the
lowest of them is the head's skin (part 0): the gap in mm = the column's count of mouth px times the size of a px there
(2 * mmFromTheCamera * tan(fov / 2) / --still-rows), at the rest x of that skin px (the mean of its triangle's three points).
Columns right of the split are not read: the slit's end is not this trial's.
THE ROWS (fixed here, written before the first draw): of the points of the head's skin (part 0 where the file holds _PART) at
rest |x| <= 30 mm, -100 < y < -82 mm, z > 10 mm, those joined by triangles lying wholly among them to the point nearest to
(0, -96) in x and y with the greatest z among the nearest ten: the lower lip. Every row at the same rest place as such a row is
taken with it.
THE STEP, up, in mm, with both shapes at 0.74: S(x) * side(x) * down(y). D(x) = the greatest (gap + margin) among the columns
whose rest x lies within 3 mm of x, 0 where there is none; S(x) = the mean of D over x - 1.5 to x + 1.5 mm; side rises smoothly
from 0 at x -20 to 1 at -16 and falls from 1 at 24 to 0 at 27; down is 1 for rest y >= -92 and falls smoothly to 0 at -98
(smoothly: 3t^2 - 2t^3). Each shape's row takes step * share / 0.74, the share by the lengths of the rows the two shapes
already hold there. A row a shape does not already hold is NOT written for that shape and is counted.
No rest place, no normal, no paint coordinate, no texel, no triangle, no other shape, no other mesh; the file's length does not
change. The report gives the gaps, the rows, the steps and, for the triangles that hold a written row, the largest turn of a
face and the smallest ratio of its area with both shapes at 0.74. It never writes IN. numpy; glbio.py."""
import argparse, hashlib, json, math, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--margin-mm', type=float, default=0.5)
ap.add_argument('--split-x', type=int, default=845); ap.add_argument('--still-rows', type=int, default=900); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.out) != os.path.abspath(a.inp), 'OUT is IN'; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); W8 = 0.74; KS = ('mouthSmileLeft', 'mouthSmileRight')
# the gaps
tr = json.load(open(a.trace)); assert all(abs(tr['shapesLaid'].get(k, 0) - W8) < 1e-9 for k in KS), 'the trace is not of mouthSmile 0.74'
def kind(p):
    d = p.get('drawnByThatRule') or {}; n = d.get('draw')
    if n is None: return None
    if n == 'head': return 'skin' if max(d.get('parts') or [0]) == 0 else ('mouth' if 1 <= max(d['parts']) <= 5 else 'other')
    return 'mouth' if n.startswith(('teeth', 'tongue', 'gums', 'mouth')) else 'other'
at = {tuple(p['at']): p for p in tr['px']}; cols = {}
for (x, y), p in at.items():
    if x < a.split_x and kind(p) == 'mouth': cols.setdefault(x, []).append(y)
tanh = math.tan(math.radians(tr['camera']['fovDeg']) / 2); gaps = []; notRead = 0
for x in sorted(cols):
    u = at.get((x, max(cols[x]) + 1))
    if u is None or kind(u) != 'skin' or not u['drawnByThatRule'].get('pointsAtRestMm'): notRead += 1; continue
    d = u['drawnByThatRule']; mm = 2 * d['mmFromTheCamera'] * tanh / a.still_rows
    gaps.append(dict(column=x, mouthPx=len(cols[x]), restXmm=round(float(np.mean([q[0] for q in d['pointsAtRestMm']])), 2), pxMm=round(mm, 4), gapMm=round(len(cols[x]) * mm, 3)))
assert gaps, 'no gap read'; gx = np.array([g['restXmm'] for g in gaps]); gm = np.array([g['gapMm'] for g in gaps]) + a.margin_mm
D = lambda x: float(gm[np.abs(gx - x) <= 3.0].max()) if (np.abs(gx - x) <= 3.0).any() else 0.0
S = lambda x: float(np.mean([D(x + t) for t in np.arange(-1.5, 1.5001, 0.25)]))
# the rows
J, B = glbio.load(a.inp); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']; n0 = os.path.getsize(a.inp)
P = glbio.acc(J, B, p['attributes']['POSITION']).astype(float) * 1000; I = glbio.acc(J, B, p['indices']).reshape(-1, 3).astype(int)
part = glbio.acc(J, B, p['attributes']['_PART']).ravel() if '_PART' in p['attributes'] else None
reg = (np.abs(P[:, 0]) <= 30) & (P[:, 1] > -100) & (P[:, 1] < -82) & (P[:, 2] > 10) & ((part == 0) if part is not None else True)
key = {}; [key.setdefault(P[i].tobytes(), []).append(i) for i in range(len(P))]
tri = I[reg[I].all(1)]; par = np.arange(len(P))
def find(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for t in tri:
    r0 = find(t[0])
    for j in t[1:]: par[find(j)] = r0
for k2, v in key.items():
    v = [i for i in v if reg[i]]
    for j in v[1:]: par[find(j)] = find(v[0])
cand = np.where(reg)[0]; near = cand[np.argsort(np.hypot(P[cand, 0], P[cand, 1] + 96.0))[:10]]; seed = int(near[np.argmax(P[near, 2])]); rs = find(seed)
own = np.array([reg[i] and find(i) == rs for i in range(len(P))]); rows = sorted({int(j) for i in np.where(own)[0] for j in key[P[i].tobytes()]}); twinsTaken = len(rows) - int(own.sum())
sm = lambda t: (lambda u: u * u * (3 - 2 * u))(np.clip(t, 0, 1))
side = lambda x: float(sm((x + 20.0) / 4.0) * (1 - sm((x - 24.0) / 3.0))); down = lambda y: float(1 - sm((-92.0 - y) / 6.0))
step = np.zeros(len(P))
for r in rows: step[r] = S(P[r, 0]) * side(P[r, 0]) * down(P[r, 1])
ids = {k: p['targets'][tn.index(k)]['POSITION'] for k in KS}; T = {k: glbio.acc(J, B, i).astype(float) * 1000 for k, i in ids.items()}
ln = {k: np.linalg.norm(T[k], axis=1) for k in KS}; tot = ln[KS[0]] + ln[KS[1]]; share = {k: np.where(tot > 0, ln[k] / np.where(tot > 0, tot, 1), 0) for k in KS}
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4'}; written = {}; notHeld = {}; T2 = {k: v.copy() for k, v in T.items()}
for k, ai in ids.items():
    ac = J['accessors'][ai]; s = ac['sparse']; assert 'bufferView' not in ac and ac['componentType'] == 5126 and ac['type'] == 'VEC3', 'not a sparse float row'
    vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]; io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); vo = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)
    idx = np.frombuffer(bytes(B[io:io + s['count'] * np.dtype(CT[s['indices']['componentType']]).itemsize]), CT[s['indices']['componentType']]).astype(int); where = {int(r): n for n, r in enumerate(idx)}; w = 0; nh = 0
    for r in rows:
        d = step[r] * share[k][r] / W8
        if step[r] <= 0: continue
        if r not in where: nh += 1; continue
        if d <= 0: continue
        v = np.frombuffer(bytes(B[vo + where[r] * 12:vo + where[r] * 12 + 12]), '<f4').copy(); v[1] = np.float32(v[1] + d / 1000.0); B[vo + where[r] * 12:vo + where[r] * 12 + 12] = v.tobytes(); T2[k][r, 1] = float(v[1]) * 1000; w += 1
    written[k] = w; notHeld[k] = nh
    if 'min' in ac or 'max' in ac:
        full = glbio.acc(J, B, ai); ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
glbio.save(a.out, J, B)
both = lambda TT: P + W8 * (TT[KS[0]] + TT[KS[1]]); A0, A1 = both(T), both(T2); moved = A1[:, 1] - A0[:, 1]; mv = np.abs(A1 - A0).max(1); tt = np.where((mv[I] > 0).any(1))[0]
fn = lambda Q: np.cross(Q[I[tt, 1]] - Q[I[tt, 0]], Q[I[tt, 2]] - Q[I[tt, 0]]); f0, f1 = fn(A0), fn(A1); l0, l1 = np.linalg.norm(f0, axis=1), np.linalg.norm(f1, axis=1); ok = (l0 > 1e-9) & (l1 > 1e-9)
turn = np.degrees(np.arccos(np.clip((f0[ok] * f1[ok]).sum(1) / (l0[ok] * l1[ok]), -1, 1))); ratio = l1[ok] / l0[ok]
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
asked = np.array([step[r] for r in rows]); got = np.array([moved[r] for r in rows]); top = sorted([r for r in rows if P[r, 1] >= -92], key=lambda r: P[r, 0])
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/lower_lip_top_up_at_the_smiles_shapes.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, marginMm=a.margin_mm, splitX=a.split_x,
           trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace), still=tr['still'], head=tr['head'], camera=tr['camera']),
           **{'in': dict(file=os.path.basename(a.inp), sha256=sha(a.inp), bytes=n0)}, out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), holdsPart=part is not None,
           gaps=dict(columnsRead=len(gaps), columnsWithMouthPxNotRead=notRead, restXmmFromTo=[float(gx.min()), float(gx.max())], greatestGapMm=float(max(g['gapMm'] for g in gaps)), medianGapMm=float(np.median([g['gapMm'] for g in gaps])), byColumn=gaps),
           seedRow=seed, seedAtRestMm=[round(float(v), 2) for v in P[seed]], rowsTaken=len(rows), ofThemTwinsTakenWithARow=twinsTaken, rowsTakenRestMmFromTo=dict(x=[round(float(P[rows, 0].min()), 1), round(float(P[rows, 0].max()), 1)], y=[round(float(P[rows, 1].min()), 1), round(float(P[rows, 1].max()), 1)], z=[round(float(P[rows, 2].min()), 1), round(float(P[rows, 2].max()), 1)]),
           rowsWithAStep=int((asked > 0).sum()), rowsWritten=written, rowsAShapeDidNotHoldAndSoNotWritten=notHeld, largestStepAskedMm=round(float(asked.max()), 3), largestStepGotMmWithBothShapesAt074=round(float(got.max()), 3),
           rowsWhoseStepGotIsNotTheStepAskedWithin001Mm=int((np.abs(got - asked) > 0.01).sum()), largestShortfallMm=round(float((asked - got).max()), 3), rowsMovedWithBothShapesAt074=int((mv > 0).sum()), rowsMovedThatAreNotTaken=int((mv > 0).sum() - sum(1 for r in rows if mv[r] > 0)),
           trianglesThatHoldAWrittenRow=int(len(tt)), largestTurnOfATrianglesFaceDeg=round(float(turn.max()), 1) if len(turn) else None, smallestRatioOfATrianglesArea=round(float(ratio.min()), 3) if len(ratio) else None,
           topRowsEvery8th=[dict(row=int(r), restXmm=round(float(P[r, 0]), 1), restYmm=round(float(P[r, 1]), 1), stepUpMm=round(float(moved[r]), 2)) for r in top[::8]],
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print('gaps', len(gaps), 'not read', notRead, 'rest x', rep['gaps']['restXmmFromTo'], 'greatest mm', rep['gaps']['greatestGapMm'], 'median', rep['gaps']['medianGapMm'], '| seed', seed, rep['seedAtRestMm'], 'rows taken', len(rows), 'twins', twinsTaken, rep['rowsTakenRestMmFromTo'],
      '| with a step', rep['rowsWithAStep'], 'written', written, 'not held', notHeld, 'largest asked', rep['largestStepAskedMm'], 'got', rep['largestStepGotMmWithBothShapesAt074'], 'off', rep['rowsWhoseStepGotIsNotTheStepAskedWithin001Mm'], 'shortfall', rep['largestShortfallMm'],
      '| triangles', len(tt), 'turn deg', rep['largestTurnOfATrianglesFaceDeg'], 'area ratio', rep['smallestRatioOfATrianglesArea'], '| out', rep['out']['sha256'][:8], rep['out']['bytes'], 'in', rep['in']['sha256'][:8], n0)
