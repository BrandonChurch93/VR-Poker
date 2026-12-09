#!/usr/bin/env python3
"""upper_lips_step_at_mouth_lower_down_carried_from_film_to_rough.py: a TRIAL TOOL; it lands nothing and never writes IN, FILM or
FILM-BEFORE. It writes a trial ROUGH head file in which the upper lip takes, under mouthLowerDownLeft and mouthLowerDownRight,
the y step that three steps on the FILM file alone laid there (u2, v2, w7: 52097c355, 92beef09e, 47ee8bddd, each with the rough
unchanged). It changes ONE thing: the y of POSITION of those two shapes at points of the draw `head` on the upper side. No rest
point, no normal, no x or z move, no other shape, no other draw, no picture changes.

    python3 -B second_builder/upper_lips_step_at_mouth_lower_down_carried_from_film_to_rough.py --in RAW.rough.glb
            --film RAW.film.glb --film-before FILM_BEFORE_THE_THREE_STEPS.glb --out TRIAL.rough.glb
            [--right-full 22] [--right-none 27] [--reach 3.0] --report r.json

In the head's own frame, mm: x to his left (picture right), y up, z forward. THE STEP of a shape K: K's y move in FILM less K's y
move in FILM-BEFORE, point by point (the two films must hold the same points at the same rest places, and differ in nothing but
the y of these two shapes; the tool stops if not). THE PLACE: points of the draw `head` with rest |x| under 45, y from -100 to
-68 and z over 0. LOWER SIDE: a point of the place that jawOpen at 1 moves down by more than half of the largest such move among
the place's points with |x| under 30 and y from -100 to -78; else UPPER SIDE (lip_profile.py's rule), on each file by its own
jawOpen. For each K and each upper-side point v of IN: s = the mean, by one over the distance, of K's step at the three
upper-side points of FILM nearest v's rest place (v is left as it is when the nearest stands farther than --reach); w = 1 where
v's rest x is at most --right-full, falling smoothly to 0 at --right-none (so no row at rest x of --right-none or over is
written: the slit's end, B4871 (4)); v's y move of K becomes its own + c w s where |c w s| is over 0.0001 mm. THE CAP c, from 0 to
1, one for both shapes at a point: with --face (the laugh's peak), FILM's FOOT LINE at x is the lowest y in the face among FILM's
upper-side points with rest |x' - x| under 2 mm, read each mm and joined by straight lines; where the two shapes' steps together
would carry v, in the face, under that line, c is the part of them that carries it to the line and no farther (0 when v stands
at or under the line already; 1 where the steps together go up). Without --face c is 1. The two shapes' sparse
lists alone are written again; every other bufferView's bytes are carried as they were. The report says the rows written, the
most a row moves down and up, the film's step rows the upper side does not hold, and that everything else reads back the same."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--film', required=True); ap.add_argument('--film-before', required=True); ap.add_argument('--out', required=True); ap.add_argument('--right-full', type=float, default=22.0); ap.add_argument('--right-none', type=float, default=27.0); ap.add_argument('--reach', type=float, default=3.0); ap.add_argument('--face', default=''); ap.add_argument('--report', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); assert os.path.abspath(a.out) not in [os.path.abspath(x) for x in (a.inp, a.film, a.film_before)]; KS = ['mouthLowerDownLeft', 'mouthLowerDownRight']
def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    P = glbio.acc(J, B, p['attributes']['POSITION']).astype(float) * 1000; T = {k: glbio.acc(J, B, p['targets'][tn.index(k)]['POSITION']).astype(float) * 1000 for k in tn}
    place = (np.abs(P[:, 0]) < 45) & (P[:, 1] > -100) & (P[:, 1] < -68) & (P[:, 2] > 0); core = place & (np.abs(P[:, 0]) < 30) & (P[:, 1] < -78); upper = place & ~(T['jawOpen'][:, 1] < 0.5 * T['jawOpen'][core, 1].min())
    return J, B, p, tn, P, T, upper
J, B, p, tn, P, T, up = head(a.inp); _, _, _, _, Pf, Tf, upf = head(a.film); _, _, _, _, Pb, Tb, _ = head(a.film_before); B = bytearray(B)
assert Pf.shape == Pb.shape and (Pf == Pb).all(), 'the two films do not hold the same rest points'; assert [k for k in Tf if not (Tf[k] == Tb[k]).all()] in ([], KS[:1], KS[1:], KS), 'the two films differ in another shape'
step = {K: Tf[K] - Tb[K] for K in KS}; assert all((step[K][:, [0, 2]] == 0).all() for K in KS), 'the two films differ in x or z'
ss = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1)); w = 1 - ss((P[:, 0] - a.right_full) / (a.right_none - a.right_full)); vs = np.where(up & (w > 0))[0]; fu = np.where(upf)[0]
d3, j3 = cKDTree(Pf[fu]).query(P[vs], k=3); wt = 1 / np.maximum(d3, 1e-6); wt /= wt.sum(1)[:, None]; near = d3[:, 0] <= a.reach
raw = {K: w[vs] * (step[K][fu, 1][j3] * wt).sum(1) * near for K in KS}; cap = np.ones(len(vs)); capped = 0; foot = None
if a.face:
    face = json.loads(a.face); Qf = Pf + sum(face[k] * Tf[k] for k in face if k in Tf); Q = P + sum(face[k] * T[k] for k in face if k in T); gx = np.arange(-44.0, 45.0, 1.0)
    gy = np.array([Qf[upf & (np.abs(Pf[:, 0] - x) < 2), 1].min() if (upf & (np.abs(Pf[:, 0] - x) < 2)).any() else np.nan for x in gx]); ok = ~np.isnan(gy); line = np.interp(P[vs, 0], gx[ok], gy[ok])
    tot = sum(face.get(K, 0.0) * raw[K] for K in KS); room = Q[vs, 1] - line; down = tot < -1e-9; cap[down] = np.clip(room[down] / -tot[down], 0, 1); capped = int((cap < 1).sum()); foot = {str(int(x)): round(float(y), 2) for x, y in zip(gx[ok][::6], gy[ok][::6])}
before = {i: glbio.acc(J, bytes(B), i).copy() for i in range(len(J['accessors']))}; views = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in J['bufferViews']]; users = {}; rep_k = {}
for i, ac in enumerate(J['accessors']):
    for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): users.setdefault(bv, set()).add(i)
for K in KS:
    ai = p['targets'][tn.index(K)]['POSITION']; ac = J['accessors'][ai]; s = ac['sparse']; assert 'bufferView' not in ac and ac['componentType'] == 5126 and ac['type'] == 'VEC3', K + ' is not a sparse float list'
    assert users[s['indices']['bufferView']] == {ai} and users[s['values']['bufferView']] == {ai} and not s['indices'].get('byteOffset', 0) and not s['values'].get('byteOffset', 0), K + ': its sparse views are shared'
    own = before[ai].astype(np.float32).copy(); d = cap * raw[K]; take = near & (np.abs(d) > 1e-4); rows = vs[take]; d = d[take]
    full = own.copy(); full[rows, 1] = (own[rows, 1].astype(float) + d / 1000).astype(np.float32); idx = np.where((full != 0).any(1))[0]; it = '<u2' if len(P) < 65536 else '<u4'
    views[s['indices']['bufferView']] = idx.astype(it).tobytes(); views[s['values']['bufferView']] = full[idx].astype('<f4').tobytes(); s['count'] = int(len(idx)); s['indices']['componentType'] = 5123 if it == '<u2' else 5125
    if 'min' in ac or 'max' in ac: ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
    fr = np.where(step[K][:, 1] != 0)[0]
    rep_k[K] = dict(filmsStepRows=int(len(fr)), filmsStepRowsNotOnTheFilmsUpperSide=int((~upf[fr]).sum()), filmsStepMostDownAndUpMm=[round(float(step[K][:, 1].min()), 3), round(float(step[K][:, 1].max()), 3)], filmsStepRowsAtRestXOfRightNoneOrOver=int((Pf[fr, 0] >= a.right_none).sum()),
                    rowsWritten=int(len(rows)), rowsOfTheListBefore=int((own != 0).any(1).sum()), rowsOfTheListNow=int(len(idx)), mostARowMovesDownAndUpMm=[round(float(d.min()), 3), round(float(d.max()), 3)] if len(rows) else None,
                    writtenRowsRestXFromToMm=[round(float(P[rows, 0].min()), 2), round(float(P[rows, 0].max()), 2)] if len(rows) else None, writtenRowsRestYFromToMm=[round(float(P[rows, 1].min()), 2), round(float(P[rows, 1].max()), 2)] if len(rows) else None, upperSidePointsLeftForNoFilmPointWithinReach=int((~near).sum()))
out = bytearray()
for v, blob in zip(J['bufferViews'], views):
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(blob); out += blob
while len(out) % 4: out.append(0)
J['buffers'][0]['byteLength'] = len(out); glbio.save(a.out, J, bytes(out))
J2, B2 = glbio.load(a.out); other = 0; xz = 0.0; ch = {}
for i in range(len(J2['accessors'])):
    b2 = glbio.acc(J2, B2, i)
    if b2.shape == before[i].shape and (b2 == before[i]).all(): continue
    ks = [K for K in KS if p['targets'][tn.index(K)]['POSITION'] == i]
    if not ks: other += 1; continue
    df = (b2.astype(float) - before[i].astype(float)) * 1000; xz = max(xz, float(np.abs(df[:, [0, 2]]).max())); ch[ks[0]] = int((df[:, 1] != 0).sum())
im0 = [hashlib.sha256(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).hexdigest() for v in (J0['bufferViews'][im['bufferView']] for J0 in [glbio.load(a.inp)[0]] for im in J0.get('images', []) if 'bufferView' in im)]
im1 = [hashlib.sha256(bytes(B2[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).hexdigest() for v in (J2['bufferViews'][im['bufferView']] for im in J2.get('images', []) if 'bufferView' in im)]
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/upper_lips_step_at_mouth_lower_down_carried_from_film_to_rough.py', toolSha256=sha(os.path.abspath(__file__)), landed=False,
           base=dict(file=os.path.basename(a.inp), sha256=sha(a.inp), bytes=os.path.getsize(a.inp)), film=dict(file=os.path.basename(a.film), sha256=sha(a.film)), filmBefore=dict(file=os.path.basename(a.film_before), sha256=sha(a.film_before)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           rightFullMm=a.right_full, rightNoneMm=a.right_none, reachMm=a.reach, face=json.loads(a.face) if a.face else None, filmsFootLineYInTheFaceEvery6Mm=foot, pointsWhoseStepTheCapMadeLess=capped, upperSidePointsOfThePlace=dict(base=int(up.sum()), film=int(upf.sum())), shapes=rep_k,
           readBackFromTheWrittenFile=dict(accessorsThatDifferBesideTheTwoShapes=other, yRowsThatDifferByShape=ch, mostXOrZMoveMm=xz, accessors=len(J2['accessors']), bufferViews=len(J2['bufferViews']), picturesInTheFile=len(im1), picturesBytesTheSame=im0 == im1))
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False); json.load(open(a.report)); print(json.dumps({k: rep[k] for k in ('out', 'shapes', 'readBackFromTheWrittenFile')})[:1900])
