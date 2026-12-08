"""The lids' skin is taken forward, in the file's REST shape only, until it clears the ball's proud disc at every look the page draws
(the lead, B1971 (4): "the lids' rims clear the proud disc over those looks ... No point of the ball is moved and the disc keeps its bulge").

Cause (MEASURED, ball_rings.py and lid_looks.py): the painted disc stands 1.6 mm proud of the white's ball, the lid's skin lies closer to the
white than that beside the opening, and the disc comes through the skin once the ball turns.

What it does. For a set of looks (each ball turned about its own middle as src/faces/head.ts turns it, the look's own shapes laid on the
lids: the ends the page draws, the look at his cards, the held look, and a grid of looks between them), it reads straight from the front,
every --step-mm, the places lid_looks.py counts as discThroughTheSkin: the ball shows although a plain ball of the white's own radius would
be hidden by the skin there (the skin 0.1 mm or more in front of it). At each such place the skin is short by (the ball's front - the skin)
+ 0.1 mm + --margin-mm. Only points of the lids are ever moved: those that stand outside the white's ball at rest, within --reach-mm of it and
in front of the ball's middle (the points inside the ball, behind it, are the socket's and stay). Each such point is taken forward along the head's forward (+z) only until it stands in front of the
turned ball at its own place by 0.1 mm + --margin-mm at every look; and on every skin triangle whose three points all stand outside the
white, the three points are taken forward by the least amounts (least sum of squares) that lift each short place by what it is short; each
point takes the most that is asked of it. Read again, until nothing is asked or --rounds is used up. The triangles that cross the white's
ball (the rim's own wall, one point outside and one inside) are not chased: the disc always meets such a wall along a line, and the places
left on them are counted and written down (placesLeft).

Then the opening's outline is kept at rest and at the looks the rows read: where the white was seen and the raised rim now hides it, the socket's points
inside the ball beside the rim (behind the ball, never seen) go back along -z by the least amounts that show the white there again,
--back-most-mm at most; a place that hangs on such points by less than --lever of its triangle is left.

What it leaves alone: every point's x and y (so the opening's outline from the front is as it was, at rest and in every shape), every shape,
every normal (no normal is bent away from Brandon's, B1442), every other draw, the balls. It only ever moves skin forward.
What it does not say: how the eye looks.

  python3 lid_over_disc.py --glb IN.glb --out OUT.glb --report R.json [--margin-mm 0.03] [--rounds 12] [--step-mm 0.1]
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er
from lid_clear import raster
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True)
ap.add_argument('--margin-mm', type=float, default=0.03); ap.add_argument('--rounds', type=int, default=12); ap.add_argument('--step-mm', type=float, default=0.1); ap.add_argument('--yaw-steps', type=int, default=13); ap.add_argument('--reach-mm', type=float, default=5.0); ap.add_argument('--rim-mm', type=float, default=0.15); ap.add_argument('--back-most-mm', type=float, default=6.0); ap.add_argument('--lever', type=float, default=0.15)
ap.add_argument('--forward-most-mm', type=float, default=1e9); ap.add_argument('--looks-file'); ap.add_argument('--sides', default='R,L'); ap.add_argument('--under-the-middle-only', action='store_true')   # --looks-file: json {"R": [[yaw, pitch, {shape: weight}], ..], "L": [..]}: ONLY these looks are read, each with the shapes the page had set (the page of 75eaf0d8 turns a ball by its own forward, so its shapes are not the turn's share); --sides: the balls whose lids may move; --under-the-middle-only: only points under the ball's middle height (the lower lid)
a = ap.parse_args(); step = a.step_mm / 1000.0; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
IN, OUT, UP, DOWN, USE, DOWN_MOST = 30.0, 32.0, 22.0, 26.0, 0.9, 0.45   # src/faces/head.ts eyeTurnDegrees and eyeUse; the page looks down 0.45 at most (the lead, B1971 (3))
def turn(yaw, pitch):
    y, p = np.radians(yaw), np.radians(pitch); Ry = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]]); Rx = np.array([[1, 0, 0], [0, np.cos(p), -np.sin(p)], [0, np.sin(p), np.cos(p)]]); return Ry @ Rx
def shapes(side, yaw, pitch, blink=0.0):
    if isinstance(blink, dict): return blink   # a look of --looks-file carries its own shapes
    S = 'Left' if side == 'L' else 'Right'; nose = -yaw if side == 'L' else yaw; w = {}
    if nose > 0: w['eyeLookIn' + S] = nose / IN
    if nose < 0: w['eyeLookOut' + S] = -nose / OUT
    if pitch > 0: w['eyeLookDown' + S] = pitch / DOWN
    if pitch < 0: w['eyeLookUp' + S] = -pitch / UP
    if blink: w['eyeBlink' + S] = blink
    return w
def looks(side):
    if a.looks_file: return [(float(l[0]), float(l[1]), dict(l[2])) for l in json.load(open(a.looks_file))[side]]
    sg = -1.0 if side == 'L' else 1.0; L = []   # sg * yaw is toward the nose
    for nose in np.linspace(-USE * OUT, USE * IN, a.yaw_steps):
        for pitch in (-USE * UP, -USE * UP / 2, 0.0, DOWN_MOST * DOWN / 2, DOWN_MOST * DOWN): L.append((sg * nose, pitch, 0.0))
    for nose in (4.45, 6.10, -4.45, -6.10): L.append((sg * nose, 0.0, 0.0))
    L.append((-14.565, 9.11, 0.0347) if side == 'L' else (-4.08, 9.11, 0.0347))   # the page's look at his cards (hand.whole, seed 2, tick 4555)
    L.append((13.75, 2.96, 0.0101) if side == 'L' else (17.97, 2.96, 0.0101))     # the look held on the player from the seat
    return L
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); M = er.load(a.glb); head = M['head']; I = head['I']; P = np.asarray(m['P'], np.float64).copy(); P0 = P.copy(); off = head['P'][0] - P[0]
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int); skin = I[(part[I] == 0).all(1)]
mid = {J['meshes'][n['mesh']]['name'][-1]: np.array(n.get('translation') or [0, 0, 0], np.float64) for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] in ('eyeball_L', 'eyeball_R')}
rest0 = head['P'].copy(); eyes = {}
for side in ('R', 'L'):
    e = er.eye(M, side, step, whole=True); ball = M['eyeball_' + side]; c = mid[side]; eyes[side] = dict(box=e['box'], ball=ball, c=c, rw=float(np.linalg.norm(ball['P'] - c, axis=1).min()), looks=looks(side))
    x0, x1, y0, y1 = e['box']; eyes[side]['ze'] = [er.zbuffer(c + (ball['P'] - c) @ turn(yw, pt).T, ball['I'], x0, x1, y0, y1, step) for yw, pt, _ in eyes[side]['looks']]
    ny, nx = eyes[side]['ze'][0].shape; X, Y = np.meshgrid(x0 + (np.arange(nx) + 0.5) * step, y0 + (np.arange(ny) + 0.5) * step); r2 = eyes[side]['rw'] ** 2 - (X - c[0]) ** 2 - (Y - c[1]) ** 2
    eyes[side]['zs'] = np.where(r2 > 0, c[2] + np.sqrt(np.maximum(r2, 0)), -1e9); eyes[side]['X'], eyes[side]['Y'] = X, Y
gap = {s: (np.linalg.norm(rest0 - eyes[s]['c'], axis=1) - eyes[s]['rw']) for s in eyes}; can = {s: (gap[s] >= -a.rim_mm / 1000.0) & (gap[s] <= a.reach_mm / 1000.0) & (rest0[:, 2] > eyes[s]['c'][2]) for s in eyes}   # only a point of the lids is ever taken forward: outside the white's ball at rest or within --rim-mm inside it (the rim's own points, which sit on the white), within --reach-mm of it, in front of the ball's middle
for s in eyes:
    if s not in a.sides.split(','): can[s][:] = False
    if a.under_the_middle_only: can[s] &= rest0[:, 1] < eyes[s]['c'][1]
def round_(push):
    """one reading over every look: the places left (all, and those on triangles that do not cross the white's ball), and what each point is asked for"""
    head['P'] = rest0 + np.stack([np.zeros(len(P)), np.zeros(len(P)), push - back_], 1); ask = np.zeros(len(P)); left = {}
    for side, E in eyes.items():
        x0, x1, y0, y1 = E['box']; n = 0; nw = 0; worst = 0.0; at = None; ok3 = can[side][skin].all(1); vs = np.unique(skin[ok3 | can[side][skin].any(1)]); vs = vs[can[side][vs]]
        for (yw, pt, bl), ze in zip(E['looks'], E['ze']):
            Q = er.posed(head, shapes(side, yw, pt, bl)); zh, tid = raster(Q, skin, x0, x1, y0, y1, step); thr = (ze > -1e8) & (ze >= zh - 1e-4) & (tid >= 0) & (E['zs'] < zh - 1e-4) & (E['zs'] > -1e8)
            ix = np.floor((Q[vs, 0] - x0) / step).astype(int); iy = np.floor((Q[vs, 1] - y0) / step).astype(int); inb = (ix >= 0) & (ix < ze.shape[1]) & (iy >= 0) & (iy < ze.shape[0]); zv = np.full(len(vs), -1e9); zv[inb] = ze[iy[inb], ix[inb]]
            sv = np.where(zv > -1e8, zv - Q[vs, 2] + 1e-4 + a.margin_mm / 1000.0, 0.0); np.maximum.at(ask, vs, np.maximum(sv, 0))   # each point by itself: it stands in front of the turned ball at its own place
            if not thr.any(): continue
            n += int(thr.sum()); whole = thr & ok3[np.maximum(tid, 0)]; nw += int(whole.sum())
            if not whole.any(): continue
            short = (ze - zh)[whole] + 1e-4 + a.margin_mm / 1000.0; t = skin[tid[whole]]; px, py = E['X'][whole], E['Y'][whole]; A, Bq, C = Q[t[:, 0]], Q[t[:, 1]], Q[t[:, 2]]
            den = (Bq[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - Bq[:, 0]) * (A[:, 1] - C[:, 1]); w0 = ((Bq[:, 1] - C[:, 1]) * (px - C[:, 0]) + (C[:, 0] - Bq[:, 0]) * (py - C[:, 1])) / den; w1 = ((C[:, 1] - A[:, 1]) * (px - C[:, 0]) + (A[:, 0] - C[:, 0]) * (py - C[:, 1])) / den
            W = np.clip(np.stack([w0, w1, 1 - w0 - w1], 1), 0, 1); W /= W.sum(1, keepdims=True); give = short[:, None] * W / (W ** 2).sum(1, keepdims=True)
            for j in range(3): np.maximum.at(ask, t[:, j], give[:, j])
            if short.max() > worst: worst = float(short.max()); at = (round(float(yw), 2), round(float(pt), 2))
        left[side] = dict(places=n, onTrianglesWhollyOutsideTheWhite=nw, shortAtMostMm=round(worst * 1000, 2), atYawPitch=at)
    ask[ask < 2e-6] = 0
    return ask, left
push = np.zeros(len(P)); back_ = np.zeros(len(P)); rounds = []
for r in range(a.rounds + 1):
    ask, left = round_(push); rounds.append(left); print(r, json.dumps(left), flush=True)
    if not ask.any() or r == a.rounds: break
    push = np.minimum(push + ask, a.forward_most_mm / 1000.0)   # --forward-most-mm: no point goes further forward than this (a trial's ladder; the places then left are said)
    if a.forward_most_mm < 1e8 and r >= 2: break
# the opening's outline is kept at rest and at the rows' looks: where the white was seen and the raised rim now hides it, the socket's points inside the ball
# (behind it, never seen) go back along -z by the least amounts that show the white there again; a place that hangs on such points by
# less than --lever of its triangle is left (it would ask for a long way back)
inside = {s: (gap[s] < -a.rim_mm / 1000.0) & (gap[s] >= -0.008) & (rest0[:, 2] > eyes[s]['c'][2]) for s in eyes}; back = np.zeros(len(P)); outline = {}
def row_looks(side):   # rest and the looks the rows read, with their shapes: there the white must show where it showed
    return [(0.0, 0.0, 0.0)] + [l for l in (eyes[side]['looks'] if a.looks_file else eyes[side]['looks'][-2:])] + [((-1.0 if side == 'L' else 1.0) * USE * IN, 0.0, 0.0), ((1.0 if side == 'L' else -1.0) * USE * OUT, 0.0, 0.0), (0.0, -USE * UP, 0.0), (0.0, DOWN_MOST * DOWN, 0.0)]
seen0 = {}; head['P'] = rest0
for s, E in eyes.items():
    x0, x1, y0, y1 = E['box']; seen0[s] = []
    for yw, pt, bl in row_looks(s):
        zh0, _ = raster(er.posed(head, shapes(s, yw, pt, bl)), skin, x0, x1, y0, y1, step); seen0[s].append((E['zs'] > -1e8) & (E['zs'] >= zh0 - 1e-4))
for r in range(a.rounds + 1):
    head['P'] = rest0 + np.stack([np.zeros(len(P)), np.zeros(len(P)), push - back], 1); askb = np.zeros(len(P))
    for s, E in eyes.items():
        x0, x1, y0, y1 = E['box']; nh = 0; ns = 0
        for (yw, pt, bl), was in zip(row_looks(s), seen0[s]):
            now = er.posed(head, shapes(s, yw, pt, bl)); zh, tid = raster(now, skin, x0, x1, y0, y1, step); seen = (E['zs'] > -1e8) & (E['zs'] >= zh - 1e-4); bad = was & ~seen & (tid >= 0); nh += int(bad.sum()); ns += int((seen & ~was).sum())
            if not bad.any(): continue
            over = (zh - E['zs'])[bad] - 1e-4 + a.margin_mm / 1000.0; t = skin[tid[bad]]; px, py = E['X'][bad], E['Y'][bad]; A, Bq, C = now[t[:, 0]], now[t[:, 1]], now[t[:, 2]]
            den = (Bq[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - Bq[:, 0]) * (A[:, 1] - C[:, 1]); w0 = ((Bq[:, 1] - C[:, 1]) * (px - C[:, 0]) + (C[:, 0] - Bq[:, 0]) * (py - C[:, 1])) / den; w1 = ((C[:, 1] - A[:, 1]) * (px - C[:, 0]) + (A[:, 0] - C[:, 0]) * (py - C[:, 1])) / den
            W = np.clip(np.stack([w0, w1, 1 - w0 - w1], 1), 0, 1); W /= W.sum(1, keepdims=True); Wn = W * inside[s][t]; ok = Wn.sum(1) >= a.lever
            if not ok.any(): continue
            give = over[ok, None] * Wn[ok] / (Wn[ok] ** 2).sum(1, keepdims=True)
            for j in range(3): np.maximum.at(askb, t[ok][:, j], give[:, j])
        outline[s] = dict(placesOfTheWhiteNowHidden=nh, placesOfTheWhiteNewlySeen=ns, overLooks=len(seen0[s]))
    print('back', r, json.dumps(outline), round(float(back.max()) * 1000, 2), flush=True)
    askb[askb < 2e-6] = 0; askb = np.minimum(askb, a.back_most_mm / 1000.0 - back)
    if not askb.any() or r == a.rounds: break
    back += askb
back_ = back; ask, left = round_(push); rounds.append(left); head['P'] = rest0   # read once more with the points that went back
P[:, 2] += push - back; moved = np.nonzero(push > 0)[0]
m2 = dict(m); m2['P'] = P.astype(np.asarray(m['P']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); d = np.asarray(m3['P'], np.float64) - P0; far = np.linalg.norm(d, axis=1)
others = all(np.array_equal(np.asarray(m3[k]), np.asarray(m[k])) for k in m if k != 'P' and isinstance(m[k], np.ndarray))
rep = dict(tool='pipeline/heads/donnie/tripo/lid_over_disc.py', read=os.path.basename(a.glb), readSha256=sha(a.glb), sha256=sha(a.out), bytes=os.path.getsize(a.out), marginMm=a.margin_mm, stepMm=a.step_mm,
           looksABall=len(eyes['R']['looks']), forwardMostMm=(a.forward_most_mm if a.forward_most_mm < 1e8 else None), looksFile=(json.load(open(a.looks_file)) if a.looks_file else None), sides=a.sides, underTheMiddleOnly=a.under_the_middle_only, sitsIn='the rest shape only: points of the lids taken forward along +z, and the socket\'s points inside the ball beside the rim taken back along -z; no shape, no normal, no x or y, no other draw changed',
           pointsTakenForward=int((push > 0).sum()), forwardAtMostMm=round(float(push.max()) * 1000, 3), pointsTakenBack=int((back > 0).sum()), backAtMostMm=round(float(back.max()) * 1000, 3), outlineAtRestAndTheRowsLooks=outline,
           pointsMoved=int((far > 0).sum()), largestMoveMm=round(float(far.max()) * 1000, 3), movedOver1Mm=int((far > 0.001).sum()), movedOverHalfAMm=int((far > 0.0005).sum()), sidewaysMoveAtMostMm=round(float(np.abs(d[:, :2]).max()) * 1000, 6),
           everythingElseInTheDrawAsItWas=bool(others), rounds=rounds, placesLeft={s: rounds[-1][s]['places'] for s in rounds[-1]}, placesLeftOnTrianglesWhollyOutsideTheWhite={s: rounds[-1][s]['onTrianglesWhollyOutsideTheWhite'] for s in rounds[-1]})
json.dump(rep, open(a.report, 'w'), indent=1); print(json.dumps({k: rep[k] for k in ('sha256', 'bytes', 'pointsMoved', 'largestMoveMm', 'pointsTakenForward', 'forwardAtMostMm', 'pointsTakenBack', 'backAtMostMm', 'outlineAtRestAndTheRowsLooks', 'movedOver1Mm', 'movedOverHalfAMm', 'sidewaysMoveAtMostMm', 'everythingElseInTheDrawAsItWas', 'placesLeft')}))
