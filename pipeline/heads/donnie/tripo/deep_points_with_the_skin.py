#!/usr/bin/env python3
"""deep_points_with_the_skin.py: points of the head draw that lie deep under the skin at rest take, in named shapes, the move of the skin
straight in front of them (numpy). A trial tool: it writes a copy, never a head file of the folder unless --out names one.

    python3 deep_points_with_the_skin.py --glb IN.glb --rows 18375,18376,.. [--shapes jawOpen,viseme_aa | all] [--least-under 10]
                                         [--mixes '{"widestSpeech":{..}}'] [--out OUT.glb] [--report r.json]   (IN.json beside IN.glb, or --json)

WHY (B2512 (3), the floor; B2571 (4)): rows of the skin's paint at the bottom of the pocket behind the lower lip lie 34 to 41 mm under the
chin's skin at rest. As the jaw opens the chin's skin goes down and back (about 40 mm down and 29 mm back at jawOpen 1) and these rows
go about 19 mm down and 2 mm back, so they come to stand above the lower lip's edge and the page draws them, in the skin's paint, in the
mouth's opening (box_px_what.py reads it: skinRowsFromUnderTheSkinJoinedToTheOpeningByMmUnderItAtRest).
THE POINTS: the points of --rows and every point of the draw that stands at one of their places at rest (within 0.001 mm), of which
only those are taken that have THE SKIN straight in front of them at rest, along the head's z, --least-under mm away or more.
THE SKIN: the draw's triangles that own texels (rows under fit.linings.trianglesThatOwnTexels of the json), that hold none of the points
of --rows or of their places, whose normal at rest has z over 0. Of those straight in front of a point, the frontmost is taken.
With --box x0,x1,y0,y1,z0,z1 (mm at rest) instead of --rows: every point of the draw in the box (of any row, linings too) is asked, and
THE SKIN is every forward-facing triangle that owns texels and holds no point at the asked point's own place; the frontmost straight in
front is taken, so a point is taken only when it lies --least-under mm or more behind the outermost skin along z.
THE MOVE: in each of --shapes, a point's move becomes the move of the place of that skin triangle straight in front of it (the three
corners' moves weighed by the point's place in the triangle at rest, seen along z). So the point stays as far under that skin in the
shape as it lies at rest. Points at one place take one move (the first's).
Nothing else is written: no point at rest, no triangle, no normal, no colour, no other shape, no other draw.
--mixes: for each mix, how far under that same skin triangle's place each point stands, before and after (least, middle, most).
What it does not read: how the place looks. That takes the stills from the seat and box_px_what.py on the file it wrote.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, glbio

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', default=''); ap.add_argument('--rows', default=''); ap.add_argument('--box', default=''); ap.add_argument('--shapes', default='jawOpen,viseme_aa')
ap.add_argument('--least-under', type=float, default=10.0); ap.add_argument('--mixes', default=''); ap.add_argument('--out', default=''); ap.add_argument('--report', default=''); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rows = [int(r) for r in (open(a.rows).read() if os.path.exists(a.rows) else a.rows).split(',') if r.strip()]
if bool(rows) == bool(a.box): raise SystemExit('give --rows or --box, one of them')
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64); S0 = np.asarray(m['S'], np.float64); S = S0.copy()
P = np.asarray(m['P'], np.float64) * 1000; own = json.load(open(a.json or a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']
shapes = names if a.shapes == 'all' else [s for s in a.shapes.split(',') if s]; si = [names.index(s) for s in shapes]
_, grp = np.unique(np.round(P * 1e3).astype(np.int64), axis=0, return_inverse=True); grp = grp.reshape(-1)
if rows: K = np.nonzero(np.isin(grp, np.unique(grp[np.unique(T[rows])])))[0]
else: bx = [float(v) for v in a.box.split(',')]; K = np.nonzero((P[:, 0] >= bx[0]) & (P[:, 0] <= bx[1]) & (P[:, 1] >= bx[2]) & (P[:, 1] <= bx[3]) & (P[:, 2] >= bx[4]) & (P[:, 2] <= bx[5]))[0]
isK = np.zeros(len(P), bool); isK[K] = True
sk = T[:own][~isK[T[:own]].any(1)] if rows else T[:own]; A, Bb, C = P[sk[:, 0]], P[sk[:, 1]], P[sk[:, 2]]; sk = sk[np.cross(Bb - A, C - A)[:, 2] > 0]; A, Bb, C = P[sk[:, 0]], P[sk[:, 1]], P[sk[:, 2]]
den = (Bb[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - Bb[:, 0]) * (A[:, 1] - C[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1)
lox = np.minimum(np.minimum(A[:, 0], Bb[:, 0]), C[:, 0]); hix = np.maximum(np.maximum(A[:, 0], Bb[:, 0]), C[:, 0]); loy = np.minimum(np.minimum(A[:, 1], Bb[:, 1]), C[:, 1]); hiy = np.maximum(np.maximum(A[:, 1], Bb[:, 1]), C[:, 1])
took = {}; first = {}                                          # point -> (skin triangle's three points, three weights, mm under at rest)
for i in K:
    g = int(grp[i])
    if g in first: took[int(i)] = first[g]; continue
    x, y, z = P[i]; c = np.nonzero(ok & (lox <= x) & (hix >= x) & (loy <= y) & (hiy >= y))[0]
    w0 = ((Bb[c, 1] - C[c, 1]) * (x - C[c, 0]) + (C[c, 0] - Bb[c, 0]) * (y - C[c, 1])) / den[c]; w1 = ((C[c, 1] - A[c, 1]) * (x - C[c, 0]) + (A[c, 0] - C[c, 0]) * (y - C[c, 1])) / den[c]; w2 = 1 - w0 - w1
    t = w0 * A[c, 2] + w1 * Bb[c, 2] + w2 * C[c, 2] - z; hit = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (t > 0) & (grp[sk[c]] != g).all(1)
    if not hit.any(): continue
    j = np.nonzero(hit)[0][np.argmax(t[hit])]
    if t[j] < a.least_under: continue
    first[g] = (sk[c[j]], np.array([w0[j], w1[j], w2[j]]), float(t[j])); took[int(i)] = first[g]
for i, (tri, w, _) in took.items():
    for s in si: S[s][i] = (w[:, None] * S0[s][tri]).sum(0)
ch = np.abs(S - S0).max(2) * 1000                                # shape x point, mm
under = lambda Sx, mix: [float((w * (P[tri] + sum(wt * Sx[names.index(n)][tri] * 1000 for n, wt in mix.items()))[:, 2]).sum() - (P[i] + sum(wt * Sx[names.index(n)][i] * 1000 for n, wt in mix.items()))[2]) for i, (tri, w, _) in took.items()]
q3 = lambda v: [round(float(x), 2) for x in np.percentile(v, [0, 50, 100])] if len(v) else None
out = dict(tool='pipeline/heads/donnie/tripo/deep_points_with_the_skin.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), rows=(rows if len(rows) <= 80 else len(rows)) if rows else None, boxMmAtRest=a.box or None, shapes=shapes if len(shapes) <= 12 else len(shapes),
           leastUnderMm=a.least_under, pointsOfTheRowsAndTheirPlacesOrInTheBox=int(len(K)), pointsTakenOfRowsThatOwnTexels=int(len(set(took) & set(np.unique(T[:own]).tolist()))), pointsTaken=len(took), pointsNotTakenNoSkinInFrontOrLessUnder=int(len(K) - len(took)), mmUnderTheSkinAtRestLeastMiddleMost=q3([t for _, _, t in took.values()]),
           pointsWhoseMoveChangedByShape={names[s]: int((ch[s] > 0).sum()) for s in si if (ch[s] > 0).any()}, mostAPointsMoveChangedMmByShape={names[s]: round(float(ch[s].max()), 3) for s in si if (ch[s] > 0).any()})
if a.mixes:
    mixes = json.loads(a.mixes) if a.mixes.lstrip().startswith('{') else json.load(open(a.mixes))
    out['mmUnderThatSkinAtEachMixLeastMiddleMost'] = {n: dict(before=q3(under(S0, mix)), after=q3(under(S, mix))) for n, mix in mixes.items()}
if a.out:
    mi_, pr_ = glbio.mesh(J, B, 'head')
    if set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}:
        m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2); out['writtenBy'] = 'glbedit.replace: the draw made anew from its arrays'
    else:                                                      # a draw with rows glbedit does not write (the hair's _FLOW on rough): each named shape's sparse list alone is written again, every other byte range carried (rows_back.py's way)
        Jw = json.loads(json.dumps(J)); Bw = bytes(B); mi_, pr_ = glbio.mesh(Jw, Bw, 'head'); vw = lambda i: (lambda v: Bw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(Jw['bufferViews'][i])
        blobs = [vw(i) for i in range(len(Jw['bufferViews']))]; used = {}
        for i, ac in enumerate(Jw['accessors']):
            for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(bv, []).append(i)
        for s_ in si:
            if not (ch[s_] > 0).any(): continue
            ti = pr_['targets'][s_]['POSITION']; ac = Jw['accessors'][ti]
            if 'sparse' not in ac or 'bufferView' in ac: raise SystemExit(names[s_] + ' is not a sparse list')
            for which in ('indices', 'values'):
                sp = ac['sparse'][which]
                if sp.get('byteOffset', 0) or used[sp['bufferView']] != [ti]: raise SystemExit(names[s_] + ' shares its bytes')
            d = S[s_].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if len(P) < 65536 else 5125
            blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
            blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist()
        ob = bytearray()
        for i, v in enumerate(Jw['bufferViews']):
            while len(ob) % 4: ob.append(0)
            v['byteOffset'] = len(ob); v['byteLength'] = len(blobs[i]); ob += blobs[i]
        glbio.save(a.out, Jw, bytes(ob)); out['writtenBy'] = "each named shape's sparse list alone written again, every other byte range carried"
    J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i in range(len(names)) if i not in si]
    out['wrote'] = dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)); out['mostAnyOtherShapeChanged'] = float(np.abs(S3[other] - S0[other]).max()) if other else None
    out['pointsAtRestMovedMost'] = float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max()); out['pointsNotTakenWhoseMoveChanged'] = int((np.abs(S3 - S0).max(2).max(0)[[i for i in range(len(P)) if i not in took]] > 0).sum())
    out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
    out['everyOtherDrawsBytesSame'] = 'not read here: glb_rows_diff.py reads it'
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out)[:3000])
