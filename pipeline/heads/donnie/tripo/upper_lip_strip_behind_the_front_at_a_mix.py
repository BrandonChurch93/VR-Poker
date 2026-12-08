#!/usr/bin/env python3
"""upper_lip_strip_behind_the_front_at_a_mix.py: a BUILDER of a trial file under /tmp (B3227 (2)). It changes shape moves only: no point at
rest, no normal, no colour, no triangle, no point of the inner lip loop, nothing of the mouth's inside (numpy).

    python3 upper_lip_strip_behind_the_front_at_a_mix.py --glb IN.glb --json TIER.json --mix '{"jawOpen":0.6,...}'
        --pairs "mouthSmileLeft,mouthSmileRight;mouthUpperUpLeft,mouthUpperUpRight" [--lean -40] [--front-over 0.3] [--front-under 3.5]
        [--later-most 2.0] [--fade 40,48] --out /tmp/OUT.glb [--report r.json]

WHY (MEASURED on film at the laugh's peak from the seat, held_px_trace.py): the px under Lum 40 right above the upper teeth are rows of the
draw `head` that own texels (skin), seen from their front, whose points' REST normals lean down over 60 degrees: the upper lip's under strip.
The page lays shapes' moves and keeps the rest normals (the file's shapes carry no normals), so the strip is drawn dark wherever a face turns
it to the seat. At the laugh it stands 1.2 to 2.9 mm above the lip's inner edge; at rest 0.5 to 1.3 mm.

WHAT IT DOES, in the head's frame (mm; x across, y up, z to the front), with --mix laid:
  THE INNER LIP LOOP: the edges a skin row and a lining row share (points welded by rest place to a thousandth of a mm), rest |x| under 40,
  y -110 to -70, z over 0. Its UPPER part: a loop place whose y with the mix laid is over the middle of the loop places within 8 mm of it
  in x (where those span over 4 mm), and that has no other such place within 5 mm in x standing over 2 mm under it (rough keeps a
  second join of skin and lining rows higher up the lip; the lip's own edge is the lower one). THE EDGE'S HEIGHT at an x: the upper part's y there, read between its two nearest places in x.
  THE STRIP: a skin place 1 to 5 edges from the upper part (not of the loop), whose mean rest normal leans down more than --lean degrees
  (asin of y under --lean), not over 1 mm behind the edge, between 1.5 mm under and --front-under mm over the edge's height. Its y is brought down to
  the edge's height (never up).
  THE FRONT'S LOWEST: a skin place 1 to 5 edges from the upper part, not of the strip, that shares an edge with a strip place, under
  --front-under mm over the edge's height. Its y is brought down to --front-over mm over the edge's height (never up).
  x and z are not changed. --fade A,B: the whole of the move where |x| with the mix laid is under A, none at B or over, straight between.
  So with the mix laid the lip's front runs down to the inner edge, and the strip lies level behind it, at the edge's height.
INTO THE SHAPES: --pairs names left,right shapes, pair by pair. A place's move at the mix is shared between the pairs by how far each
pair alone, at its weights in the mix, lifts the place over the edge's height against rest (a pair that lifts it by nothing takes nothing;
when none lifts it the first pair takes all); a pair after the first never takes more at weight 1 than it alone lifts the place at
weight 1, nor more than --later-most mm, and the first pair takes what is left, but never so much that the first pair alone at
weight 1 would bring the place under the height asked of it (lips that meet are not crossed; what is left over is said, not laid); inside a pair by the length of each side's own move at that point. Each shape's y at the
point takes its share over the shape's weight in the mix, so the sum at the mix is the move asked. Every copy of a place takes the same.
THE FILE: each changed value is written into the shape's own sparse list in place (a point the shape does not list stops the tool), and
the list's least and most are said again; so every other byte range stands, and the length too unless a least or most changes its text.
"""
import argparse, hashlib, json, os, struct, sys
from collections import defaultdict
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser()
for k in ('--glb', '--json', '--mix', '--pairs', '--out'): ap.add_argument(k, required=True)
ap.add_argument('--lean', type=float, default=-40.0); ap.add_argument('--front-over', type=float, default=0.3); ap.add_argument('--front-under', type=float, default=3.5)
ap.add_argument('--later-most', type=float, default=2.0); ap.add_argument('--fade', default='40,48'); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('a trial is written under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
mix = json.loads(a.mix); pairs = [p.split(',') for p in a.pairs.split(';')]; fa, fb = [float(v) for v in a.fade.split(',')]
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); m = glbio.read_mesh(J, B, 'head')
P = m['P'] * 1000; N = m['N']; names = list(m['names']); S = m['S'] * 1000; T = m['T']
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; skin = np.arange(len(T)) < own
lay = lambda mx: P + sum(v * S[names.index(k)] for k, v in mx.items())
Q = lay(mix)
_, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); Tw = w[T]
mem = defaultdict(list)
for i, x in enumerate(w): mem[int(x)].append(i)
es = defaultdict(lambda: [0, 0])
for i, t in enumerate(Tw):
    for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): es[(min(p, q), max(p, q))][0 if skin[i] else 1] += 1
