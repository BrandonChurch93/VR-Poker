"""Donnie's rough fringe: the shell's lock tips brought out to the outline of the hair in Brandon's file (B1431 (3), B1442 (5), B1455 (4)).

    python3 -B hair_tips.py <his rough head.glb> --his /tmp/tripo/donnie --out <trial copy.glb> --patch <patch.npz> --json <measures.json>

Read in the head's front view (x to his left, y up, mm, flat, no perspective), inside --win. What is done, in this order:
 1. Brandon's hair triangles (donnie.hair.kept.npz) are drawn flat into a mask at --k px a mm with their depth; the head file's hair rows (_PART 6) and its
    other rows likewise.
 2. An OUTLINE EDGE of the shell: a side of a hair row that faces the front, with the shell's mask empty 0.35 mm outside its middle.
 3. A point of an outline edge that stands inside Brandon's hair by 0.3 mm to --most mm goes to the nearest pixel of his outline, on the outward side of
    its edge only; every point of the hair at the same place (and the rim's point under it) goes with it by the same step. Depth: his hair's own at that pixel (the highest of his hair there), never less than --lift
    mm over the head's other rows. --depth D holds each step in depth to D mm of the shell's own depth there (off by default; trial a5 without it moved four
    points of a side lock 5 to 11 mm in depth and turned two rows over in space, which the flat front view's guard does not see: use it). (--down 1 puts the edge --lift mm over the head's other rows instead: tried as trial a6 and NOT kept: his locks stand
    2 to 14 mm off the forehead, so the edge brought down to the skin drew dark slabs and a notch.)
 4. An outline edge whose chord still runs more than --split mm inside his outline gets ONE new point at the place of the largest lack, on his outline
    (not within 1 mm of a new point already made);
    every hair row on that edge is cut in two at it. Done --levels times. The new point's uv: the plane of the front-facing row's own uv carried out to
    it; its normal: the nearest of Brandon's hair points'; _PART 6, colour white, no shape moves it (no hair point of the file is moved by a shape).
A step or a cut that would turn a hair row over in the front view is not made (counted); a step that turns a row by more than 90 degrees in space is taken back too. Nothing is taken away; no row outside the hair is touched. --out is a TRIAL COPY for stills (the new arrays are written after the old bytes, which stay
in the file unused); the patch is what the head's builder lands. The shell beyond his hair (the webs between two locks) is counted and not changed here.
"""
import sys, os, json, argparse, hashlib, numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ears_tripo')); import ear_glbio as g
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, 'hair.on_head.frames.json'))
ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, 'donnie.hair.kept.npz')); ap.add_argument('--win', default='-66,58,66,100'); ap.add_argument('--depth', type=float, default=-1.0)
ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--k', type=int, default=8); ap.add_argument('--most', type=float, default=5.0); ap.add_argument('--split', type=float, default=0.6)
ap.add_argument('--levels', type=int, default=2); ap.add_argument('--lift', type=float, default=0.3); ap.add_argument('--down', type=int, default=0); ap.add_argument('--hairPart', type=int, default=6); ap.add_argument('--cache', default='')
ap.add_argument('--hairMesh', default=''); ap.add_argument('--out', default=''); ap.add_argument('--patch', default=''); ap.add_argument('--json', default=''); ap.add_argument('--png', default='')
a = ap.parse_args(); K = a.k; X0, Y0, X1, Y1 = [float(v) for v in a.win.split(',')]; PAD = 8.0; X0 -= PAD; X1 += PAD; Y0 -= PAD; Y1 += PAD; W = int((X1 - X0) * K); H = int((Y1 - Y0) * K)
def raster(P, T, zmin):
    m = np.zeros((H, W), bool); zb = np.full((H, W), -1e9)
    for a_, b_, c_ in P[T]:
        if max(a_[2], b_[2], c_[2]) < zmin: continue
        xs = (np.array([a_[0], b_[0], c_[0]]) - X0) * K; ys = (Y1 - np.array([a_[1], b_[1], c_[1]])) * K
        x0 = int(max(np.floor(xs.min()), 0)); x1 = int(min(np.ceil(xs.max()), W - 1)); y0 = int(max(np.floor(ys.min()), 0)); y1 = int(min(np.ceil(ys.max()), H - 1))
        if x1 < x0 or y1 < y0: continue
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-9: continue
        gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; gx = gx + 0.5; gy = gy + 0.5
        w0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; w1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; w2 = 1 - w0 - w1
        ins = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6); z = w0 * a_[2] + w1 * b_[2] + w2 * c_[2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; up = ins & (z > sub); sub[up] = z[up]; m[y0:y1 + 1, x0:x1 + 1] |= ins
    return m, zb
def px(p): return int(np.clip((Y1 - p[1]) * K, 0, H - 1)), int(np.clip((p[0] - X0) * K, 0, W - 1))
def at(m, p): r, c = px(p); return m[r, c]
J, B = g.load(a.glb); M = g.read_mesh(J, B, 'head')
if a.hairMesh:      # a file whose hair is a draw of its own (the film head): READ ONLY, the front view's two areas before any change, then stop
    Mh = g.read_mesh(J, B, a.hairMesh); nh = len(M['P']); M = dict(P=np.vstack([M['P'], Mh['P']]), T=np.vstack([M['T'], Mh['T'] + nh]), N=np.vstack([M['N'], Mh['N']]), UV=np.vstack([M['UV'], Mh['UV']]),
                                                                  part=np.concatenate([np.zeros(nh), np.full(len(Mh['P']), float(a.hairPart))]))
P = M['P'] * 1000.0; T = M['T'].copy(); part = M['part'].ravel().copy(); NO = M['N'].copy(); UV = M['UV'].copy(); n0 = len(P); t0 = len(T)
hr = np.nonzero((part[T] == a.hairPart).all(1))[0]
fr = json.load(open(a.frames))[a.key]; s = fr['s']; R = np.array(fr['R']); t = np.array(fr['t'])
# 1. Brandon's hair
if a.cache and os.path.exists(a.cache): c = np.load(a.cache); mb, zbh, HP, HN = c['mb'], c['zb'], c['HP'], c['HN']
else:
    I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); hp = np.unique(I[kept]); PB = np.zeros((int(I.max()) + 1, 3)); PB[hp] = (s * (np.load(a.his + '/P.npy')[hp].astype(np.float64) @ R.T) + t) * 1000
    TB = I[kept]; cc = PB[TB].mean(1); TB = TB[(cc[:, 2] > a.zmin) & (cc[:, 0] > X0) & (cc[:, 0] < X1) & (cc[:, 1] > Y0) & (cc[:, 1] < Y1)]; mb, zbh = raster(PB, TB, a.zmin)
    hq = np.unique(TB); HP = PB[hq]; HN = np.load(a.his + '/N.npy')[hq].astype(np.float64) @ R.T
    if a.cache: np.savez(a.cache, mb=mb, zb=zbh, HP=HP, HN=HN)
