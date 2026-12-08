#!/usr/bin/env python3
"""look_down_lids.py: a trial of Donnie's eyeLookDownLeft and eyeLookDownRight on both tiers (pipeline/heads/donnie/tripo; B1579 (5)).

   python3 look_down_lids.py --film IN.film.glb --rough IN.rough.glb --film-out OUT.film.glb --rough-out OUT.rough.glb
        [--lower-deg 0] [--outer-deg 0] [--outer-az 8,22,34,44] [--upper-middle 1.0] [--rough-own] [--report out.json]

   WHAT IT CHANGES: the two shapes eyeLookDownLeft and eyeLookDownRight of the draw "head", and nothing else: no point at rest, no normal,
   no colour, no triangle, no other shape (the report says how far the rest points lie from the file read: 0).
   1. FILM. --lower-deg D: the lower lid goes down with the look. Each point of the lower lid is turned D degrees times its weight about the
      ball's own side-to-side axis through the ball's middle (so it rides the ball, not through it), and that move is ADDED to what the
      shape already moves it. The weight is 1 on the lid's edge between the corners and falls to 0 at the corners, at 42 degrees under the
      ball's level and at 2 degrees under it (elevation and azimuth of the point at rest, seen from the ball's middle).
      --outer-deg D: the upper lid's outer shoulder comes down with the disc. Each point of the upper lid between 8 and 44 degrees of
      azimuth toward the temple (full from 22 to 34) and between 2 degrees under and 32 over the ball's level (full from 4 to 20) is turned
      D degrees times its weight about the same axis, ADDED to what the shape already moves it. --outer-az A0,A1,A2,A3 sets those four
      azimuths (0 at A0, full from A1 to A2, 0 at A3). From the seat the near eye's disc at frame 33 stands over azimuths 6 to 34 and the
      shoulder beside it over 34 to 40 (MEASURED by column on the stills of 8,22,34,44: the lid came down 2 px over the whole disc).
      --upper-middle K: the upper lid's move (points at rest over the ball's level) is multiplied by K at the lid's middle, by 1 at the
      corners (the same fall across the lid). 1 changes nothing.
   2. ROUGH, unless --rough-own: its two shapes are made from the film's as they stand after 1: each rough point within 60 mm of a ball
      takes the mean of the film's moves at the four film points nearest to it at rest, weighted by 1 / distance squared (a film point
      under 0.001 mm away gives its own move). Both tiers then carry one lid motion. With --rough-own the rough shapes get step 1 as the
      film does and nothing is carried over.
   It writes two new files; it changes no file it reads. No score."""
import argparse, hashlib, json, numpy as np
from scipy.spatial import cKDTree
import glbedit
ap = argparse.ArgumentParser()
for k in ('film', 'rough', 'film-out', 'rough-out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--lower-deg', type=float, default=0.0); ap.add_argument('--upper-middle', type=float, default=1.0); ap.add_argument('--outer-deg', type=float, default=0.0); ap.add_argument('--outer-az', default='8,22,34,44'); ap.add_argument('--rough-own', action='store_true'); ap.add_argument('--report')
a = ap.parse_args(); OAZ = [float(v) for v in a.outer_az.split(',')]
SIDES = (('Left', 'eyeball_L', 1.0), ('Right', 'eyeball_R', -1.0)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ss = lambda x, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))

def angles(P, c, sign):
    p = (P - c) * 1000.0; r = np.linalg.norm(p, axis=1); return p, r, np.degrees(np.arctan2(sign * p[:, 0], p[:, 2])), np.degrees(np.arcsin(np.clip(p[:, 1] / np.maximum(r, 1e-9), -1, 1)))

def step1(m, balls, rep):
    S = np.asarray(m['S']).astype(np.float64).copy(); P = np.asarray(m['P']).astype(np.float64); names = m['names']
    for side, ball, sign in SIDES:
        k = names.index('eyeLookDown' + side); p, r, az, el = angles(P, balls[ball], sign)
        front = (p[:, 2] > 0) & (r > 17) & (r < 32)
        across = 1 - ss(np.abs(az - 6), 16, 36)                                            # 1 at the lid's middle, 0 at the corners
        if a.lower_deg:
            w = front * across * ss(-el, 2, 12) * (1 - ss(-el, 24, 42)); th = np.radians(a.lower_deg) * w
            y = p[:, 1] * np.cos(th) - p[:, 2] * np.sin(th); z = p[:, 2] * np.cos(th) + p[:, 1] * np.sin(th)
            S[k, :, 1] += (y - p[:, 1]) / 1000.0; S[k, :, 2] += (z - p[:, 2]) / 1000.0
            rep.setdefault('lowerLid', {})[side] = {'pointsMoved': int((w > 1e-6).sum()), 'mostAddedMm': round(float(np.hypot(y - p[:, 1], z - p[:, 2]).max()), 3)}
        if a.outer_deg:
            w = front * ss(az, OAZ[0], OAZ[1]) * (1 - ss(az, OAZ[2], OAZ[3])) * ss(el, -2, 4) * (1 - ss(el, 20, 32)); th = np.radians(a.outer_deg) * w
            y = p[:, 1] * np.cos(th) - p[:, 2] * np.sin(th); z = p[:, 2] * np.cos(th) + p[:, 1] * np.sin(th)
            S[k, :, 1] += (y - p[:, 1]) / 1000.0; S[k, :, 2] += (z - p[:, 2]) / 1000.0
            rep.setdefault('outerShoulder', {})[side] = {'pointsMoved': int((w > 1e-6).sum()), 'mostAddedMm': round(float(np.hypot(y - p[:, 1], z - p[:, 2]).max()), 3)}
        if a.upper_middle != 1.0:
            w = front * across * (el > 0); S[k] = S[k] * (1 + (a.upper_middle - 1) * w)[:, None]
            rep.setdefault('upperLid', {})[side] = {'pointsScaled': int((w > 1e-6).sum())}
    return S