loop = set()
for (p, q), (s, l) in es.items():
    if s and l: loop.update((int(p), int(q)))
first = lambda x: mem[x][0]
lp = [x for x in loop if abs(P[first(x), 0]) < 40 and -110 < P[first(x), 1] < -70 and P[first(x), 2] > 0]
li = np.array([first(x) for x in lp]); up = []
for x, i in zip(lp, li):
    nb = li[np.abs(Q[li, 0] - Q[i, 0]) < 8.0]
    if Q[nb, 1].max() - Q[nb, 1].min() > 4.0 and Q[i, 1] > (Q[nb, 1].max() + Q[nb, 1].min()) / 2: up.append(x)
upi = np.array([first(x) for x in up])          # the lip's own edge: an upper place with no other upper place within 5 mm in x over 2 mm under it
up = [x for x, i in zip(up, upi) if not np.any((np.abs(Q[upi, 0] - Q[i, 0]) < 5.0) & (Q[upi, 1] < Q[i, 1] - 2.0))]
ui = np.array([first(x) for x in up]); o = np.argsort(Q[ui, 0]); ui = ui[o]
def over_edge(Z, I):      # mm over the edge's height and in front of the edge, the places Z, the points I
    return Z[I, 1] - np.interp(Z[I, 0], Z[ui, 0][np.argsort(Z[ui, 0])], Z[ui, 1][np.argsort(Z[ui, 0])]), Z[I, 2] - np.interp(Z[I, 0], Z[ui, 0][np.argsort(Z[ui, 0])], Z[ui, 2][np.argsort(Z[ui, 0])])
adj = defaultdict(set)
for t in Tw[skin]:
    for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): adj[int(p)].add(int(q)); adj[int(q)].add(int(p))
dist = {x: 0 for x in up}; fr = list(up)
for k in range(1, 6):
    nx = []
    for p in fr:
        for q in adj[p]:
            if q not in dist and q not in loop: dist[q] = k; nx.append(q)
    fr = nx
cand = [x for x, d in dist.items() if d >= 1]; ci = np.array([first(x) for x in cand])
lean = np.array([np.degrees(np.arcsin(np.clip((lambda v: v / np.linalg.norm(v))(N[mem[x]].mean(0))[1], -1, 1))) for x in cand])
h, fz = over_edge(Q, ci)
strip = {x for x, L, hh, ff in zip(cand, lean, h, fz) if L <= a.lean and ff > -1.0 and -1.5 < hh < a.front_under}
front = {x for x, hh, ff in zip(cand, h, fz) if x not in strip and hh < a.front_under and hh > -1.5 and ff > -1.0 and any(q in strip for q in adj[x])}
hof = dict(zip(cand, h)); leanof = dict(zip(cand, lean))
fade = lambda x: float(np.clip((fb - abs(x)) / (fb - fa), 0, 1))
move = {}                 # place -> mm down at the mix
for x in strip | front:
    d = max(0.0, hof[x] - (0.0 if x in strip else a.front_over)) * fade(Q[first(x), 0])
    if d > 1e-4: move[x] = d
