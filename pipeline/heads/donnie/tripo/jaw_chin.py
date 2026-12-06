#!/usr/bin/env python3
"""jaw_chin.py: in jawOpen the skin under the chin goes down with the chin's front (numpy, glbedit). The rest places, the normals, the
triangles and every other shape are not touched; of jawOpen only the downward part (y) of the points under the chin's front changes.

    python3 jaw_chin.py --glb TIER.glb --out OUT.glb [--over 1.1] [--top-y -136] [--under-y -160] [--foot-y -216] [--report r.json]

WHY (B1587 (5) item 3): at the laugh's peak the chin's lower edge drops less than the teeth's rows part (chin_read.py: the underside's drop
over the teeth's gap 0.73 rough, 0.49 film; the sheet F3 is said to read 1.15, the bar is inside 10 percent of it). In the file the chin's
front follows jawOpen (about 37 to 39 mm down at 1.0) and the skin under it falls behind fast (23 and 18 mm at the underside).

WHAT IT DOES. Along the middle (the band of +-band-mm round x 0, in front of --back-mm) jawOpen's downward move is read as a curve of
height, old(y), and the chin's front's as one number, front (the mean over --front-band). A wanted curve is laid under it:
    want(y) = front                                  at --top-y and above (nothing changes there),
              front rising to front x --over         from --top-y down to --under-y (the underside),
              front x --over falling straight to 0   from --under-y down to --foot-y (the neck's foot keeps still; a straight fall keeps
                                                     every point above the one under it as long as front x over is less than the fall's length).
Every skin point between --top-y and --foot-y (the hair's points, _PART 6, left out) takes for its downward move the larger of what it has and
    want(y) x share x ease,   share = its own move over old(y) at its height, never over 1 (old(y) taken as 1 mm at least),
                              ease  = 1 in front of --depth-full mm of depth (z), falling to 0 at --depth-none.
On the middle share is 1 and the move is want(y). Off the middle a point keeps the share of the middle's move it had, so the jaw's sides and
the neck's sides and back keep what they have. No point's move grows by more than want(y) - old(y). (A first form multiplied each move by
want/old with a cap; under the cap the neck's lower points stayed while the ones above them came down past them, so it was dropped.)
The report: front, the curves at 5 mm steps, the points changed, the most move before and after, what else differs (must be nothing).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
for k, d in (('over', 1.1), ('top-y', -136.0), ('under-y', -160.0), ('foot-y', -216.0), ('band-mm', 6.0), ('back-mm', -35.0), ('depth-full', -35.0), ('depth-none', -75.0)):
    ap.add_argument('--' + k, type=float, default=d)
ap.add_argument('--front-band', default='-125,-135'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64) * 1000.0
S0 = np.asarray(m['S']).astype(np.float64); ji = names.index('jawOpen'); d = S0[ji] * 1000.0
skin = np.ones(len(P), bool) if m.get('part') is None else np.asarray(m['part']).reshape(-1) != 6
N = np.asarray(m['N'], np.float64); mid = skin & (np.abs(P[:, 0]) <= a.band_mm) & (P[:, 2] > a.back_mm) & (N[:, 2] > 0)
f0, f1 = [float(v) for v in a.front_band.split(',')]; fb = mid & (P[:, 1] <= f0) & (P[:, 1] >= f1); front = float(-d[fb, 1].mean())
ys = np.arange(a.top_y, a.foot_y - 0.01, -1.0); old = np.full(len(ys), np.nan)
for j, y in enumerate(ys):
    t = mid & (np.abs(P[:, 1] - y) <= 3.0)
    if t.any(): old[j] = float(-d[t, 1].mean())
ok = ~np.isnan(old); old = np.interp(-ys, -ys[ok], old[ok])
def want(y):
    y = np.asarray(y, float); up = np.clip((a.top_y - y) / (a.top_y - a.under_y), 0, 1); w = front * (1 + (a.over - 1) * up)
    return np.where(y >= a.under_y, w, front * a.over * np.clip((y - a.foot_y) / (a.under_y - a.foot_y), 0, 1))
sel = skin & (P[:, 1] < a.top_y) & (P[:, 1] > a.foot_y) & (d[:, 1] < 0)
oy = np.maximum(np.interp(-P[:, 1], -ys, old), 1.0); share = np.clip(-d[:, 1] / oy, 0, 1); ease = np.clip((P[:, 2] - a.depth_none) / (a.depth_full - a.depth_none), 0, 1)
dn = d.copy(); dn[sel, 1] = -np.maximum(-d[sel, 1], want(P[sel, 1]) * share[sel] * ease[sel])
S1 = S0.copy(); S1[ji] = dn / 1000.0
m2 = dict(m); m2['S'] = S1.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S']).astype(np.float64)
ch = np.abs(S3[ji] - S0[ji]).max(1) * 1000.0 > 1e-6
# the order of heights along the middle at jawOpen 1: does any point of the band pass the one under it
o = np.where(mid & (P[:, 1] < a.top_y + 10) & (P[:, 1] >= a.foot_y - 5))[0]; o = o[np.argsort(-P[o, 1])]
y1 = P[o, 1] + S3[ji][o, 1] * 1000.0; passed = int((np.diff(y1) > 0.5).sum())
va = S3[names.index('viseme_aa')][o, 1] * 1000.0 if 'viseme_aa' in names else 0 * y1
yw = P[o, 1] + 0.749 * S3[ji][o, 1] * 1000.0 + va; passedW = int((np.diff(yw) > 0.5).sum())
lo = (P[o, 1] <= a.under_y + 2); span0 = float(P[o, 1][lo].max() - P[o, 1][lo].min()) if lo.sum() > 1 else None
spanW = float(yw[lo].max() - yw[lo].min()) if lo.sum() > 1 else None; span1 = float(y1[lo].max() - y1[lo].min()) if lo.sum() > 1 else None
rep = dict(tool='pipeline/heads/donnie/tripo/jaw_chin.py', args={k: v for k, v in vars(a).items() if k not in ('glb', 'out', 'report')}, **{'in': a.glb}, inSha256=sha(a.glb), out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out),
           chinsFrontDownMmAtJawOpen1=round(front, 3), curvesEvery5Mm=[dict(y=float(y), oldDownMm=round(float(old[j]), 2), wantDownMm=round(float(want(y)), 2), addMm=round(max(0.0, float(want(y)) - float(old[j])), 2)) for j, y in enumerate(ys) if j % 5 == 0],
           pointsChanged=int(ch.sum()), mostMoveMmBefore=round(float(np.linalg.norm(S0[ji], axis=1).max() * 1000), 3), mostMoveMmAfter=round(float(np.linalg.norm(S3[ji], axis=1).max() * 1000), 3),
           mostAddedDownMm=round(float((S0[ji][:, 1] - S3[ji][:, 1]).max() * 1000), 3), middlePointsThatPassTheOneUnderThemAtJawOpen1=passed, middlePointsThatPassAtTheWidestSpeechShape=passedW,
           neckFromTheUndersideToTheFootMm=dict(atRest=span0, atJawOpen1=span1, atVisemeAa1WithJawOpen0749=spanW),
           restPointsApartMm=float(np.abs(np.asarray(m3['P']) - np.asarray(m['P'])).max() * 1000), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))),
           trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           otherShapesMostApartMm=float(max(np.abs(S3[i] - S0[i]).max() for i in range(len(names)) if i != ji) * 1000),
           jawOpenXZMostApartMm=float(np.abs(S3[ji][:, [0, 2]] - S0[ji][:, [0, 2]]).max() * 1000))
print(json.dumps({k: v for k, v in rep.items() if k != 'curvesEvery5Mm'}))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
