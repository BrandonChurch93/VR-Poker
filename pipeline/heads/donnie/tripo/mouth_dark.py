"""mouth_dark.py: the mouth's inside made the darkest part of the face, and on a tier whose mouth's lining ends in an open rim a closed bag
hung from that rim (numpy, scipy, PIL).

    python3 mouth_dark.py --glb TIER.glb --own N --out OUT.glb [--report x.json] [--bag] [--parts gums | --parts mouth]

WHY (MEASURED on the pair of 1771fd3d from the seat at 3x, the laugh): the mouth's inside reads lighter than the cheek. The lining behind the
lips carries the paint of the skin beside it, the tongue and gums carry a light red, and the lamp shines straight in; a game's picture has no
shade of its own in a hollow. On the rough tier the lining ends 13 to 30 mm behind the lips in an open rim of 31 places: past it the eye sees
the inside of the head's own skin, lit (the skin is drawn from both sides), and with a one-sided skin it would see the collar.

WHAT IT DOES, nothing else touched:
  1. --bag: the open rim in the mouth's box (--box) is closed by a bag: --rings rings of new points behind the rim's places, each the rim's
     place pushed back to the ring's depth (--depths, mm of z in the head's frame) and out from the rim's middle (--up, --down mm at the
     middle of the mouth, none at its corners; --wide times in x) so the bag passes over the upper gums and under the lower, and one point
     that closes it at the back. A new point moves in every shape as the rim's place it stands behind, times --follow of its ring. The new
     triangles face into the hollow and stand after the last lining (--upto; before the hair's on a tier whose head draw holds the hair): they
     are linings, the tier's json must count them.
  2. The lining of the mouth (the head draw's triangles from --own on, in the box, and the bag): COLOR_0 goes from what it is, at --keep mm
     along the lining from the nearest point of the seen skin, to --inside (a linear colour) over the picture's own colour there, at --dark
     mm and deeper: the lip's roll keeps the lip's paint, the hollow is dark.
  3. --parts NAME: that draw's tongue and gums (on the rough tier's 'mouth' the points whose _PART is 3 or 4; on film's 'gums' all) times
     --tongue at the front (z of --front mm and more) to --back at --rear mm and behind. Teeth are not touched.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from collections import defaultdict
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--own', type=int, required=True); ap.add_argument('--report')
ap.add_argument('--upto', type=int, help='the linings end before this triangle (what follows is hair); default: the draw\'s end'); ap.add_argument('--skip', default='', help='ranges of triangles from --own on that are seen skin, A:B[,..]'); ap.add_argument('--bag', action='store_true'); ap.add_argument('--parts')
ap.add_argument('--box', default='-48,-128,-45,48,-60,45'); ap.add_argument('--depths', default='6,-12,-30,-36'); ap.add_argument('--follow', default='1,0.9,0.75,0.7'); ap.add_argument('--up', default='12,10,2'); ap.add_argument('--down', default='7,6,0')
ap.add_argument('--wide', default='1.08,0.95,0.6'); ap.add_argument('--inside', default='0.030,0.007,0.007'); ap.add_argument('--keep', type=float, default=2.0); ap.add_argument('--dark', type=float, default=8.0)
ap.add_argument('--lining-normal', default='', help='x,y,z: the normal the mouth\'s lining turns to as it goes dark'); ap.add_argument('--parts-normal', default='', help='x,y,z: the normal the darkened parts turn to toward the rear'); ap.add_argument('--bag-normal', default='', help='x,y,z: every point of the bag takes this normal'); ap.add_argument('--tongue', type=float, default=0.45); ap.add_argument('--back', type=float, default=0.10); ap.add_argument('--front', type=float, default=12.0); ap.add_argument('--rear', type=float, default=-6.0)
a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); U = 1000.0; P = np.asarray(m['P'], np.float64) * U; T = np.asarray(m['T']).reshape(-1, 3).copy(); N = np.asarray(m['N'], np.float64); UV = np.asarray(m['UV'], np.float64)
C = np.asarray(m['C'], np.float64).copy(); S = np.asarray(m['S'], np.float64); part = None if m.get('part') is None else np.asarray(m['part']).copy()
rep = dict(tool='mouth_dark.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), own=a.own, insideLinear=a.inside, keepMm=a.keep, darkMm=a.dark)
box = np.array(a.box.split(','), float); inb = lambda Q: ((Q >= box[:3]) & (Q <= box[3:])).all(-1)
upto = a.upto if a.upto is not None else len(T); lin = np.zeros(len(T), bool); lin[a.own:upto] = True; other = np.zeros(len(T), bool); other[upto:] = True
for r_ in [r for r in a.skip.split(',') if r]:
    x0, x1 = r_.split(':'); lin[int(x0):int(x1)] = False
_, g = np.unique(np.round(P, 3), axis=0, return_inverse=True); g = g.ravel(); ng = int(g.max()) + 1; Pg = np.zeros((ng, 3)); Pg[g] = P; Tg = g[T]
mouth_t = lin & inb(P[T]).all(1); seen_place = np.zeros(ng, bool); seen_place[Tg[~lin & ~other].ravel()] = True


def picture():
    mat = J['materials'][[p_ for me in J['meshes'] if me['name'] == 'head' for p_ in me['primitives']][0]['material']]; ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']; im = J['images'][J['textures'][ti]['source']]
    bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); px = np.asarray(Image.open(io.BytesIO(B[o:o + bv['byteLength']])).convert('RGB'), np.float64) / 255.0
    return np.where(px <= 0.04045, px / 12.92, ((px + 0.055) / 1.055) ** 2.4)


pic = picture(); texel = lambda uv: pic[np.clip((uv[:, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((uv[:, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)]
inside = np.array(a.inside.split(','), float)

if a.bag:
    ed = defaultdict(list)
    for t_ in np.nonzero(mouth_t | (~lin & ~other))[0]:
        for i in range(3):
            e = (Tg[t_, i], Tg[t_, (i + 1) % 3])
            if e[0] != e[1]: ed[tuple(sorted(e))].append((t_, T[t_, i], T[t_, (i + 1) % 3]))
    op = {e: v[0] for e, v in ed.items() if len(v) == 1 and inb(Pg[list(e)]).all()}
    if not op: sys.exit('no open rim in the box')
    nxt = {}      # along each open edge in its triangle's own sense: place -> (next place, the points)
    for e, (t_, va, vb) in op.items(): nxt[g[va]] = (g[vb], va, vb)
    start = next(iter(nxt)); loop = []; pts = []; p_ = start
    while True:
        q_, va, vb = nxt[p_]; loop.append(p_); pts.append(va); p_ = q_
        if p_ == start or len(loop) > len(nxt): break
    if len(loop) != len(nxt): sys.exit('the open edges in the box are not one rim: %d of %d' % (len(loop), len(nxt)))
    n = len(loop); R = Pg[loop]; c = R.mean(0); half = np.abs(R[:, 0] - c[0]).max(); wgt = np.clip(1 - ((R[:, 0] - c[0]) / half) ** 2, 0, 1); upper = R[:, 1] >= c[1]
    depths = [float(v) for v in a.depths.split(',')]; follow = [float(v) for v in a.follow.split(',')]; up = [float(v) for v in a.up.split(',')]; down = [float(v) for v in a.down.split(',')]; wide = [float(v) for v in a.wide.split(',')]
    nr = len(depths) - 1; base = len(P); newP = []; newS = []; newUV = []; newC = []; src = np.array(pts)
    newP.append(P[src].copy()); newS.append(S[:, src].copy()); newUV.append(UV[src])      # the rim's own places again, as the bag's own points: the lip's roll keeps its paint to the rim, the bag is dark from it
    for k in range(nr):
        Q = R.copy(); Q[:, 0] = c[0] + (R[:, 0] - c[0]) * wide[k]; Q[:, 1] = R[:, 1] + np.where(upper, up[k], -down[k]) * wgt; Q[:, 2] = np.minimum(R[:, 2] - 2.0 * (k + 1), depths[k])
        newP.append(Q); newS.append(S[:, src] * follow[k]); newUV.append(UV[src])
    endp = np.array([[c[0], c[1], depths[-1]]]); newP.append(endp); newS.append(S[:, src].mean(1, keepdims=True) * follow[-1]); newUV.append(UV[src[:1]])
    newP = np.concatenate(newP); newS = np.concatenate(newS, 1); newUV = np.concatenate(newUV); ring = lambda k, i: base + k * n + i % n
    tris = []
    for k in range(nr):
        for i in range(n): tris += [[ring(k, i), ring(k, i + 1), ring(k + 1, i + 1)], [ring(k, i), ring(k + 1, i + 1), ring(k + 1, i)]]
    last = base + (nr + 1) * n
    for i in range(n): tris.append([ring(nr, i), ring(nr, i + 1), last])
    tris = np.array(tris); allP = np.concatenate([P, newP]); fn = np.cross(allP[tris[:, 1]] - allP[tris[:, 0]], allP[tris[:, 2]] - allP[tris[:, 0]]); axis = np.array([c[0], c[1], 0.0])
    toward = (fn * (np.array([c[0], c[1], 1.0]) * [1, 1, 0] + [0, 0, 0] - allP[tris].mean(1) * [1, 1, 0])).sum(1) + fn[:, 2] * 1e-3
    flip = toward < 0; flip[-n:] = fn[-n:, 2] < 0; tris[flip] = tris[flip][:, [0, 2, 1]]      # the walls face the bag's middle line, the back faces forward
    fn = np.cross(allP[tris[:, 1]] - allP[tris[:, 0]], allP[tris[:, 2]] - allP[tris[:, 0]]); Nn = np.zeros((len(allP), 3))
    for k_ in range(3): np.add.at(Nn, tris[:, k_], fn)
    Nn = Nn[base:]; Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-12)
    if a.bag_normal:      # the bag's points look away from every light that hangs over the man: no light of them falls on it, also where the head throws no shadow
        Nn[n:] = np.array([float(v) for v in a.bag_normal.split(',')]); Nn[n:] /= np.linalg.norm(Nn[n])      # the ring at the rim keeps its own normal: the dark comes on over the first ring
    P = allP; N = np.concatenate([N, Nn]); UV = np.concatenate([UV, newUV]); S = np.concatenate([S, newS], 1); C = np.concatenate([C, np.tile(C[src[:1]], (len(newP), 1))])
    if part is not None: part = np.concatenate([part, np.zeros((len(newP),) + part.shape[1:], part.dtype)])
    one = np.ones(len(tris), bool); T = np.concatenate([T[:upto], tris, T[upto:]]); lin = np.concatenate([lin[:upto], one, lin[upto:]]); mouth_t = np.concatenate([mouth_t[:upto], one, mouth_t[upto:]]); other = np.concatenate([other[:upto], ~one, other[upto:]])
    _, g = np.unique(np.round(P, 3), axis=0, return_inverse=True); g = g.ravel(); ng = int(g.max()) + 1; Pg = np.zeros((ng, 3)); Pg[g] = P; Tg = g[T]; seen_place = np.zeros(ng, bool); seen_place[Tg[~lin & ~other].ravel()] = True
    rep['bag'] = dict(rimPlaces=n, rimBoxMm=[R.min(0).round(1).tolist(), R.max(0).round(1).tolist()], rings=nr, depthsMm=depths, follow=follow, upMm=up, downMm=down, wide=wide, pointsAdded=len(newP), trianglesAdded=len(tris), firstTriangle=int(upto), bagBoxMm=[newP.min(0).round(1).tolist(), newP.max(0).round(1).tolist()])

# 2. the lining's colour by how far along the lining a point is from the seen skin
Tm = Tg[mouth_t]; E = np.unique(np.sort(np.concatenate([Tm[:, [0, 1]], Tm[:, [1, 2]], Tm[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]; L = np.linalg.norm(Pg[E[:, 0]] - Pg[E[:, 1]], axis=1)
G = coo_matrix((np.r_[L, L], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(ng, ng)).tocsr(); srcs = np.nonzero(seen_place & np.isin(np.arange(ng), Tm))[0]
d = dijkstra(G, directed=False, indices=srcs, min_only=True); lp = np.zeros(len(P), bool); lp[T[mouth_t].ravel()] = True; sk = np.zeros(len(P), bool); sk[T[~lin & ~other].ravel()] = True; lp &= ~sk      # a point the seen skin also uses keeps its colour
dd = d[g[lp]]; dd[~np.isfinite(dd)] = 1e9; s_ = np.clip((dd - a.keep) / max(a.dark - a.keep, 1e-6), 0, 1); s_ = s_ * s_ * (3 - 2 * s_)
if a.bag:      # the bag is dark whole, from its own copies of the rim's places on
    full = np.zeros(len(P), bool); full[base:] = True; s_[full[lp]] = 1.0
tx = np.maximum(texel(UV[lp]), 1e-3); want = np.clip(inside / tx, 0, 1); C0 = C[lp, :3].copy(); C[lp, :3] = C0 * (1 - s_[:, None]) + want * s_[:, None]
if a.lining_normal:      # as a lining's point goes dark its normal turns away from the lights over the man (the bag's own points were set above)
    v_ = np.array([float(x) for x in a.lining_normal.split(',')]); v_ /= np.linalg.norm(v_); w_ = s_.copy()
    if a.bag: w_[full[lp]] = 0.0
    Nl = N[lp] * (1 - w_[:, None]) + v_ * w_[:, None]; Nl /= np.maximum(np.linalg.norm(Nl, axis=1, keepdims=True), 1e-9); keepN = N[lp].copy(); Nl[w_ <= 0] = keepN[w_ <= 0]; N[lp] = Nl
rep['lining'] = dict(triangles=int(mouth_t.sum()), pointsOfTheLiningOnly=int(lp.sum()), keptAsTheyWere=int((s_ <= 0).sum()), fullyDark=int((s_ >= 1).sum()), deepestAlongTheLiningMm=round(float(dd[dd < 1e8].max()), 1) if (dd < 1e8).any() else None,
                     notReachedFromTheSkin=int((dd >= 1e8).sum()), meanColourTimesPictureBefore=(C0 * tx).mean(0).round(4).tolist(), after=(C[lp, :3] * tx).mean(0).round(4).tolist())
m2 = dict(m); m2['P'] = (P / U).astype(np.float32); m2['N'] = N.astype(np.float32); m2['UV'] = UV.astype(np.float32); m2['C'] = C; m2['S'] = S; m2['T'] = T.reshape(-1).astype(np.asarray(m['T']).dtype if len(P) < 65536 else np.uint32)
if part is not None: m2['part'] = part
J, B = glbedit.replace(J, B, 'head', m2)
if a.parts:
    q = glbedit.read(J, B, a.parts); Cq = np.asarray(q['C'], np.float64).copy(); Pq = np.asarray(q['P'], np.float64) * U; who = np.ones(len(Pq), bool) if q.get('part') is None or a.parts == 'gums' else np.isin(np.asarray(q['part']).ravel(), [3, 4])
    f = np.clip((Pq[:, 2] - a.rear) / (a.front - a.rear), 0, 1); f = a.back + (a.tongue - a.back) * f; b4 = Cq[who, :3].mean(0); Cq[who, :3] *= f[who, None]; q2 = dict(q); q2['C'] = Cq
    if a.parts_normal:      # toward the rear the gums' and the tongue's normals turn to this one, away from the lights over the man
        Nq = np.asarray(q['N'], np.float64).copy(); w_ = 1 - np.clip((Pq[:, 2] - a.rear) / (a.front - a.rear), 0, 1); v_ = np.array([float(x) for x in a.parts_normal.split(',')]); v_ /= np.linalg.norm(v_)
        Nw = (1 - w_[:, None]) * Nq + w_[:, None] * v_; Nw /= np.maximum(np.linalg.norm(Nw, axis=1, keepdims=True), 1e-9); Nq[who] = Nw[who]; q2['N'] = Nq.astype(np.float32)
    J, B = glbedit.replace(J, B, a.parts, q2); J, B = glbedit.replace(J, B, a.parts, q2)
    rep['parts'] = dict(draw=a.parts, points=int(who.sum()), of=len(Pq), timesAtTheFront=a.tongue, timesAtTheRear=a.back, frontMm=a.front, rearMm=a.rear, meanColourBefore=b4.round(4).tolist(), after=Cq[who, :3].mean(0).round(4).tolist())
glbedit.save(a.out, J, B); rep['bytes'] = os.path.getsize(a.out); rep['sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
rep['headDraw'] = dict(points=len(P), triangles=len(T), liningTriangles=int(lin.sum()))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
