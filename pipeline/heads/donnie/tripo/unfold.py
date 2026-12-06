"""unfold.py: where a shape, or a face of the tests, turns a seen triangle of the skin over, the moves of the points there are evened out
until it no longer does (numpy, scipy). The rest places are not touched.

    python3 unfold.py --glb TIER.glb --out OUT.glb --seen 0:OWN[,A:B] [--faces faces_of_the_tests.json] [--report x.json]

THE CAUSE this mends (MEASURED on the film head of b0d0b97c with the smile of the tests): the rest places stand on Brandon's surface, the moves
came over from the old head point by point. Where his surface has a deep crease that the old head had not (the nose's wing, the fold from the
wing to the mouth's corner, the lids' rims) two neighbours take moves that differ by more than the crease is wide, and the triangles between
them turn over: they face away from the eye, and what stands behind them (the dark side, or the lining) is seen as torn dark pieces.

WHAT IT DOES. A triangle counts as turned in a face when its own facing there is more than 90 degrees from its facing at rest (triangles
under --least-area mm2 are not judged). Faces tried, in this order: every shape alone at 1; every left and right pair together at 1; the
faces of --faces. For a face with turned triangles among --seen, the points of those triangles with --rings rings round them take, in every
shape of that face, a move nearer the mean of their neighbours' moves (--steps steps of --blend), and the face is read again; the rings grow
by one each round, to --rounds rounds. A move is only ever replaced by a mean of moves, so no point moves farther than the farthest did.
The rims of the openings keep their moves (the places a judged triangle shares with one that is not judged: the lips' line, the lids' edges,
the hair's line), unless --free-rims: what the tests' rows read there stays, the skin beside it follows. With --leaders-keep a point whose move is longer than
the mean of its neighbours' keeps it, and only the points that lag are drawn along (the corner of the mouth keeps its rise; the skin beside
it goes with it). --grow 0: the rings do not grow. A round after which more than --gain of the turned triangles are still turned is taken
back and the face is left; a turned triangle whose three points are all held is not counted.
Points at one place (the copies along a seam) are kept together where a move is evened; where none is, every copy keeps its own.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.sparse import coo_matrix

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); ap.add_argument('--faces')
ap.add_argument('--seen', required=True, help='ranges of the head draw\'s triangles that are judged, as A:B,A:B'); ap.add_argument('--rings', type=int, default=1); ap.add_argument('--rounds', type=int, default=8)
ap.add_argument('--steps', type=int, default=6); ap.add_argument('--blend', type=float, default=0.5); ap.add_argument('--least-area', type=float, default=0.02); ap.add_argument('--floor-mm', type=float, default=0.0)
ap.add_argument('--free-rims', action='store_true'); ap.add_argument('--grow', type=int, default=1); ap.add_argument('--gain', type=float, default=0.8); ap.add_argument('--leaders-keep', action='store_true'); ap.add_argument('--hold', default='', help='boxes in mm, x0,y0,z0,x1,y1,z1;..., whose points keep their moves'); ap.add_argument('--only', default='', help='shapes to mend, by a part of the name, a,b; default all')
a = ap.parse_args()

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64) * 1000.0; T = np.asarray(m['T']).reshape(-1, 3); S = np.asarray(m['S'], np.float64) * 1000.0; names = list(m['names']); n = len(P)
rep = dict(tool='unfold.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), seen=a.seen, rings=a.rings, rounds=a.rounds, steps=a.steps, blend=a.blend, leastAreaMm2=a.least_area)
_, g = np.unique(np.round(P, 3), axis=0, return_inverse=True); g = g.ravel(); ng = int(g.max()) + 1; cnt = np.bincount(g, minlength=ng).astype(np.float64)
Sp = np.zeros((len(S), ng, 3))
for k in range(len(S)):
    for c in range(3): Sp[k, :, c] = np.bincount(g, S[k, :, c], minlength=ng) / cnt
Tg = g[T]; E = np.unique(np.sort(np.concatenate([Tg[:, [0, 1]], Tg[:, [1, 2]], Tg[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]
A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(ng, ng)).tocsr(); deg = np.maximum(np.asarray(A.sum(1)).ravel(), 1.0)
seen = np.zeros(len(T), bool)
for r_ in a.seen.split(','):
    x0, x1 = r_.split(':'); seen[int(x0):int(x1)] = True
Pg = np.zeros((ng, 3)); Pg[g] = P; held = np.zeros(ng, bool)
if not a.free_rims:      # the rims of the openings (places that a judged triangle shares with one that is not judged: the lips' line, the lids' edges,
    in_seen = np.zeros(ng, bool); in_seen[Tg[seen].ravel()] = True; in_other = np.zeros(ng, bool); in_other[Tg[~seen].ravel()] = True; held = in_seen & in_other      # the hair's line) keep their moves
    rep_rims = int(held.sum())
for b_ in [b_ for b_ in a.hold.split(';') if b_]:
    v = np.array(b_.split(','), float); held |= ((Pg >= v[:3]) & (Pg <= v[3:])).all(1)


def facing(Q):
    c = np.cross(Q[Tg[:, 1]] - Q[Tg[:, 0]], Q[Tg[:, 2]] - Q[Tg[:, 0]]); ar = np.linalg.norm(c, axis=1); return c / np.maximum(ar[:, None], 1e-12), 0.5 * ar


n0, a0 = facing(Pg)


def turned(w):
    Q = Pg.copy()
    for nm, v in w.items(): Q += v * Sp[names.index(nm)]
    n1, a1 = facing(Q); return seen & ((n0 * n1).sum(1) < 0) & (a0 > a.least_area) & (a1 > a.least_area), a1


faces = [(nm, {nm: 1.0}) for nm in names]
for nm in names:
    if nm.endswith('Left') and nm[:-4] + 'Right' in names: faces.append((nm[:-4] + 'Left+Right', {nm: 1.0, nm[:-4] + 'Right': 1.0}))
if a.faces:
    for nm, w in json.load(open(a.faces)).items(): faces.append((nm, {k: v for k, v in w.items() if k in names}))
only = [o for o in a.only.split(',') if o]; rep['pointsHeld'] = int(held.sum())
before = {nm: turned(w) for nm, w in faces}; rep['turnedBefore'] = {nm: dict(triangles=int(t_.sum()), areaMm2=round(float(a1[t_].sum()), 1)) for nm, (t_, a1) in before.items() if t_.any()}
far0 = np.linalg.norm(Sp, axis=2).max(1); log = {}; evened = np.zeros((len(S), ng), bool)
for nm, w in faces:
    ks = [names.index(k) for k in w if (not only or any(o in k for o in only))]
    if not ks: continue
    for rnd in range(a.rounds):
        t_, a1 = turned(w); t_ &= ~held[Tg].all(1)      # a turned triangle whose three points are all held is left: nothing here can right it
        if not t_.any(): break
        sel = np.zeros(ng, bool); sel[Tg[t_].ravel()] = True
        for _ in range(a.rings + (rnd if a.grow else 0)): sel = sel | ((A @ sel.astype(np.float64)) > 0)
        sel &= ~held; keep_ = Sp[ks].copy(); was_ = evened[ks].copy()
        for k in ks:
            D = Sp[k]; evened[k] |= sel
            for _ in range(a.steps):
                M = (A @ D) / deg[:, None]; go = sel & ((np.linalg.norm(M, axis=1) > np.linalg.norm(D, axis=1)) if a.leaders_keep else True)
                D[go] = (1 - a.blend) * D[go] + a.blend * M[go]
        t2, _ = turned(w); t2 &= ~held[Tg].all(1)
        if int(t2.sum()) > a.gain * int(t_.sum()):      # a round that rights too few is taken back, and the face is left as it is
            Sp[ks] = keep_; evened[ks] = was_; log.setdefault(nm, []).append(dict(turned=int(t_.sum()), pointsEvened=int(sel.sum()), turnedAfter=int(t2.sum()), takenBack=True)); break
        log.setdefault(nm, []).append(dict(turned=int(t_.sum()), pointsEvened=int(sel.sum()), turnedAfter=int(t2.sum())))
after = {nm: turned(w) for nm, w in faces}; rep['turnedAfter'] = {nm: dict(triangles=int(t_.sum()), areaMm2=round(float(a1[t_].sum()), 1)) for nm, (t_, a1) in after.items() if t_.any()}
rep['rounds_'] = log; far1 = np.linalg.norm(Sp, axis=2).max(1); rep['shapesWhoseFarthestMoveGrew'] = [names[k] for k in range(len(names)) if far1[k] > far0[k] + 1e-9]
S2 = S.copy()      # only the evened places of the evened shapes are written (there the copies at one place take one move); every other move stands as it was
for k in range(len(S)):
    i_ = np.nonzero(evened[k][g])[0]; S2[k, i_] = Sp[k, g[i_]]
moved = np.linalg.norm(S2 - S, axis=2); rep['pointsWhoseMoveChanged'] = int((moved.max(0) > 1e-6).sum()); rep['mostAMoveChangedMm'] = round(float(moved.max()), 3)
rep['shapesChanged'] = {names[k]: dict(points=int((moved[k] > 1e-6).sum()), mostMm=round(float(moved[k].max()), 3)) for k in range(len(names)) if (moved[k] > 1e-6).any()}
if a.floor_mm > 0:
    far_ = np.linalg.norm(S2, axis=2); tiny = (far_ > 0) & (far_ < a.floor_mm); S2[tiny] = 0.0; rep['movesUnderTheFloorDropped'] = dict(floorMm=a.floor_mm, entries=int(tiny.sum()))
m2 = dict(m); m2['S'] = (S2 / 1000.0).astype(np.float32)
J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
rep['bytes'] = os.path.getsize(a.out); rep['sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in rep if k not in ('rounds_', 'shapesChanged')}))