din, idx = nd.distance_transform_edt(mb, return_indices=True); _, idx_in = nd.distance_transform_edt(~mb, return_indices=True); din = din / K
ms, zs = raster(P, np.delete(T, hr, 0), a.zmin)
def shell(): m, z = raster(P, T[(part[T] == a.hairPart).all(1)], a.zmin); return m & (z >= zs)
win = np.zeros((H, W), bool); win[int(PAD * K):H - int(PAD * K), int(PAD * K):W - int(PAD * K)] = True
def counts(m): return dict(hisHairNotUnderTheShellMm2=round(float((mb & ~m & win).sum()) / K / K, 1), shellBeyondHisHairMm2=round(float((m & ~mb & win).sum()) / K / K, 1))
m0 = shell(); before = counts(m0); print('before', before)
if a.hairMesh:
    lab_, nl_ = nd.label(mb & ~m0 & win); pieces = sorted([round(float(x) / K / K, 2) for x in nd.sum(np.ones_like(lab_), lab_, range(1, nl_ + 1))], reverse=True)[:8]
    o_ = dict(file=a.glb, sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), key=a.key, hairMesh=a.hairMesh, window=a.win, pxAMm=K, readOnly=True, hairPoints=int((part == a.hairPart).sum()), hairRows=len(hr), before=before, hisHairNotUnderTheShellLargestPiecesMm2=pieces)
    print(o_)
    if a.json: json.dump(o_, open(a.json, 'w'), indent=1)
    if a.png:
        from PIL import Image
        im = np.full((H, W, 3), 255, np.uint8); im[ms] = (240, 205, 190); im[mb] = (170, 170, 240); im[m0 & mb] = (120, 100, 100); im[m0 & ~mb] = (230, 90, 90); Image.fromarray(im).save(a.png)
    sys.exit(0)
