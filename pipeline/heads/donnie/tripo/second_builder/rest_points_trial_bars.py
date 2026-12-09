#!/usr/bin/env python3
"""rest_points_trial_bars.py: THE BARS of B4646's one trial of moved rest points (rough alone, the picture-right mouth corner
alone), read on a trial rough head file against the standing one. It changes nothing. Bars (1), (3) and (6) are read here; (2),
(4) and (5) are read on stills and gates by the readers this file names. Written and read on the standing file (red on (1))
before a point moves.

    python3 -B second_builder/rest_points_trial_bars.py --his TRIPO.glb --place cut.json --standing ROUGH.glb --json ROUGH.json
            --trial TRIAL.glb [--at 38.0,-90.6,16.2] [--within 10] [--most-move-mm 4.07] [--bytes-limit 10000000] --out r.json

THE SIX BARS as the lead wrote them (B4646):
(1) within 10 mm of the line's middle no edge of rough's skin folds over 90 degrees at rest. READ HERE: the edges counted as
    fold_at_a_place_his_and_the_heads.py counts them (skin = the first fit.linings.trianglesThatOwnTexels triangles of the head
    draw; two skin triangles sharing two places; one of them with its middle within --within mm of --at). Bar: 0.
(2) the pale line's row at or under its bar at the hold and at the smile. Reader: thin_pale_line_px_by_part.py on the trace of
    the fitted trial's still (gl, 26.3), box 858,530,893,558 at the carried hold and 850,508,890,545 at the page's closed smile;
    px of skin standing 12 Lum or more over both neighbours, both on the skin. Bar: 4 (shapes.test.mjs, 46638f817).
(3) no moved point ends farther from his file's nearest point than it began, and none moves over 4.07 mm. READ HERE on every
    point of the head draw whose rest place differs between the two files. Bars: 0 and 0.
(4) px differing by more than 8 outside the corner's box: 0 at rest, at the hold and at the smile. Reader:
    stills_px_differing_outside_a_box.py, standing against trial (gl, 26.3). Bar: 0.
(5) the mouth's rows at that corner (the hold's pits and the peak's rows of the second mouth's page) no redder than on the
    standing rough. Reader: gate_on_trial.sh's rows on the fitted trial against the standing pair's.
(6) the file's bytes inside its limit. READ HERE: the trial's bytes against --bytes-limit (no file the page loads over 10 MB).
ALSO READ HERE, what the change may touch and no more (each must be 0 but the first): the head draw's NORMAL rows that differ
on moved points; NORMAL rows that differ on points NOT moved; the head draw's triangles that differ; shape rows (every target,
every attribute) that differ; every other accessor of the file whose bytes differ. numpy, scipy, glbio.py, his_surface.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, his_surface
ap = argparse.ArgumentParser()
for k in ('his', 'place', 'standing', 'json', 'trial', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--most-move-mm', type=float, default=4.07); ap.add_argument('--bytes-limit', type=int, default=10000000); ap.add_argument('--says', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); R = a.within
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.standing), '--json is not of --standing'; n = tj['fit']['linings']['trianglesThatOwnTexels']
def head(g):
    J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); return J, B, pr
Js, Bs, ps = head(a.standing); Jt, Bt, pt = head(a.trial); rd = lambda J, B, i: np.asarray(glbio.acc(J, B, i))
Ps = rd(Js, Bs, ps['attributes']['POSITION']).astype(float) * 1000; Pt = rd(Jt, Bt, pt['attributes']['POSITION']).astype(float) * 1000; Is = rd(Js, Bs, ps['indices']).astype(int).reshape(-1, 3); It = rd(Jt, Bt, pt['indices']).astype(int).reshape(-1, 3)
assert Ps.shape == Pt.shape and len(Js['accessors']) == len(Jt['accessors']), 'the two files do not have the same rows'
def over(Pm, T):
    mid = Pm[T].mean(1); dist = np.linalg.norm(mid - at, axis=1); near = dist <= R; cand = np.nonzero(dist <= R + 15)[0]
    F = np.cross(Pm[T[:, 1]] - Pm[T[:, 0]], Pm[T[:, 2]] - Pm[T[:, 0]]); F = F / np.maximum(np.linalg.norm(F, axis=1, keepdims=True), 1e-20)
    used = np.unique(T[cand]); _, pl = np.unique(np.round(Pm[used], 4), axis=0, return_inverse=True); place = dict(zip(used.tolist(), pl.reshape(-1).tolist())); by = {}
    for t in cand:
        q = [place[int(v)] for v in T[t]]
        for k in range(3):
            e = tuple(sorted((q[k], q[(k + 1) % 3])))
            if e[0] != e[1]: by.setdefault(e, []).append(int(t))
    E = np.array([ts[:2] for ts in by.values() if len(ts) == 2 and (near[ts[0]] or near[ts[1]])]).reshape(-1, 2); f = np.degrees(np.arccos(np.clip((F[E[:, 0]] * F[E[:, 1]]).sum(1), -1, 1))) if len(E) else np.zeros(0)
    return dict(edges=int(len(E)), foldOver60=int((f > 60).sum()), foldOver90=int((f > 90).sum()), foldOver120=int((f > 120).sum()), greatestFoldDeg=round(float(f.max()), 1) if len(f) else None)
fs = over(Ps, Is[:n]); ft = over(Pt, It[:n]); b1 = dict(bar=0, standing=fs, trial=ft, met=ft['foldOver90'] <= 0)
moved = np.nonzero(np.abs(Ps - Pt).max(1) > 1e-6)[0]; Ph, Th, how = his_surface.placed(a.his, a.place); tree = cKDTree(Ph)
if len(moved):
    d0 = tree.query(Ps[moved])[0]; d1 = tree.query(Pt[moved])[0]; mv = np.linalg.norm(Pt[moved] - Ps[moved], axis=1)
    b3 = dict(pointsMoved=int(len(moved)), ofThemSkinPoints=int(np.isin(moved, np.unique(Is[:n])).sum()), endFartherFromHisNearestPoint=int((d1 > d0 + 1e-6).sum()), moveOverTheBar=int((mv > a.most_move_mm).sum()), mostMoveMmBar=a.most_move_mm, greatestMoveMm=round(float(mv.max()), 3),
              mmToHisBefore=dict(median=round(float(np.median(d0)), 2), greatest=round(float(d0.max()), 2)), mmToHisAfter=dict(median=round(float(np.median(d1)), 2), greatest=round(float(d1.max()), 2)))
else: b3 = dict(pointsMoved=0, endFartherFromHisNearestPoint=0, moveOverTheBar=0, mostMoveMmBar=a.most_move_mm)
b3['met'] = b3['endFartherFromHisNearestPoint'] == 0 and b3['moveOverTheBar'] == 0
by = os.path.getsize(a.trial); b6 = dict(bytes=by, standingBytes=os.path.getsize(a.standing), limit=a.bytes_limit, met=by <= a.bytes_limit)
Ns = rd(Js, Bs, ps['attributes']['NORMAL']).astype(float); Nt = rd(Jt, Bt, pt['attributes']['NORMAL']).astype(float); nd = np.nonzero(np.abs(Ns - Nt).max(1) > 1e-6)[0]; own = {ps['attributes']['POSITION'], ps['attributes']['NORMAL'], ps['indices']}
shp = sum(int((np.abs(rd(Js, Bs, i).astype(float) - rd(Jt, Bt, j).astype(float)).reshape(len(Ps), -1).max(1) > 0).sum()) for ts, tt in zip(ps.get('targets', []), pt.get('targets', [])) for (k, i), (k2, j) in zip(sorted(ts.items()), sorted(tt.items())))
tg = {i for t in ps.get('targets', []) for i in t.values()}; other = sum(1 for i in range(len(Js['accessors'])) if i not in own and i not in tg and 'bufferView' in Js['accessors'][i] and rd(Js, Bs, i).tobytes() != rd(Jt, Bt, i).tobytes())
kept = dict(normalRowsThatDifferOnMovedPoints=int(np.isin(nd, moved).sum()), normalRowsThatDifferOnPointsNotMoved=int((~np.isin(nd, moved)).sum()), headTrianglesThatDiffer=int((Is != It).any(1).sum()), shapes=len(ps.get('targets', [])), shapeRowsThatDiffer=shp, otherAccessorsWhoseBytesDiffer=other)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/rest_points_trial_bars.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, atMm=at.tolist(), withinMm=R, his=how,
           standing=dict(file=os.path.basename(a.standing), sha256=sha(a.standing)), trial=dict(file=os.path.basename(a.trial), sha256=sha(a.trial)), bar1_noEdgeFoldingOver90AtRest=b1, bar3_movedPointsAgainstHisSurface=b3, bar6_bytes=b6,
           bars2_4_5='read on stills and gates by the readers named in how', whatTheChangeTouched=kept, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print('(1)', 'standing', fs['foldOver90'], 'trial', ft, 'MET' if b1['met'] else 'RED'); print('(3)', {k: v for k, v in b3.items() if k != 'met'}, 'MET' if b3['met'] else 'RED'); print('(6)', b6['bytes'], 'of', b6['limit'], 'MET' if b6['met'] else 'RED'); print('touched', kept)
