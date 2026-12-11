#!/usr/bin/env python3
"""ties_at_the_6th_row_in_his_points_to_ours_by_part.py (second builder; a read of a READER; it judges nothing, changes no file).

WHY: brandons_file_against_a_head_by_part.py takes, for each seen point of his file, the triangles touching the 6 nearest ROWS of
the head file. Job 1243 read values of the parts lids and ears that differ between two roughs whose rows differ in the hairline
box alone. The tree's answer is exact, so the 6 rows can part only where the 6th and the 7th nearest rows stand at ONE distance
(rows that stand twice or more at one place): which of them the tree answers is then not held by the rule.

HOW: it runs the READER'S OWN LINES (the text of the reader up to its line `res = []`, by exec, with the reader's arguments) so
that his points, the seen masks and tri_dist are the reader's, and builds each head's points, triangles and tree by the
reader's own lines copied below. FOR EACH HEAD ALONE, for each part box: the his points whose 6th and 7th nearest rows stand
at one distance (`tieAtThe6thRow`); and ANOTHER RULE, not the reader's and never laid beside its numbers as if it were:
`byPlaces`: the 6 nearest PLACES (rows at one place taken as one) and the triangles touching ANY row at those places; the his
points whose distance or draw by places is not the reader's, and the greatest such change.
IF TWO HEADS are given and they hold the same rows and triangles, also for each part: the his points whose distance or draw
DIFFERS between the two heads by the reader's rule, each in ONE class:
  touchedByAMovedRow    one of its 6 nearest rows, or a corner of one of its triangles, on either head, is a row whose place
                        differs between the two files;
  sixPlacesSameRowsNot  not touched; the 6 rows answered are not the same on the two heads, but the 6 PLACES are;
  sixPlacesDiffer       not touched; the 6 places are not the same;
  sixRowsSame           not touched; the same 6 rows;
and the same count by places.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); READER = os.path.join(HERE, 'brandons_file_against_a_head_by_part.py')
argv = sys.argv[1:]; out_path = None
if '--report' in argv: i = argv.index('--report'); out_path = argv[i + 1]; argv = argv[:i] + argv[i + 2:]
src = open(READER).read(); cut = src.index('\nres = []\n'); ns = {'__file__': READER, '__name__': 'reader_lines'}
sys.argv = [READER] + argv; exec(compile(src[:cut], READER, 'exec'), ns)
a = ns['a']; Glb = ns['Glb']; H = ns['H']; seenFront = ns['seenFront']; seenSide = ns['seenSide']; tri_dist = ns['tri_dist']; cKDTree = ns['cKDTree']; sha = ns['sha']
assert len(a.head) in (1, 2), 'one or two heads'
def load(h):
    name, path = h.split('=', 1); G = Glb(path); P = []; I = []; D = []; names = []; n0 = 0; eyes = []
    for n in G.g['nodes']:  # the reader's own lines
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        if n.get('name', '').startswith('eyeball'): eyes.append(off[0])
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); P.append(pp); I.append(ii + n0); D.append(np.full(len(ii), len(names))); n0 += len(pp)
        names.append(G.g['meshes'][n['mesh']]['name'])
    P = np.vstack(P); I = np.vstack(I); D = np.concatenate(D); tree = cKDTree(P)
    val = np.bincount(I.ravel(), minlength=len(P)); M = int(val.max()); adj = np.full((len(P), M), -1, np.int64); fill = np.zeros(len(P), np.int64)
    for t in range(len(I)):
        for v in I[t]: adj[v, fill[v]] = t; fill[v] += 1
    U, inv = np.unique(P, axis=0, return_inverse=True); inv = inv.ravel(); lists = [[] for _ in range(len(U))]
    for t in range(len(I)):
        for v in I[t]:
            if t not in lists[inv[v]]: lists[inv[v]].append(t)
    M2 = max(len(l) for l in lists); adjU = np.full((len(U), M2), -1, np.int64)
    for k, l in enumerate(lists): adjU[k, :len(l)] = l
    return dict(name=name, path=path, P=P, I=I, D=D, names=names, tree=tree, adj=adj, eyes=eyes, U=U, treeU=cKDTree(U), adjU=adjU, rows=len(P), places=len(U))
HEADS = [load(h) for h in a.head]; A = HEADS[0]; B = HEADS[1] if len(HEADS) == 2 else None
PAIR = B is not None and A['P'].shape == B['P'].shape and np.array_equal(A['I'], B['I'])
moved = np.any(A['P'] != B['P'], axis=1) if PAIR else np.zeros(len(A['P']), bool); movedTri = moved[A['I']].any(1); mv = A['P'][moved]
def read(h, Q, by_places):
    d_ = np.zeros(len(Q)); drw = np.zeros(len(Q), np.int64); NB = np.zeros((len(Q), 6), np.int64); touched = np.zeros(len(Q), bool); tie = np.zeros(len(Q), bool)
    for s in range(0, len(Q), 4000):
        q = Q[s:s + 4000]
        if by_places: nb = h['treeU'].query(q, k=6)[1]; T = h['adjU'][nb].reshape(len(q), -1)
        else:
            d7, nb7 = h['tree'].query(q, k=7); nb = h['tree'].query(q, k=6)[1]; tie[s:s + 4000] = d7[:, 5] == d7[:, 6]; T = h['adj'][nb].reshape(len(q), -1)
            if PAIR and len(h['P']) == len(moved): touched[s:s + 4000] = moved[nb].any(1)
        ok = T >= 0; Tc = np.where(ok, T, 0); P = h['P']; I = h['I']
        d = tri_dist(q, P[I[Tc, 0]], P[I[Tc, 1]], P[I[Tc, 2]]); d = np.where(ok, d, 1e9); j = d.argmin(1); d_[s:s + 4000] = d[np.arange(len(q)), j]; drw[s:s + 4000] = h['D'][Tc[np.arange(len(q)), j]]
        NB[s:s + 4000] = nb
        if PAIR and len(I) == len(movedTri): touched[s:s + 4000] |= (movedTri[Tc] & ok).any(1)
    return d_, drw, NB, touched, tie
def short(h, d, drw):
    q = lambda v: round(float(v), 2)
    return dict(median=q(np.median(d)), p95=q(np.percentile(d, 95)), greatest=q(d.max()), over1mm=int((d > 1).sum()), over3mm=int((d > 3).sum()), nearestOnDraw={h['names'][i]: int((drw == i).sum()) for i in range(len(h['names'])) if (drw == i).any()})
X = np.abs(H[:, 0]); Y = H[:, 1]; Z = H[:, 2]; EAR = (X >= 95) & (Y >= -75) & (Y <= 25) & (Z >= -172) & (Z <= -78) & seenSide
SEL = dict(brows=(X >= 12) & (X <= 70) & (Y >= 12) & (Y <= 34) & seenFront, lids=np.any([np.abs(H[:, 0] - e) <= 26 for e in A['eyes']], axis=0) & (Y >= -16) & (Y <= 12) & seenFront,
           nose=(X <= 26) & (Y >= -62) & (Y <= -12) & seenFront, lips=(X <= 42) & (Y >= -102) & (Y <= -76) & (Z >= 5) & seenFront, chin=(X <= 40) & (Y >= -150) & (Y <= -106) & seenFront,
           ears=EAR, hairline=(X <= 100) & (Y >= 70) & (Y <= 130) & (Z >= -60) & seenFront)
mvTree = cKDTree(mv) if len(mv) else None; parts = {}
for part, sel in SEL.items():
    Q = H[sel]; r = dict(hisPoints=int(len(Q))); got = []
    for h in HEADS:
        d, w, nb, t, tie = read(h, Q, False); e, u, _, _, _ = read(h, Q, True); ch = (d != e) | (w != u); got.append((d, w, nb, t, e, u))
        r[h['name']] = dict(tieAtThe6thRow=int(tie.sum()), byPlacesNotTheReaders=int(ch.sum()), ofThoseWithATie=int((ch & tie).sum()), greatestChangeMm=round(float(np.abs(d - e).max()), 3), theReaders=short(h, d, w), byPlaces=short(h, e, u))
        print(part, h['name'], 'his points', len(Q), '; tie at the 6th row', int(tie.sum()), '; by places not the reader\'s', int(ch.sum()), 'of those with a tie', int((ch & tie).sum()), 'greatest change mm', r[h['name']]['greatestChangeMm'], flush=True)
    if PAIR:
        (da, wa, na, ta, ea, ua), (db, wb, nb, tb, eb, ub) = got; dif = (da != db) | (wa != wb); t = ta | tb
        rowsSame = np.all(np.sort(na, 1) == np.sort(nb, 1), axis=1); V = [('x', 'f8'), ('y', 'f8'), ('z', 'f8')]
        pa = np.sort(np.ascontiguousarray(A['P'][na]).view(V).reshape(len(Q), 6), axis=1); pb = np.sort(np.ascontiguousarray(B['P'][nb]).view(V).reshape(len(Q), 6), axis=1); placesSame = np.all(pa == pb, axis=1)
        cl = dict(touchedByAMovedRow=int((dif & t).sum()), sixPlacesSameRowsNot=int((dif & ~t & ~rowsSame & placesSame).sum()), sixPlacesDiffer=int((dif & ~t & ~placesSame).sum()), sixRowsSame=int((dif & ~t & rowsSame).sum()))
        pr = dict(hisPointsThatDiffer=int(dif.sum()), distanceDiffers=int((da != db).sum()), drawDiffers=int((wa != wb).sum()), classes=cl, byPlacesHisPointsThatDiffer=int(((ea != eb) | (ua != ub)).sum()), byPlacesValuesTheSame=(short(A, ea, ua) == short(B, eb, ub)), theReadersValuesTheSame=(short(A, da, wa) == short(B, db, wb)))
        if dif.any() and mvTree is not None: pr['differingHisPointsToTheNearestMovedRowMm'] = dict(least=round(float(mvTree.query(Q[dif])[0].min()), 1))
        r['theTwoHeads'] = pr; print(part, 'the two heads: differ', pr['hisPointsThatDiffer'], cl, '; by places: differ', pr['byPlacesHisPointsThatDiffer'], '; values the same: the reader\'s', pr['theReadersValuesTheSame'], 'by places', pr['byPlacesValuesTheSame'], flush=True)
    parts[part] = r
try:
    top = subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
    co = dict(commit=subprocess.run(['git', '-C', top, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', top, 'status', '--porcelain'], capture_output=True, text=True).stdout.splitlines()))
except Exception: co = None
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), toolSha256=sha(os.path.abspath(__file__)), readersLinesRun=dict(file=os.path.basename(READER), sha256=sha(READER), upTo='res = []'), says=a.says, checkout=co,
           his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), heads=[dict(name=h['name'], file=os.path.basename(h['path']), sha256=sha(h['path']), rows=h['rows'], places=h['places'], rowsAtAPlaceHeldByAnotherRow=h['rows'] - h['places']) for h in HEADS],
           theTwoHeadsHoldTheSameRowsAndTriangles=bool(PAIR), rowsWhosePlaceDiffers=int(moved.sum()), parts=parts)
print('rows / places', [(h['name'], h['rows'], h['places']) for h in rep['heads']], '; rows whose place differs', rep['rowsWhosePlaceDiffers'])
if out_path: json.dump(rep, open(out_path, 'w'), indent=1); json.load(open(out_path))