def write(path_in, path_out, S_new, rep):
    J, B = glbedit.load(path_in); m = glbedit.read(J, B, 'head'); P0 = np.asarray(m['P']).copy(); S0 = np.asarray(m['S']).astype(np.float64)
    m2 = dict(m); m2['S'] = S_new.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(path_out, J2, B2)
    J3, B3 = glbedit.load(path_out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S']).astype(np.float64); names = m['names']
    other = [n for n in names if not n.startswith('eyeLookDown')]
    rep.update({'in': path_in, 'inSha256': sha(path_in), 'out': path_out, 'outSha256': sha(path_out), 'restPointsApartMm': float(np.abs(np.asarray(m3['P']) - P0).max() * 1000.0),
                'normalsSame': bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), 'trianglesSame': bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
                'otherShapesMostApartMm': float(max(np.abs(S3[names.index(n)] - S0[names.index(n)]).max() for n in other) * 1000.0),
                'shapes': {n: {'mostMoveMmBefore': round(float(np.linalg.norm(S0[names.index(n)], axis=1).max() * 1000.0), 3), 'mostMoveMmAfter': round(float(np.linalg.norm(S3[names.index(n)], axis=1).max() * 1000.0), 3),
                               'pointsMovedBefore': int((np.linalg.norm(S0[names.index(n)], axis=1) > 1e-9).sum()), 'pointsMovedAfter': int((np.linalg.norm(S3[names.index(n)], axis=1) > 1e-9).sum())} for n in ('eyeLookDownLeft', 'eyeLookDownRight')}})

def balls_of(J): return {n['name']: np.array(n['translation'], np.float64) for n in J['nodes'] if n.get('name', '').startswith('eyeball')}
out = {'tool': 'pipeline/heads/donnie/tripo/look_down_lids.py', 'lowerDeg': a.lower_deg, 'outerDeg': a.outer_deg, 'outerAzimuths': OAZ, 'upperMiddle': a.upper_middle, 'roughMadeFromTheFilms': not a.rough_own, 'film': {}, 'rough': {}}
Jf, Bf = glbedit.load(a.film); mf = glbedit.read(Jf, Bf, 'head'); Sf = step1(mf, balls_of(Jf), out['film']); write(a.film, a.film_out, Sf, out['film'])
Jr, Br = glbedit.load(a.rough); mr = glbedit.read(Jr, Br, 'head'); br = balls_of(Jr)
if a.rough_own: Sr = step1(mr, br, out['rough'])
else:
    Sr = np.asarray(mr['S']).astype(np.float64).copy(); Pf = np.asarray(mf['P']).astype(np.float64); Pr = np.asarray(mr['P']).astype(np.float64); tree = cKDTree(Pf)
    for side, ball, sign in SIDES:
        k = mr['names'].index('eyeLookDown' + side); kf = mf['names'].index('eyeLookDown' + side); near = np.nonzero(np.linalg.norm(Pr - br[ball], axis=1) < 0.060)[0]
        d, i = tree.query(Pr[near], k=4); w = 1.0 / np.maximum(d, 1e-6) ** 2; w = w / w.sum(1)[:, None]; mv = (Sf[kf][i] * w[:, :, None]).sum(1)
        Sr[k] = 0; Sr[k, near] = mv
        out['rough'].setdefault('carriedOver', {})[side] = {'roughPointsWithin60Mm': int(len(near)), 'farthestNearestFilmPointMm': round(float(d[:, 0].max() * 1000.0), 3), 'meanNearestFilmPointMm': round(float(d[:, 0].mean() * 1000.0), 3)}
write(a.rough, a.rough_out, Sr, out['rough'])
print(json.dumps(out, indent=1))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
