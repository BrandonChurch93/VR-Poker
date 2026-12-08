#!/usr/bin/env python3
"""lip_roll_tuck.py: a TRIAL tool (B3731 (3)); it lands nothing. At ONE face (the laugh's peak unless --face) the upper lip's under
face (the lower roll of the lip, whose own normals look down, and the lip's inner wall and lining under it) is taken up to the
level of the lip's lowest forward-looking point, column by column, so that from the seat it stands behind the lip's front and
not under it. The step is written into the two shapes --into + Left/Right (mouthLowerDown unless --into: in src/faces/live.ts it
is set by the laughs alone, to 1.0 at Donnie's peak), so at rest and in every face without those shapes the head is as it was.
Rest points, normals, triangles and every other shape are written as they were (lip_lift.py's two ways of writing).

    python3 -B lip_roll_tuck.py --tier film --glb donnie-head.film.glb --out /dev/shm/x.glb [--report r.json]

Two later arguments (none given: the tool writes what it wrote before, byte for byte). --foot-both-sides: the foot line at x
is the LOWER of its own and the one at -x. The lip's forward-looking points stand thin near the corners (4 in the 6 mm round
x -42 against 9 round x 42 on film), so one side's foot was read 2.4 mm higher than the other's there and the roll raised past
the lip's lit band (reader tz4 on sheet m249: the band cut through at a corner).
--face-x-in A --face-x-out B: the step is whole where the point stands within A mm of the head's middle IN THE FACE, none
beyond B (the upper teeth of the fitted file stand on x -33.7 to 33.3 mm: outside them no tooth stands behind the roll, and
raising it shows the lining).

In the head's own frame, mm, y up, z forward, x to his left. IN THE FACE means: rest place + the face's shapes at their weights.
  the upper side   a point of the draw head (the hair, _PART 6, left out) that jawOpen 1 lowers by less than 15 mm, with rest y
                   from --y-low (-93) to --y-high (-70), rest |x| <= --x-out (40), and in the face within --z-back (14) mm in z
                   of the foremost upper-side point within 2.5 mm of its x.
  a FRONT point    an upper-side point of a skin row (a triangle row that owns texels) whose own NORMAL has z over 0.6 and leans
                   down by less than --lean (30) degrees, with rest y at or under --front-y (-79: the lip's lower part). A place where any
                   point is a front point is never moved.
  the foot line    Y0(x): in the face, the lowest y of the front points within 2.5 mm of x, read every mm of x and evened over
                   5 mm; zf(x): that point's z.
  taken up         every other upper-side place whose y in the face is under  Y0 + --rise (0.15) x (zf - z, if behind)
                   + --keep (0.1) x (y - the column's lowest y):  it is set to that y (the shelf rises a little to the back and
                   keeps the points' order), times 1 where rest |x| <= --x-in (31), falling smoothly to 0 at --x-out.
Only y is changed. Points at one rest place move as one. It judges nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, glbio
LAUGH = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25}
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default=''); ap.add_argument('--face', default=json.dumps(LAUGH)); ap.add_argument('--into', default='mouthLowerDown')
ap.add_argument('--lean', type=float, default=30.0); ap.add_argument('--x-in', type=float, default=31.0); ap.add_argument('--x-out', type=float, default=40.0); ap.add_argument('--y-low', type=float, default=-93.0); ap.add_argument('--y-high', type=float, default=-70.0)
ap.add_argument('--front-y', type=float, default=-79.0); ap.add_argument('--z-back', type=float, default=14.0); ap.add_argument('--rise', type=float, default=0.15); ap.add_argument('--keep', type=float, default=0.1)
ap.add_argument('--foot-both-sides', action='store_true'); ap.add_argument('--face-x-in', type=float, default=0.0); ap.add_argument('--face-x-out', type=float, default=0.0); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); face = json.loads(a.face); u = 1000.0
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); mi_, pr_ = glbio.mesh(J, B, 'head')
P = np.asarray(m['P'], np.float64) * u; N = np.asarray(m['N'], np.float64); S = np.asarray(m['S'], np.float64).copy(); T = np.asarray(m['T']).reshape(-1, 3)
part = np.asarray(glbio.acc(J, B, pr_['attributes']['_PART'])).reshape(-1) if '_PART' in pr_['attributes'] else None; nothair = np.ones(len(P), bool) if part is None else part != 6
own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % a.tier)))['fit']['linings']['trianglesThatOwnTexels']; skinpt = np.zeros(len(P), bool); skinpt[np.unique(T[:own])] = True
kL, kR = names.index(a.into + 'Left'), names.index(a.into + 'Right'); assert abs(face.get(a.into + 'Left', 0)) > 1e-6 and abs(face.get(a.into + 'Right', 0)) > 1e-6, 'the face does not set ' + a.into
F = P + sum(face[k] * S[names.index(k)] * u for k in face if k in names); jo = S[names.index('jawOpen')][:, 1] * u
up = nothair & (jo > -15.0) & (P[:, 1] >= a.y_low) & (P[:, 1] <= a.y_high) & (np.abs(P[:, 0]) <= a.x_out); iu = np.nonzero(up)[0]
zf = np.full(len(P), -1e9); foot = np.full(len(P), 1e9)
for i in iu: near = iu[np.abs(F[iu, 0] - F[i, 0]) <= 2.5]; zf[i] = F[near, 2].max()
up &= F[:, 2] >= zf - a.z_back; iu = np.nonzero(up)[0]
for i in iu: near = iu[np.abs(F[iu, 0] - F[i, 0]) <= 2.5]; foot[i] = F[near, 1].min()
lean = np.degrees(np.arcsin(np.clip(N[:, 1] / np.maximum(np.linalg.norm(N, axis=1), 1e-9), -1, 1))); front = up & skinpt & (N[:, 2] > 0.6) & (lean > -a.lean) & (P[:, 1] <= a.front_y); fi = np.nonzero(front)[0]
gx = np.arange(np.floor(F[iu, 0].min()), np.ceil(F[iu, 0].max()) + 1.0); gy = np.full(len(gx), np.nan); gz = np.full(len(gx), np.nan)
for n, x in enumerate(gx):
    near = fi[np.abs(F[fi, 0] - x) <= 2.5]
    if len(near): j = near[np.argmin(F[near, 1])]; gy[n] = F[j, 1]; gz[n] = F[j, 2]
ok = ~np.isnan(gy); gy = np.interp(gx, gx[ok], gy[ok]); gz = np.interp(gx, gx[ok], gz[ok]);
if a.foot_both_sides: g0 = gy.copy(); gy = np.minimum(g0, np.interp(-gx, gx, g0))   # the lower of the two sides' foot at each |x|: the step is never larger than the lower-standing side's
box = np.ones(5) / 5.0; pad = lambda v: np.convolve(np.concatenate([[v[0]] * 2, v, [v[-1]] * 2]), box, 'valid'); gy = pad(gy); gz = pad(gz)
key = {}; 
for i in iu: key.setdefault(tuple(np.round(P[i], 3)), []).append(i)
step = np.zeros(len(P)); places = 0
for k, idx in key.items():
    if front[idx].any(): continue
    i = idx[0]; y0 = float(np.interp(F[i, 0], gx, gy)); z0 = float(np.interp(F[i, 0], gx, gz)); want = y0 + a.rise * max(0.0, z0 - F[i, 2]) + a.keep * (F[i, 1] - foot[i])
    d = (want - F[i, 1]) * (1 - ss((abs(P[i, 0]) - a.x_in) / (a.x_out - a.x_in)))
    if a.face_x_out > 0: d *= 1 - ss((abs(F[i, 0]) - a.face_x_in) / (a.face_x_out - a.face_x_in))
    if d > 1e-4: step[idx] = d; places += 1
wl = ss((P[:, 0] + 6.0) / 12.0); old = S.copy(); S[kL][:, 1] += step * wl / face[a.into + 'Left'] / u; S[kR][:, 1] += step * (1 - wl) / face[a.into + 'Right'] / u
if set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}:
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2); by = 'glbedit.replace: the draw made anew from its arrays'
else:                                                          # a draw with rows glbedit does not write (rough's _FLOW): the two shapes' sparse lists alone are written again, every other byte range carried (lip_lift.py's way)
    Jw = json.loads(json.dumps(J)); Bw = bytes(B); mi_, prw = glbio.mesh(Jw, Bw, 'head'); vw = lambda i: (lambda v: Bw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(Jw['bufferViews'][i])
    blobs = [vw(i) for i in range(len(Jw['bufferViews']))]; used = {}
    for i, ac in enumerate(Jw['accessors']):
        for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(bv, []).append(i)
    for k in (kL, kR):
        ti = prw['targets'][k]['POSITION']; ac = Jw['accessors'][ti]
        if 'sparse' not in ac or 'bufferView' in ac: raise SystemExit(names[k] + ' is not a sparse list')
        for which in ('indices', 'values'):
            sp = ac['sparse'][which]
            if sp.get('byteOffset', 0) or used[sp['bufferView']] != [ti]: raise SystemExit(names[k] + ' shares its bytes')
        d = S[k].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if len(P) < 65536 else 5125
        blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
        blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist()
    ob = bytearray()
    for i, v in enumerate(Jw['bufferViews']):
        while len(ob) % 4: ob.append(0)
        v['byteOffset'] = len(ob); v['byteLength'] = len(blobs[i]); ob += blobs[i]
    Jw['buffers'][0]['byteLength'] = len(ob); glbio.save(a.out, Jw, bytes(ob)); by = "the two shapes' sparse lists alone written again, every other byte range carried"
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); S0 = np.asarray(m['S'], np.float64); ch = (np.abs(S3[kL] - S0[kL]).max(1) > 0) | (np.abs(S3[kR] - S0[kR]).max(1) > 0)
F3 = np.asarray(m3['P'], np.float64) * u + sum(face[k] * S3[names.index(k)] * u for k in face if k in names); mv = F3 - F
rep = dict(tool='pipeline/heads/donnie/tripo/lip_roll_tuck.py', says='a trial; it lands nothing', writtenBy=by, tier=a.tier, face=face, args=dict(into=a.into, lean=a.lean, xIn=a.x_in, xOut=a.x_out, footBothSides=a.foot_both_sides, faceXIn=a.face_x_in, faceXOut=a.face_x_out, yLow=a.y_low, yHigh=a.y_high, frontY=a.front_y, zBack=a.z_back, rise=a.rise, keep=a.keep),
           **{'in': os.path.basename(a.glb)}, inSha256=sha(a.glb), inBytes=os.path.getsize(a.glb), out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out), pointsOfTheUpperSide=int(up.sum()), frontPoints=int(front.sum()),
           footLineYInTheFaceLeastMost=[round(float(gy.min()), 2), round(float(gy.max()), 2)], footLineYInTheFaceEvery6Mm={str(int(x)): round(float(y), 1) for x, y in zip(gx[::6], gy[::6])}, placesTakenUp=places, pointsChanged=int(ch.sum()), ofThemPointsOfSkinRows=int((ch & skinpt).sum()), ofThemFrontPoints=int((ch & front).sum()),
           inTheFaceMostAPointMovesMm=round(float(np.abs(mv).max()), 3), inTheFaceMeanMoveOfTheChangedMm=round(float(np.abs(mv[ch, 1]).mean()), 3) if ch.any() else 0.0, changedXMostMm=round(float(np.abs(mv[:, 0]).max()), 6), changedZMostMm=round(float(np.abs(mv[:, 2]).max()), 6),
           restPointsApartMm=float(np.abs(np.asarray(m3['P']) - np.asarray(m['P'])).max() * u), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           otherShapesMostApartMm=float(max(np.abs(S3[i] - S0[i]).max() for i in range(len(names)) if i not in (kL, kR)) * u), otherDrawsBytesSame=all(bytes(glbedit.read(J3, B3, x['name'])['P']) == bytes(glbedit.read(J, B, x['name'])['P']) for x in J['meshes'] if x['name'] != 'head'))
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
