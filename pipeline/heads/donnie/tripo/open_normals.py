"""open_normals.py: the light on what the open mouth shows (numpy). Three mends, each asked for by its own word, nothing else touched:
no rest point moves, no picture changes, no shape's move changes, no colour changes.

    python3 open_normals.py --glb IN.glb --out OUT.glb --marks own:0,lining0:N,laid:N,lining:N[,bag:N,hair:N] --do shape-normals|bag-rim|bag-double
                            [--box none|x0,y0,z0,x1,y1,z1] [--not-shapes eye,brow] [--kinds own,laid,lining0,lining] [--least 0.05]
                            [--check faces.json] [--bag-normal 0,-1,0] [--report r.json]

WHY (MEASURED on the rough head of 86a2d783 from the seat at 3x, the laugh, seat_probe.mjs): the game moves a shape's points and leaves
every normal as the file holds it at rest (the shapes carry no normals). A point that lies in the closed mouth's crease holds the
crease's normal: the upper lip's underside points down, the lower lip's top points up. When the mouth opens those triangles turn to
face the eye and are lit by the crease's normals: the upper lip's inner band and the corner's web stay unlit (black patches on skin
that carries the lip's paint), the lower lip's inner band is lit as if it lay flat under the top light.
A new rest normal for those points was tried and dropped (MEASURED): the groove between the closed lips is seen at rest from the
front, so its points' rest normals are part of the rest picture, which is his file's. The shapes carry the turn instead.

--do shape-normals  Every shape carries what it adds to the normals of the points it turns (NORMAL in each target, sparse). For a
                point of --kinds the shape's addition is the surface's smooth normal with the shape full minus the same at rest
                (the triangles' own facings weighted by size, over the points that stand at one place and agree in normal);
                additions shorter than --least are left out. --box none: everywhere (a box leaves a step in the light at its
                edge, MEASURED, so the head is written with none). --not-shapes eye,brow: shapes with those first letters stay
                as they are. The file's rest normals are not touched, so the rest picture is the same by construction (MEASURED:
                0 points of the rest still differ). three.js adds the additions by the shapes' values and makes the sum one long;
                it keeps one float texel more a point a shape on the card for it (the report's gpu row).
                --near-lips R0,R1: the addition is whole within R0 mm of where the two lips touch at rest (points of the skin in
                --lips-box with another within --touch mm whose normal opposes theirs), fades to nothing at R1 mm and is left out
                beyond. Written everywhere (--box none, no --near-lips) the additions changed the light on the whole face in the
                smile and the laugh (MEASURED from the seat on rough: 51,839 px by over 8 of 255 in the laugh, facets under the
                eye and on the cheek); the fault they are for is the mouth's. --check faces.json
                reports, per face, how far the lit normal stands from the surface's own before and after.
--do bag-rim    The bag's own points that stand on the rim (ring 0) take --bag-normal like the bag's other points: the first
                ring's triangles were lit through the two rim points' normals (a grey wedge, the bag's colour is the inside's dark).
--do bag-double Every bag triangle gets a second one wound the other way on the same points (0 points more): the one-sided skin
                culls a bag triangle that a pose folds away from the eye and the eye then looks through the bag.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--marks', required=True)
ap.add_argument('--do', required=True, choices=['shape-normals', 'bag-rim', 'bag-double']); ap.add_argument('--report')
ap.add_argument('--box', default='-52,-120,-25,52,-66,45'); ap.add_argument('--bag-normal', default='0,-1,0')
ap.add_argument('--kinds', default='own,laid,lining0,lining'); ap.add_argument('--least', type=float, default=0.05); ap.add_argument('--check', default=''); ap.add_argument('--not-shapes', default=''); ap.add_argument('--near-lips', default=''); ap.add_argument('--touch', type=float, default=1.5); ap.add_argument('--lips-box', default='-45,-100,5,45,-80,45'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); U = 1000.0
P = np.asarray(m['P'], np.float64) * U; T = np.asarray(m['T']).reshape(-1, 3).copy(); N = np.asarray(m['N'], np.float64).copy(); S = np.asarray(m['S'], np.float64) * U; names = list(m['names'])
marks = [(k.split(':')[0], int(k.split(':')[1])) for k in a.marks.split(',')]; kind = np.empty(len(T), object)
for i, (k, s0) in enumerate(marks): kind[s0:(marks[i + 1][1] if i + 1 < len(marks) else len(T))] = k
rep = dict(tool='open_normals.py', do=a.do, file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), marks=a.marks)
box = np.array((a.box if a.box != 'none' else '-1e9,-1e9,-1e9,1e9,1e9,1e9').split(','), float); inb = lambda Q: ((Q >= box[:3]) & (Q <= box[3:])).all(-1)

def pose(w):
    Q = P.copy()
    for k, v in w.items():
        if v and k in names: Q = Q + v * S[names.index(k)]
    return Q

if a.do == 'shape-normals':
    # every shape tells what it adds to the normals of the points it turns; the rest normals stay the file's, byte for byte
    surf = np.isin(kind, a.kinds.split(',')); tri = np.nonzero(surf)[0]; Tt = T[tri]
    _, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); group = np.arange(len(P)); order = np.argsort(w, kind='stable'); st = 0
    onsurf = np.zeros(len(P), bool); onsurf[Tt.ravel()] = True
    while st < len(order):
        en = st
        while en < len(order) and w[order[en]] == w[order[st]]: en += 1
        g = [i for i in order[st:en] if onsurf[i]]
        for i in g:
            for j in g:
                if j < i and N[i] @ N[j] > 0.3 and group[i] == i: group[i] = group[j]
        st = en
    def smooth(Q):
        fn = np.cross(Q[Tt[:, 1]] - Q[Tt[:, 0]], Q[Tt[:, 2]] - Q[Tt[:, 0]]); sm = np.zeros((len(P), 3))
        for c in range(3): np.add.at(sm, group[Tt[:, c]], fn)
        sm = sm[group]; ln = np.linalg.norm(sm, axis=1); return sm / np.maximum(ln, 1e-12)[:, None], ln > 1e-9
    g0, ok0 = smooth(P); can = onsurf & ok0 & (inb(P) if a.box != 'none' else True); SN = np.zeros_like(S); per = {}; skip = tuple(x for x in a.not_shapes.split(',') if x)
    wt = np.ones(len(P))
    if a.near_lips:
        # where the two lips touch at rest: points of the skin in --lips-box that have another within --touch mm whose normal opposes theirs
        from scipy.spatial import cKDTree
        r0, r1 = [float(x) for x in a.near_lips.split(',')]; lb = np.array(a.lips_box.split(','), float)
        skin = np.zeros(len(P), bool); skin[T[np.isin(kind, ['own', 'laid'])].ravel()] = True
        cand = np.nonzero(skin & ((P >= lb[:3]) & (P <= lb[3:])).all(1))[0]; tr = cKDTree(P[cand]); touch = np.zeros(len(P), bool)
        for i, js in zip(cand, tr.query_ball_point(P[cand], a.touch)):
            for j in cand[js]:
                if N[i] @ N[j] < -0.3: touch[i] = True; touch[j] = True
        tp = np.nonzero(touch)[0]; dist = cKDTree(P[tp]).query(P)[0]; x = np.clip((r1 - dist) / (r1 - r0), 0, 1); wt = x * x * (3 - 2 * x); can = can & (wt > 0)
        rep.update(nearLips=dict(fullWithinMm=r0, noneBeyondMm=r1, touchMm=a.touch, lipsBox=a.lips_box, pointsWhereTheLipsTouch=int(len(tp)), theirBoxMm=[np.round(P[tp].min(0), 1).tolist(), np.round(P[tp].max(0), 1).tolist()],
                                 pointsWithTheWholeAddition=int((wt >= 1).sum()), pointsWithAPart=int(((wt > 0) & (wt < 1)).sum())))
    for k, name in enumerate(names):
        moved = np.abs(S[k]).max(1) > 1e-6
        if name.startswith(skip) if skip else False: continue
        if not (moved & can).any(): continue
        gk, okk = smooth(P + S[k]); d = (gk - g0) * wt[:, None]; d[~(can & okk)] = 0; d[np.linalg.norm(d, axis=1) < a.least] = 0
        SN[k] = d; c = int((np.abs(d).max(1) > 0).sum())
        if c: per[name] = c
    m['SN'] = SN / 1.0
    rep.update(box=a.box, kinds=a.kinds, notShapesStartingWith=a.not_shapes, leastAddition=a.least, shapes=len(names), shapesThatTurnANormal=len(per), pointsTurnedByShape=per, pointsTurnedByAny=int((np.abs(SN).max((0, 2)) > 0).sum()),
               restNormals='unchanged', gpu=dict(note='three.js keeps one float texel a point for the moves and one more for the normals in every shape', bytesBefore=int(len(P) * len(names) * 16), bytesAfter=int(len(P) * len(names) * 32)))
    if a.check:
        sel0 = can & (np.abs(SN).max((0, 2)) > 0); b0 = np.degrees(np.arccos(np.clip((N[sel0] * g0[sel0]).sum(1), -1, 1)))
        rows = {'(rest)': dict(points=int(sel0.sum()), offDeg=dict(median=round(float(np.median(b0)), 1), p90=round(float(np.percentile(b0, 90)), 1), most=round(float(b0.max()), 1), over60=int((b0 > 60).sum())), note='the file keeps its own rest normals; this is how far they stand from the surface at rest, and it stays')}
        for fname, wts in json.load(open(a.check)).items():
            Q = pose(wts); gq, okq = smooth(Q); n1 = N.copy()
            for kk, v in wts.items():
                if v and kk in names: n1 = n1 + v * SN[names.index(kk)]
            n1 = n1 / np.maximum(np.linalg.norm(n1, axis=1), 1e-12)[:, None]; sel = can & okq & (np.abs(SN).max((0, 2)) > 0)
            b = np.degrees(np.arccos(np.clip((N[sel] * gq[sel]).sum(1), -1, 1))); af = np.degrees(np.arccos(np.clip((n1[sel] * gq[sel]).sum(1), -1, 1)))
            rows[fname] = dict(points=int(sel.sum()), offBeforeDeg=dict(median=round(float(np.median(b)), 1), p90=round(float(np.percentile(b, 90)), 1), most=round(float(b.max()), 1), over60=int((b > 60).sum())),
                               offAfterDeg=dict(median=round(float(np.median(af)), 1), p90=round(float(np.percentile(af, 90)), 1), most=round(float(af.max()), 1), over60=int((af > 60).sum())))
        rep['againstTheSurfaceInAFace'] = rows
elif a.do == 'bag-rim':
    bn = np.array(a.bag_normal.split(','), float); bag = np.nonzero(kind == 'bag')[0]; other = np.ones(len(T), bool); other[bag] = False
    bp = np.setdiff1d(np.unique(T[bag]), np.unique(T[other])); off = np.nonzero((N[bp] @ bn) < 0.999)[0]
    rep.update(bagTriangles=int(len(bag)), bagsOwnPoints=int(len(bp)), pointsWhoseNormalIsNew=int(len(off)), bagNormal=bn.tolist(), pointRows=[int(x) for x in bp[off]], normalsBefore=np.round(N[bp[off]], 4).tolist())
    N[bp[off]] = bn; m['N'] = N.astype(np.float32)
else:
    i0 = next(s0 for k, s0 in marks if k == 'bag'); i1 = next((marks[i + 1][1] for i, (k, _) in enumerate(marks) if k == 'bag' and i + 1 < len(marks)), len(T))
    bag = T[i0:i1]; T = np.concatenate([T[:i1], bag[:, ::-1], T[i1:]]); m['T'] = T
    marks = [(k, s0 + (len(bag) if s0 >= i1 else 0)) for k, s0 in marks]
    rep.update(bagTriangles=dict(before=int(len(bag)), after=int(2 * len(bag))), firstDouble=int(i1), pointsAdded=0, triangles=dict(before=int(len(T) - len(bag)), after=int(len(T))), marksNow=','.join('%s:%d' % x for x in marks))
J, B = glbedit.replace(J, B, 'head', m); glbedit.save(a.out, J, B); b = open(a.out, 'rb').read(); rep.update(bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('pointRows', 'normalsBefore')}))
