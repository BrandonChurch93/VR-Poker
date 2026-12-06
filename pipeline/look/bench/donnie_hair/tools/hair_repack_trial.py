"""A trial on a COPY of a rough head (B1840 (2), B1847 (2)): the hair's texels laid anew inside the same pictures: the roll's and the fringe's rows larger, paid for by
the hair no seat view sees. The output glb is a trial copy, not a bound file.

  python3 -B hair_repack_trial.py --head head.glb --rows rows.npz --scale 2 --out trial.glb --json out.json [--sheet uv.jpg] [--pad 2] [--unseenScales 0.7,0.6,…] [--unseenFirst] [--fit top|left|bottom|right|touch] [--leastRows 4]

--rows: the npz of tools/hair_seen_texels.py --rows (row numbers `dense`: the roll and fringe; `unseen`: the hair rows that are the nearest row of no px in any view).
WAY (ii), --shiftOpen N [--shiftNear d]: seen hair rows lying in slivers of the rows that stay (an opening of N texels takes over half their texels away), or whose middle lies within d texels of a usable texel, are moved too, by whole texels at their present size: their texels and a border of --pad are copied as they are, so the picture reads the same on them at its full size (checked at 20 places a row; the smaller copies of the picture the card makes are not checked).
WHAT MOVES: the dense rows (to --scale times their present size in u and v) and the unseen rows (made smaller by one factor, the first of --unseenScales that packs). Every other row keeps its texels: no skin texel and no seen hair texel outside the dense rows is written.
CHARTS: rows of one group that share a point form a chart. A chart that finds no place whole is cut in two across its longer side (by the middles of its rows) and each\nhalf is tried again, down to --leastRows rows.
A chart is scaled about its own corner, never turned, and set down at whole texels.
WHERE: a chart's own texels lie only on texels that lay under a moved row before and under no row that stays; its texels with a border of --pad overlie no row that stays and no chart set down before it. The dense charts are set down first (largest first), then the unseen ones (--unseenFirst: the other way); each at the first free place by --fit (top: the highest, then the
leftmost; left; bottom; touch: the place whose border touches most of what is already there).
POINTS: a point of a moved chart that a row outside the chart also uses is written a second time (place, normal, colour, _PART copied; the shapes are sparse and the
tool stops if such a point moves in any shape).
TEXELS: a moved chart's texels are first read from the old pictures where the same place on the row lay (--sub by --sub places a texel, linear between old texels, the mean kept;
normals made unit). Then the DENSE charts' colour is taken anew from Brandon's file: his kept hair points with his colour picture read at each (the picture first reduced
2 times as a mean, 2048), the --near nearest to the foot of the texel on his surface, weighted by a bell --sigma texels wide across the row's normal, his points turned away left out.
The dense charts' NORMALS are not baked here: run tools/hair_normal_bake.py --rowsNpz rows.npz --rowsKey dense on the output. Texels under no row within --pad of
a written chart take the nearest written texel.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
from scipy.signal import fftconvolve
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import hair_normal_bake as hb
unit = hb.unit

def charts_of(T, rows, cells=None):
    """rows that share a point (and, with cells, lie in the same cell) -> list of row arrays"""
    par = {}
    def find(x):
        while par.setdefault(x, x) != x: par[x] = par[par[x]]; x = par[x]
        return x
    for r in rows:
        key = (lambda p: (int(cells[r]), int(p))) if cells is not None else (lambda p: int(p)); a = find(('r', int(r)))
        for p in T[r]: par[find(('p', key(p)))] = a; a = find(a)
    out = {}
    for r in rows: out.setdefault(find(('r', int(r))), []).append(int(r))
    return [np.array(v) for v in out.values()]

def mask_of(uv, T, rows, pts, off, size):
    """texels (middles) under the chart's rows at uv[pts] - off; uv is a dict point -> px"""
    U = np.zeros((int(max(T[rows].max(), 0)) + 1, 2)); U[list(pts.keys())] = np.array(list(pts.values())) - off; who, W = hb.cover(U / size, T, rows, size); return who, W

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--scale', type=float, required=True); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--sheet')
    ap.add_argument('--pad', type=int, default=2); ap.add_argument('--shiftFirst', action='store_true', help='way (ii): the whole-texel copies are set down before the dense rows, not after'); ap.add_argument('--shiftOpen', type=int, default=0, help='way (ii): seen hair rows that lie in slivers (texels of the rows that stay which an opening of this many texels takes away) may move by whole texels, their texels copied as they are'); ap.add_argument('--shiftNear', type=float, default=0.0, help='also the seen hair rows whose middle lies within this many texels of a texel that may be used'); ap.add_argument('--unseenScales', default='0.7,0.6,0.5,0.42,0.35,0.3,0.25,0.2'); ap.add_argument('--unseenFirst', action='store_true'); ap.add_argument('--fit', default='top', choices=['top', 'left', 'bottom', 'right', 'touch']); ap.add_argument('--leastRows', type=int, default=4); ap.add_argument('--sub', type=int, default=3); ap.add_argument('--near', type=int, default=16); ap.add_argument('--sigma', type=float, default=0.5)
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--hisColour', default='/tmp/tripo/donnie/image0.jpg'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--noHisColour', action='store_true')
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); at = pr['attributes']; A = J['accessors']; M = g.read_mesh(J, B, 'head'); T = M['T'].copy(); n0 = len(M['P'])
    R = np.load(a.rows); dense = R['dense']; unseen = R['unseen']; moved = np.zeros(len(T), bool); moved[dense] = True; moved[unseen] = True; assert (M['part'].ravel()[T[moved]] == 6).all(), 'a moved row is not all hair'; shift = np.zeros(0, int)
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; ni = J['textures'][mat['normalTexture']['index']]['source']
    def pic(i): v = J['bufferViews'][J['images'][i]['bufferView']]; o = v.get('byteOffset', 0); raw = bytes(B[o:o + v['byteLength']]); return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).copy(), len(raw)
    col, colB = pic(ci); nor, norB = pic(ni); S = col.shape[0]; assert nor.shape[0] == S; UV = M['UV'].astype(np.float64); uvpx = UV * S
    whoK, _ = hb.cover(UV, T, np.where(~moved)[0], S); whoM, _ = hb.cover(UV, T, np.where(moved)[0], S); free = (whoM >= 0) & ~(whoK >= 0); free0 = free.copy()
    if a.shiftOpen or a.shiftNear:
        allh = (M['part'].ravel()[T] == 6).all(1); cand = np.where(allh & ~moved)[0]; K = whoK >= 0; pick = np.zeros(len(T), bool)
        if a.shiftOpen:
            bulk = nd.binary_opening(K, structure=np.ones((3, 3), bool), iterations=a.shiftOpen); n_all = np.bincount(whoK[K], minlength=len(T)); n_bulk = np.bincount(whoK[K & bulk], minlength=len(T)); pick[cand] |= (n_bulk[cand] < 0.5 * np.maximum(n_all[cand], 1))
        if a.shiftNear:
            dist = nd.distance_transform_edt(~free); cen = uvpx[T[cand]].mean(1); pick[cand] |= dist[np.clip(cen[:, 1].astype(int), 0, S - 1), np.clip(cen[:, 0].astype(int), 0, S - 1)] <= a.shiftNear
        shift = np.where(pick)[0]; moved[shift] = True; whoK, _ = hb.cover(UV, T, np.where(~moved)[0], S); whoM, _ = hb.cover(UV, T, np.where(moved)[0], S); free = (whoM >= 0) & ~(whoK >= 0); free0 = free.copy()
    ys, xs = np.where(free); by0, by1, bx0, bx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    P = M['P']; area = 0.5 * np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) * 1e6; u = uvpx[T]; tex = 0.5 * np.abs((u[:, 1, 0] - u[:, 0, 0]) * (u[:, 2, 1] - u[:, 0, 1]) - (u[:, 2, 0] - u[:, 0, 0]) * (u[:, 1, 1] - u[:, 0, 1]))
    def chart(ch, f):
        pts = np.unique(T[ch]); q = uvpx[pts] * f; lo = np.floor(q.min(0)) - a.pad; q = q - lo; w, h = [int(v) + a.pad + 1 for v in np.ceil(q.max(0))]; sz = max(w, h)
        U = np.zeros((n0, 2)); U[pts] = q / sz; who, _ = hb.cover(U, T, ch, sz); core = who[:h, :w] >= 0; return {'rows': ch, 'pts': pts, 'q': q, 'mask': nd.binary_dilation(core, iterations=a.pad), 'core': core, 'lo': lo}
    def put(c, na, tk):
        """a chart's own texels must lie on allowed texels (na 0), and its texels with a --pad border must overlie nothing taken (tk)"""
        core = c['core'].astype(np.float64); m = c['mask'].astype(np.float64); h, w = m.shape
        if h > na.shape[0] or w > na.shape[1]: return False
        ov = fftconvolve(na, core[::-1, ::-1], mode='valid') + fftconvolve(tk, m[::-1, ::-1], mode='valid'); ok = np.argwhere(ov < 0.5)
        if not len(ok): return False
        if a.fit == 'touch': ring = (c['mask'] & ~c['core']).astype(np.float64); touch = fftconvolve(tk, ring[::-1, ::-1], mode='valid'); y, x = ok[np.argmax(touch[ok[:, 0], ok[:, 1]])]
        else: y, x = ok[np.argmin(ok[:, 1])] if a.fit == 'left' else ok[np.argmax(ok[:, 0])] if a.fit == 'bottom' else ok[np.argmax(ok[:, 1])] if a.fit == 'right' else ok[0]
        c['at'] = (int(x) + bx0, int(y) + by0); tk[y:y + h, x:x + w][c['core']] = 1; return True
    def lay(rows, f, na, tk):
        """every chart set down whole if it finds a place; one that finds none is cut in two across its longer side (by its rows' middles) and each half tried again"""
        q = sorted([chart(ch, f) for ch in charts_of(T, rows)], key=lambda c: -c['core'].sum()); done = []; cuts = 0
        while q:
            c = q.pop(0)
            if put(c, na, tk): done.append(c); continue
            if len(c['rows']) < a.leastRows: return None, cuts, c
            cen = uvpx[T[c['rows']]].mean(1); ax = 0 if c['mask'].shape[1] >= c['mask'].shape[0] else 1; med = np.median(cen[:, ax]); A_ = c['rows'][cen[:, ax] <= med]; B_ = c['rows'][cen[:, ax] > med]
            if not len(A_) or not len(B_): return None, cuts, c
            cuts += 1; q += [chart(ch, f) for part in (A_, B_) for ch in charts_of(T, part)]; q.sort(key=lambda c: -c['core'].sum())
        return done, cuts, None
    na0 = (~free[by0:by1, bx0:bx1]).astype(np.float64); tk0 = (whoK >= 0)[by0:by1, bx0:bx1].astype(np.float64); best = None; bad = None
    for f in [float(v) for v in a.unseenScales.split(',')]:
        tk = tk0.copy()
        if a.unseenFirst:
            L, cutsL, bad = lay(unseen, f, na0, tk)
            if L is None: continue
            D, cutsD, bad = lay(dense, a.scale, na0, tk)
            if D is None: continue
        else:
            if len(shift) and a.shiftFirst:
                H_, cutsH, bad = lay(shift, 1.0, na0, tk)
                if H_ is None: break
            D, cutsD, bad = lay(dense, a.scale, na0, tk)
            if D is None: break
            if len(shift) and not a.shiftFirst:
                H_, cutsH, bad = lay(shift, 1.0, na0, tk)
                if H_ is None: break
            L, cutsL, bad = lay(unseen, f, na0, tk)
            if L is None: continue
        best = (f, L, tk); break
    if best is None and a.sheet: Image.fromarray((np.stack([tk0 * 170 + (tk - tk0) * 60, tk0 * 170 + (tk - tk0) * 60 + (1 - na0) * (1 - tk) * 90, (tk - tk0) * 220 + (1 - na0) * (1 - tk) * 220], -1)).astype(np.uint8)).resize((na0.shape[1] * 2, na0.shape[0] * 2), Image.NEAREST).save(a.sheet)
    if best is None: print(json.dumps({'itDoesNotPack': True, 'scale': a.scale, 'unseenScalesTried': a.unseenScales, 'theChartThatFoundNoPlace_w_h_rows': [*bad['mask'].shape[::-1], int(len(bad['rows']))], 'texelsThatMayBeUsed': int(free.sum()), 'texelsSetDownWhenItStopped': int((tk - tk0).sum())})); sys.exit(2)
    fl, L, tk = best; fr2 = (None, tk); st0 = (na0, tk0)
    if not len(shift): H_ = []; cutsH = 0
    nD = len(D); D = [*D, *H_]   # the shifted charts go with the dense ones from here; told apart by c['shift']
    for i_, c in enumerate(D): c['shift'] = i_ >= nD
    # the points: a chart's point that another row also uses is written a second time
    use = {}
    for ci_, c in enumerate([*D, *L]):
        c['id'] = ci_
        for p in c['pts']: use.setdefault(int(p), set()).add(ci_)
    inRows = np.zeros(n0, bool); inRows[np.unique(T[~moved])] = True; newUV = UV.copy(); src = list(range(n0)); T2 = T.copy(); added = 0
    for c in [*D, *L]:
        ox, oy = c['at']; remap = {}
        for p, q in zip(c['pts'], c['q']):
            p = int(p); uvn = (q + [ox, oy]) / S
            if inRows[p] or min(use[p]) != c['id']: remap[p] = len(src); src.append(p); newUV = np.vstack([newUV, uvn[None]]); added += 1
            else: newUV[p] = uvn
        if remap:
            t = T2[c['rows']]; T2[c['rows']] = np.vectorize(lambda v: remap.get(int(v), int(v)))(t)
    src = np.array(src); dup = src[n0:]; moving = 0
    for t in pr.get('targets', []):
        for k, ai in t.items():
            sp = A[ai].get('sparse'); assert sp is not None and 'bufferView' not in A[ai], 'a shape is not sparse'
            vi = J['bufferViews'][sp['indices']['bufferView']]; idx = np.frombuffer(bytes(B), np.dtype(g.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)); moving += int(np.isin(dup, idx).sum())
    assert moving == 0, '%d of the points written twice move in a shape' % moving
    # the texels
    def sample(img, x, y):
        x = np.clip(x - 0.5, 0, S - 1.001); y = np.clip(y - 0.5, 0, S - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]; im = img.astype(np.float64)
        return im[y0, x0] * (1 - fx) * (1 - fy) + im[y0, x0 + 1] * fx * (1 - fy) + im[y0 + 1, x0] * (1 - fx) * fy + im[y0 + 1, x0 + 1] * fx * fy
    col2 = col.copy(); nor2 = nor.copy(); allrows = np.concatenate([c['rows'] for c in [*D, *L]]); who, W = hb.cover(newUV, T2, allrows, S); yy, xx = np.where(who >= 0); r = who[yy, xx]; isDense = np.zeros(len(T), bool); isDense[dense] = True; isShift = np.zeros(len(T), bool); isShift[shift] = True
    accC = np.zeros((len(r), 3)); accN = np.zeros((len(r), 3)); nu = newUV[T2[r]] * S; ou = uvpx[T[r]]; d = (nu[:, 1, 1] - nu[:, 2, 1]) * (nu[:, 0, 0] - nu[:, 2, 0]) + (nu[:, 2, 0] - nu[:, 1, 0]) * (nu[:, 0, 1] - nu[:, 2, 1])
    for sy in range(a.sub):
        for sx in range(a.sub):
            gx = xx + (sx + 0.5) / a.sub; gy = yy + (sy + 0.5) / a.sub
            w0 = ((nu[:, 1, 1] - nu[:, 2, 1]) * (gx - nu[:, 2, 0]) + (nu[:, 2, 0] - nu[:, 1, 0]) * (gy - nu[:, 2, 1])) / d; w1 = ((nu[:, 2, 1] - nu[:, 0, 1]) * (gx - nu[:, 2, 0]) + (nu[:, 0, 0] - nu[:, 2, 0]) * (gy - nu[:, 2, 1])) / d
            w = np.clip(np.stack([w0, w1, 1 - w0 - w1], -1), 0, None); w /= w.sum(1, keepdims=True); o = (ou * w[:, :, None]).sum(1); accC += sample(col, o[:, 0], o[:, 1]); accN += unit(sample(nor, o[:, 0], o[:, 1]) / 127.5 - 1)
    k2 = a.sub * a.sub; col2[yy, xx] = np.clip(np.round(accC / k2), 0, 255).astype(np.uint8); nor2[yy, xx] = np.clip(np.round((unit(accN) + 1) * 127.5), 0, 255).astype(np.uint8)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_repack_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'pictureSide': S, 'padTexels': a.pad, 'fit': a.fit, 'unseenFirst': a.unseenFirst, 'chartsCutInTwo_dense_unseen': [cutsD, cutsL],
           'denseRows': int(len(dense)), 'denseScale': a.scale, 'denseCharts': nD, 'unseenRows': int(len(unseen)), 'unseenScale_theLargestThatPacked': round(float(fl), 4), 'unseenCharts': len(L),
           'texelsThatMayBeUsed_underAMovedRowBefore_underNoRowThatStays': int(free0.sum()), 'ofThemUnderAMovedRowNow': int(((fr2[1] > 0.5) & (st0[1] < 0.5)).sum()), 'pointsWere': n0, 'pointsWrittenTwice': added, 'pointsWrittenTwiceThatMoveInAShape': moving}
    Wd = W[yy, xx]; Wd = np.clip(Wd, 0, None); Wd /= Wd.sum(1, keepdims=True)
    def dens(rows):
        uu = (newUV * S)[T2[rows]]; t2 = 0.5 * np.abs((uu[:, 1, 0] - uu[:, 0, 0]) * (uu[:, 2, 1] - uu[:, 0, 1]) - (uu[:, 2, 0] - uu[:, 0, 0]) * (uu[:, 1, 1] - uu[:, 0, 1])); return {'areaMm2': round(float(area[rows].sum()), 1), 'texelsWere': round(float(tex[rows].sum()), 1), 'texelsNow': round(float(t2.sum()), 1), 'texelsAMmWas': round(float(np.sqrt(tex[rows].sum() / area[rows].sum())), 3), 'texelsAMmNow': round(float(np.sqrt(t2.sum() / area[rows].sum())), 3)}
    out['dense'] = dens(dense); out['unseen'] = dens(unseen)
    if 'roll' in R.files: out['roll'] = dens(R['roll']); out['fringe'] = dens(R['fringe'])
    dm = isDense[r]
    if not a.noHisColour:
        F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kp = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); ids = np.unique(I[kp].astype(np.int64)); Rm = np.array(F['R'])
        HP = F['s'] * (np.load(a.his + '/P.npy').astype(np.float64)[ids] @ Rm.T) + np.array(F['t']); HN = unit(np.load(a.his + '/N.npy').astype(np.float64)[ids] @ Rm.T); huv = np.load(a.his + '/UV.npy').astype(np.float64)[ids]
        him = Image.open(a.hisColour).convert('RGB'); hs = him.size[0] // 2; hc = np.asarray(him.resize((hs, hs), Image.BOX)).astype(np.float64); HC = hc[np.clip((huv[:, 1] * hs).astype(int), 0, hs - 1), np.clip((huv[:, 0] * hs).astype(int), 0, hs - 1)]
        Nv = unit(M['N']); rr = r[dm]; w = Wd[dm]; p = (P[T[rr]] * w[:, :, None]).sum(1); nrm = unit((Nv[T[rr]] * w[:, :, None]).sum(1)); tree = cKDTree(HP); d0, i0 = tree.query(p, k=1, workers=-1); foot = p + ((HP[i0] - p) * nrm).sum(1, keepdims=True) * nrm
        mmTexel = float(np.sqrt(area[dense].sum() / max(dm.sum(), 1))); sg = a.sigma * mmTexel / 1000; res = np.zeros((len(p), 3)); none = np.zeros(len(p), bool)
        for c0 in range(0, len(p), 8000):
            sl = slice(c0, c0 + 8000); dk, ik = tree.query(foot[sl], k=a.near, workers=-1); q = HP[ik] - p[sl][:, None, :]; lat = q - (q * nrm[sl][:, None, :]).sum(2, keepdims=True) * nrm[sl][:, None, :]
            facing = np.clip(((HN[ik] * nrm[sl][:, None, :]).sum(2) - 0.1) / 0.2, 0, 1); wt = (np.exp(-(lat * lat).sum(2) / (2 * sg * sg)) + 1e-12) * facing; nn_ = wt.sum(1) < 1e-9; wt[nn_] = 1e-12; res[sl] = (HC[ik] * wt[:, :, None]).sum(1) / wt.sum(1, keepdims=True); none[sl] = nn_
        was = col2[yy[dm], xx[dm]].astype(np.float64); res[none] = was[none]; col2[yy[dm], xx[dm]] = np.clip(np.round(res), 0, 255).astype(np.uint8)
        out['denseColourFromHisFile'] = {'hisPoints': int(len(ids)), 'hisPictureReadAt': hs, 'bellSigmaMm': round(sg * 1000, 3), 'mmATexel': round(mmTexel, 3), 'texels': int(dm.sum()), 'texelsWithNoneOfHisPointsFacing_keptFromTheOldPicture': int(none.sum()),
                                         'meanRgb_enlargedFromTheOldPicture': [round(float(v), 2) for v in was.mean(0)], 'meanRgb_fromHisFile': [round(float(v), 2) for v in res.mean(0)]}
    sel = who >= 0; anyrow = hb.cover(newUV, T2, np.arange(len(T2)), S)[0] >= 0; ring = nd.binary_dilation(sel, iterations=a.pad) & ~anyrow
    if ring.any():
        idx = nd.distance_transform_edt(~sel, return_distances=False, return_indices=True); ry, rx = np.where(ring); col2[ry, rx] = col2[idx[0][ry, rx], idx[1][ry, rx]]; nor2[ry, rx] = nor2[idx[0][ry, rx], idx[1][ry, rx]]
    if len(shift):
        own = np.full((S, S), -1, int)
        for c in [*D, *L]:
            ox, oy = c['at']; h_, w_ = c['core'].shape; own[oy:oy + h_, ox:ox + w_][c['core']] = c['id']
        idx = nd.distance_transform_edt(own < 0, return_distances=False, return_indices=True); near = own[idx[0], idx[1]]; dil = nd.binary_dilation(own >= 0, iterations=a.pad); exact = 0
        for c in D:
            if not c['shift']: continue
            ox, oy = c['at']; dx = int(round(ox - c['lo'][0])); dy = int(round(oy - c['lo'][1])); ty, tx = np.where((near == c['id']) & dil & ~(whoK >= 0)); sy = ty - dy; sx = tx - dx; ok = (sy >= 0) & (sy < S) & (sx >= 0) & (sx < S)
            col2[ty[ok], tx[ok]] = col[sy[ok], sx[ok]]; nor2[ty[ok], tx[ok]] = nor[sy[ok], sx[ok]]; exact += int(ok.sum())
        rng = np.random.default_rng(1); rr_ = np.repeat(shift, 20); w_ = rng.dirichlet([1, 1, 1], len(rr_)); po = (uvpx[T[rr_]] * w_[:, :, None]).sum(1); pn = (newUV[T2[rr_]] * S * w_[:, :, None]).sum(1)
        out['seenRowsMovedByWholeTexels'] = {'rule': 'openingOf_%d_texels%s' % (a.shiftOpen, ', or middle within %g texels of a usable texel' % a.shiftNear if a.shiftNear else ''), 'rows': int(len(shift)), 'areaMm2': round(float(area[shift].sum()), 1), 'charts': int(sum(c['shift'] for c in D)), 'cuts': int(cutsH), 'texelsCopiedAsTheyAre': exact,
                                             'readAt_%d_placesOnThoseRows_oldPictureAtOldPlace_against_newAtNew_mostOff' % len(rr_): {'colour': round(float(np.abs(sample(col, po[:, 0], po[:, 1]) - sample(col2, pn[:, 0], pn[:, 1])).max()), 4), 'normal': round(float(np.abs(sample(nor, po[:, 0], po[:, 1]) - sample(nor2, pn[:, 0], pn[:, 1])).max()), 4)}}
    out['texelsWritten'] = int(sel.sum()); out['borderTexelsFilled'] = int(ring.sum()); chg = (col2 != col).any(2) | (nor2 != nor).any(2); out['texelsChangedUnderARowThatStays'] = int((chg & (whoK >= 0)).sum())
    # rows that now lie over one another in the picture (a moved row's texel middle under a row that stays): must be 0
    out['writtenTexelsUnderARowThatStays'] = int((sel & (whoK >= 0)).sum())
    if a.out:
        B2 = bytearray(B) + b'\x00' * ((-len(B)) % 4)
        def view(data):
            nonlocal B2
            B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(data)}); B2.extend(data); return len(J['bufferViews']) - 1
        nbytes = 0
        for key, ai in at.items():
            arr = g.acc(J, B, ai); arr2 = np.vstack([arr, arr[dup]]) if added else arr
            if key == 'TEXCOORD_0': arr2 = newUV.astype(arr.dtype)
            A[ai]['bufferView'] = view(arr2.tobytes()); A[ai]['byteOffset'] = 0; A[ai]['count'] = len(arr2); nbytes += arr2.nbytes - arr.nbytes
            if 'min' in A[ai]: A[ai]['min'] = arr2.min(0).tolist(); A[ai]['max'] = arr2.max(0).tolist()
        for t in pr.get('targets', []):
            for k, ai in t.items(): A[ai]['count'] = n0 + added
        g.put(J, B2, pr['indices'], T2.reshape(-1, 1))
        def png(arr): bio = io.BytesIO(); Image.fromarray(arr).save(bio, 'PNG', optimize=True); return bio.getvalue()
        pc = png(col2); pn = png(nor2); J['images'][ci]['bufferView'] = view(pc); J['images'][ni]['bufferView'] = view(pn); g.save(a.out, J, B2)
        out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out); out['aTrialCopy_boundNowhere'] = True
        out['bytesABoundFileWouldGain'] = {'points': int(nbytes), 'colourPng': len(pc) - colB, 'normalPng_beforeItsOwnBake': len(pn) - norB, 'note': 'the copy still carries the old pictures and point rows unused'}
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    if a.sheet:
        k = 2; x0, y0, x1, y1 = bx0 - 6, by0 - 6, bx1 + 6, by1 + 6; im = Image.new('RGB', ((x1 - x0) * k * 2 + 8, (y1 - y0) * k + 22), (20, 20, 20)); dr = ImageDraw.Draw(im); hair = (M['part'].ravel()[T] == 6).all(1)
        for side_, (uvs, TT) in enumerate(((uvpx, T), (newUV * S, T2))):
            for t in np.where(hair)[0]:
                c_ = (220, 60, 60) if isDense[t] else (235, 160, 40) if isShift[t] else (70, 90, 220) if moved[t] else (60, 170, 60); dr.polygon([((uvs[TT[t, i], 0] - x0) * k + side_ * ((x1 - x0) * k + 8), (uvs[TT[t, i], 1] - y0) * k + 22) for i in range(3)], fill=c_, outline=(20, 20, 20))
        dr.text((6, 5), 'the hair in the 1024 picture, before (left) and after (right), 2 times: red the roll and fringe (%.2f times), blue the unseen rows (%.3f times), green hair that keeps its texels, orange seen hair moved by whole texels' % (a.scale, fl), fill=(255, 255, 255)); im.save(a.sheet, quality=88)

if __name__ == '__main__': main()
