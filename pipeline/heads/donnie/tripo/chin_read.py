#!/usr/bin/env python3
"""chin_read.py: at a face, how far the chin's underside drops and how far the teeth's rows stand apart, read from a head file's own
points (reads only; numpy, glbio). No score.

    python3 chin_read.py HEAD.glb [HEAD2.glb ..] [--face '{"jawOpen":0.5,...}'] [--band-mm 6] [--report r.json]

The face defaults to the laugh's peak of the game: jawOpen 0.5, mouthSmileLeft/Right 1, mouthLowerDownLeft/Right 1, cheekSquintLeft/Right 0.75.
Every draw takes the shapes of the face that it carries (a draw without a shape keeps still, as on the page).

THE CHIN. On the draw 'head' (the hair's points, _PART 6, left out), in the band of +-band-mm either side of the middle (x 0), under the
lips' line and in front of the neck (z over --back-mm): the points' normals are worked out again from the triangles as they stand in the
face (area-weighted), so they turn with the skin. Three readings, each at rest and in the face, in mm (y up) and in parts of the distance
between the two balls' middles:
  front:      the point that stands farthest forward (greatest z) between --chin-top and --chin-low at rest, followed as the same point;
  underside:  the height at which the band's skin faces most downward (least normal y, mean over 3 mm of height) under the chin's front:
              the middle of the dark band a light from above leaves under a chin, which a picture from the front shows as the chin's lower edge;
  turn:       the height at which the skin under the chin's front first faces down by half or more (normal y -0.5 or less).
  patch:      THE READING THE BAR IS HELD TO HERE. The chin's own underside as the same skin: the middle's skin that at rest lies between
              --patch-top (-152) and --patch-foot (-168) mm, read at every 2 mm of its rest height by straight lines between the band's
              points, so that a tier with 2 points there and a tier with 7 are read alike. The reading is the mean height of those
              samples. (underside and turn are heights of a facing, which slide over the skin as it moves; patch does not.)
THE TEETH'S GAP, in the same band: the upper row's lowest point (film: draw teeth_upper; rough: the draw mouth's _PART 1) to the lower
row's highest point (film: teeth_lower; rough: _PART 2) in the face; below 0 the rows overlap. Said beside it: how far the lower row came down.
THE RATIOS: each chin reading's drop over the teeth's gap.
"""
import json, sys, numpy as np, glbio
av = sys.argv[1:]
def opt(k, d):
    if k in av:
        i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
    return d
face = json.loads(opt('--face', '{"jawOpen":0.5,"mouthSmileLeft":1,"mouthSmileRight":1,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75}'))
band = float(opt('--band-mm', 6)); back = float(opt('--back-mm', -35)); ctop = float(opt('--chin-top', -110)); clow = float(opt('--chin-low', -150)); rep = opt('--report', None); ptop = float(opt('--patch-top', -152)); pfoot = float(opt('--patch-foot', -168)); out = {}
def draw(J, B, name):
    ms = [m for m in J['meshes'] if m.get('name') == name]
    if not ms: return None
    m = ms[0]; pr = m['primitives'][0]; nm = (m.get('extras') or {}).get('targetNames') or []
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0
    D = np.zeros_like(P)
    for k, w in face.items():
        if k in nm: D += w * np.asarray(glbio.acc(J, B, pr['targets'][nm.index(k)]['POSITION']), float) * 1000.0
    part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None
    return P, D, part, np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3).astype(np.int64)
