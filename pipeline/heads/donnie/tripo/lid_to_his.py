"""lid_to_his.py: where a tier's lower lid stands higher across the ball than his file's own lower lid, its points go back behind the ball
at the file's rest, so the lid's edge comes down to his (numpy; no render).

    python3 lid_to_his.py --glb TIER.glb --his donnie_head_tripo_5b6fceb5.glb --place cut.json --out OUT.glb --report R.json
                          [--over-mm 0.3] [--clear-mm 0.3] [--rounds 6] [--step-mm 0.1] [--from-mm -13] [--to-mm 13] [--under-mm 3.5]
                          [--line surface|painted --kinds donnie.kinds.tri.npz --smooth-mm 2.5]

--line painted: HIS lower edge is not where the tier's ball comes out of his surface (the default, which is not his lid's line: his eye is
paint, and the tier's ball stands partly in front of skin he painted as lid) but the lower end of his painted eye, the kind 5 triangles of
--kinds, read in every column and taken as --median-share of its median over --smooth-mm and the rest of the reading itself (his paint
has notches of its own, 0.7 mm at eyeball_R +4.5 mm on film: a rim laid into the notch whole reads a step of 0.6 mm of its own, a rim
laid on the median stands 0.7 mm from his paint there; a share between the two can read under 0.5 mm on both).
--how nearest (with --line painted): a point standing more than --over-mm above his painted line in its column goes to the NEAREST place
of that line, sideways too, no farther sideways than --reach-mm, and there to --clear-mm behind the ball's
front (a negative --clear-mm leaves it that far in front of the ball, so the lid's edge is read at the point itself). A tooth of the
tier's rim so lands on the notch his own paint has beside it, not on a line drawn through his notch. --below-mm: the point lands that
far under the line (the edge between two points that lie on a line bending downward stands above that line between them).
--carry-behind-mm R (0 = off): the lid has an inside: points behind the ball's front, each right behind a rim point. Left where they were
when their rim point goes down, the triangle between them stands up over the new rim from a camera that is not straight in front (read on
rough from the seat at 17 degrees: 1 px of it over the ball). With R, such a point within R mm across (x, y) of a moved rim point it
shares a triangle with takes that rim point's move, at rest and back in the blink: with --carry-behind-how across (the default) its move
across (x, y) alone, so the lid's inside keeps its depth and its sheet is not sheared backward; with whole, the move in z too (read on
rough: that turned 5 more triangles of the inside over at eyeBlink 1). --carry-from-mm (0.3): only a rim point that itself moved that
far across carries its inner point (carrying behind a rim point that moved 0.14 mm turned two inner triangles of 0.03 mm2 over on rough).

What it reads, as lid_teeth.py does: straight from the front, the balls at rest, the head at the file's rest, every column of each ball's
box at --step-mm. A column's lower edge is the lowest place where the ball is the nearest surface: once against the tier's skin, once
against his file's surface placed in the head's frame (his_surface.py). Only columns from --from-mm to --to-mm of the ball's middle count.
What it writes: a point of the head's skin (_PART 0 alone; the mouth's inside 1 to 5 and the hair 6 are not touched) that lies --under-mm or more under the
ball's middle (so the eye's corners, where the two lids meet, are left as they are), in front of the ball, and more than --over-mm above HIS lower edge in its column is moved at rest: with --how back it goes
back (-z) to --clear-mm behind the ball's front at its own place; with --how down (the default) it goes straight down (-y) to his lower
edge in its column and there to --clear-mm behind the ball's front, so the skin below it meets the ball at his line. It then reads again,
up to --rounds times. So that a shut eye stays shut, the same point's move in that side's eyeBlink shape gets the opposite of the rest's
move: at eyeBlink 1 the point stands where it stood. No normal, no colour, no
triangle, no other shape and no other draw is written.
The report says per round and eye: how far the tier's lower edge stands above his at most and where, the median, the columns standing
0.5 mm or more above his, the edge's own greatest step (lid_teeth.py's reading, window 5.4 mm), and the points set back; then the ball's
places seen at eyeBlink 1 before and after, every point set back with its length, and what each written shape's most move was and is.
What it does not say: what a still from the seat shows (lid_edge.py reads that), or how the eye looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er, his_surface
from lid_clear import raster
ap = argparse.ArgumentParser()
for k in ('glb', 'his', 'place', 'out', 'report'): ap.add_argument('--' + k, required=True)
for k, d in (('over-mm', 0.3), ('clear-mm', 0.3), ('step-mm', 0.1), ('from-mm', -13.0), ('to-mm', 13.0), ('under-mm', 3.5)): ap.add_argument('--' + k, type=float, default=d)
ap.add_argument('--rounds', type=int, default=6); ap.add_argument('--how', default='down', choices=['down', 'back', 'nearest']); ap.add_argument('--line', default='surface', choices=['surface', 'painted']); ap.add_argument('--kinds', default=''); ap.add_argument('--smooth-mm', type=float, default=2.5); ap.add_argument('--reach-mm', type=float, default=1.5); ap.add_argument('--below-mm', type=float, default=0.0); ap.add_argument('--carry-behind-mm', type=float, default=0.0); ap.add_argument('--carry-from-mm', type=float, default=0.3); ap.add_argument('--carry-behind-how', default='across', choices=['across', 'whole']); ap.add_argument('--median-share', type=float, default=1.0); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); step = a.step_mm / 1000.0; half = 27; skip = 15
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64).copy(); S = np.asarray(m['S'], np.float64).copy(); P0, S0 = P.copy(), S.copy()
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
M = er.load(a.glb); off = M['head']['P'][0] - P0[0]; I = M['head']['I']; E = {s: er.eye(M, s, step, whole=True) for s in ('L', 'R')}; BL = {'L': 'eyeBlinkLeft', 'R': 'eyeBlinkRight'}
Pm, Th, how = his_surface.placed(a.his, a.place); Qh = Pm / 1000.0 + off
lo3 = np.array([min(M['eyeball_' + s]['P'][:, i].min() for s in 'LR') for i in range(3)]) - 0.03; hi3 = np.array([max(M['eyeball_' + s]['P'][:, i].max() for s in 'LR') for i in range(3)]) + 0.03; near = ((Qh >= lo3) & (Qh <= hi3)).all(1); Ih = Th[near[Th].any(1)]
def lows(side, Q, Iq):
    e = E[side]; x0, x1, y0, y1 = e['box']; zh, _ = raster(Q, Iq, x0, x1, y0, y1, step); vis = (e['ze'] > -1e8) & (e['ze'] >= zh - 1e-4)
    return {int(c): int(np.where(vis[:, c])[0].min()) for c in np.where(vis.sum(0) >= 3)[0]}, vis
HIS = {s: lows(s, Qh, Ih)[0] for s in ('L', 'R')}; RAW = {}
if a.line == 'painted':
    # his lid's line is where his PAINTED eye ends (kind 5 of the kinds tripo_cut.py cut him by), not where the tier's ball comes out of his surface
    kind = np.load(a.kinds)['kind']; assert len(kind) == len(Th), 'the kinds are not of his file'; Te = Th[kind == 5]
    for s_ in ('L', 'R'):
        e = E[s_]; x0, x1, y0, y1 = e['box']; tri = Qh[Te]; tri = tri[(np.abs(tri[:, :, 0] - e['ecx']) < 0.02).all(1)]
        pts = np.concatenate([tri[:, i] * (1 - t) + tri[:, j] * t for i, j in ((0, 1), (1, 2), (2, 0)) for t in np.linspace(0, 1, 9)]); cols = sorted(HIS[s_]); raw = {}
        for c in cols:
            sel = np.abs(pts[:, 0] - (x0 + (c + 0.5) * step)) < 0.00015
            if sel.any(): raw[c] = float(pts[sel, 1].min())
        ks = sorted(raw); v = np.array([raw[c] for c in ks]); h = int(round(a.smooth_mm / a.step_mm / 2)); v = (1 - a.median_share) * v + a.median_share * np.array([np.median(v[max(0, i - h):i + h + 1]) for i in range(len(v))])
        HIS[s_] = {c: int((y - y0) / step) for c, y in zip(ks, v)}; RAW[s_] = HIS[s_]
def read(side):
    e = E[side]; x0 = e['box'][0]; lo, _ = lows(side, P + off, I); xmm = lambda c: (x0 + (c + 0.5) * step - e['ecx']) * 1000
    cs = [c for c in sorted(lo) if c in HIS[side] and a.from_mm <= xmm(c) <= a.to_mm]; d = np.array([(lo[c] - HIS[side][c]) * a.step_mm for c in cs]); k = int(np.argmax(d))
    v = np.array([lo[c] for c in sorted(lo)]); med = np.array([np.median(v[max(0, i - half):i + half + 1]) for i in range(len(v))]); st = np.abs(v - med) * a.step_mm; st[:skip] = 0; st[-skip:] = 0
    return dict(standsAboveHisAtMostMm=round(float(d[k]), 2), atMmFromTheBallsMiddle=round(xmm(cs[k]), 1), medianAboveHisMm=round(float(np.median(d)), 2), columnsHalfAMmOrMoreAboveHis=int((d >= 0.5).sum()), columnsRead=len(cs), edgesOwnGreatestStepMm=round(float(st.max()), 2))
def seen(Q): return {s: int(lows(s, Q, I)[1].sum()) for s in ('L', 'R')}
blink = lambda: P + off + S[names.index('eyeBlinkLeft')] + S[names.index('eyeBlinkRight')]
out = dict(tool='pipeline/heads/donnie/tripo/lid_to_his.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), his=how, overMm=a.over_mm, belowMm=a.below_mm, reachMm=a.reach_mm, clearMm=a.clear_mm, stepMm=a.step_mm, columnsFromToMm=[a.from_mm, a.to_mm], underTheBallsMiddleByAtLeastMm=a.under_mm, hisLine=('the lower end of his painted eye (kind 5 of %s), %.2f of its median over %.1f mm and the rest the reading itself' % (os.path.basename(a.kinds), a.median_share, a.smooth_mm)) if a.line == 'painted' else 'where the tier\'s ball comes out of his surface',
           ballsPlacesSeenAtEyeBlink1Before=seen(blink()), rounds=[], pointsSetBack={}, how=a.how, pointsSetBackSays='each moved point with its rest move in mm [x, y, z]')
for rnd in range(a.rounds + 1):
    row = {}; moved = 0
    for side in ('L', 'R'):
        row[side] = read(side)
        if rnd == a.rounds: continue
        e = E[side]; x0, x1, y0, y1 = e['box']; n = 0
        for p in np.nonzero(part == 0)[0]:
            q = P[p] + off
            if not (x0 <= q[0] < x1 and y0 <= q[1] < e['ecy'] - a.under_mm / 1000.0): continue
            cx = int((q[0] - x0) / step); cy = int((q[1] - y0) / step); xm = (q[0] - e['ecx']) * 1000
            if cx not in HIS[side] or not (a.from_mm <= xm <= a.to_mm) or e['ze'][cy, cx] < -1e8 or q[2] <= e['ze'][cy, cx]: continue
            if (cy - HIS[side][cx]) * a.step_mm <= a.over_mm: continue
            if a.how == 'nearest':
                c2, y2 = min(((c, y) for c, y in RAW[side].items() if abs(c - cx) * a.step_mm <= a.reach_mm and e['ze'][y, c] > -1e8), key=lambda t: (t[0] - cx) ** 2 + (t[1] - cy) ** 2)
                y2 -= int(round(a.below_mm / a.step_mm))
                if e['ze'][y2, c2] < -1e8: continue
                d = np.array([(x0 + (c2 + 0.5) * step) - q[0], (y0 + (y2 + 0.5) * step) - q[1], (e['ze'][y2, c2] - a.clear_mm / 1000.0) - q[2]])
                if np.abs(d).max() < 1e-6: continue
            else: ty = HIS[side][cx] if a.how == 'down' else cy; d = np.array([0.0, (y0 + (ty + 0.5) * step) - q[1] if a.how == 'down' else 0.0, (e['ze'][ty, cx] - a.clear_mm / 1000.0) - q[2]])
            P[p] += d; S[names.index(BL[side])][p] -= d; n += 1; out['pointsSetBack'].setdefault(side, {}); was = np.array(out['pointsSetBack'][side].get(str(int(p)), [0, 0, 0])); out['pointsSetBack'][side][str(int(p))] = [round(float(v), 3) for v in was + d * 1000]
        row[side]['pointsSetBack'] = n; moved += n
    out['rounds'].append(row)
    if not moved: break
if a.carry_behind_mm > 0:
    # the lid's inner points: behind the ball's front, sharing a triangle with a rim point that moved, within --carry-behind-mm of it across (x, y)
    Tm = np.asarray(m['T']).reshape(-1, 3); D = P - P0; mv = np.nonzero(np.abs(D).max(1) > 1e-7)[0]; out['pointsCarriedWithTheirRimPoint'] = {}
    for side in ('L', 'R'):
        e = E[side]; x0, x1, y0, y1 = e['box']
        for p in mv:
            if not (x0 <= P0[p][0] + off[0] < x1): continue
            if np.linalg.norm(D[p][:2]) * 1000 < a.carry_from_mm: continue
            for q_ in np.unique(Tm[(Tm == p).any(1)]):
                if q_ in mv or part[q_] != 0 or np.abs(P[q_] - P0[q_]).max() > 1e-7: continue
                q = P0[q_] + off; cx = int((q[0] - x0) / step); cy = int((q[1] - y0) / step)
                if not (0 <= cy < e['ze'].shape[0] and 0 <= cx < e['ze'].shape[1]) or e['ze'][cy, cx] < -1e8 or q[2] > e['ze'][cy, cx]: continue
                if np.linalg.norm((P0[q_] - P0[p])[:2]) * 1000 > a.carry_behind_mm: continue
                dq = D[p] * (np.array([1.0, 1.0, 0.0]) if a.carry_behind_how == 'across' else 1.0); P[q_] += dq; S[names.index(BL[side])][q_] -= dq; out['pointsCarriedWithTheirRimPoint'].setdefault(side, {})[str(int(q_))] = dict(rimPoint=int(p), moveMm=[round(float(v), 3) for v in dq * 1000])
    out['carryBehindMm'] = a.carry_behind_mm; out['carryFromMm'] = a.carry_from_mm; out['carryBehindHow'] = a.carry_behind_how; out['pointsCarriedSays'] = "a point of the lid's inside (behind the ball's front at the file's rest) that shares a triangle with a moved rim point and stands within carryBehindMm of it across takes that rim point's move, at rest and back in the blink"
m2 = dict(m); m2['P'] = P.astype(np.asarray(m['P']).dtype); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); P3 = np.asarray(m3['P'], np.float64); P, S = P3.copy(), S3.copy()
out.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), afterAsWritten={s: read(s) for s in ('L', 'R')}, ballsPlacesSeenAtEyeBlink1After=seen(blink()), pointsAtRestMoved=int((np.abs(P3 - P0).max(1) > 1e-7).sum()), mostAPointAtRestMovedMm=round(float(np.abs(P3 - P0).max()) * 1000, 3), shapes={})
for i, nm in enumerate(names):
    d = np.linalg.norm(S3[i] - S0[i], axis=1)
    if d.max() > 1e-7: out['shapes'][nm] = dict(pointsWhoseMoveChanged=int((d > 1e-7).sum()), mostAPointsMoveChangedMm=round(float(d.max()) * 1000, 3), mostMoveMmBefore=round(float(np.linalg.norm(S0[i], axis=1).max()) * 1000, 3), mostMoveMmAfter=round(float(np.linalg.norm(S3[i], axis=1).max()) * 1000, 3))
out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))
