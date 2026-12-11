#!/usr/bin/env python3
"""brandons_file_against_a_head_by_part_stable_under_ties.py (second builder; B6221 (1)): a SECOND reader of his seen points to our
triangles that stands BESIDE brandons_file_against_a_head_by_part.py. That reader is NOT changed; no bar is reworded for this
one; no count already written is replaced by it; the two rules are printed side by side.

    python3 -B brandons_file_against_a_head_by_part_stable_under_ties.py --his HIS.glb --head NAME=HEAD.glb [--head ...]
        [--mm-a-px 0.5863] [--says TEXT] [--shuffle-seed 1] [--sent-report SENT_READERS.json] [--report r.json]

THE WEAKNESS (named in READER_TIES_AT_THE_6TH_ROW_WORDS_AND_FORECAST.md, taken by the lead in B6221 (1)): the sent reader takes,
for each seen point of his file, the triangles touching the 6 nearest ROWS of the head file. Where rows stand twice at one
place the 6th and 7th nearest rows stand at one distance and the rule does not hold which of them is taken; the answer can
then turn with the order of the rows, and it takes fewer triangles than the places around the point hold.

THIS READER'S RULE ("places with ties"): rows at one place (the same three numbers) are ONE place. For each seen point of his
file: EVERY place that stands not farther than the 6th nearest place (so places at the 6th place's own distance are all taken),
and the triangles touching ANY row at those places; the distance is the least distance to those triangles (the sent reader's
own tri_dist); where triangles of two draws stand at that one least distance the draw named is the one that comes first in
the file's list of draws. Nothing in it reads the order of rows or of triangles.

HOW: it runs the sent reader's OWN LINES up to its line `res = []` (by exec, with its arguments), so his points, the seen masks,
the part boxes' inputs and tri_dist are the sent reader's. Each head is read FOUR times: by the sent reader's rule (its lines
copied here: "sixRows") and by this rule ("placesWithTies"), each with the rows and triangles as in the file and with rows and
triangles SHUFFLED in memory (--shuffle-seed; no file is written). Each read gives the sent reader's own values per part.
Counted: values of sixRows as in the file that differ from --sent-report (0 or this is not a copy of that rule); for each rule
the values that differ between the file's order and the shuffled order; the two rules side by side per part; the his points
at which more than 6 places were taken. It judges nothing and calls nothing met.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); READER = os.path.join(HERE, 'brandons_file_against_a_head_by_part.py')
argv = sys.argv[1:]; opt = {'--report': None, '--shuffle-seed': '1', '--sent-report': None}
for k_ in list(opt):
    if k_ in argv: i_ = argv.index(k_); opt[k_] = argv[i_ + 1]; argv = argv[:i_] + argv[i_ + 2:]
src = open(READER).read(); cut = src.index('\nres = []\n'); ns = {'__file__': READER, '__name__': 'reader_lines'}
sys.argv = [READER] + argv; exec(compile(src[:cut], READER, 'exec'), ns)
a = ns['a']; Glb = ns['Glb']; H = ns['H']; seenFront = ns['seenFront']; seenSide = ns['seenSide']; tri_dist = ns['tri_dist']; cKDTree = ns['cKDTree']; sha = ns['sha']; KQ = 16
def load(path):
    G = Glb(path); P = []; I = []; D = []; names = []; n0 = 0; eyes = []
    for n in G.g['nodes']:  # the sent reader's own lines
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        if n.get('name', '').startswith('eyeball'): eyes.append(off[0])
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); P.append(pp); I.append(ii + n0); D.append(np.full(len(ii), len(names))); n0 += len(pp)
        names.append(G.g['meshes'][n['mesh']]['name'])
    return np.vstack(P), np.vstack(I), np.concatenate(D), names, eyes
def tables(P, I):
    tree = cKDTree(P); val = np.bincount(I.ravel(), minlength=len(P)); M = int(val.max()); adj = np.full((len(P), M), -1, np.int64); fill = np.zeros(len(P), np.int64)
    for t in range(len(I)):  # the sent reader's own lines
        for v in I[t]: adj[v, fill[v]] = t; fill[v] += 1
    U, inv = np.unique(P, axis=0, return_inverse=True); inv = inv.ravel(); lists = [set() for _ in range(len(U))]
    for t in range(len(I)):
        for v in I[t]: lists[inv[v]].add(t)
    M2 = max(len(l) for l in lists); adjU = np.full((len(U), M2), -1, np.int64)
    for k, l in enumerate(lists): adjU[k, :len(l)] = sorted(l)
    return tree, adj, U, cKDTree(U), adjU
def reads(P, I, D, names, eyes):
    tree, adj, U, treeU, adjU = tables(P, I); more6 = {}
    def read_rows(sel):  # the sent reader's own lines
        Q = H[sel]; out = np.zeros(len(Q)); drw = np.zeros(len(Q), np.int64)
        for s in range(0, len(Q), 4000):
            q = Q[s:s + 4000]; nb = tree.query(q, k=6)[1]; T = adj[nb].reshape(len(q), -1); ok = T >= 0; Tc = np.where(ok, T, 0)
            d = tri_dist(q, P[I[Tc, 0]], P[I[Tc, 1]], P[I[Tc, 2]]); d = np.where(ok, d, 1e9); j = d.argmin(1); out[s:s + 4000] = d[np.arange(len(q)), j]; drw[s:s + 4000] = D[Tc[np.arange(len(q)), j]]
        return out, drw, Q, 0
    def read_places(sel):
        Q = H[sel]; out = np.zeros(len(Q)); drw = np.zeros(len(Q), np.int64); over6 = 0
        for s in range(0, len(Q), 1000):
            q = Q[s:s + 1000]; dd, nb = treeU.query(q, k=KQ); keep = dd <= dd[:, 5:6]; assert not keep[:, KQ - 1].any(), 'more than %d places stand at the 6th place\'s distance' % (KQ - 1); over6 += int((keep.sum(1) > 6).sum())
            T = np.where(keep[:, :, None], adjU[nb], -1).reshape(len(q), -1); ok = T >= 0; Tc = np.where(ok, T, 0)
            d = tri_dist(q, P[I[Tc, 0]], P[I[Tc, 1]], P[I[Tc, 2]]); d = np.where(ok, d, 1e9); m = d.min(1); out[s:s + 1000] = m; drw[s:s + 1000] = np.where(ok & (d == m[:, None]), D[Tc], 10 ** 9).min(1)
        return out, drw, Q, over6
    def stats(read, sel):  # the sent reader's own lines, but for the last key
        d, drw, Q, over6 = read(sel)
        if not len(d): return dict(hisPoints=0)
        q = lambda v: dict(mm=round(float(v), 2), px=round(float(v) / a.mm_a_px, 2)); k = int(d.argmax())
        return dict(hisPoints=int(len(d)), median=q(np.median(d)), p95=q(np.percentile(d, 95)), greatest=q(d.max()), greatestAtMm=[round(float(v), 1) for v in Q[k]], greatestOnDraw=names[drw[k]], over1mm=int((d > 1).sum()), over3mm=int((d > 3).sum()),
                    nearestOnDraw={names[i]: int((drw == i).sum()) for i in range(len(names)) if (drw == i).any()}, over1mmOnDraw={names[i]: int(((drw == i) & (d > 1)).sum()) for i in range(len(names)) if ((drw == i) & (d > 1)).any()}, hisPointsWithMoreThan6PlacesTaken=over6)
    X = np.abs(H[:, 0]); Y = H[:, 1]; Z = H[:, 2]; EAR = (X >= 95) & (Y >= -75) & (Y <= 25) & (Z >= -172) & (Z <= -78) & seenSide; out = {}
    BOX = dict(brows=(X >= 12) & (X <= 70) & (Y >= 12) & (Y <= 34) & seenFront, lids=np.any([np.abs(H[:, 0] - e) <= 26 for e in eyes], axis=0) & (Y >= -16) & (Y <= 12) & seenFront, nose=(X <= 26) & (Y >= -62) & (Y <= -12) & seenFront,
               lips=(X <= 42) & (Y >= -102) & (Y <= -76) & (Z >= 5) & seenFront, chin=(X <= 40) & (Y >= -150) & (Y <= -106) & seenFront, ears=EAR, earHisLeft=EAR & (H[:, 0] > 0), earHisRight=EAR & (H[:, 0] < 0),
               hairline=(X <= 100) & (Y >= 70) & (Y <= 130) & (Z >= -60) & seenFront)  # the sent reader's own boxes
    for rule, rd in (('sixRows', read_rows), ('placesWithTies', read_places)): out[rule] = {k: stats(rd, s) for k, s in BOX.items()}
    return out, dict(rows=int(len(P)), places=int(len(U)), rowsAtAPlaceHeldByAnotherRow=int(len(P) - len(U)), mostTrianglesAtARow=int(adj.shape[1]), mostTrianglesAtAPlace=int(adjU.shape[1]))
def leaves(v, path=''):
    if isinstance(v, dict):
        for k, w in v.items(): yield from leaves(w, path + '/' + str(k))
    elif isinstance(v, list):
        for i, w in enumerate(v): yield from leaves(w, path + '/' + str(i))
    else: yield path, v
def differ(A, B, drop=('hisPointsWithMoreThan6PlacesTaken',)):
    la = {p: v for p, v in leaves(A) if p.split('/')[-1] not in drop}; lb = {p: v for p, v in leaves(B) if p.split('/')[-1] not in drop}; d = sorted(p for p in set(la) | set(lb) if la.get(p) != lb.get(p)); by = {}
    for p in d: by.setdefault(p.split('/')[1], []).append(dict(at=p, a=la.get(p), b=lb.get(p)))
    return dict(valuesRead=len(la), valuesThatDiffer=len(d), byPart={k: len(v) for k, v in by.items()}, differing=by)
SENT = {h['file']['sha256']: h['parts'] for h in json.load(open(opt['--sent-report']))['heads']} if opt['--sent-report'] else {}; res = []
for h in a.head:
    name, path = h.split('=', 1); P, I, D, names, eyes = load(path); s256 = sha(path); asFile, counts = reads(P, I, D, names, eyes)
    rng = np.random.default_rng(int(opt['--shuffle-seed'])); perm = rng.permutation(len(P)); inv = np.zeros(len(P), np.int64); inv[perm] = np.arange(len(P)); tperm = rng.permutation(len(I)); shuf, _ = reads(P[perm], inv[I][tperm], D[tperm], names, eyes)
    r = dict(name=name, file=dict(path=path, sha256=s256), draws=names, **counts, sixRowsAsInTheFileAgainstTheSentReport=differ(SENT[s256], asFile['sixRows']) if s256 in SENT else 'no head of this sha256 in the sent report',
             sixRowsFileOrderAgainstShuffled=differ(asFile['sixRows'], shuf['sixRows']), placesWithTiesFileOrderAgainstShuffled=differ(asFile['placesWithTies'], shuf['placesWithTies']), sixRowsAgainstPlacesWithTiesAsInTheFile=differ(asFile['sixRows'], asFile['placesWithTies']),
             partsWhereACountByPlacesReadsOverTheSixRows=[k for k in asFile['sixRows'] if asFile['sixRows'][k]['hisPoints'] and any(asFile['placesWithTies'][k][c] > asFile['sixRows'][k][c] for c in ('over1mm', 'over3mm')) or asFile['sixRows'][k]['hisPoints'] and asFile['placesWithTies'][k]['greatest']['mm'] > asFile['sixRows'][k]['greatest']['mm']],
             asInTheFile=asFile, rowsAndTrianglesShuffled=shuf)
    res.append(r); sr = r['sixRowsAsInTheFileAgainstTheSentReport']
    print(name, s256[:8], 'rows', counts['rows'], 'places', counts['places'], '| sixRows as in the file against the sent report: values that differ', sr['valuesThatDiffer'] if isinstance(sr, dict) else sr, '| file order against shuffled, values that differ: sixRows', r['sixRowsFileOrderAgainstShuffled']['valuesThatDiffer'], json.dumps(r['sixRowsFileOrderAgainstShuffled']['byPart']), '; placesWithTies', r['placesWithTiesFileOrderAgainstShuffled']['valuesThatDiffer'], '| parts where a count by places reads over the six rows', r['partsWhereACountByPlacesReadsOverTheSixRows'], flush=True)
    for k in asFile['sixRows']:
        A_ = asFile['sixRows'][k]; B_ = asFile['placesWithTies'][k]
        if A_['hisPoints']: print('   %s (his points %d) sixRows ; placesWithTies: over 1 mm %d ; %d | over 3 mm %d ; %d | greatest %.2f ; %.2f mm | median %.2f ; %.2f | more than 6 places taken at %d his points' % (k, A_['hisPoints'], A_['over1mm'], B_['over1mm'], A_['over3mm'], B_['over3mm'], A_['greatest']['mm'], B_['greatest']['mm'], A_['median']['mm'], B_['median']['mm'], B_['hisPointsWithMoreThan6PlacesTaken']), flush=True)
if opt['--report']:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brandons_file_against_a_head_by_part_stable_under_ties.py', toolSha256=sha(os.path.abspath(__file__)), theSentReader=dict(file='brandons_file_against_a_head_by_part.py', sha256=sha(READER), itsLinesRun='up to its line res = []'), says=a.says,
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])), his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), mmAPx=a.mm_a_px, shuffleSeed=int(opt['--shuffle-seed']),
                   sentReport=dict(file=os.path.basename(opt['--sent-report']), sha256=sha(opt['--sent-report'])) if opt['--sent-report'] else None,
                   rules=dict(sixRows='the sent reader\'s rule: the triangles touching the 6 nearest rows of the head file', placesWithTies='every place not farther than the 6th nearest place (rows at one place are one place) and the triangles touching any row at those places; least distance; of draws at that one distance the first in the file\'s list'), heads=res), open(opt['--report'], 'w'), indent=1)
