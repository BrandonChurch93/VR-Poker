"""Rim trial (i) of B1726 (3) / B1742 (2): the fringe's rim kept at sides of 2 mm. A trial: the output is a trial copy of a bound rough head, not a bound file.

  python3 -B fringe_rim_trial.py --head rough.glb --out trial.glb [--sideMm 2] [--rows 1500] [--overMm 3] [--win -56,58,56,100] [--zmin -40] [--json out.json]

1. Brandon's kept hair rows whose middle lies in the fringe's box (the box of fringe_counts.py) grown by --overMm on every side: the piece. The growth is an overlap that
   lies in the rough head's own hair beside the box, so that no gap opens where the new rows meet the old ones (the two are not welded: said in the json).
2. THE RIM: the piece's border sides (a side of one row only). Each border line is walked; a point is kept each time --sideMm has been walked since the last kept one, and
   every other border point is moved onto the nearer kept one along the line (its rows that fall flat are dropped). Corners where three or more border sides meet are kept.
3. THE INSIDE is reduced by quadric collapse (pyfqmr, preserve_border on) to --rows rows.
4. The rough head's own fringe rows (all-hair rows with their middle in the box) are taken out and the new rows put in: the points that only those rows used are written
   over, the rest are added at the end. New points: normal from the new rows (by area), _PART 6, the colour of the old fringe's points (middle), and ONE place of the
   pictures for all of them (the old fringe row whose normal texel is the flattest): the trial's fringe carries no strands' picture, its light is its rows' own.
   The head's shapes (morph targets) do not move the fringe (asserted on the old fringe's points), so the new points get none.
Stated in the json: points, rows, draws beside the head's own; the rim's sides (count, length, 10th/middle/90th) for the true outline (his hair's end) and the box's cut apart."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import pyfqmr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out'); ap.add_argument('--sideMm', type=float, default=2.0); ap.add_argument('--rows', type=int, default=1500); ap.add_argument('--overMm', type=float, default=3.0); ap.add_argument('--seen', action='store_true', help='the rim that is seen: his piece read as one sheet from outside (see 2s)'); ap.add_argument('--axisZ', type=float, default=-80.0); ap.add_argument('--gridMm', type=float, default=4.0); ap.add_argument('--cutSideMm', type=float, help='the side kept along the box\'s cut (the border that is not his hair\'s true end and lies in the overlap); default as --sideMm'); ap.add_argument('--sink', type=float, default=0.0, help='new points beside the box are moved in against their normal by this much of their distance from the box, so the overlap lies under the head\'s own hair'); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0)
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--json'); ap.add_argument('--freeEnds', action='store_true', help='with --seen: his hair\'s end beside the box is walked at --sideMm too (only the piece\'s own cut at --cutSideMm), and the sinking fades out over 6 mm toward it'); ap.add_argument('--depthMm', type=float, default=0.0, help='with --seen: the sheet\'s distance from the axis smoothed by a gaussian of this many mm')
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; q3 = lambda v: [round(float(x), 2) for x in np.percentile(v, [10, 50, 90])] if len(v) else None
def inbox(mid, o): return (mid[:, 0] >= x0 - o) & (mid[:, 0] <= x1 + o) & (mid[:, 1] >= y0 - o) & (mid[:, 1] <= y1 + o) & (mid[:, 2] > a.zmin - o)
def sides(T): e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); u, c = np.unique(e, axis=0, return_counts=True); return u, c
# ---- 1. his piece
F = json.load(open(a.frames))[a.key]; R = np.array(F['R']); I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); Ih = I[kept]
HPall = (F['s'] * (np.load(a.his + '/P.npy').astype(np.float64) @ R.T) + np.array(F['t'])) * 1000; mid = HPall[Ih].mean(1); pick = inbox(mid, a.overMm); Tp = Ih[pick]
uh, ch = sides(Ih); hk = set(map(tuple, uh[ch == 1].tolist()))      # his hair's true end: a side of one hair row only, in the whole of his hair
ids, inv = np.unique(Tp, return_inverse=True); P = HPall[ids]; T = inv.reshape(Tp.shape); HN = (np.load(a.his + '/N.npy')[ids].astype(np.float64) @ R.T); told = {'hisRowsInThePiece': int(len(T)), 'hisPointsInThePiece': int(len(P))}
fac = None
if not a.seen:
    # ---- 2. the rim
    u, c = sides(T); be = u[c == 1]; true_ = np.array([(int(ids[p]), int(ids[r])) in hk or (int(ids[r]), int(ids[p])) in hk for p, r in be.tolist()]); adj = {}
    for p, r in be.tolist(): adj.setdefault(p, []).append(r); adj.setdefault(r, []).append(p)
    trueSet = set((min(p, r), max(p, r)) for (p, r), t_ in zip(be.tolist(), true_.tolist()) if t_); cutSide = a.cutSideMm or a.sideMm
    used = set(); remap = np.arange(len(P)); keptAll = set(); lines = 0
    def walk(s, n):
        ch_ = [s, n]; used.add((min(s, n), max(s, n)))
        while len(adj[ch_[-1]]) == 2 and ch_[-1] != s:
            v = ch_[-1]; nx = [w for w in adj[v] if (min(v, w), max(v, w)) not in used]
            if not nx: break
            used.add((min(v, nx[0]), max(v, nx[0]))); ch_.append(nx[0])
        return ch_
    chains = []
    for s in [v for v in adj if len(adj[v]) != 2]:
        for n in adj[s]:
            if (min(s, n), max(s, n)) not in used: chains.append(walk(s, n))
    for s in list(adj):
        for n in adj[s]:
            if (min(s, n), max(s, n)) not in used: chains.append(walk(s, n))
    for ch_ in chains:
        lines += 1; closed = ch_[0] == ch_[-1] and len(ch_) > 3; pts = ch_[:-1] if closed else ch_; d = np.linalg.norm(np.diff(P[ch_], axis=0), axis=1); s_ = np.concatenate([[0], np.cumsum(d)])[:len(pts)]; tot = float(d.sum())
        k = [0]; last = 0.0
        for i in range(1, len(pts)):
            want = a.sideMm if (min(ch_[i - 1], ch_[i]), max(ch_[i - 1], ch_[i])) in trueSet else cutSide
            if s_[i] - last >= want and (closed and tot - s_[i] >= want * 0.5 or not closed): k.append(i); last = s_[i]
        if not closed and k[-1] != len(pts) - 1:
            if len(k) > 1 and s_[-1] - s_[k[-1]] < a.sideMm * 0.5: k[-1] = len(pts) - 1
            else: k.append(len(pts) - 1)
        if closed and len(k) < 3: k = [0, len(pts) // 3, 2 * len(pts) // 3]
        k = np.array(k); ks = s_[k]
        for i in range(len(pts)):
            j = np.searchsorted(ks, s_[i], side='right') - 1; lo = k[j]; dlo = s_[i] - ks[j]
            if j + 1 < len(k): hi = k[j + 1]; dhi = ks[j + 1] - s_[i]
            elif closed: hi = k[0]; dhi = tot - s_[i]
            else: hi = lo; dhi = 1e9
            if pts[i] not in keptAll: remap[pts[i]] = pts[lo] if dlo <= dhi else pts[hi]
        for i in k: keptAll.add(pts[i]); remap[pts[i]] = pts[i]
    T2 = remap[T]; ok = (T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 2] != T2[:, 0]); T2 = T2[ok]; i2, inv2 = np.unique(T2, return_inverse=True); P2 = P[i2]; T2 = inv2.reshape(T2.shape); told.update({'borderLines': lines, 'borderSidesOfHis': int(len(be)), 'ofThemHisHairsTrueEnd': int(true_.sum()), 'rowsAfterTheRimIsThinned': int(len(T2)), 'pointsAfterTheRimIsThinned': int(len(P2))})
    # ---- 3. the inside
    s = pyfqmr.Simplify(); s.setMesh(P2, T2.astype(np.int32)); s.simplify_mesh(target_count=a.rows, aggressiveness=7, preserve_border=True, verbose=False); V, Fr, _ = s.getMesh(); V = np.asarray(V, np.float64); Fr = np.asarray(Fr, np.int64)
else:
    # ---- 2s. THE RIM THAT IS SEEN (--seen): his piece read as ONE sheet from outside. Each of his points and rows' middles is laid on a roll about an upright axis
    # (through x 0, z --axisZ): u = the roll's arc (mm), v = y, r = the distance from the axis; a 0.5 mm grid keeps the outermost r. The sheet's border is walked: a point
    # every --sideMm (every --cutSideMm beside the box); inside, points on a grid of --gridMm; rows by Delaunay, kept where the row and its sides' middles lie in the sheet.
    import cv2, scipy.ndimage as nd
    from scipy.spatial import Delaunay
    zc = a.axisZ; R0 = float(np.median(np.hypot(P[:, 0], P[:, 2] - zc))); px = 0.5; cutSide = a.cutSideMm or a.sideMm
    C = np.concatenate([P, P[T].mean(1), P[T[:, [0, 1]]].mean(1), P[T[:, [1, 2]]].mean(1), P[T[:, [2, 0]]].mean(1)]); u = R0 * np.arctan2(C[:, 0], C[:, 2] - zc); v = C[:, 1]; r = np.hypot(C[:, 0], C[:, 2] - zc)
    u0 = u.min() - 3; v0 = v.min() - 3; W = int((u.max() - u0 + 3) / px) + 1; Hh = int((v.max() - v0 + 3) / px) + 1; rm = np.full((Hh, W), -1.0); np.maximum.at(rm, (((v - v0) / px).astype(int), ((u - u0) / px).astype(int)), r)
    mask = nd.binary_closing(rm > 0, iterations=2); lab, nl = nd.label(~mask); sz = nd.sum(~mask, lab, np.arange(1, nl + 1)); mask |= np.isin(lab, 1 + np.where(sz < 40)[0]); lab, nl = nd.label(mask); sz = nd.sum(mask, lab, np.arange(1, nl + 1)); mask &= np.isin(lab, 1 + np.where(sz >= 200)[0])
    ix = nd.distance_transform_edt(rm <= 0, return_distances=False, return_indices=True); rf = nd.median_filter(rm[ix[0], ix[1]], 3)
    if a.depthMm > 0: rf = nd.gaussian_filter(rf, a.depthMm / px)   # the sheet's distance from the axis smoothed, so a step where one of his sheets ends over another becomes a slope
    def lift(cx, cy):
        uu = u0 + (cx + 0.5) * px; vv = v0 + (cy + 0.5) * px; rr = rf[np.clip(np.round(cy).astype(int), 0, Hh - 1), np.clip(np.round(cx).astype(int), 0, W - 1)]; th = uu / R0; return np.stack([rr * np.sin(th), vv, zc + rr * np.cos(th)], 1)
    dout = lambda X: np.max(np.stack([x0 - X[:, 0], X[:, 0] - x1, y0 - X[:, 1], X[:, 1] - y1, a.zmin - X[:, 2]]), axis=0)
    cs, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE); Q = []; lines = 0; free = np.zeros(mask.shape, bool)   # free: the border px that are his hair's end, not the piece's own cut
    for c in cs:
        c = c[:, 0, :].astype(np.float64)
        if len(c) < 24: continue
        lines += 1; d = np.linalg.norm(np.diff(np.vstack([c, c[:1]]), axis=0), axis=1) * px; s_ = np.concatenate([[0], np.cumsum(d)])[:-1]; tot = float(d.sum()); do = dout(lift(c[:, 0], c[:, 1])); last = -1e9
        for i in range(len(c)):
            isfree = do[i] < a.overMm - 1.5 if a.freeEnds else do[i] <= 0; want = a.sideMm if isfree else cutSide
            if isfree and a.freeEnds: free[int(c[i, 1]), int(c[i, 0])] = True
            if s_[i] - last >= want and (i == 0 or tot - s_[i] >= want * 0.5): Q.append(c[i]); last = s_[i]
    nb = len(Q); st = max(int(round(a.gridMm / px)), 2); er = nd.binary_erosion(mask, iterations=max(int(a.gridMm * 0.45 / px), 1))
    for j, cy in enumerate(range(0, Hh, st)):
        for cx in range((st // 2) * (j % 2), W, st):
            if er[cy, cx]: Q.append([cx, cy])
    Q = np.array(Q, np.float64); tri = Delaunay(Q).simplices; md = nd.binary_dilation(mask, iterations=1); inm = lambda xy: md[np.clip(np.round(xy[:, 1]).astype(int), 0, Hh - 1), np.clip(np.round(xy[:, 0]).astype(int), 0, W - 1)]
    okt = inm(Q[tri].mean(1)) & inm(Q[tri[:, [0, 1]]].mean(1)) & inm(Q[tri[:, [1, 2]]].mean(1)) & inm(Q[tri[:, [2, 0]]].mean(1)); Fr = tri[okt].astype(np.int64); V = lift(Q[:, 0], Q[:, 1])
    if a.freeEnds and free.any(): dF = nd.distance_transform_edt(~free) * px; fac = np.clip(dF[np.clip(np.round(Q[:, 1]).astype(int), 0, Hh - 1), np.clip(np.round(Q[:, 0]).astype(int), 0, W - 1)] / 6.0, 0, 1)   # the sinking fades to nothing over 6 mm toward his hair's free end
    told.update({'theRimThatIsSeen_oneSheet': True, 'rollsAxisZMm': zc, 'rollsRadiusMm': round(R0, 1), 'gridMm': px, 'insideGridMm': a.gridMm, 'hisEndBesideTheBoxWalkedAtSideMm': bool(a.freeEnds), 'depthSmoothedMm': a.depthMm, 'bordersWalked': lines, 'pointsOnTheBorder': nb, 'pointsInside': int(len(Q) - nb), 'sheetsAreaOnTheRollMm2': round(float(mask.sum()) * px * px, 0)})
ar = np.linalg.norm(np.cross(V[Fr[:, 1]] - V[Fr[:, 0]], V[Fr[:, 2]] - V[Fr[:, 0]]), axis=1); Fr = Fr[ar > 1e-6]; i3, inv3 = np.unique(Fr, return_inverse=True); V = V[i3]; Fr = inv3.reshape(Fr.shape); fac = fac[i3] if fac is not None else None
def vnorm():
    fn_ = np.cross(V[Fr[:, 1]] - V[Fr[:, 0]], V[Fr[:, 2]] - V[Fr[:, 0]]); n_ = np.zeros_like(V)
    for kk in range(3): np.add.at(n_, Fr[:, kk], fn_)
    return n_ / np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-12)
sunk = 0
if a.sink > 0:
    dOut = np.max(np.stack([x0 - V[:, 0], V[:, 0] - x1, y0 - V[:, 1], V[:, 1] - y1, a.zmin - V[:, 2], np.zeros(len(V))]), axis=0); n_ = vnorm(); _, nn0 = cKDTree(P).query(V); sg = np.sign(np.einsum('ij,ij->i', n_, HN[nn0]).mean()) or 1.0; V = V - sg * n_ * (a.sink * dOut * (fac if fac is not None else 1.0))[:, None]; sunk = int((dOut > 0).sum())
fn = np.cross(V[Fr[:, 1]] - V[Fr[:, 0]], V[Fr[:, 2]] - V[Fr[:, 0]]); VN = np.zeros_like(V)
for kk in range(3): np.add.at(VN, Fr[:, kk], fn)
VN /= np.maximum(np.linalg.norm(VN, axis=1, keepdims=True), 1e-12); _, nn = cKDTree(P).query(V); agree = float((np.einsum('ij,ij->i', VN, HN[nn]) > 0).mean())
if agree < 0.5: Fr = Fr[:, [0, 2, 1]]; VN = -VN; agree = 1 - agree
u3, c3 = sides(Fr); b3 = u3[c3 == 1]; bl = np.linalg.norm(V[b3[:, 0]] - V[b3[:, 1]], axis=1); kt = cKDTree(HPall[np.unique(uh[ch == 1])]); dm, _ = kt.query((V[b3[:, 0]] + V[b3[:, 1]]) / 2); tr = dm < 1.0
told.update({'rowsOfTheNewFringe': int(len(Fr)), 'pointsOfTheNewFringe': int(len(V)), 'normalsAgreeWithHisIn100': round(100 * agree, 1), 'areaMm2': round(float(np.linalg.norm(fn, axis=1).sum() / 2), 0),
             'rim': {'sides': int(len(b3)), 'lengthMm': round(float(bl.sum()), 1), 'hisHairsTrueEnd_sideWithin1mmOfIt': {'sides': int(tr.sum()), 'lengthMm': round(float(bl[tr].sum()), 1), 'aSidesLengthMm_10th_middle_90th': q3(bl[tr])}, 'theBoxsCut': {'sides': int((~tr).sum()), 'lengthMm': round(float(bl[~tr].sum()), 1), 'aSidesLengthMm_10th_middle_90th': q3(bl[~tr])}}})
# ---- 4. into the head
J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); at = pr['attributes']; A = {k: g.acc(J, B, at[k]).copy() for k in at}; A['_PART'] = A['_PART'].reshape(len(A['POSITION']), -1); Tt = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); n0 = len(A['POSITION']); Pm = A['POSITION'].astype(np.float64) * 1000
part = A['_PART'].ravel(); hair = (part[Tt] == 6).all(1); fr = hair & inbox(Pm[Tt].mean(1), 0.0); fp = np.unique(Tt[fr]); free = np.setdiff1d(fp, np.unique(Tt[~fr]))
M = g.read_mesh(J, B, 'head'); mv = float(np.abs(M['S'][:, fp]).max() * 1000) if len(M['S']) else 0.0; assert mv < 1e-6, 'the head\'s shapes move the old fringe by %.4f mm: this trial gives the new points no shapes' % mv
mat = J['materials'][pr['material']]; pic = lambda tex: np.asarray(Image.open(io.BytesIO(bytes(B[(v := J['bufferViews'][J['images'][J['textures'][tex['index']]['source']]['bufferView']])['byteOffset']:v['byteOffset'] + v['byteLength']]))).convert('RGB')).astype(np.float64)
NP_ = pic(mat['normalTexture']); uvm = A['TEXCOORD_0'][Tt[fr]].astype(np.float64).mean(1); tx = NP_[np.clip((uvm[:, 1] * NP_.shape[0]).astype(int), 0, NP_.shape[0] - 1), np.clip((uvm[:, 0] * NP_.shape[1]).astype(int), 0, NP_.shape[1] - 1)]; best = int(np.argmin(np.abs(tx - np.array([128, 128, 255])).sum(1))); uv1 = uvm[best]
n1 = len(V); slots = np.concatenate([free[:n1], np.arange(n0, n0 + max(n1 - len(free), 0))]).astype(np.int64); nAll = max(n0, n0 + n1 - len(free))
def grown(arr, new):
    o = np.zeros((nAll,) + arr.shape[1:], arr.dtype); o[:n0] = arr; o[slots] = new; return o
col = np.median(A['COLOR_0'][fp].astype(np.float64), axis=0).round().astype(A['COLOR_0'].dtype)
A2 = {'POSITION': grown(A['POSITION'], (V / 1000).astype(np.float32)), 'NORMAL': grown(A['NORMAL'], VN.astype(np.float32)), 'TEXCOORD_0': grown(A['TEXCOORD_0'], np.tile(uv1.astype(np.float32), (n1, 1))), 'COLOR_0': grown(A['COLOR_0'], np.tile(col, (n1, 1))), '_PART': grown(A['_PART'], np.full((n1, A['_PART'].shape[1]), 6, A['_PART'].dtype))}
T3 = np.concatenate([Tt[~fr], slots[Fr]]); usedPts = int(len(np.unique(T3))); assert nAll < 65536
told.update({'boxMm_x0_y0_x1_y1': [x0, y0, x1, y1], 'boxZOverMm': a.zmin, 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'sideMm': a.sideMm, 'sideAlongTheBoxsCutMm': cutSide, 'pointsBesideTheBoxSunkUnderTheHeadsHair': sunk, 'sunkByThisMuchOfTheirDistanceFromTheBox': a.sink, 'overlapBesideTheBoxMm': a.overMm, 'theNewRowsAreNotWeldedToTheHairBesideTheBox': True, 'theFringeCarriesNoStrandsPicture_onePlaceOfThePicturesForAllItsPoints_uv': [round(float(x), 5) for x in uv1], 'thatPlacesNormalTexel': [int(x) for x in tx[best]],
             'oldFringe': {'rows': int(fr.sum()), 'points': int(len(fp)), 'pointsOnlyItsRowsUsed_writtenOver': int(len(free)), 'movedByTheHeadsShapesMm': mv},
             'cost': {'pointsOfTheHeadsDraw_before': n0, 'pointsOfTheHeadsDraw_now': int(nAll), 'pointsAdded': int(nAll - n0), 'pointsNoRowUses_now': int(nAll - usedPts), 'rowsOfTheHeadsDraw_before': int(len(Tt)), 'rowsOfTheHeadsDraw_now': int(len(T3)), 'drawsOfTheFile_beforeAndNow': int(sum(len(m['primitives']) for m in J['meshes'])), 'MBOnTheCard_pictures': 'none added: no texel is added'}})
if a.out:
    B2 = bytearray(B)
    def addview(raw):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(raw)}); B2.extend(raw); return len(J['bufferViews']) - 1
    for k, arr in A2.items():
        ac = J['accessors'][at[k]]; assert 'sparse' not in ac; ac['bufferView'] = addview(np.ascontiguousarray(arr).tobytes()); ac['byteOffset'] = 0; ac['count'] = int(nAll)
        if k == 'POSITION': ac['min'] = [float(x) for x in arr.min(0)]; ac['max'] = [float(x) for x in arr.max(0)]
    for t in pr.get('targets', []):
        for k in t: ac = J['accessors'][t[k]]; assert 'bufferView' not in ac, 'a shape that is not sparse'; ac['count'] = int(nAll)
    ia = J['accessors'][pr['indices']]; dt = {5123: np.uint16, 5125: np.uint32}[ia['componentType']]; ia['bufferView'] = addview(T3.astype(dt).tobytes()); ia['byteOffset'] = 0; ia['count'] = int(T3.size)
    B2.extend(b'\x00' * ((-len(B2)) % 4)); g.save(a.out, J, B2); told['trial'] = os.path.basename(a.out); told['trialSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
told['tool'] = 'pipeline/look/bench/donnie_hair/tools/fringe_rim_trial.py'
if a.json: json.dump(told, open(a.json, 'w'), indent=1)
print(json.dumps(told))
