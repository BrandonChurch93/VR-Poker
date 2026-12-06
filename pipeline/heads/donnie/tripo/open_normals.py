"""open_normals.py: the light on what the open mouth shows (numpy). Three mends, each asked for by its own word, nothing else touched:
no rest point moves, no picture changes, no shape's move changes, no colour changes.

    python3 open_normals.py --glb IN.glb --out OUT.glb --marks own:0,lining0:N,laid:N,lining:N[,bag:N,hair:N] --do crease|bag-rim|bag-double
                            [--faces faces.json] [--box x0,y0,z0,x1,y1,z1] [--bag-normal 0,-1,0] [--report r.json]

WHY (MEASURED on the rough head of 86a2d783 from the seat at 3x, the laugh, seat_probe.mjs): the game moves a shape's points and leaves
every normal as the file holds it at rest (the shapes carry no normals). A point that lies in the closed mouth's crease holds the
crease's normal: the upper lip's underside points down, the lower lip's top points up. When the mouth opens those triangles turn to
face the eye and are lit by the crease's normals: the upper lip's inner band and the corner's web stay unlit (black patches on skin
that carries the lip's paint), the lower lip's inner band is lit as if it lay flat under the top light.

--do crease     A point of the skin or the lining (kinds own, laid, lining0, lining) in --box that NO view sees at rest and that
                some view sees in a face of --faces takes a new normal: the sum, over those faces, of the smooth normal the surface
                has there in that face (its triangles' own facings, weighted by their size, over the points that stand at the same
                place and agree in normal). At rest nothing changes for the eye: the point is not seen at rest. Views: a far eye
                at yaw -60..60 and pitch -35..30 in the head's frame; a point is seen when a triangle of its own faces the eye
                and no facing triangle of the skin or the lining lies more than --near mm before it (the skin is one-sided).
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
ap.add_argument('--do', required=True, choices=['crease', 'bag-rim', 'bag-double']); ap.add_argument('--faces', default=''); ap.add_argument('--report')
ap.add_argument('--box', default='-52,-120,-25,52,-66,45'); ap.add_argument('--bag-normal', default='0,-1,0'); ap.add_argument('--near', type=float, default=0.35)
ap.add_argument('--mm-a-px', type=float, default=0.2); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); U = 1000.0
P = np.asarray(m['P'], np.float64) * U; T = np.asarray(m['T']).reshape(-1, 3).copy(); N = np.asarray(m['N'], np.float64).copy(); S = np.asarray(m['S'], np.float64) * U; names = list(m['names'])
marks = [(k.split(':')[0], int(k.split(':')[1])) for k in a.marks.split(',')]; kind = np.empty(len(T), object)
for i, (k, s0) in enumerate(marks): kind[s0:(marks[i + 1][1] if i + 1 < len(marks) else len(T))] = k
rep = dict(tool='open_normals.py', do=a.do, file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), marks=a.marks)
box = np.array(a.box.split(','), float); inb = lambda Q: ((Q >= box[:3]) & (Q <= box[3:])).all(-1)

def pose(w):
    Q = P.copy()
    for k, v in w.items():
        if v and k in names: Q = Q + v * S[names.index(k)]
    return Q

def seen_points(Q, tri, pts, views):
    """for each view: which of pts a far eye sees (front-facing triangles only, as the one-sided skin is drawn)"""
    out = np.zeros((len(views), len(P)), bool); A, Bq, C = Q[T[tri, 0]], Q[T[tri, 1]], Q[T[tri, 2]]; fn = np.cross(Bq - A, C - A)
    for vi, (yaw, pitch) in enumerate(views):
        cy, sy, cp, sp = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)), np.cos(np.radians(pitch)), np.sin(np.radians(pitch))
        d = np.array([sy * cp, sp, cy * cp]); r = np.array([cy, 0, -sy]); u = np.cross(d, r)          # d: from the head to the eye
        front = fn @ d > 0; R3 = np.stack([r, u, d]); a2, b2, c2 = A @ R3.T, Bq @ R3.T, C @ R3.T; q2 = Q[pts] @ R3.T
        lo = q2[:, :2].min(0) - 1; s = 1.0 / a.mm_a_px; W = int(np.ceil((q2[:, 0].max() + 1 - lo[0]) * s)) + 2; H = int(np.ceil((q2[:, 1].max() + 1 - lo[1]) * s)) + 2
        Z = np.full((H, W), -1e9)
        for t in np.nonzero(front)[0]:
            pa, pb, pc = (a2[t, :2] - lo) * s, (b2[t, :2] - lo) * s, (c2[t, :2] - lo) * s
            x0, x1 = int(max(0, np.floor(min(pa[0], pb[0], pc[0])))), int(min(W - 1, np.ceil(max(pa[0], pb[0], pc[0]))))
            y0, y1 = int(max(0, np.floor(min(pa[1], pb[1], pc[1])))), int(min(H - 1, np.ceil(max(pa[1], pb[1], pc[1]))))
            if x1 < x0 or y1 < y0: continue
            xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); den = (pb[1] - pc[1]) * (pa[0] - pc[0]) + (pc[0] - pb[0]) * (pa[1] - pc[1])
            if abs(den) < 1e-12: continue
            l0 = ((pb[1] - pc[1]) * (xs - pc[0]) + (pc[0] - pb[0]) * (ys - pc[1])) / den; l1 = ((pc[1] - pa[1]) * (xs - pc[0]) + (pa[0] - pc[0]) * (ys - pc[1])) / den; l2 = 1 - l0 - l1
            ins = (l0 >= -0.02) & (l1 >= -0.02) & (l2 >= -0.02); z = l0 * a2[t, 2] + l1 * b2[t, 2] + l2 * c2[t, 2]
            sub = Z[y0:y1 + 1, x0:x1 + 1]; sub[ins] = np.maximum(sub[ins], z[ins])
        hasfront = np.zeros(len(P), bool); hasfront[T[tri[front]].ravel()] = True
        px = np.clip(np.round((q2[:, 0] - lo[0]) * s).astype(int), 0, W - 1); py = np.clip(np.round((q2[:, 1] - lo[1]) * s).astype(int), 0, H - 1)
        out[vi, pts] = hasfront[pts] & (q2[:, 2] >= Z[py, px] - a.near)
    return out

if a.do == 'crease':
    faces = json.load(open(a.faces)); surf = np.isin(kind, ['own', 'laid', 'lining0', 'lining'])
    big = np.concatenate([box[:3] - 25, box[3:] + 25]); tri = np.nonzero(surf & ((P[T] >= big[:3]) & (P[T] <= big[3:])).all((1, 2)))[0]
    pts = np.unique(T[tri]); pts = pts[inb(P[pts])]
    views = [(y, p) for y in (-60, -40, -20, 0, 20, 40, 60) for p in (-35, -15, 5, 30)]
    rest = seen_points(P, tri, pts, views).any(0)
    # the groups: points at one place whose normals agree (a doubled triangle's turned-over copies are a group of their own)
    _, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); group = np.arange(len(P))
    order = np.argsort(w, kind='stable'); st = 0
    while st < len(order):
        en = st
        while en < len(order) and w[order[en]] == w[order[st]]: en += 1
        g = order[st:en]
        for i in g:
            for j in g:
                if j < i and N[i] @ N[j] > 0.3 and group[i] == i: group[i] = group[j]
        st = en
    acc = np.zeros((len(P), 3)); seenIn = np.zeros(len(P), int); perFace = {}
    for fname, wts in faces.items():
        Q = pose(wts); s_ = seen_points(Q, tri, pts, views).any(0); fn = np.cross(Q[T[tri, 1]] - Q[T[tri, 0]], Q[T[tri, 2]] - Q[T[tri, 0]])
        sm = np.zeros((len(P), 3))
        for c in range(3): np.add.at(sm, group[T[tri, c]], fn)
        sm = sm[group]; ln = np.linalg.norm(sm, axis=1); ok = s_ & ~rest & (ln > 1e-9)
        acc[ok] += sm[ok] / ln[ok, None]; seenIn[ok] += 1; perFace[fname] = int(ok.sum())
    ch = np.nonzero((seenIn > 0) & (np.linalg.norm(acc, axis=1) > 1e-6))[0]; new = acc[ch] / np.linalg.norm(acc[ch], axis=1)[:, None]
    ang = np.degrees(np.arccos(np.clip((new * N[ch]).sum(1), -1, 1)))
    rep.update(box=a.box, views=len(views), faces=list(faces.keys()), pointsRead=int(len(pts)), ofThemSeenAtRest=int(rest[pts].sum()), notSeenAtRestAndSeenInAFace=perFace,
               pointsWhoseNormalIsNew=int(len(ch)), turnDeg=dict(mean=round(float(ang.mean()), 1), median=round(float(np.median(ang)), 1), most=round(float(ang.max()), 1), over60=int((ang > 60).sum()), over90=int((ang > 90).sum())),
               pointRows=[int(x) for x in ch], normalsBefore=np.round(N[ch], 4).tolist())
    N[ch] = new; m['N'] = N.astype(np.float32)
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
