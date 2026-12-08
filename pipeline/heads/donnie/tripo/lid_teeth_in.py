"""lid_teeth_in.py: the teeth of the lower lid's edge across the ball are set back behind the ball at the file's rest (numpy; no render).

    python3 lid_teeth_in.py --glb donnie-head.film.glb --out OUT.glb --report R.json [--sides R,L] [--bar-mm 0.5] [--clear-mm 0.3]
                            [--over-mm 0.2] [--rounds 6] [--step-mm 0.1] [--window-mm 5.4]

What it reads, as lid_teeth.py does: straight from the front, the balls at rest, the head at the file's rest, every column of each ball's box:
the lower edge (the lowest place of the ball in a column), its median over --window-mm and the TOOTH (places above that median where skin
stands in front of the ball), for the eyes of --sides whose lower edge steps --bar-mm or more.
What it writes: each point of a skin triangle nearest at a tooth's place that itself stands more than --over-mm above the median edge of its
column and in front of the ball goes back (-z) at rest to --clear-mm behind the ball's front at its place; then it reads again, up to
--rounds times. So that a shut eye stays shut, the same point's move in that side's eyeBlink shape gets the same length forward (+z): at
eyeBlink 1 the point stands where it stood. Points of the mouth's inside (_PART 1 to 5) and of the hair (6) are not moved. No normal, no
colour, no triangle, no other shape and no other draw is written.
The report says per round and eye the edge's greatest step, the tooth's places and the points set back with how far; and at the end the
ball's places seen at eyeBlink 1 before and after (both eyes), the edge at rest after, what each shape's most move was and is, and what
every other shape changed (0).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er
from lid_clear import raster
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True); ap.add_argument('--sides', default='R,L')
for k, d in (('bar-mm', 0.5), ('clear-mm', 0.3), ('over-mm', 0.2), ('step-mm', 0.1), ('window-mm', 5.4)): ap.add_argument('--' + k, type=float, default=d)
ap.add_argument('--rounds', type=int, default=6); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); step = a.step_mm / 1000.0; half = int(round(a.window_mm / a.step_mm / 2)); skip = int(round(1.5 / a.step_mm))
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64).copy(); S = np.asarray(m['S'], np.float64).copy(); P0, S0 = P.copy(), S.copy()
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
M = er.load(a.glb); off = M['head']['P'][0] - P0[0]; I = M['head']['I']; E = {s: er.eye(M, s, step, whole=True) for s in ('L', 'R')}; BL = {'L': 'eyeBlinkLeft', 'R': 'eyeBlinkRight'}
def read(side, Q):
    e = E[side]; x0, x1, y0, y1 = e['box']; zh, tid = raster(Q, I, x0, x1, y0, y1, step); vis = (e['ze'] > -1e8) & (e['ze'] >= zh - 1e-4); return e, zh, tid, vis
def edge(side, Q):
    e, zh, tid, vis = read(side, Q); cols = np.where(vis.sum(0) >= 3)[0]; lo = np.array([np.where(vis[:, c])[0].min() for c in cols])
    med = np.array([np.median(lo[max(0, i - half):i + half + 1]) for i in range(len(lo))]); d = (lo - med) * a.step_mm; d[:skip] = 0; d[-skip:] = 0; tooth = np.zeros_like(vis)
    for i, c in enumerate(cols[skip:-skip]):
        j = i + skip; r0, r1 = int(np.ceil(med[j])), int(lo[j])
        if r1 > r0: tooth[r0:r1, c] = True
    tooth &= ~vis & (e['ze'] > -1e8); k = int(np.argmax(np.abs(d)))
    return dict(e=e, zh=zh, tid=tid, cols=cols, med=med, tooth=tooth, step=float(abs(d[k])), at=round((e['box'][0] + (cols[k] + 0.5) * step - e['ecx']) * 1000, 1))
seen = lambda Q: {s: int(read(s, Q)[3].sum()) for s in ('L', 'R')}
blink = lambda: P + off + S[names.index('eyeBlinkLeft')] + S[names.index('eyeBlinkRight')]
out = dict(tool='pipeline/heads/donnie/tripo/lid_teeth_in.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), barMm=a.bar_mm, clearMm=a.clear_mm, overMm=a.over_mm, stepMm=a.step_mm, windowMm=a.window_mm,
           ballsPlacesSeenAtEyeBlink1Before=seen(blink()), rounds=[], pointsSetBack={})
for rnd in range(a.rounds + 1):
    row = {}; moved = False
    for side in a.sides.split(','):
        r = edge(side, P + off); row[side] = dict(lowerEdgesGreatestStepMm=round(r['step'], 2), atMmFromTheBallsMiddle=r['at'], toothPlaces=int(r['tooth'].sum()))
        if r['step'] < a.bar_mm or rnd == a.rounds: continue
        e = r['e']; x0, x1, y0, y1 = e['box']; t = np.unique(r['tid'][r['tooth']]); t = t[t >= 0]; col_of = {int(c): i for i, c in enumerate(r['cols'])}; n = 0
        for p in sorted({int(q) for q in I[t].ravel()}):
            if 1 <= part[p] <= 6: continue
            q = P[p] + off; cx = int((q[0] - x0) / step); cy = int((q[1] - y0) / step)
            if cx not in col_of or not (0 <= cy < e['ze'].shape[0]) or e['ze'][cy, cx] < -1e8: continue
            if (cy - r['med'][col_of[cx]]) * a.step_mm <= a.over_mm or q[2] <= e['ze'][cy, cx]: continue
            back = q[2] - (e['ze'][cy, cx] - a.clear_mm / 1000.0); P[p, 2] -= back; S[names.index(BL[side])][p, 2] += back; n += 1; moved = True
            out['pointsSetBack'].setdefault(side, {}); out['pointsSetBack'][side][str(p)] = round(out['pointsSetBack'][side].get(str(p), 0) + back * 1000, 3)
        row[side]['pointsSetBack'] = n
    out['rounds'].append(row)
    if not moved: break
m2 = dict(m); m2['P'] = P.astype(np.asarray(m['P']).dtype); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); P3 = np.asarray(m3['P'], np.float64); P, S = P3.copy(), S3.copy()
out.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), ballsPlacesSeenAtEyeBlink1After=seen(blink()), pointsAtRestMoved=int((np.abs(P3 - P0).max(1) > 1e-7).sum()), mostAPointAtRestMovedMm=round(float(np.abs(P3 - P0).max()) * 1000, 3), shapes={})
for i, nm in enumerate(names):
    d = np.linalg.norm(S3[i] - S0[i], axis=1)
    if d.max() > 1e-7: out['shapes'][nm] = dict(pointsWhoseMoveChanged=int((d > 1e-7).sum()), mostAPointsMoveChangedMm=round(float(d.max()) * 1000, 3), mostMoveMmBefore=round(float(np.linalg.norm(S0[i], axis=1).max()) * 1000, 3), mostMoveMmAfter=round(float(np.linalg.norm(S3[i], axis=1).max()) * 1000, 3))
out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))
