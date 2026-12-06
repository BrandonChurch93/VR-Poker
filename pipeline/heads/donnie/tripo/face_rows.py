"""face_rows.py: the tests' own two readers of a face, run on any head file, beside B1231's bars for Donnie.

    python3 face_rows.py HEAD.glb [--faces faces_of_the_tests.json] [--json out.json]

The laugh's rows are read as tests/faces.laugh-squeeze.test.ts reads them (measureDeformed: points within 8 mm
of the left ball's x and in front of its z less 15 mm; the upper lid = those whose eyeBlinkLeft y-move is past
0.65 of the most, taken at their lowest; the lower lid = those under the ball's middle whose eyeSquintLeft y-move
is past 0.55 of the most, taken at their highest). The smile's and the scowl's rows are read as
tests/faces.smile-scowl.test.ts reads them (measurePose: the 12 strongest movers of eyeBlinkLeft and
eyeSquintLeft, 15 of cheekSquintLeft and browDownLeft, 8 of mouthSmile each side, as means).
faces_of_the_tests.json holds the weights those two tests hand the head for Donnie (the laugh's peak of F1.33,
the smile, the scowl), written by the heads' branch's own faceAt at 18d4b7ae. Nothing here changes a file.
The right eye's rows are this tool's mirror of the same reader; the tests read the left eye only.

SINCE B1252 the eye's rows are read on the picture's pupil column (eye_rows.py, the faces' owner's reader of 048b3f94 ported) and the
old point readers' eye rows are no longer bars: they are printed, marked 'old point reader', and not judged. The mouth's corners, the
widening, the cheek and the brows are judged here as before.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio

def read(path):
    J, B = glbio.load(path); m = next(m for m in J['meshes'] if m['name'] == 'head'); pr = m['primitives'][0]
    P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64); names = m.get('extras', {}).get('targetNames', [])
    T = {names[i]: glbio.acc(J, B, t['POSITION']).astype(np.float64) for i, t in enumerate(pr.get('targets', [])) if i < len(names) and 'POSITION' in t}
    ec = {s: np.array(next(n for n in J['nodes'] if n.get('name') == 'eyeball_' + s)['translation'], float) for s in 'LR'}
    return P, T, ec

def squeeze(P, T, ec, w, side='Left'):
    """measureDeformed of faces.laugh-squeeze; side='Right' is the same reader mirrored"""
    e = ec[side[0]]; sx = 1 if side == 'Left' else -1
    bl, sq, csq = T['eyeBlink' + side][:, 1], T['eyeSquint' + side][:, 1], T['cheekSquint' + side][:, 1]
    near = (np.abs(P[:, 0] - e[0]) < 0.008) & (P[:, 2] > e[2] - 0.015); front = P[:, 2] > e[2] - 0.015
    minBl = min(0, bl[near].min()); maxSq = max(0, sq[near].max()); maxC = max(0, csq[front & (P[:, 0] * sx > 0.01)].max())
    up = near & (bl < minBl * 0.65); lo = near & (P[:, 1] < e[1]) & (sq > maxSq * 0.55); ch = front & (P[:, 0] * sx > 0.01) & (csq > maxC * 0.6)
    Y = P[:, 1].copy()
    for k, v in w.items():
        if k in T and v: Y += T[k][:, 1] * v
    u0, l0, c0 = P[up, 1].min(), P[lo, 1].max(), P[ch, 1].mean(); u, l, c = Y[up].min(), Y[lo].max(), Y[ch].mean()
    gap0 = (u0 - l0) * 1000; iod = np.linalg.norm(ec['L'] - ec['R']) * 1000
    return dict(gap0Mm=gap0, gapMm=(u - l) * 1000, ratio=(u - l) / (u0 - l0), upperDropFrac=(u0 - u) * 1000 / gap0, lowerRiseFrac=(l - l0) * 1000 / gap0,
                cheekLiftIod=(c - c0) * 1000 / iod, upperPoints=int(up.sum()), lowerPoints=int(lo.sum()), cheekPoints=int(ch.sum()))

def pose(P, T, ec, w):
    """measurePose of faces.smile-scowl (left eye, both corners)"""
    def top(shape, axis, sign, k, xf):
        v = T[shape][:, axis] * sign; ok = xf(P[:, 0]) & (v > 1e-4); idx = np.where(ok)[0]
        return idx[np.argsort(-v[idx], kind='stable')[:k]]
    upL = top('eyeBlinkLeft', 1, -1, 12, lambda x: x > 0.01); loL = top('eyeSquintLeft', 1, 1, 12, lambda x: x > 0.01)
    chL = top('cheekSquintLeft', 1, 1, 15, lambda x: x > 0.02); brL = top('browDownLeft', 1, -1, 15, lambda x: x > 0.005)
    cL = top('mouthSmileLeft', 1, 1, 8, lambda x: x > 0.015); cR = top('mouthSmileRight', 1, 1, 8, lambda x: x < -0.015)
    g0 = squeeze(P, T, ec, {})['gap0Mm']; iod = np.linalg.norm(ec['L'] - ec['R']) * 1000
    Q = P.copy()
    for k, v in w.items():
        if k in T and v: Q += T[k] * v
    a = lambda X, i, ax: X[i, ax].mean()
    rest = (a(P, upL, 1) - a(P, loL, 1)) * 1000; op = (a(Q, upL, 1) - a(Q, loL, 1)) * 1000
    return dict(iodMm=iod, gap0Mm=g0, lidOpenPct=op / rest * 100, upperDropGap0=(a(P, upL, 1) - a(Q, upL, 1)) * 1000 / g0,
                dMouthWIod=((a(Q, cL, 0) - a(Q, cR, 0)) - (a(P, cL, 0) - a(P, cR, 0))) * 1000 / iod,
                dCornerYIod=0.5 * ((a(Q, cL, 1) + a(Q, cR, 1)) - (a(P, cL, 1) + a(P, cR, 1))) * 1000 / iod,
                dCheekYIod=(a(Q, chL, 1) - a(P, chL, 1)) * 1000 / iod, dBrowYIod=(a(Q, brL, 1) - a(P, brL, 1)) * 1000 / iod)

# B1231 (3), (4), (5): [row, least, most]
BARS = dict(
    laugh=[('cheekLiftIod', 0.028, None)],
    laughPose=[('dCornerYIod', 0.056, None), ('dMouthWIod', 0.174, None)],
    smile=[('dCornerYIod', 0.056, None), ('dCheekYIod', 0.028, None), ('dMouthWIod', 0.1519, None), ('dBrowYIod', None, 0.0054)],
    scowl=[('dCornerYIod', None, -0.051), ('dBrowYIod', None, -0.079)])
OLD = dict(laugh=('ratio', 'lowerRiseFrac', 'upperDropFrac'), smile=('lidOpenPct', 'upperDropGap0'), scowl=('lidOpenPct',))      # not bars since B1252

def rows(path, faces):
    P, T, ec = read(path); out = {}
    L = squeeze(P, T, ec, faces['laugh']); R = squeeze(P, T, ec, faces['laugh'], 'Right'); out['laugh'] = L; out['laughRightEye'] = R
    out['laughPose'] = pose(P, T, ec, faces['laugh']); out['smile'] = pose(P, T, ec, faces['smile']); out['scowl'] = pose(P, T, ec, faces['scowl'])
    out['smileBySqueezeReader'] = squeeze(P, T, ec, faces['smile']); out['smileBySqueezeReaderRightEye'] = squeeze(P, T, ec, faces['smile'], 'Right')
    out['blinkHalfBySqueezeReader'] = squeeze(P, T, ec, dict(eyeBlinkLeft=0.5)); out['blinkWholeBySqueezeReader'] = squeeze(P, T, ec, dict(eyeBlinkLeft=1))
    verdict = []
    for face, bars in BARS.items():
        for k, lo, hi in bars:
            v = out[face][k]; ok = (lo is None or v >= lo) and (hi is None or v <= hi)
            verdict.append(dict(face=face, row=k, value=round(float(v), 4), least=lo, most=hi, holds=bool(ok)))
    return out, verdict

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('head'); ap.add_argument('--faces', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces_of_the_tests.json')); ap.add_argument('--json')
    a = ap.parse_args(); faces = json.load(open(a.faces)); out, verdict = rows(a.head, faces)
    for r in verdict: print(f"{r['face']:10s} {r['row']:44s} {r['value']:9.4f}   least {r['least']}  most {r['most']}   {'holds' if r['holds'] else 'DOES NOT HOLD'}")
    for face, ks in OLD.items():
        for k in ks: print(f"{face:10s} {k:44s} {float(out[face][k]):9.4f}   old point reader, not a bar since B1252 (see eye_rows.py)")
    import eye_rows
    E = eye_rows.rows(eye_rows.load(a.head), faces)
    for f in ('laugh', 'smile', 'scowl'):
        for side in 'LR':
            d = E[f][side]['at0.5mm']; bad = [k for k, (lo, hi) in eye_rows.BARS[f].items() if (lo is not None and d[k] < lo) or (hi is not None and d[k] > hi)]
            if f == 'laugh' and d['lowerRise'] < d['upperDrop']: bad.append('lower under upper')
            if f != 'scowl' and d['shape'] > 1.15: bad.append('shape')
            print(f"{f:10s} eye {side} on the pupil's column (0.5 mm)        ratio {d['ratio']:.3f} lowerRise {d['lowerRise']:.3f} upperDrop {d['upperDrop']:.3f} shape {d['shape']:.2f}   {'holds' if not bad else 'DOES NOT HOLD: ' + ', '.join(bad)}")
    for k in ('laugh', 'laughRightEye', 'smileBySqueezeReader', 'smileBySqueezeReaderRightEye', 'blinkHalfBySqueezeReader', 'blinkWholeBySqueezeReader'):
        v = out[k]; print(f"{k:30s} gap0 {v['gap0Mm']:.2f} mm  ratio {v['ratio']:.3f}  upperDrop {v['upperDropFrac']:.3f}  lowerRise {v['lowerRiseFrac']:.3f}  cheek {v['cheekLiftIod']:.4f}  points up/lo/cheek {v['upperPoints']}/{v['lowerPoints']}/{v['cheekPoints']}")
    if a.json: json.dump(dict(head=a.head, rows=out, bars=verdict), open(a.json, 'w'), indent=1, default=float)
