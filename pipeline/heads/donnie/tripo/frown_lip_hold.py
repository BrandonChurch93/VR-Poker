#!/usr/bin/env python3
"""frown_lip_hold.py: a TRIAL tool (B3582 (2)); it lands nothing. In the shapes named by --shapes of the draw head (mouthFrownLeft and
mouthFrownRight unless given), the upper lip's points keep less of the shape's DOWNWARD move at the middle: a point's y move, where it
is downward, is multiplied by 1 - --hold * weight. Rest points, normals, triangles and every other shape are written as they were.

    python3 -B frown_lip_hold.py --tier rough --glb donnie-head.rough.glb --out /dev/shm/x.glb [--hold 1] [--report r.json]

Which points, in the head's own frame at rest (mm, y up, z forward), each with a weight 0..1 (lip_lift.py's own fields, its own words):
  the upper side   jawOpen 1 lowers the point by less than 15 mm (no point of the lower lip or the jaw), and its rest y is --y-low
                   (-92) or higher;
  across           1 where |x| <= --x-in (10), falling smoothly to 0 at |x| = --x-out (20);
  up the lip       1 where rest y <= --y-full (-86), falling smoothly to 0 at --y-none (-74, under the nose);
  to the back      1 where z is within --z-in (8) mm of the foremost upper-side point near that x (within 3 mm of x), falling smoothly
                   to 0 at --z-out (20) mm behind it.
With --lower H (0 unless given) the lower lip's points keep less of the same downward move too, by 1 - H * weight:
  the lower side   jawOpen 1 lowers the point by 15 mm or more, and its rest y is --ly-none (-106) or higher;
  across           as the upper side's;
  down the lip     1 where rest y >= --ly-full (-96), falling smoothly to 0 at --ly-none (-106);
  to the back      as the upper side's, from the foremost lower-side point near that x.
Only y is changed, and only where the shape moves the point down. It judges nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default='')
ap.add_argument('--shapes', default='mouthFrownLeft,mouthFrownRight'); ap.add_argument('--hold', type=float, default=1.0)
ap.add_argument('--x-in', type=float, default=10.0); ap.add_argument('--x-out', type=float, default=20.0); ap.add_argument('--y-low', type=float, default=-92.0); ap.add_argument('--y-full', type=float, default=-86.0); ap.add_argument('--y-none', type=float, default=-74.0); ap.add_argument('--z-in', type=float, default=8.0); ap.add_argument('--z-out', type=float, default=20.0)
ap.add_argument('--lower', type=float, default=0.0); ap.add_argument('--ly-full', type=float, default=-96.0); ap.add_argument('--ly-none', type=float, default=-106.0); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); u = 1000.0; shapes = [s for s in a.shapes.split(',') if s]
P = np.asarray(m['P'], np.float64) * u + np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * u
S = np.asarray(m['S'], np.float64).copy(); jo = S[names.index('jawOpen')][:, 1] * u
up = (jo > -15.0) & (P[:, 1] >= a.y_low) & (P[:, 1] <= a.y_none) & (np.abs(P[:, 0]) <= a.x_out)
zf = np.full(len(P), -1e9)
for i in np.nonzero(up)[0]: zf[i] = P[up & (np.abs(P[:, 0] - P[i, 0]) <= 3.0), 2].max()
w = np.zeros(len(P)); w[up] = (1 - ss((np.abs(P[up, 0]) - a.x_in) / (a.x_out - a.x_in))) * (1 - ss((P[up, 1] - a.y_full) / (a.y_none - a.y_full))) * ss((P[up, 2] - (zf[up] - a.z_out)) / (a.z_out - a.z_in))
lo = (jo <= -15.0) & (P[:, 1] >= a.ly_none) & (np.abs(P[:, 0]) <= a.x_out); wl = np.zeros(len(P))
if a.lower:
    zl = np.full(len(P), -1e9)
    for i in np.nonzero(lo)[0]: zl[i] = P[lo & (np.abs(P[:, 0] - P[i, 0]) <= 3.0), 2].max()
    wl[lo] = (1 - ss((np.abs(P[lo, 0]) - a.x_in) / (a.x_out - a.x_in))) * (1 - ss((a.ly_full - P[lo, 1]) / (a.ly_full - a.ly_none))) * ss((P[lo, 2] - (zl[lo] - a.z_out)) / (a.z_out - a.z_in))
ks = [names.index(s) for s in shapes]
for k in ks:
    y = S[k][:, 1]; down = y < 0; y[down] *= (1 - a.hold * w[down]) * (1 - a.lower * wl[down]); S[k][:, 1] = y
mi_, pr_ = glbio.mesh(J, B, 'head')
if set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}:
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2); by = 'glbedit.replace: the draw made anew from its arrays'
else:
    Jw = json.loads(json.dumps(J)); Bw = bytes(B); mi_, pr_ = glbio.mesh(Jw, Bw, 'head'); vw = lambda i: (lambda v: Bw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(Jw['bufferViews'][i])
    blobs = [vw(i) for i in range(len(Jw['bufferViews']))]; used = {}
    for i, ac in enumerate(Jw['accessors']):
        for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(bv, []).append(i)
    for k in ks:
        ti = pr_['targets'][k]['POSITION']; ac = Jw['accessors'][ti]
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
    Jw['buffers'][0]['byteLength'] = len(ob); glbio.save(a.out, Jw, bytes(ob)); by = "each named shape's sparse list alone written again, every other byte range carried"
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); S0 = np.asarray(m['S'], np.float64)
rep = dict(tool='pipeline/heads/donnie/tripo/frown_lip_hold.py', says='a trial; it lands nothing', writtenBy=by, tier=a.tier, args=dict(shapes=shapes, hold=a.hold, xIn=a.x_in, xOut=a.x_out, yLow=a.y_low, yFull=a.y_full, yNone=a.y_none, zIn=a.z_in, zOut=a.z_out, **(dict(lower=a.lower, lyFull=a.ly_full, lyNone=a.ly_none) if a.lower else {})), **{'in': os.path.basename(a.glb)}, inSha256=sha(a.glb), inBytes=os.path.getsize(a.glb),
           out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out), pointsOfTheUpperSide=int(up.sum()), pointsWithTheWholeHold=int((w > 0.999).sum()), **(dict(pointsOfTheLowerSide=int(lo.sum()), lowerPointsWithTheWholeHold=int((wl > 0.999).sum())) if a.lower else {}),
           byShape={names[k]: dict(pointsChanged=int((np.abs(S3[k] - S0[k]).max(1) > 0).sum()), mostAPointsMoveChangedMm=round(float(np.abs(S3[k] - S0[k]).max() * u), 3), changedXMostMm=round(float(np.abs(S3[k][:, 0] - S0[k][:, 0]).max() * u), 6), changedZMostMm=round(float(np.abs(S3[k][:, 2] - S0[k][:, 2]).max() * u), 6)) for k in ks},
           restPointsApartMm=float(np.abs(np.asarray(m3['P']) - np.asarray(m['P'])).max() * u), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           otherShapesMostApartMm=float(max(np.abs(S3[i] - S0[i]).max() for i in range(len(names)) if i not in ks) * u), otherDrawsBytesSame=all(bytes(glbedit.read(J3, B3, x['name'])['P']) == bytes(glbedit.read(J, B, x['name'])['P']) for x in J['meshes'] if x['name'] != 'head'))
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