def inwin(p): return X0 + PAD <= p[0] <= X1 - PAD and Y0 + PAD <= p[1] <= Y1 - PAD and p[2] > a.zmin
def outline_edges(m):
    """(i, j, row, outward 2d) on the file's own point numbers, for the hair's front-facing rows"""
    out = []
    for r in np.nonzero((part[T] == a.hairPart).all(1))[0]:
        q = P[T[r]]; ar = 0.5 * ((q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1]))
        if ar < 0.05 or not all(inwin(v) for v in q): continue
        for k in range(3):
            i, j, o = T[r, k], T[r, (k + 1) % 3], T[r, (k + 2) % 3]; e = P[j, :2] - P[i, :2]; L = np.linalg.norm(e)
            if L < 0.2: continue
            nrm = np.array([e[1], -e[0]]) / L; mid = 0.5 * (P[i, :2] + P[j, :2])
            if np.dot(P[o, :2] - mid, nrm) > 0: nrm = -nrm
            if not at(m, mid + 0.35 * nrm) and at(m, mid - 0.35 * nrm): out.append((int(i), int(j), int(r), nrm))
    return out
def place(p2, zown=None):
    """a 2d place on his outline -> x, y, z in the head's frame"""
    r, c = px(p2); r2, c2 = idx_in[0][r, c], idx_in[1][r, c]; z = zbh[r2, c2]
    if zs[r, c] > -1e8:
        over.append(float(z - zs[r, c])); z = zs[r, c] + a.lift if a.down else max(z, zs[r, c] + a.lift)
    if zown is not None and a.depth >= 0: z = float(np.clip(z, zown - a.depth, zown + a.depth))      # --depth: the step in depth held to that many mm of the shell's own depth there
    return np.array([p2[0], p2[1], z])
def to_outline(p2):
    r, c = px(p2); r2, c2 = idx[0][r, c], idx[1][r, c]; q = np.array([X0 + (c2 + 0.5) / K, Y1 - (r2 + 0.5) / K]); d = np.linalg.norm(q - p2)
    return q - (q - p2) / max(d, 1e-9) * min(1.0 / K, d)        # one pixel back, so the new edge does not stand a pixel's strip beyond his outline
tree = cKDTree(P); moved = {}; log = []; over = []
# 3. the points of the outline edges
oe = outline_edges(m0); nrm_of = {}
for i, j, r, nrm in oe:
    for v in (i, j): nrm_of.setdefault(v, []).append(nrm)
for v, ns in nrm_of.items():
    p = P[v].copy(); d = at(din, p)
    if not at(mb, p) or d < 0.3 or d > a.most: continue
    q = to_outline(p[:2])
    if not any(np.dot(q - p[:2], n) > 0 for n in ns): continue
    new = place(q, p[2]); step = new - p; same = tree.query_ball_point(p, 1e-3); under = [u for u in tree.query_ball_point(p - 1.5875 * NO[v], 0.35) if part[u] == a.hairPart and u not in same]
    for u in same + under:
        if part[u] == a.hairPart and u not in moved: moved[u] = step
    log.append(dict(point=int(v), mm=round(float(np.linalg.norm(step[:2])), 2), same=[int(x) for x in same], under=[int(x) for x in under]))
