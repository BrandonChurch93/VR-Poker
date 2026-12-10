#!/usr/bin/env python3
"""shape_normals_off_by_point_between_two_heads.py --a NAME=HEAD.glb --b NAME=HEAD.glb --reading R.json --tier film --face laughPeak --says WORDS --out O.json
A READER by files. shape_normals.py says, for a face, how far the normal the page shades each skin point with stands off the
moved surface's (its `off`, degrees), as counts and a mean. This says the same `off` POINT BY POINT on two heads that have the
same points (the same sum, line for line, as shape_normals.py; the face's shapes are taken from that tool's own reading
R.json, tiers.TIER.faces.FACE.shapes), and lists every point whose off differs between the two by 0.05 degrees or more: its
number, its place at rest (mm), how far each head moves it under the face, the off on each, the turn of the surface on each.
Also: the mean in the box and in all on each (to be set against R.json's), and how many of the face's points differ in
POSITION under the face and in the shaded normal. It changes nothing and judges nothing."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--reading', required=True)
ap.add_argument('--tier', default='film'); ap.add_argument('--face', default='laughPeak'); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
git = lambda *c: subprocess.run(('git', '-C', H) + c, capture_output=True, text=True).stdout.strip()
sh = json.load(open(a.reading))['tiers'][a.tier]['faces'][a.face]['shapes']; x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def read(path):
    J, B = glbio.load(path); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
    tj = path[:-4] + '.json'; own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else len(T); TS = T[:own]
    skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
    N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); mm = P0 * 1000
    inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
    P1 = P0.copy(); dN = np.zeros_like(N0)
    for s, w in sh.items():
        if s not in names or not w: continue
        t = pr['targets'][names.index(s)]; P1 += w * glbio.acc(J, B, t['POSITION']).astype(float)
        if 'NORMAL' in t: dN += w * glbio.acc(J, B, t['NORMAL']).astype(float)
    shaded = N0 + dN; shaded /= np.linalg.norm(shaded, axis=1, keepdims=True); n1 = glbedit.normals(P1, TS)
    ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    off = ang(shaded, wanted); turn = ang(n0, n1); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05)
    return dict(sha=hashlib.sha256(open(path, 'rb').read()).hexdigest(), P0=P0, P1=P1, shaded=shaded, off=off, turn=turn, moved=moved, inbox=inbox, own=int(own), skin=skin)
an, apath = a.a.split('=', 1); bn, bpath = a.b.split('=', 1); A = read(apath); Bh = read(bpath)
if len(A['P0']) != len(Bh['P0']): sys.exit('the two heads have not the same count of points')
d = Bh['off'] - A['off']; either = A['moved'] | Bh['moved']; ch = np.where(either & (np.abs(d) >= 0.05))[0]; mm = A['P0'] * 1000
mean = lambda X, sel: round(float(X['off'][X['moved'] & sel].mean()), 2); allp = np.ones(len(mm), bool)
rows = [dict(point=int(i), atRestMm=[round(float(v), 2) for v in mm[i]], inTheBox=bool(A['inbox'][i]), **{'movedMmOn_' + n: round(float(np.linalg.norm(X['P1'][i] - X['P0'][i]) * 1000), 3) for n, X in ((an, A), (bn, Bh))},
             **{'offDegOn_' + n: round(float(X['off'][i]), 2) for n, X in ((an, A), (bn, Bh))}, bLessADeg=round(float(d[i]), 2), **{'turnDegOn_' + n: round(float(X['turn'][i]), 2) for n, X in ((an, A), (bn, Bh))}) for i in ch[np.argsort(-np.abs(d[ch]))]]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normals_off_by_point_between_two_heads.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
           tier=a.tier, face=a.face, shapes=sh, boxMm=[x0, y0, x1, y1], heads={an: dict(file=apath, sha256=A['sha']), bn: dict(file=bpath, sha256=Bh['sha'])}, points=int(len(mm)),
           pointsTheFaceMoves={an: dict(all=int(A['moved'].sum()), inTheBox=int((A['moved'] & A['inbox']).sum())), bn: dict(all=int(Bh['moved'].sum()), inTheBox=int((Bh['moved'] & Bh['inbox']).sum()))},
           meanOffDeg={an: dict(all=mean(A, allp), inTheBox=mean(A, A['inbox'])), bn: dict(all=mean(Bh, allp), inTheBox=mean(Bh, Bh['inbox']))},
           sumOfOffDegInTheBox={an: round(float(A['off'][A['moved'] & A['inbox']].sum()), 2), bn: round(float(Bh['off'][Bh['moved'] & Bh['inbox']].sum()), 2)},
           pointsWhosePlaceUnderTheFaceDiffersBy0_001MmOrMore=int((np.linalg.norm(A['P1'] - Bh['P1'], axis=1) * 1000 >= 0.001).sum()), pointsWhoseShadedNormalDiffersBy0_01DegOrMore=int((ang(A['shaded'], Bh['shaded']) >= 0.01).sum()),
           pointsWhoseOffDiffersBy0_05DegOrMore=dict(all=int(len(ch)), inTheBox=int(A['inbox'][ch].sum()), sumOfBLessADegInTheBox=round(float(d[ch][A['inbox'][ch]].sum()), 2), rows=rows))
json.dump(out, open(a.out, 'w'), indent=1)
print('points', len(mm), '; face moves', json.dumps(out['pointsTheFaceMoves']), '; mean off', json.dumps(out['meanOffDeg']))
print('place under the face differs at', out['pointsWhosePlaceUnderTheFaceDiffersBy0_001MmOrMore'], 'points; shaded normal differs at', out['pointsWhoseShadedNormalDiffersBy0_01DegOrMore'], '; off differs by 0.05 deg or more at', len(ch), '(in the box', int(A['inbox'][ch].sum()), ', sum b less a', out['pointsWhoseOffDiffersBy0_05DegOrMore']['sumOfBLessADegInTheBox'], 'deg)')
for r in rows[:16]: print('  point %5d at %s  off %s %6.2f  %s %6.2f  b-a %+6.2f  turn %5.2f %5.2f' % (r['point'], r['atRestMm'], an, r['offDegOn_' + an], bn, r['offDegOn_' + bn], r['bLessADeg'], r['turnDegOn_' + an], r['turnDegOn_' + bn]))
