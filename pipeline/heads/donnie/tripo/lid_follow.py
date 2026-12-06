"""lid_follow.py: one eye-look shape of the rough head's upper lid laid again from the film head's same shape (numpy, scipy; no render).

    python3 lid_follow.py --film donnie-head.film.glb --rough donnie-head.rough.glb --shape eyeLookDownRight --ball eyeball_R --out OUT.glb --report R.json

What it does to the rough file's draw "head", and to nothing else (no point is added, moved at rest or dropped; no other shape is read or
written; the eyeballs, the hair, the pictures and the materials are carried as they are):
  * the region: the rough head's points in front of the ball's middle, within 1.4 ball half-widths of its middle column, at or above the
    ball's middle height (fading in over the 2 mm round that height), and not of the mouth's inside (_PART 1 to 5);
  * each such point's move in the shape becomes the film head's move for the same shape at the same place: the mean of the 4 nearest film
    points' moves (film points of _PART 0 or 6 alone), each weighed by one over its distance, read at rest;
  * then, --rounds times: across the eye every 1 mm the lag is read (how much less the rough lid's edge comes down than the film lid's, by the
    reading below; signed, so a place that came down too far goes back up); each point of the region that stands at rest at or above the lid's rest edge (less 0.5 mm) and, at the shape's weight 1,
    within --band-mm above the lid's edge there, goes down further by the lag at its place (whole within --full-mm of the edge, fading to
    none at --band-mm), and is moved forward just enough not to stand nearer the ball's sphere than it stood (or than --clear-mm, if it stood
    further);
  * the report says, for every 2 mm across the eye, how far the upper lid's edge comes down at the shape's weight 1 on film, on rough before
    and on rough after (eye_rows.py's reading: the topmost place of the column where the ball is the nearest surface), and the most any
    point's move changed.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er

ap = argparse.ArgumentParser()
for k in ('film', 'rough', 'shape', 'ball', 'out', 'report'): ap.add_argument('--' + k, required=True)
ap.add_argument('--k', type=int, default=4); ap.add_argument('--fade-mm', type=float, default=2.0)
ap.add_argument('--rounds', type=int, default=3); ap.add_argument('--band-mm', type=float, default=8.0); ap.add_argument('--full-mm', type=float, default=1.5); ap.add_argument('--clear-mm', type=float, default=0.3)
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def tops(M, Q, side, step=0.00025, offs=range(-12, 13, 2)):
    E = er.eye(M, side, step, whole=True); x0, x1, y0, y1 = E['box']; ys = E['ys']
    zh = er.zbuffer(Q, M['head']['I'], x0, x1, y0, y1, step); vis = (E['ze'] > -1e8) & (E['ze'] >= zh - 1e-4); out = []
    for off in offs:
        ix = E['ci'] + int(round(off * 0.001 / step)); v = vis[:, ix]; out.append(float(ys[v].max()) if v.any() else None)
    return out

side = a.ball[-1]
Jf, Bf = glbedit.load(a.film); mf = glbedit.read(Jf, Bf, 'head'); Jr, Br = glbedit.load(a.rough); mr = glbedit.read(Jr, Br, 'head')
Pf = np.asarray(mf['P'], np.float64); Pr = np.asarray(mr['P'], np.float64); Sf = np.asarray(mf['S'], np.float64)[list(mf['names']).index(a.shape)]
si = list(mr['names']).index(a.shape); Sr = np.asarray(mr['S'], np.float64); old = Sr[si].copy()
ball = np.asarray(glbedit.read(Jr, Br, a.ball)['P'], np.float64)
tr = lambda J, name: np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == name).get('translation') or [0, 0, 0], float)
if not np.allclose(tr(Jf, 'head'), tr(Jr, 'head')): raise SystemExit('the two heads do not stand at one place')
ball = ball + tr(Jr, a.ball) - tr(Jr, 'head')
c = (ball.min(0) + ball.max(0)) / 2; R = max(ball[:, 0].max() - ball[:, 0].min(), ball[:, 1].max() - ball[:, 1].min()) / 2
part = lambda m: np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(m['P']), int)  # a head draw without _PART is all skin
partf = part(mf); partr = part(mr)
okf = np.nonzero((partf == 0) | (partf == 6))[0]; tree = cKDTree(Pf[okf])
fade = a.fade_mm / 1000.0
w = np.clip((Pr[:, 1] - (c[1] - fade / 2)) / fade, 0, 1); w = w * w * (3 - 2 * w)
w[(np.abs(Pr[:, 0] - c[0]) > 1.4 * R) | (Pr[:, 2] < c[2]) | ((partr >= 1) & (partr <= 5))] = 0
reg = np.nonzero(w > 0)[0]
d, j = tree.query(Pr[reg], k=a.k); wt = 1.0 / np.maximum(d, 1e-7); wt /= wt.sum(1, keepdims=True)
new = old.copy(); new[reg] = old[reg] * (1 - w[reg])[:, None] + (Sf[okf][j] * wt[..., None]).sum(1) * w[reg][:, None]
Mf = er.load(a.film); M0 = er.load(a.rough); OFF = list(range(-14, 15)); xs = c[0] + np.array(OFF) * 0.001
fill = lambda t: np.interp(xs, xs[[v is not None for v in t]], np.array([v for v in t if v is not None]))
fr, fd = (fill(tops(Mf, Q, side, offs=OFF)) for Q in (Mf['head']['P'], er.posed(Mf['head'], {a.shape: 1})))
toHead = tr(Jr, 'head'); rest0 = fill(tops(M0, M0['head']['P'], side, offs=OFF)) - toHead[1]; lags = []; pushed = []
Rb = np.linalg.norm(ball - c, axis=1).max()
for rnd in range(a.rounds):
    H = dict(M0['head']); H['S'] = M0['head']['S'].copy(); H['S'][H['names'].index(a.shape)] = new; M0r = dict(M0); M0r['head'] = H
    rdn = fill(tops(M0r, er.posed(H, {a.shape: 1}), side, offs=OFF)); lag = (fr - fd) - ((rest0 + toHead[1]) - rdn); lags.append([round(float(v) * 1000, 2) for v in lag[2:-2:2]])
    edge = np.interp(Pr[reg, 0], xs, rdn - toHead[1]); lagAt = np.interp(Pr[reg, 0], xs, lag); posedY = Pr[reg, 1] + new[reg, 1]
    g = np.clip((a.band_mm / 1000 - (posedY - edge)) / ((a.band_mm - a.full_mm) / 1000), 0, 1) * (Pr[reg, 1] >= np.interp(Pr[reg, 0], xs, rest0) - 0.0005) * w[reg]
    clear = lambda: (lambda q: q[:, 2] - np.sqrt(np.maximum(Rb * Rb - q[:, 0] ** 2 - q[:, 1] ** 2, 0)))(Pr[reg] + new[reg] - c)  # how far in front of the ball's sphere each point stands at weight 1
    was = clear(); new[reg, 1] -= lagAt * g; now = clear(); keep = np.minimum(was, a.clear_mm / 1000)   # a point is not left nearer the ball than it was, or than --clear-mm if it stood further
    push = (g > 0) & (now < keep); new[reg[push], 2] += (keep - now)[push]; pushed.append([int(push.sum()), round(float((keep - now)[push].max()) * 1000, 3) if push.any() else 0.0])
Sr[si] = new; m2 = dict(mr); m2['S'] = Sr.astype(np.asarray(mr['S']).dtype)
J2, B2 = glbedit.replace(Jr, Br, 'head', m2); glbedit.save(a.out, J2, B2)
M1 = er.load(a.out)
row = lambda M: (tops(M, M['head']['P'], side), tops(M, er.posed(M['head'], {a.shape: 1}), side))
drop = lambda r: [None if (p is None or q is None) else round((p - q) * 1000, 2) for p, q in zip(*r)]
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64)
others = float(np.abs(np.delete(S3, si, 0) - np.delete(np.asarray(mr['S'], np.float64), si, 0)).max())
out = dict(tool='pipeline/heads/donnie/tripo/lid_follow.py', film=dict(file=os.path.basename(a.film), sha256=sha(a.film)), read=dict(file=os.path.basename(a.rough), sha256=sha(a.rough)),
           wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), shape=a.shape, ball=a.ball,
           pointsOfTheRegion=int(len(reg)), pointsWhoseMoveChangedOver0_05mm=int((np.linalg.norm(new - old, axis=1) > 5e-5).sum()),
           mostAPointsMoveChangedMm=round(float(np.linalg.norm(new - old, axis=1).max()) * 1000, 3),
           shapesMostMoveMm=dict(before=round(float(np.linalg.norm(old, axis=1).max()) * 1000, 3), after=round(float(np.linalg.norm(S3[si], axis=1).max()) * 1000, 3), film=round(float(np.linalg.norm(Sf, axis=1).max()) * 1000, 3)),
           lagReadEachRoundMm=lags, pointsMovedForwardEachRoundAndTheMostMm=pushed, mostAPointsMoveChangedDownMm=round(float((old - new)[:, 1].max()) * 1000, 3), mostAnyOtherShapeChanged=others, pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - Pr).max()),
           upperLidsEdgeComesDownMm=dict(acrossTheEyeMmFromTheBallsMiddleColumn=list(range(-12, 13, 2)), film=drop(row(Mf)), roughBefore=drop(row(M0)), roughAfter=drop(row(M1))))
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))