restI = lambda I: over_edge(P, I)[0]
S2 = S.copy(); shares = defaultdict(float); left = {}
for x, d in move.items():
    I = np.array(mem[x]); i0 = I[:1]; lifts = []
    for pp in pairs:
        mx = {k: mix.get(k, 0) for k in pp}
        lifts.append(max(0.0, float(over_edge(lay(mx), i0)[0][0] - restI(i0)[0])) if any(mx.values()) else 0.0)
    if sum(lifts) <= 1e-6: lifts = [1.0 if (j == 0) else 0.0 for j in range(len(pairs))]
    take = [d * lf / sum(lifts) for lf in lifts]
    for j in range(1, len(pairs)):        # a later pair never takes more at weight 1 than it alone lifts the place at weight 1; the first pair takes what is left
        wj = max(mix.get(k, 0) for k in pairs[j]); alone = max(0.0, float(over_edge(lay({k: 1.0 for k in pairs[j] if mix.get(k, 0)}), i0)[0][0] - restI(i0)[0])) if wj else 0.0
        take[j] = min(take[j], wj * min(alone, a.later_most))
    take[0] = d - sum(take[1:])
    w0 = max(mix.get(k, 0) for k in pairs[0])      # the first pair alone at weight 1 never brings the place under the height asked of it: lips that meet are not crossed
    room = max(0.0, float(over_edge(lay({k: 1.0 for k in pairs[0] if mix.get(k, 0)}), i0)[0][0]) - (0.0 if x in strip else a.front_over))
    if take[0] > w0 * room: left[x] = take[0] - w0 * room; take[0] = w0 * room
    for pp, share in zip(pairs, take):
        if share <= 0: continue
        ln = np.array([np.linalg.norm(S[names.index(k)][i0[0]]) * (1 if mix.get(k, 0) else 0) for k in pp]); ln = ln / ln.sum() if ln.sum() > 0 else np.array([0.5, 0.5]) * np.array([1 if mix.get(k, 0) else 0 for k in pp])
        for k, sd in zip(pp, ln):
            if sd <= 0 or not mix.get(k, 0): continue
            S2[names.index(k)][I, 1] -= share * sd / mix[k]; shares[k] += share * sd