for u, st in moved.items(): P[u] = P[u] + st
def area2(Pq, tr): q = Pq[tr]; return (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
def nrm3(Pq, tr): q = Pq[tr]; return np.cross(q[1] - q[0], q[2] - q[0])
P0 = M['P'] * 1000.0; back = 0
for _ in range(4):          # a step that turns a hair row over in the front view is taken back, with the steps of the points at its place
    bad = [r for r in hr if (area2(P0, T[r]) * area2(P, T[r]) < 0 or nrm3(P0, T[r]) @ nrm3(P, T[r]) < 0) and any(int(v) in moved for v in T[r])]      # in the front view, or by more than 90 degrees in space
    if not bad: break
    for r in bad:
        for v in T[r]:
            for l in [l for l in log if int(v) in l['same'] + l['under']]:
                for u in l['same'] + l['under']:
                    if u in moved: P[u] = P0[u]; del moved[u]
                log.remove(l); back += 1
print('steps taken back because a row turned over:', back)
print('points of the outline moved: %d places, %d points of the file with those at the same place and under them; the largest step %.2f mm' % (len(log), len(moved), max([l['mm'] for l in log] or [0])))
# 4. new points
newP = []; newN = []; newUV = []; newFrom = []; rows_changed = {}; rows_added = []; ht = cKDTree(HP); splits = []; notMade = []
for lev in range(a.levels):
    m = shell(); oe = outline_edges(m); tree = cKDTree(P); done = set(); made = 0
    for i, j, r, nrm in oe:
        key = (min(i, j), max(i, j))
        if key in done or i not in T[r] or j not in T[r]: continue        # a row already cut at this level is read again at the next
        best = None
        for tt in np.linspace(0.08, 0.92, max(int(np.linalg.norm(P[j, :2] - P[i, :2]) / 0.25), 3)):
            sp = P[i, :2] + tt * (P[j, :2] - P[i, :2])
            if not at(mb, sp): continue
            d = at(din, sp); q = to_outline(sp)
            if d > a.most or np.dot(q - sp, nrm) <= 0.7 * d: continue
            if best is None or d > best[0]: best = (d, q, tt)
        if best is None or best[0] < a.split: continue
        if len(newP) and np.linalg.norm(np.array(newP)[:, :2] - best[1], axis=1).min() < 1.0: continue        # no second new point within 1 mm of one made
        new = place(best[1], 0.5 * (P[i, 2] + P[j, 2])); k = n0 + len(newP); si = set(tree.query_ball_point(P[i], 1e-3)); sj = set(tree.query_ball_point(P[j], 1e-3)); turn = False
        for rr in np.nonzero((part[T] == a.hairPart).all(1))[0]:          # a cut that would turn a front-facing row over is not made
            tr = T[rr].tolist(); ki = [x for x in range(3) if tr[x] in si]; kj = [x for x in range(3) if tr[x] in sj]
            if len(ki) != 1 or len(kj) != 1 or area2(P, tr) < 0.1: continue
            Pq = np.vstack([P, new]); t1 = list(tr); t1[kj[0]] = len(P); t2 = list(tr); t2[ki[0]] = len(P); turn |= area2(Pq, t1) < 0 or area2(Pq, t2) < 0
        if turn: notMade.append([int(i), int(j)]); continue
        done.add(key)
        # uv: the row's own uv plane carried out to the new place (in the front view)
        A = np.array([[P[v, 0], P[v, 1], 1.0] for v in T[r]]); bc = np.linalg.solve(A.T, np.array([new[0], new[1], 1.0])); uv = bc @ UV[T[r]]
        nn = HN[ht.query(new)[1]]; newP.append(new); newN.append(nn / np.linalg.norm(nn)); newUV.append(uv); newFrom.append(r)
        P = np.vstack([P, new]); NO = np.vstack([NO, nn / np.linalg.norm(nn)]); UV = np.vstack([UV, uv]); part = np.append(part, a.hairPart)
        # every hair row on this edge (points at the same places count as the same)
        cut = 0
        for rr in np.nonzero((part[T] == a.hairPart).all(1))[0]:
            tr = T[rr].tolist(); ki = [x for x in range(3) if tr[x] in si]; kj = [x for x in range(3) if tr[x] in sj]
            if len(ki) != 1 or len(kj) != 1: continue
            t1 = list(tr); t1[kj[0]] = k; t2 = list(tr); t2[ki[0]] = k; T[rr] = t1; T = np.vstack([T, t2]); cut += 1
            if rr < t0: rows_changed[int(rr)] = t1
            else: rows_added[rr - t0] = t1
            rows_added.append(t2)
        made += 1; splits.append(dict(level=lev, point=int(k), between=[int(i), int(j)], lackMm=round(float(best[0]), 2), rowsCut=cut, at=[round(float(x), 2) for x in new]))
    print('level', lev, 'new points', made)
m1 = shell(); after = counts(m1); print('after ', after)
lab, nl = nd.label(m1 & ~m0 & ~mb & win); newBeyond = sorted([round(float(x) / K / K, 2) for x in nd.sum(np.ones_like(lab), lab, range(1, nl + 1))], reverse=True)[:6]; print('shell newly beyond his hair, mm2, the largest pieces', newBeyond, 'all', round(float((m1 & ~m0 & ~mb & win).sum()) / K / K, 1))
# no row of the hair turned over in the front view by the change
turned = 0; T0 = M['T']
for r in hr:
    if (np.abs(P[T0[r]] - P0[T0[r]]).max() > 0 or r in rows_changed) and area2(P0, T0[r]) * area2(P, T[r]) < 0: turned += 1
turned3 = sum(1 for r in hr if np.abs(P[T0[r]] - P0[T0[r]]).max() > 0 and (T[r] == T0[r]).all() and nrm3(P0, T0[r]) @ nrm3(P, T[r]) < 0)
out = dict(file=a.glb, rowsTurnedOverInSpace=turned3, sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), window=a.win, pxAMm=K, before=before, after=after, placesMoved=len(log), pointsMoved=len(moved), largestStepMm=max([l['mm'] for l in log] or [0]),
           newPoints=len(newP), shellNewlyBeyondHisHairMm2=round(float((m1 & ~m0 & ~mb & win).sum()) / K / K, 1), shellNewlyBeyondLargestPiecesMm2=newBeyond, rowsChanged=len(rows_changed), rowsAdded=len(rows_added), rowsTurnedOverInTheFrontView=turned, hisHairOverTheHeadsOtherRowsAtThePlacesMm=[round(float(x), 2) for x in np.percentile(over, [5, 50, 95])] if over else [], stepsTakenBack=back, cutsNotMadeBecauseARowWouldTurn=notMade, hairPointsBefore=int((M['part'].ravel() == a.hairPart).sum()), hairPointsAfter=int((part == a.hairPart).sum()),
           hairRowsBefore=len(hr), hairRowsAfter=int((part[T] == a.hairPart).all(1).sum()), moved=log, splits=splits)
