#!/usr/bin/env python3
"""upper_lip_edge_height_at_a_mix_as_the_other_tiers.py: a BUILDER of a trial file under /tmp (B3227 (2), rough's part; B3158 (5)). It
changes shape moves only, of the places on the upper lip's own edge: no point at rest, no normal, no colour, no triangle (numpy).

    python3 upper_lip_edge_height_at_a_mix_as_the_other_tiers.py --glb IN.glb --json TIER.json --like OTHER.glb --like-json OTHER.json
        --mix '{"jawOpen":0.6,...}' --pair mouthSmileLeft,mouthSmileRight [--fade 22,27] [--never-down] --out /tmp/OUT.glb [--report r.json]

WHY (MEASURED on rough at the laugh's peak from the seat, trace_box.py): rough's lining hangs from the lip's edge by wide rows whose
side on the edge is a chord between two places of the edge (14 to 25 mm apart) with one or two more places of the edge between them.
At rest the places between lie on the chord. With the laugh laid the chord's ends stand 0.9 to 1.2 mm under film's edge and the places
between stand at film's height, so 1 to 2 px of the lining's row show under the skin's edge, right above the upper teeth, under Lum 40.

WHAT IT DOES, in the head's frame (mm; x across, y up, z to the front), with --mix laid on both files:
  THE LIP'S OWN EDGE, each file: the upper part of the inner lip loop as upper_lip_strip_behind_the_front_at_a_mix.py takes it (the
  lower join), less the places that at rest stand more than 3 mm over the middle height of the edge's places within 15 mm in x (a
  tongue of skin up the lip's back is not the edge).
  Each place of --glb's edge takes the HEIGHT (y alone) of --like's edge at its own x (straight between --like's places in x order).
  --fade A,B: the whole of the move where |x| is under A, none at B or over. --never-down: a place over --like's edge is left.
INTO THE SHAPES: laid into --pair's two shapes, shared by the length of each side's own move at that point, over the shape's weight in
the mix. Every copy of a place takes the same. Written into the shape's own sparse list in place; its least and most said again.
What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
from collections import defaultdict
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser()
for k in ('--glb', '--json', '--like', '--like-json', '--mix', '--pair', '--out'): ap.add_argument(k, required=True)
ap.add_argument('--fade', default='22,27'); ap.add_argument('--never-down', action='store_true'); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('a trial is written under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
mix = json.loads(a.mix); pair = a.pair.split(','); fa, fb = [float(v) for v in a.fade.split(',')]
def edge(glb, tj):
    J, B = glbio.load(glb); mi, pr = glbio.mesh(J, B, 'head'); m = glbio.read_mesh(J, B, 'head')
    P = m['P'] * 1000; names = list(m['names']); S = m['S'] * 1000; T = m['T']
    own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels']; skin = np.arange(len(T)) < own
    Q = P + sum(v * S[names.index(k)] for k, v in mix.items())
    _, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); Tw = w[T]
    mem = defaultdict(list)
    for i, x in enumerate(w): mem[int(x)].append(i)
    first = lambda x: mem[x][0]
    es = defaultdict(lambda: [0, 0])
    for i, t in enumerate(Tw):
        for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): es[(min(p, q), max(p, q))][0 if skin[i] else 1] += 1
    loop = set()
    for (p, q), (s, l) in es.items():
        if s and l: loop.update((int(p), int(q)))
    lp = [x for x in loop if abs(P[first(x), 0]) < 40 and -110 < P[first(x), 1] < -70 and P[first(x), 2] > 0]
    li = np.array([first(x) for x in lp]); up = []
    for x, i in zip(lp, li):
        nb = li[np.abs(Q[li, 0] - Q[i, 0]) < 8.0]
        if Q[nb, 1].max() - Q[nb, 1].min() > 4.0 and Q[i, 1] > (Q[nb, 1].max() + Q[nb, 1].min()) / 2: up.append(x)
    upi = np.array([first(x) for x in up])
    low = [(x, i) for x, i in zip(up, upi) if not np.any((np.abs(Q[upi, 0] - Q[i, 0]) < 5.0) & (Q[upi, 1] < Q[i, 1] - 2.0))]
    lo_i = np.array([i for _, i in low])
    keep = [(x, i) for x, i in low if P[i, 1] - np.median(P[lo_i[np.abs(P[lo_i, 0] - P[i, 0]) < 15.0], 1]) <= 3.0]
    out = [int(i) for x, i in low if (x, i) not in keep]
    return dict(J=J, B=B, pr=pr, P=P, S=S, Q=Q, names=names, mem=mem, places=[x for x, _ in keep], pts=np.array([i for _, i in keep]), leftOut=out, T=T, skin=skin)
R = edge(a.glb, a.json); L = edge(a.like, a.like_json)
o = np.argsort(L['Q'][L['pts'], 0]); lx = L['Q'][L['pts'][o], 0]; ly = L['Q'][L['pts'][o], 1]
P, S, Q, names, mem = R['P'], R['S'], R['Q'], R['names'], R['mem']; S2 = S.copy(); moved = []
fade = lambda x: float(np.clip((fb - abs(x)) / (fb - fa), 0, 1))
for x, i0 in zip(R['places'], R['pts']):
    f = fade(Q[i0, 0]); dy = (float(np.interp(Q[i0, 0], lx, ly)) - Q[i0, 1]) * f
    if a.never_down: dy = max(0.0, dy)
    if abs(dy) < 1e-4: continue
    ln = np.array([np.linalg.norm(S[names.index(k)][i0]) * (1 if mix.get(k, 0) else 0) for k in pair])
    if ln.sum() <= 0: sys.exit(f'point {i0}: neither shape of the pair moves it')
    ln = ln / ln.sum()
    for k, sd in zip(pair, ln):
        if sd > 0: S2[names.index(k)][mem[x], 1] += dy * sd / mix[k]
    moved.append(dict(point=int(i0), copies=len(mem[x]), xAtTheMix=round(float(Q[i0, 0]), 1), heightBefore=round(float(Q[i0, 1]), 2), upMm=round(dy, 3)))
J = R['J']; B = bytearray(R['B']); pr = R['pr']; said = {}
for k in pair:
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
    if 'min' in ac:
        lo = np.minimum(val.min(0), 0 if sp['count'] < ac['count'] else np.inf); hi = np.maximum(val.max(0), 0 if sp['count'] < ac['count'] else -np.inf)
        ac['min'] = [float(v) for v in lo]; ac['max'] = [float(v) for v in hi]
    said[k] = dict(pointsChanged=int(len(ch)), mostMm=round(float(np.abs(S2[si][ch] - S[si][ch]).max()), 3))
glbio.save(a.out, J, B)
R3 = edge(a.out, a.json); under = lambda Z: [round(float(Z['Q'][i, 1] - np.interp(Z['Q'][i, 0], lx, ly)), 2) for i in Z['pts'] if abs(Z['Q'][i, 0]) < fa]
ub, ua = under(R), under(R3)
rep = dict(tool='pipeline/heads/donnie/tripo/upper_lip_edge_height_at_a_mix_as_the_other_tiers.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           like=dict(file=os.path.basename(a.like), sha256=sha(a.like), edgePlaces=len(L['places']), leftOutAsATongue=L['leftOut']), mix=mix, pair=pair, fadeMm=[fa, fb], neverDown=bool(a.never_down),
           edgePlaces=len(R['places']), leftOutAsATongue=R['leftOut'], placesMoved=len(moved), moved=moved,
           mmOverTheOthersEdgeUnderTheFadesStart=dict(before=dict(least=min(ub), most=max(ub)), after=dict(least=min(ua), most=max(ua))),
           byShape=said, mostAnyOtherShapeChangedMm=round(max((float(np.abs(R3['S'][i] - S[i]).max()) for i, k in enumerate(names) if k not in pair), default=0.0), 6),
           pointsAtRestMovedMostMm=round(float(np.abs(R3['P'] - P).max()), 6), wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
