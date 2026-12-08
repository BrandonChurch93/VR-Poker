#!/usr/bin/env python3
"""lip_lift.py: a TRIAL tool (B3551 (2)); it lands nothing. In ONE shape of the draw head (viseme_aa unless --shape), the upper lip's
points are moved up by --mm at the middle, less toward the sides, the nose and the back, so that the lip's lower edge in the spoken
frame stands higher. Rest points, normals, triangles and every other shape are written as they were (glbedit.replace: the draw made
anew from its arrays; a shape nobody changed comes out with the bytes it had).

    python3 -B lip_lift.py --tier rough --glb donnie-head.rough.glb --out /dev/shm/x.glb --mm 0.52 [--report r.json]

Which points, in the head's own frame at rest (mm, y up, z forward), each with a weight 0..1 that multiplies --mm:
  the upper side   jawOpen 1 lowers the point by less than 15 mm (no point of the lower lip or the jaw), and its rest y is --y-low
                   (-92) or higher;
  across           1 where |x| <= --x-in (16), falling smoothly to 0 at |x| = --x-out (30);
  up the lip       1 where rest y <= --y-full (-86), falling smoothly to 0 at --y-none (-74, under the nose);
  to the back      1 where z is within --z-in (8) mm of the foremost upper-side point near that x (within 3 mm of x), falling smoothly
                   to 0 at --z-out (20) mm behind it: the lip's inner side goes with its edge, the deep lining does not.
Only y is changed. It judges nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default=''); ap.add_argument('--shape', default='viseme_aa'); ap.add_argument('--mm', type=float, required=True)
ap.add_argument('--x-in', type=float, default=16.0); ap.add_argument('--x-out', type=float, default=30.0); ap.add_argument('--y-low', type=float, default=-92.0); ap.add_argument('--y-full', type=float, default=-86.0); ap.add_argument('--y-none', type=float, default=-74.0); ap.add_argument('--z-in', type=float, default=8.0); ap.add_argument('--z-out', type=float, default=20.0); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); u = 1000.0
P = np.asarray(m['P'], np.float64) * u + np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * u
S = np.asarray(m['S'], np.float64).copy(); jo = S[names.index('jawOpen')][:, 1] * u
up = (jo > -15.0) & (P[:, 1] >= a.y_low) & (P[:, 1] <= a.y_none) & (np.abs(P[:, 0]) <= a.x_out)
zf = np.full(len(P), -1e9)
for i in np.nonzero(up)[0]: zf[i] = P[up & (np.abs(P[:, 0] - P[i, 0]) <= 3.0), 2].max()
w = np.zeros(len(P)); w[up] = (1 - ss((np.abs(P[up, 0]) - a.x_in) / (a.x_out - a.x_in))) * (1 - ss((P[up, 1] - a.y_full) / (a.y_none - a.y_full))) * ss((P[up, 2] - (zf[up] - a.z_out)) / (a.z_out - a.z_in))
k = names.index(a.shape); old = S[k].copy(); S[k][:, 1] += a.mm * w / u
import glbio
mi_, pr_ = glbio.mesh(J, B, 'head')
if set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}:
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2); by = 'glbedit.replace: the draw made anew from its arrays'
else:                                                          # a draw with rows glbedit does not write (the hair's _FLOW on rough): the one shape's sparse list alone is written again, every other byte range carried (deep_points_with_the_skin.py's way)
    Jw = json.loads(json.dumps(J)); Bw = bytes(B); mi_, pr_ = glbio.mesh(Jw, Bw, 'head'); vw = lambda i: (lambda v: Bw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(Jw['bufferViews'][i])
    blobs = [vw(i) for i in range(len(Jw['bufferViews']))]; used = {}
    for i, ac in enumerate(Jw['accessors']):
        for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(bv, []).append(i)
    ti = pr_['targets'][k]['POSITION']; ac = Jw['accessors'][ti]
    if 'sparse' not in ac or 'bufferView' in ac: raise SystemExit(a.shape + ' is not a sparse list')
    for which in ('indices', 'values'):
        sp = ac['sparse'][which]
        if sp.get('byteOffset', 0) or used[sp['bufferView']] != [ti]: raise SystemExit(a.shape + ' shares its bytes')
    d = S[k].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if len(P) < 65536 else 5125
    blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
    blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist()
    ob = bytearray()
    for i, v in enumerate(Jw['bufferViews']):
        while len(ob) % 4: ob.append(0)
        v['byteOffset'] = len(ob); v['byteLength'] = len(blobs[i]); ob += blobs[i]
    Jw['buffers'][0]['byteLength'] = len(ob); glbio.save(a.out, Jw, bytes(ob)); by = "the one shape's sparse list alone written again, every other byte range carried"
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); S0 = np.asarray(m['S'], np.float64); ch = np.abs(S3[k] - S0[k]).max(1) > 0
rep = dict(tool='pipeline/heads/donnie/tripo/lip_lift.py', says='a trial; it lands nothing', writtenBy=by, tier=a.tier, args=dict(shape=a.shape, mm=a.mm, xIn=a.x_in, xOut=a.x_out, yLow=a.y_low, yFull=a.y_full, yNone=a.y_none, zIn=a.z_in, zOut=a.z_out), **{'in': os.path.basename(a.glb)}, inSha256=sha(a.glb), inBytes=os.path.getsize(a.glb),
           out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out), pointsOfTheUpperSide=int(up.sum()), pointsWithTheWholeLift=int((w > 0.999).sum()), pointsChanged=int(ch.sum()), mostAPointsMoveChangedMm=round(float(np.abs(S3[k] - S0[k]).max() * u), 3),
           changedXMostMm=round(float(np.abs(S3[k][:, 0] - S0[k][:, 0]).max() * u), 6), changedZMostMm=round(float(np.abs(S3[k][:, 2] - S0[k][:, 2]).max() * u), 6),
           restPointsApartMm=float(np.abs(np.asarray(m3['P']) - np.asarray(m['P'])).max() * u), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           otherShapesMostApartMm=float(max(np.abs(S3[i] - S0[i]).max() for i in range(len(names)) if i != k) * u), otherDrawsBytesSame=all(bytes(glbedit.read(J3, B3, x['name'])['P']) == bytes(glbedit.read(J, B, x['name'])['P']) for x in J['meshes'] if x['name'] != 'head'))
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