print({k: v for k, v in out.items() if k not in ('moved', 'splits')})
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.patch:
    mi = np.array(sorted(moved), np.int64)
    np.savez(a.patch, moved_index=mi, moved_to=(P[mi] / 1000.0).astype(np.float32), new_co=(np.array(newP).reshape(-1, 3) / 1000.0).astype(np.float32), new_no=np.array(newN, np.float32).reshape(-1, 3), new_uv=np.array(newUV, np.float32).reshape(-1, 2),
             new_uv_from_row=np.array(newFrom, np.int64), rows_changed_index=np.array(sorted(rows_changed), np.int64), rows_changed=np.array([rows_changed[k] for k in sorted(rows_changed)], np.int64).reshape(-1, 3), rows_added=np.array(rows_added, np.int64).reshape(-1, 3))
if a.png:
    from PIL import Image
    im = np.full((H, W, 3), 255, np.uint8); im[ms] = (240, 205, 190); im[mb] = (170, 170, 240); im[m1 & mb] = (120, 100, 100); im[m1 & ~mb] = (230, 90, 90); im[m0 & ~m1] = (255, 200, 0); im[m1 & ~m0 & mb] = (60, 150, 60); im[m1 & ~m0 & ~mb] = (255, 0, 255); Image.fromarray(im).save(a.png)
if a.out:
    mi_, pr = g.mesh(J, B, 'head'); n = len(P)
    def grow(acc_i, arr, target):
        ac = J['accessors'][acc_i]; dt = np.dtype(g.CT[ac['componentType']]); raw = np.ascontiguousarray(arr.astype(dt)).tobytes(); B.extend(b'\x00' * ((-len(B)) % 4)); v = dict(buffer=0, byteOffset=len(B), byteLength=len(raw), target=target)
        B.extend(raw); J['bufferViews'].append(v); ac['bufferView'] = len(J['bufferViews']) - 1; ac.pop('byteOffset', None); ac['count'] = int(len(arr.reshape(-1, g.NC[ac['type']])))
        if 'min' in ac: q = arr.reshape(-1, g.NC[ac['type']]).astype(dt); ac['min'] = q.min(0).tolist(); ac['max'] = q.max(0).tolist()
    at_ = pr['attributes']; grow(at_['POSITION'], (P / 1000.0).astype(np.float32), 34962); grow(at_['NORMAL'], NO.astype(np.float32), 34962); grow(at_['TEXCOORD_0'], UV.astype(np.float32), 34962)
    C = g.acc(J, B, at_['COLOR_0']); grow(at_['COLOR_0'], np.vstack([C, np.full((n - n0, C.shape[1]), C.max(), C.dtype)]), 34962); grow(at_['_PART'], part.astype(np.float32), 34962); grow(pr['indices'], T.reshape(-1), 34963)
    for tg in pr.get('targets', []):
        for acc_i in tg.values():
            ac = J['accessors'][acc_i]; assert 'bufferView' not in ac, 'a shape with rows of its own: not handled'; ac['count'] = n
    g.save(a.out, J, B); print('trial copy', a.out, os.path.getsize(a.out), 'bytes')
