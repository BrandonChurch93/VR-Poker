"""lid_clear.py: at the look down the lids' skin is moved forward off the ball where the ball stood in front of it (numpy; no render).

    python3 lid_clear.py --glb donnie-head.film.glb --out OUT.glb --report R.json [--clear-mm 0.3] [--rounds 8] [--step-mm 0.1]

What it reads, as the head's test's rows do (shapes.test.mjs, "the ball shows in one stretch"): straight from the front, the balls at rest,
eyeLookDownLeft 1 and eyeLookDownRight 1 alone, every column of each ball's box at --step-mm: the places where the ball is the nearest surface
(or the skin is under 0.1 mm in front of it). In each column the tallest unbroken stretch is the eye's opening; every other place where the
ball shows is a STRIP.
What it writes: in the shape of that side alone (eyeLookDownLeft for eyeball_L, eyeLookDownRight for eyeball_R), the three points of each skin
triangle that is the nearest skin at a strip's place go forward (+z) by what the ball stands in front of the skin there plus --clear-mm, the
most any of its places asks; then it reads again, up to --rounds times. Points of the mouth's inside (_PART 1 to 5) and of the hair (6) are
not moved. No point at rest, no normal, no colour, no triangle, no other shape and no other draw is written.
The report says, each round, the strip's places and area per eye, the points moved and the most a point went forward, and at the end how
far each shape's most move stands from what it was and what every other shape changed (0).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er

def raster(P, I, x0, x1, y0, y1, step):
    nx = int(np.ceil((x1 - x0) / step)); ny = int(np.ceil((y1 - y0) / step)); zb = np.full((ny, nx), -1e9); tid = np.full((ny, nx), -1, int)
    A, Bq, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; mn = np.minimum(np.minimum(A, Bq), C); mx = np.maximum(np.maximum(A, Bq), C)
    for t in np.nonzero(~((mx[:, 0] < x0) | (mn[:, 0] > x1) | (mx[:, 1] < y0) | (mn[:, 1] > y1)))[0]:
        a, b, c = A[t], Bq[t], C[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        ix0 = max(0, int(np.floor((mn[t, 0] - x0) / step))); ix1 = min(nx - 1, int(np.ceil((mx[t, 0] - x0) / step))); iy0 = max(0, int(np.floor((mn[t, 1] - y0) / step))); iy1 = min(ny - 1, int(np.ceil((mx[t, 1] - y0) / step)))
        if ix1 < ix0 or iy1 < iy0: continue
        PX, PY = np.meshgrid(x0 + (np.arange(ix0, ix1 + 1) + 0.5) * step, y0 + (np.arange(iy0, iy1 + 1) + 0.5) * step)
        w0 = ((b[1] - c[1]) * (PX - c[0]) + (c[0] - b[0]) * (PY - c[1])) / den; w1 = ((c[1] - a[1]) * (PX - c[0]) + (a[0] - c[0]) * (PY - c[1])) / den; w2 = 1 - w0 - w1
        z = w0 * a[2] + w1 * b[2] + w2 * c[2]; sub = zb[iy0:iy1 + 1, ix0:ix1 + 1]; st = tid[iy0:iy1 + 1, ix0:ix1 + 1]; ok = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4) & (z > sub)
        sub[ok] = z[ok]; st[ok] = t
    return zb, tid

def strips(vis):
    out = np.zeros_like(vis)
    for ix in range(vis.shape[1]):
        idx = np.nonzero(vis[:, ix])[0]
        if len(idx) < 2: continue
        cut = np.nonzero(np.diff(idx) > 1)[0]; starts = np.r_[idx[0], idx[cut + 1]]; ends = np.r_[idx[cut], idx[-1]]
        if len(starts) < 2: continue
        main = int(np.argmax(ends - starts))
        for k in range(len(starts)):
            if k != main: out[starts[k]:ends[k] + 1, ix] = True
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True)
    ap.add_argument('--clear-mm', type=float, default=0.3); ap.add_argument('--rounds', type=int, default=8); ap.add_argument('--step-mm', type=float, default=0.1); a = ap.parse_args()
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); step = a.step_mm / 1000.0; clear = a.clear_mm / 1000.0
    J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); S = np.asarray(m['S'], np.float64).copy(); S0 = S.copy()
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(m['P']), int)
    M = er.load(a.glb); head = M['head']; I = head['I']; rounds = []; sides = (('L', 'eyeLookDownLeft'), ('R', 'eyeLookDownRight')); E = {s: er.eye(M, s, step, whole=True) for s, _ in sides}
    def read(side):
        e = E[side]; x0, x1, y0, y1 = e['box']; Q = head['P'] + S[names.index('eyeLookDownLeft')] + S[names.index('eyeLookDownRight')]
        zh, tid = raster(Q, I, x0, x1, y0, y1, step); vis = (e['ze'] > -1e8) & (e['ze'] >= zh - 1e-4); return e, zh, tid, strips(vis)
    for rnd in range(a.rounds + 1):
        row = {}; moved = False
        for side, shape in sides:
            e, zh, tid, st = read(side); n = int(st.sum()); row[side] = dict(stripPlaces=n, stripMm2=round(n * a.step_mm ** 2, 2))
            if not n or rnd == a.rounds: continue
            need = (e['ze'] - zh)[st] + clear; t = tid[st]; noskin = t < 0; push = np.zeros(len(head['P']))
            for k in range(3): np.maximum.at(push, I[t[~noskin], k], need[~noskin])
            skip = (part >= 1) & (part <= 6); row[side].update(placesWithNoSkinBehind=int(noskin.sum()), pointsOfOtherPartsNotMoved=int(((push > 0) & skip).sum())); push[skip] = 0
            S[names.index(shape)][:, 2] += push; moved = moved or bool((push > 0).any())
            row[side].update(pointsMovedForward=int((push > 0).sum()), mostForwardMm=round(float(push.max()) * 1000, 3))
        rounds.append(row)
        if not moved: break
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
    J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); ch = [names.index(s) for _, s in sides]
    out = dict(tool='pipeline/heads/donnie/tripo/lid_clear.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
               clearMm=a.clear_mm, stepMm=a.step_mm, face='eyeLookDownLeft 1 and eyeLookDownRight 1 alone, the balls at rest, straight from the front', rounds=rounds, shapes={})
    for side, shape in sides:
        i = names.index(shape); d = np.linalg.norm(S3[i] - S0[i], axis=1)
        out['shapes'][shape] = dict(pointsWhoseMoveChanged=int((d > 1e-7).sum()), mostAPointsMoveChangedMm=round(float(d.max()) * 1000, 3), mostMoveMmBefore=round(float(np.linalg.norm(S0[i], axis=1).max()) * 1000, 3), mostMoveMmAfter=round(float(np.linalg.norm(S3[i], axis=1).max()) * 1000, 3))
    out['mostAnyOtherShapeChanged'] = float(np.abs(np.delete(S3, ch, 0) - np.delete(S0, ch, 0)).max()); out['pointsAtRestMovedMost'] = float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max())
    out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
    json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__':
    main()
