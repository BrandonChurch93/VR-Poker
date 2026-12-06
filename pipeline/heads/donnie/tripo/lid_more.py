"""lid_more.py: in one eye-look shape the upper lid comes down further by a set distance (numpy, scipy; no render).

    python3 lid_more.py --glb donnie-head.film.glb --shape eyeLookDownRight --ball eyeball_R --down-mm 1.0 --out OUT.glb --report R.json

What it does to the draw "head", in that one shape and nothing else (no point at rest, no normal, no colour, no triangle, no other shape, no
other draw):
  * the region, as lid_follow.py takes it: the head's points in front of the ball's middle, within 1.4 ball half-widths of its middle column,
    at or above the ball's middle height (fading in over 2 mm round that height), not of the mouth's inside or the hair (_PART 1 to 6);
  * across the eye every 1 mm the upper lid's edge is read at rest and at the shape's weight 1 (eye_rows.py's reading: the topmost place of
    the column where the ball is the nearest surface);
  * each point of the region that stands at rest at or above the lid's rest edge (less 0.5 mm) and, at the shape's weight 1, within --band-mm
    above the lid's edge there, goes down further by --down-mm times its weight: whole within --full-mm of the edge, fading to none at
    --band-mm; whole within 0.6 ball half-widths of the middle column, fading to none at 1.2;
  * and is moved forward just enough not to stand nearer the ball's sphere than it stood (or than --clear-mm, if it stood further).
The report says how far the lid's edge comes down every 2 mm across the eye before and after, and the most a point's move changed.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er

ap = argparse.ArgumentParser()
for k in ('glb', 'shape', 'ball', 'out', 'report'): ap.add_argument('--' + k, required=True)
ap.add_argument('--down-mm', type=float, required=True); ap.add_argument('--fade-mm', type=float, default=2.0)
ap.add_argument('--band-mm', type=float, default=8.0); ap.add_argument('--full-mm', type=float, default=1.5); ap.add_argument('--clear-mm', type=float, default=0.3)
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def tops(M, Q, side, step=0.00025, offs=range(-12, 13, 2)):
    E = er.eye(M, side, step, whole=True); x0, x1, y0, y1 = E['box']; ys = E['ys']
    zh = er.zbuffer(Q, M['head']['I'], x0, x1, y0, y1, step); vis = (E['ze'] > -1e8) & (E['ze'] >= zh - 1e-4); out = []
    for off in offs:
        ix = E['ci'] + int(round(off * 0.001 / step)); v = vis[:, ix]; out.append(float(ys[v].max()) if v.any() else None)
    return out

side = a.ball[-1]
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64); names = list(m['names']); si = names.index(a.shape); S = np.asarray(m['S'], np.float64); old = S[si].copy()
tr = lambda name: np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == name).get('translation') or [0, 0, 0], float)
ball = np.asarray(glbedit.read(J, B, a.ball)['P'], np.float64) + tr(a.ball) - tr('head'); toHead = tr('head')
c = (ball.min(0) + ball.max(0)) / 2; R = max(ball[:, 0].max() - ball[:, 0].min(), ball[:, 1].max() - ball[:, 1].min()) / 2; Rb = np.linalg.norm(ball - c, axis=1).max()
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
fade = a.fade_mm / 1000.0; w = np.clip((P[:, 1] - (c[1] - fade / 2)) / fade, 0, 1); w = w * w * (3 - 2 * w)
w[(np.abs(P[:, 0] - c[0]) > 1.4 * R) | (P[:, 2] < c[2]) | ((part >= 1) & (part <= 6))] = 0
reg = np.nonzero(w > 0)[0]
M0 = er.load(a.glb); OFF = list(range(-14, 15)); xs = c[0] + np.array(OFF) * 0.001
fill = lambda t: np.interp(xs, xs[[v is not None for v in t]], np.array([v for v in t if v is not None]))
rest0 = fill(tops(M0, M0['head']['P'], side, offs=OFF)) - toHead[1]; rdn = fill(tops(M0, er.posed(M0['head'], {a.shape: 1}), side, offs=OFF)) - toHead[1]
new = old.copy(); edge = np.interp(P[reg, 0], xs, rdn); posedY = P[reg, 1] + new[reg, 1]
xf = np.clip((1.2 * R - np.abs(P[reg, 0] - c[0])) / (0.6 * R), 0, 1); xf = xf * xf * (3 - 2 * xf)
g = np.clip((a.band_mm / 1000 - (posedY - edge)) / ((a.band_mm - a.full_mm) / 1000), 0, 1) * (P[reg, 1] >= np.interp(P[reg, 0], xs, rest0) - 0.0005) * w[reg] * xf
clear = lambda: (lambda q: q[:, 2] - np.sqrt(np.maximum(Rb * Rb - q[:, 0] ** 2 - q[:, 1] ** 2, 0)))(P[reg] + new[reg] - c)
was = clear(); new[reg, 1] -= a.down_mm / 1000 * g; now = clear(); keep = np.minimum(was, a.clear_mm / 1000)
push = (g > 0) & (now < keep); new[reg[push], 2] += (keep - now)[push]
S2 = S.copy(); S2[si] = new; m2 = dict(m); m2['S'] = S2.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
M1 = er.load(a.out); row = lambda M: (tops(M, M['head']['P'], side), tops(M, er.posed(M['head'], {a.shape: 1}), side))
drop = lambda r: [None if (p is None or q is None) else round((p - q) * 1000, 2) for p, q in zip(*r)]
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); d = np.linalg.norm(S3[si] - old, axis=1)
out = dict(tool='pipeline/heads/donnie/tripo/lid_more.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           shape=a.shape, ball=a.ball, downMm=a.down_mm, bandMm=a.band_mm, fullMm=a.full_mm, clearMm=a.clear_mm, pointsOfTheRegion=int(len(reg)), pointsWhoseMoveChangedOver0_05mm=int((d > 5e-5).sum()), mostAPointsMoveChangedMm=round(float(d.max()) * 1000, 3),
           pointsMovedForward=int(push.sum()), mostForwardMm=round(float((keep - now)[push].max()) * 1000, 3) if push.any() else 0.0,
           shapesMostMoveMm=dict(before=round(float(np.linalg.norm(old, axis=1).max()) * 1000, 3), after=round(float(np.linalg.norm(S3[si], axis=1).max()) * 1000, 3)),
           mostAnyOtherShapeChanged=float(np.abs(np.delete(S3, si, 0) - np.delete(S, si, 0)).max()), pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - P).max()),
           trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))),
           upperLidsEdgeComesDownMm=dict(acrossTheEyeMmFromTheBallsMiddleColumn=list(range(-12, 13, 2)), before=drop(row(M0)), after=drop(row(M1))))
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))
