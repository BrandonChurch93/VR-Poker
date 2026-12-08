#!/usr/bin/env python3
"""lip_middle_with_smile.py --glb IN --out OUT [--report R] --smile A [--down D]: a TRIAL file for the row of B4096 (1) (the upper
lip's lower edge at the laugh's hold stands under the line between the mouth's corners). It lands nothing and it writes no
file of the repo.

What it does, on the draw 'head' alone of a film or a rough head file (rough: --corner-points 524,475; its hair's points in the
field rise with the skin under them): to the y moves of mouthSmileLeft/Right it adds a rise of the upper lip
that is A mm (per unit of the shape) at the mouth's middle and falls to nothing at the corners,
    rise(x, y) = A * cos(pi/2 * |x| / XC) ** POW * (1 - smoothstep((y - YFULL) / (YZERO - YFULL))),   x, y the point's REST place, mm,
on every point of the upper side (jawOpen's y move above --jaw mm, rest y from --y-low up, |x| under XC). With --down D the
same field times D is taken off the y moves of mouthLowerDownLeft/Right, so a face that sets both shapes at 1 keeps the
edge where it stood when D = A. The split between the Left and the Right shape is lip_edge_level.py's (a smooth step over
x -6 to +6 mm). Only y moves of the four shapes change: no rest place, no normal, no triangle, no other shape, no other draw.
The field's form was read off the film ecafd11e at the hold (MEASURED there: the edge under the corner line by 5.7 mm at
x 0, 4.7 at rest x 12, 3.2 at 20, 1.5 at 30, 0.4 at 34; XC 37 and POW 1.3 follow those within 0.4 mm). It judges nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbedit, glbio
HOLD = {"mouthSmileLeft": 0.75, "mouthSmileRight": 0.75, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "mouthLowerDownLeft": 0.4, "mouthLowerDownRight": 0.4}
PEAK = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25}
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default='')
ap.add_argument('--smile', type=float, required=True); ap.add_argument('--down', type=float, default=0.0); ap.add_argument('--x-corner', type=float, default=37.0); ap.add_argument('--pow', type=float, default=1.3)
ap.add_argument('--y-full', type=float, default=-84.0); ap.add_argument('--y-zero', type=float, default=-60.0); ap.add_argument('--y-low', type=float, default=-93.0); ap.add_argument('--jaw', type=float, default=-15.0)
ap.add_argument('--corner-points', default='2111,2342'); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p) and '/VR-Poker/' not in os.path.abspath(a.out)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); u = 1000.0
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64) * u; S = np.asarray(m['S'], np.float64).copy(); S0 = S.copy()
jo = S[names.index('jawOpen')][:, 1] * u; side = (jo > a.jaw) & (P[:, 1] >= a.y_low) & (P[:, 1] <= a.y_zero) & (np.abs(P[:, 0]) < a.x_corner)
field = np.where(side, np.cos(np.pi / 2 * np.clip(np.abs(P[:, 0]) / a.x_corner, 0, 1)) ** a.pow * (1 - ss((P[:, 1] - a.y_full) / (a.y_zero - a.y_full))), 0.0)
wl = ss((P[:, 0] + 6.0) / 12.0); k = {n: names.index(n) for n in ('mouthSmileLeft', 'mouthSmileRight', 'mouthLowerDownLeft', 'mouthLowerDownRight')}
S[k['mouthSmileLeft']][:, 1] += a.smile * field * wl / u; S[k['mouthSmileRight']][:, 1] += a.smile * field * (1 - wl) / u
S[k['mouthLowerDownLeft']][:, 1] -= a.down * field * wl / u; S[k['mouthLowerDownRight']][:, 1] -= a.down * field * (1 - wl) / u
mi_, pr_ = glbio.mesh(J, B, 'head')
if set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}:
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2); by = 'glbedit.replace: the draw made anew from its arrays'
else:                                                          # a draw with rows glbedit does not write (rough's _FLOW): the four shapes' sparse lists alone are written again, every other byte range carried (lip_edge_level.py's way)
    Jw = json.loads(json.dumps(J)); Bw = bytes(B); mi_, prw = glbio.mesh(Jw, Bw, 'head'); vw = lambda i: (lambda v: Bw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(Jw['bufferViews'][i])
    blobs = [vw(i) for i in range(len(Jw['bufferViews']))]; used = {}
    for i, ac in enumerate(Jw['accessors']):
        for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(bv, []).append(i)
    for kk in k.values():
        ti = prw['targets'][kk]['POSITION']; ac = Jw['accessors'][ti]
        if 'sparse' not in ac or 'bufferView' in ac: raise SystemExit(names[kk] + ' is not a sparse list')
        for which in ('indices', 'values'):
            sp = ac['sparse'][which]
            if sp.get('byteOffset', 0) or used[sp['bufferView']] != [ti]: raise SystemExit(names[kk] + ' shares its bytes')
        d = S[kk].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if len(P) < 65536 else 5125
        blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
        blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist()
    ob = bytearray()
    for i, v in enumerate(Jw['bufferViews']):
        while len(ob) % 4: ob.append(0)
        v['byteOffset'] = len(ob); v['byteLength'] = len(blobs[i]); ob += blobs[i]
    Jw['buffers'][0]['byteLength'] = len(ob); glbio.save(a.out, Jw, bytes(ob)); by = "the four shapes' sparse lists alone written again, every other byte range carried"
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); ca, cb = [int(x) for x in a.corner_points.split(',')]
def foot(Sx, face):                                   # the lowest point of the upper side's front within 2.5 mm of each x of the face, against the line between the two corner points
    F = P + sum(v * Sx[names.index(n)] * u for n, v in face.items()); iu = np.nonzero((jo > a.jaw) & (P[:, 1] >= a.y_low) & (P[:, 1] <= -66.0) & (P[:, 2] > 0))[0]
    zf = np.array([F[iu[np.abs(F[iu, 0] - F[i, 0]) <= 2.5], 2].max() for i in iu]); iu = iu[F[iu, 2] >= zf - 14.0]; out = {}
    for x in (-30, -15, 0, 15, 30):
        near = iu[np.abs(F[iu, 0] - x) <= 2.5]; j = near[np.argmin(F[near, 1])]; line = F[ca, 1] + (F[cb, 1] - F[ca, 1]) * (x - F[ca, 0]) / (F[cb, 0] - F[ca, 0]); out[str(x)] = [round(float(F[j, 1]), 2), round(float(line - F[j, 1]), 2)]
    return out
ch = np.zeros(len(P), bool)
for n in k.values(): ch |= np.abs(S3[n] - S0[n]).max(1) > 0
others = [i for i in range(len(names)) if i not in k.values()]
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_middle_with_smile.py', says='a trial; it lands nothing', writtenBy=by, args=dict(smile=a.smile, down=a.down, xCorner=a.x_corner, pow=a.pow, yFull=a.y_full, yZero=a.y_zero, yLow=a.y_low, jaw=a.jaw, cornerPoints=[ca, cb]),
           **{'in': os.path.basename(a.glb)}, inSha256=sha(a.glb), inBytes=os.path.getsize(a.glb), out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out), pointsOfTheHeadDraw=int(len(P)), pointsChanged=int(ch.sum()),
           smileYMoveAddedMostMm=round(float((S3[k['mouthSmileLeft']] + S3[k['mouthSmileRight']] - S0[k['mouthSmileLeft']] - S0[k['mouthSmileRight']])[:, 1].max() * u), 3),
           lowerDownYMoveTakenOffMostMm=round(float(-(S3[k['mouthLowerDownLeft']] + S3[k['mouthLowerDownRight']] - S0[k['mouthLowerDownLeft']] - S0[k['mouthLowerDownRight']])[:, 1].min() * u), 3),
           changedXMostMm=float(max(np.abs(S3[n] - S0[n])[:, 0].max() for n in k.values()) * u), changedZMostMm=float(max(np.abs(S3[n] - S0[n])[:, 2].max() for n in k.values()) * u),
           atTheHoldFootYAndMmUnderTheCornerLineByFaceX=dict(before=foot(S0, HOLD), after=foot(S3, HOLD)), atThePeakFootYAndMmUnderTheCornerLineByFaceX=dict(before=foot(S0, PEAK), after=foot(S3, PEAK)),
           restPointsApartMm=float(np.abs(np.asarray(m3['P']) - np.asarray(m['P'])).max() * u), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           otherShapesMostApartMm=float(max(np.abs(S3[i] - S0[i]).max() for i in others) * u), otherDrawsBytesSame=all(bytes(glbedit.read(J3, B3, x['name'])['P']) == bytes(glbedit.read(J, B, x['name'])['P']) for x in J['meshes'] if x['name'] != 'head'))
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