def normals(P, F):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
for p in av:
    J, B = glbio.load(p); P, D, part, F = draw(J, B, 'head')
    skin = np.ones(len(P), bool) if part is None else part != 6
    F = F[skin[F].all(1)]
    eyes = [np.array(n['translation']) * 1000 for n in J['nodes'] if n.get('name', '').startswith('eyeball')]
    iod = float(np.linalg.norm(eyes[0] - eyes[1])); row = dict(ballsApartMm=round(iod, 2), face=face)
    sel0 = skin & (np.abs(P[:, 0]) <= band) & (P[:, 2] > back)
    c = np.where(sel0 & (P[:, 1] <= ctop) & (P[:, 1] >= clow))[0]; fi = int(c[P[c, 2].argmax()])
    def read(Q):
        N = normals(Q, F); s = np.where(sel0 & (Q[:, 1] < Q[fi, 1]) & (Q[:, 1] > Q[fi, 1] - 75) & (N[:, 2] > 0))[0]
        ys = np.arange(Q[fi, 1], Q[fi, 1] - 75, -0.5); ny = np.full(len(ys), np.nan)
        for j, y in enumerate(ys):
            t = s[np.abs(Q[s, 1] - y) <= 1.5]
            if len(t): ny[j] = N[t, 1].mean()
        ok = ~np.isnan(ny); ny = np.interp(ys[::-1], ys[ok][::-1], ny[ok][::-1])[::-1]
        under = float(ys[int(ny.argmin())]); tr = np.where(ny <= -0.5)[0]
        return dict(front=float(Q[fi, 1]), underside=under, turn=float(ys[tr[0]]) if len(tr) else None, leastNormalY=round(float(ny.min()), 3))
    r0 = read(P); r1 = read(P + D)
    N0 = normals(P, F); pt = np.where(sel0 & (P[:, 1] < P[fi, 1]) & (P[:, 1] > P[fi, 1] - 75) & (N0[:, 2] > 0))[0]; pt = pt[np.argsort(P[pt, 1])]
    hs = np.arange(ptop, pfoot - 0.01, -2.0); r0['patch'] = float(hs.mean()); r1['patch'] = float((hs + np.interp(hs, P[pt, 1], D[pt, 1])).mean())
    row['patchBandPointsAtRestMm'] = [round(float(v), 1) for v in P[pt, 1][::-1] if pfoot - 25 <= v <= ptop + 15]
    if any(m.get('name') == 'teeth_upper' for m in J['meshes']):
        Pu, Du, _, _ = draw(J, B, 'teeth_upper'); Pl, Dl, _, _ = draw(J, B, 'teeth_lower')
    else:
        Pm, Dm, pm, _ = draw(J, B, 'mouth'); Pu, Du, Pl, Dl = Pm[pm == 1], Dm[pm == 1], Pm[pm == 2], Dm[pm == 2]
    bu = np.abs(Pu[:, 0]) <= band; bl = np.abs(Pl[:, 0]) <= band
    gap0 = float(Pu[bu, 1].min() - Pl[bl, 1].max()); gap1 = float((Pu + Du)[bu, 1].min() - (Pl + Dl)[bl, 1].max())
    row['teeth'] = dict(gapAtRestMm=round(gap0, 2), gapInTheFaceMm=round(gap1, 2), gapInTheFaceInBallsApart=round(gap1 / iod, 4), lowerRowCameDownMm=round(float(-Dl[bl, 1].mean()), 2))
    row['chin'] = {}
    for k in ('patch', 'front', 'underside', 'turn'):
        if r0[k] is None or r1[k] is None: row['chin'][k] = None; continue
        d = r0[k] - r1[k]
        row['chin'][k] = dict(atRestYmm=round(r0[k], 1), inTheFaceYmm=round(r1[k], 1), dropMm=round(d, 2), dropInBallsApart=round(d / iod, 4), dropOverTheTeethsGap=round(d / gap1, 3) if gap1 > 0 else None)
    row['leastNormalYAtRestAndInTheFace'] = [r0['leastNormalY'], r1['leastNormalY']]
    out[p] = row; print(p.split('/')[-1], json.dumps({k: v for k, v in row.items() if k != 'face'}))
if rep: json.dump(dict(tool='pipeline/heads/donnie/tripo/chin_read.py', bandMm=band, files=out), open(rep, 'w'), indent=1)