# write into the sparse lists in place
B = bytearray(B); said = {}
for k in sorted({k for pp in pairs for k in pp}):
    si = names.index(k); ch = np.nonzero(np.abs(S2[si] - S[si]).max(1) > 1e-9)[0]
    if not len(ch): said[k] = dict(pointsChanged=0, mostMm=0.0); continue
    ac = J['accessors'][pr['targets'][si]['POSITION']]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit(f'{k}: its moves are not a sparse list alone; this tool does not write that form')
    sp = ac['sparse']; vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]
    idx = np.frombuffer(bytes(B), np.dtype(glbio.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
    voff = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); val = np.frombuffer(bytes(B), '<f4', sp['count'] * 3, voff).reshape(-1, 3).copy()
    where = {int(p): j for j, p in enumerate(idx)}; miss = [int(p) for p in ch if int(p) not in where]
    if miss: sys.exit(f'{k}: {len(miss)} points to change are not in its sparse list (the first {miss[:5]})')
    for p in ch: val[where[int(p)]] = (S2[si][p] / 1000).astype('<f4')
    B[voff:voff + val.nbytes] = val.astype('<f4').tobytes()
    if 'min' in ac:       # the least and most of the whole list (a point not listed stands at 0), as the file's writer says them
        lo = np.minimum(val.min(0), 0 if sp['count'] < ac['count'] else np.inf); hi = np.maximum(val.max(0), 0 if sp['count'] < ac['count'] else -np.inf)
        ac['min'] = [float(v) for v in lo]; ac['max'] = [float(v) for v in hi]
    said[k] = dict(pointsChanged=int(len(ch)), mostMm=round(float(np.abs(S2[si][ch] - S[si][ch]).max()), 3), mmAtTheMixInAll=round(float(shares[k]), 2))
glbio.save(a.out, J, B)
# read the written file again: what stands where at the mix
J3, B3 = glbio.load(a.out); m3 = glbio.read_mesh(J3, B3, 'head'); P3 = m3['P'] * 1000; S3 = m3['S'] * 1000
Q3 = P3 + sum(v * S3[names.index(k)] for k, v in mix.items())
def stand(Z, group):
    I = np.array([first(x) for x in group if abs(Q[first(x), 0]) < fa]);
    if not len(I): return None
    hh = over_edge(Z, I)[0]; return dict(places=int(len(I)), least=round(float(hh.min()), 2), median=round(float(np.median(hh)), 2), most=round(float(hh.max()), 2))
def stand2(Pz, Sz, pp, group):
    Z = Pz + sum(Sz[names.index(k)] for k in pp); I = np.array([first(x) for x in group if abs(Q[first(x), 0]) < fa])
    if not len(I): return None
    hh = Z[I, 1] - np.interp(Z[I, 0], Z[ui, 0][np.argsort(Z[ui, 0])], Z[ui, 1][np.argsort(Z[ui, 0])]); return dict(least=round(float(hh.min()), 2), median=round(float(np.median(hh)), 2), most=round(float(hh.max()), 2))
others = max((float(np.abs(S3[i] - S[i]).max()) for i, k in enumerate(names) if k not in {k for pp in pairs for k in pp}), default=0.0)
rep = dict(tool='pipeline/heads/donnie/tripo/upper_lip_strip_behind_the_front_at_a_mix.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           mix=mix, pairs=pairs, leanDeg=a.lean, frontOverMm=a.front_over, frontUnderMm=a.front_under, fadeMm=[fa, fb],
           upperLoopPlaces=len(up), stripPlaces=len(strip), frontsLowestPlaces=len(front), placesMoved=len(move), laterMostMm=a.later_most, placesWithAMoveLeftOver=len(left), mostLeftOverAtTheMixMm=round(max(left.values(), default=0.0), 3), leftOverInAllMm=round(sum(left.values()), 2), mostMoveAtTheMixMm=round(max(move.values(), default=0.0), 3),
           mmOverTheEdgesHeightAtTheMixUnderTheFadesStart=dict(strip=dict(before=stand(Q, strip), after=stand(Q3, strip)), frontsLowest=dict(before=stand(Q, front), after=stand(Q3, front))),
           stripsRestNormalLeansUpDeg=dict(least=round(float(min(leanof[x] for x in strip)), 1), most=round(float(max(leanof[x] for x in strip)), 1)) if strip else None,
           frontsLowestRestNormalLeansUpDeg=dict(least=round(float(min(leanof[x] for x in front)), 1), median=round(float(np.median([leanof[x] for x in front])), 1), most=round(float(max(leanof[x] for x in front)), 1)) if front else None,
           mmOverTheEdgesHeightWithEachPairAloneAtWeight1UnderTheFadesStart={','.join(pp): dict(strip=dict(before=stand2(P, S, pp, strip), after=stand2(P3, S3, pp, strip)), frontsLowest=dict(before=stand2(P, S, pp, front), after=stand2(P3, S3, pp, front))) for pp in pairs},
           byShape=said, mostAnyOtherShapeChangedMm=round(others, 6), pointsAtRestMovedMostMm=round(float(np.abs(P3 - P).max()), 6),
           upperLoopsPointsMovedAtTheMixMostMm=round(float(np.abs(Q3[[i for x in up for i in mem[x]]] - Q[[i for x in up for i in mem[x]]]).max()), 6),
           points=[int(i) for x in move for i in mem[x]],
           wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k != 'points'}))
