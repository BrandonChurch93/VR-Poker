"""The two ears of ear_bake.py put INTO a head file's own `head` mesh and pictures: no more draws, no more pictures (B1184 (1), (2)). The hair builder's reading
of what the head's builder would do in his own build; the file written here is a proof for stills and counts and does not go into git.

    python3 ear_in_head.py --head <head>.glb --tier film --work <folder of ear_cut.<tier>.<side>.npz> --ears <name>_ears.<tier>.npz --at 0,1765 --follow bound|still
        --out <head with ears>.glb --json <record>.json
    or, where the head's pictures have no free place: --grow 1 in the place of --at: each picture of the head's material (colour, normal and, if it has one, the
    metal-and-roughness picture) is made taller by the tile's height and the tile laid in the new band; every point's v is scaled; no texel of the head's is resampled.

1. the head's triangles that go (ear_cut.py's lists, both sides) are taken out of the `head` mesh; the points no triangle uses any more are taken out too (the
   points kept stay in their order; every shape's rows follow).
2. the ears' points are added after them: POSITION, NORMAL as ear_bake.py wrote them; TEXCOORD_0 = (the tile's texel + --at) / the picture's size; COLOR_0 white;
   _PART 0 where the mesh has it.
3. the shapes: --follow still gives the ears no row in any shape. --follow bound gives each ear point, in every shape, the move of the nearest place on the skin of
   the head's mesh AS IT CAME (the triangles whose three points are skin; the three points' moves weighed by the place); moves under --least (2e-5 m) are not written.
   A point welded by ear_reduce.py (`weld`) takes the place, the normal and every shape's row of the head's own edge point it stands on, to the float, whatever
   --follow says: the seam there is one line of points in the head's mesh, twice (once for each place in the picture).
4. the tile's texels (alpha > 0) are laid into the head's colour and normal pictures at --at; a JPEG picture is written again with its own tables and sampling, a
   PNG with optimize.
Everything else in the file is carried byte for byte; the views no longer named are left out.
"""
import argparse, json, os, sys, io, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ear_glbio as glbio  # noqa: E402
from ear_surf import Surf  # noqa: E402


def repack(J, B):
    """leave out the views nothing names; returns the new buffer"""
    used = set()
    for q in J['accessors']:
        if 'bufferView' in q: used.add(q['bufferView'])
        if 'sparse' in q: used.add(q['sparse']['indices']['bufferView']); used.add(q['sparse']['values']['bufferView'])
    for im in J['images']: used.add(im['bufferView'])
    new = {}; out = bytearray(); views = []
    for i, v in enumerate(J['bufferViews']):
        if i not in used: continue
        raw = bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); v2 = dict(v); v2['byteOffset'] = len(out); out += raw + b'\x00' * ((-len(raw)) % 4); new[i] = len(views); views.append(v2)
    for q in J['accessors']:
        if 'bufferView' in q: q['bufferView'] = new[q['bufferView']]
        if 'sparse' in q: q['sparse']['indices']['bufferView'] = new[q['sparse']['indices']['bufferView']]; q['sparse']['values']['bufferView'] = new[q['sparse']['values']['bufferView']]
    for im in J['images']: im['bufferView'] = new[im['bufferView']]
    J['bufferViews'] = views; return out


def main():
    ap = argparse.ArgumentParser()
    for k in ('head', 'tier', 'work', 'ears', 'out', 'json'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--at', default=''); ap.add_argument('--grow', type=int, default=0)
    ap.add_argument('--follow', default='bound'); ap.add_argument('--least', type=float, default=2e-5)
    a = ap.parse_args(); J, B = glbio.load(a.head); bytes0 = os.path.getsize(a.head); mi, pr = glbio.mesh(J, B, 'head'); M = glbio.read_mesh(J, B, 'head'); at = pr['attributes']
    E = np.load(a.ears); x0, y0 = [int(v) for v in a.at.split(',')] if a.at else (0, 0)
    goes = np.concatenate([np.load(os.path.join(a.work, 'ear_cut.%s.%s.npz' % (a.tier, s)))['goes'] for s in ('hisLeft', 'hisRight')]); keepT = np.ones(len(M['T']), bool); draws0 = sum(len(m_['primitives']) for m_ in J['meshes'])
    # ear_cover.py's `stays` (in ear_low.*.npz, if it was run): the head's triangles the reduced piece does not cover stay in the head
    stays = [np.load(f)['stays'] for f in (os.path.join(a.work, 'ear_low.%s.%s.npz' % (a.tier, s)) for s in ('hisLeft', 'hisRight')) if os.path.exists(f) and 'stays' in np.load(f).files]
    stays = np.concatenate(stays) if stays else np.zeros(0, np.int64); goes = np.setdiff1d(goes, stays)
    more = [np.load(f)['goesMore'] for f in (os.path.join(a.work, 'ear_low.%s.%s.npz' % (a.tier, s)) for s in ('hisLeft', 'hisRight')) if os.path.exists(f) and 'goesMore' in np.load(f).files]   # ear_shards.py --drop
    goes = np.union1d(goes, np.concatenate(more).astype(np.int64)) if more else goes; keepT[goes] = False
    moved = dict(pairs=0)
    if 'weldToHis' in E.files and E['weldToHis'].any():   # ear_bake.py --weldToHis: the head's edge point under a welded point goes to the piece's point's place on his surface, with every head point at its place
        wm_ = E['weldToHis']; hw_ = E['weld'].astype(np.int64)[wm_]; P0_ = M['P'].astype(np.float64).copy(); M['P'] = M['P'].astype(np.float64).copy(); M['N'] = M['N'].astype(np.float64).copy()
        _, inv_ = np.unique(np.round(P0_ * 1e6).astype(np.int64), axis=0, return_inverse=True); inv_ = inv_.ravel(); tw_ = 0
        for h_, c_, n_ in zip(hw_, E['co'].astype(np.float64)[wm_], E['no'].astype(np.float64)[wm_]):
            same_ = np.nonzero(inv_ == inv_[h_])[0]; M['P'][same_] = c_; M['N'][same_] = n_; tw_ += len(same_) - 1
        mv_ = np.linalg.norm(M['P'] - P0_, axis=1) * 1000; moved = dict(pairs=int(wm_.sum()), headPointsMoved=int((mv_ > 0).sum()), ofThoseTwinsAtTheSamePlace=int(tw_), theirMoveMm_mean_most=[round(float(mv_[mv_ > 0].mean()), 3), round(float(mv_.max()), 3)])
    T = M['T'][keepT]; usedp = np.zeros(len(M['P']), bool); usedp[T.ravel()] = True; was_used = np.zeros(len(M['P']), bool); was_used[M['T'].ravel()] = True
    keepP = usedp | ~was_used; newi = np.cumsum(keepP) - 1; T = newi[T]; n0 = int(keepP.sum()); ne = len(E['co'])
    # pictures: the colour picture's texels are the tile's measure; a picture of another size takes the tile resized by its own size over the colour's.
    # --grow: no free place in the head's pictures: each picture is made taller by the tile's height (in its own texels) and the tile laid there, at the left;
    # every point's v is then v x (old height / new height). Nothing of the head's own texels is moved or resampled.
    mat = J['materials'][pr['material']]; pm = mat['pbrMetallicRoughness']; ic = J['textures'][pm['baseColorTexture']['index']]['source']; inn = J['textures'][mat['normalTexture']['index']]['source']
    stem = a.ears[:-4]; pics = {}; tiles = [('colour', ic), ('normal', inn)]
    if 'metallicRoughnessTexture' in pm: tiles.append(('rough', J['textures'][pm['metallicRoughnessTexture']['index']]['source']))
    def add_view(raw, target=None):
        nonlocal B
        B += b'\x00' * ((-len(B)) % 4); v = dict(buffer=0, byteOffset=len(B), byteLength=len(raw))
        if target: v['target'] = target
        B += raw; J['bufferViews'].append(v); return len(J['bufferViews']) - 1
    def picture(ii):
        im = J['images'][ii]; v = J['bufferViews'][im['bufferView']]; raw = bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); return im, raw, Image.open(io.BytesIO(raw))
    SC = picture(ic)[2].size; TWc, THc = Image.open(stem + '.colour.png').size; vscale = 1.0
    if a.grow:
        x0, y0 = 0, SC[1]; vscale = SC[1] / float(SC[1] + THc); assert TWc <= SC[0], 'the tile is wider than the head\'s picture'
    atlas = (SC[0], SC[1] + THc) if a.grow else SC
    for what, ii in tiles:
        im, raw, src = picture(ii); S = src.size; f = S[0] / float(SC[0]); tl = Image.open(stem + '.%s.png' % what).convert('RGBA')
        if f != 1.0: tl = tl.resize((max(1, int(round(TWc * f))), max(1, int(round(THc * f)))), Image.BOX)
        tile = np.asarray(tl); th, tw = tile.shape[:2]; m = tile[:, :, 3] > 127; px0 = int(round(x0 * f)); py0 = int(round(y0 * f)); pix = np.asarray(src.convert('RGB')).copy()
        if a.grow:
            fill = (128, 128, 255) if what == 'normal' else tuple(int(v) for v in np.median(tile[:, :, :3][m], axis=0)); big = np.zeros((S[1] + th, S[0], 3), np.uint8); big[:] = fill; big[:S[1]] = pix; pix = big
        was = pix[py0:py0 + th, px0:px0 + tw].copy(); reg = pix[py0:py0 + th, px0:px0 + tw]; reg[m] = tile[:, :, :3][m]; b = io.BytesIO()
        if im['mimeType'] == 'image/jpeg':
            ss = {(2, 2): 2, (2, 1): 1, (1, 1): 0}.get(src.layer[0][1:3] if hasattr(src, 'layer') else (2, 2), 2)
            Image.fromarray(pix).save(b, 'JPEG', qtables=src.quantization, subsampling=ss, optimize=True)
            b2 = io.BytesIO(); src.convert('RGB').save(b2, 'JPEG', qtables=src.quantization, subsampling=ss, optimize=True); same = len(b2.getvalue())
        else:
            Image.fromarray(pix).save(b, 'PNG', optimize=True); b2 = io.BytesIO(); src.convert('RGB').save(b2, 'PNG', optimize=True); same = len(b2.getvalue())
        im['bufferView'] = add_view(b.getvalue())
        back = np.asarray(Image.open(io.BytesIO(b.getvalue())).convert('RGB'))[py0:py0 + th, px0:px0 + tw].astype(int); err = np.abs(back - tile[:, :, :3].astype(int))[m]
        pics[what] = dict(kind=im['mimeType'], px=list(S), pxAfter=[int(pix.shape[1]), int(pix.shape[0])], tileAtPx=[px0, py0], tilePx=[int(tw), int(th)], bytesBefore=len(raw), bytesAfter=len(b.getvalue()), bytesOfTheSamePictureWrittenAgainUnchanged=same, texelsLaidIn=int(m.sum()),
                          texelsThereThatWereNotTheFillBefore=int((np.abs(was.astype(int) - np.median(was.reshape(-1, 3), axis=0)).max(2) > 12)[m].sum()), laidTexelsAfterTheWritingPartFromTheTile_mean_most=[round(float(err.mean()), 2), int(err.max())])
    # points
    E_tile = json.loads(str(E['said']))['tilePx']; uv_e = (E['uv'].astype(np.float64) * [E_tile[0], E_tile[1]] + [x0, y0]) / [atlas[0], atlas[1]]
    P = np.r_[M['P'][keepP], E['co'].astype(np.float64)]; N = np.r_[M['N'][keepP], E['no'].astype(np.float64)]; UV = np.r_[M['UV'][keepP] * [1.0, vscale], uv_e]; Tn = np.r_[T, E['tri'].astype(np.int64) + n0]
    S0 = M['S']; K = len(S0); Sn = np.zeros((K, len(P), 3)); Sn[:, :n0] = S0[:, keepP]; follow = dict(how=a.follow)
    skin = was_used.copy()
    if 'part' in M: skin &= M['part'].ravel() == 0
    for s_ in ('hisLeft', 'hisRight'):  # ear_cut.py --hairByHis: the head points that are hair by his surface, where the mesh does not say
        z_ = np.load(os.path.join(a.work, 'ear_cut.%s.%s.npz' % (a.tier, s_)))
        if 'headHair' in z_.files: skin[z_['headHair']] = False
    Tsk = M['T'][skin[M['T']].all(1)]
    # the nearest-place search goes over the SKIN's points only: with hair inside the head mesh (Vince) the twelve nearest of all points can all be hair, and no skin triangle is then found
    sk_i = np.unique(Tsk); sk_n = np.full(len(M['P']), -1, np.int64); sk_n[sk_i] = np.arange(len(sk_i)); surf = Surf(M['P'][sk_i] * 1000.0, sk_n[Tsk], 12); d_b, cp_b, tr_b = surf.closest(E['co'].astype(np.float64) * 1000.0); assert np.isfinite(d_b).all()
    A_, B_, C_ = [M['P'][Tsk[tr_b, j]] * 1000.0 for j in range(3)]; v0 = B_ - A_; v1 = C_ - A_; v2 = cp_b - A_; d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1)
    den = np.where(np.abs(d00 * d11 - d01 * d01) > 1e-18, d00 * d11 - d01 * d01, 1.0); bv = np.clip((d11 * d20 - d01 * d21) / den, 0, 1); bw = np.clip((d00 * d21 - d01 * d20) / den, 0, 1); bu = np.clip(1 - bv - bw, 0, 1); bs = bu + bv + bw
    wts = np.stack([bu, bv, bw], 1) / bs[:, None]; bound = (S0[:, Tsk[tr_b]] * wts[None, :, :, None]).sum(2); bound[np.abs(bound).max(2) < a.least] = 0
    weld = E['weld'].astype(np.int64) if 'weld' in E.files else np.full(ne, -1, np.int64); wd = weld >= 0
    if a.follow == 'bound': Sn[:, n0:] = bound
    # a welded point IS the head's own edge point under another place in the picture: its place, its normal and its rows in every shape are that point's, to the float
    P[n0:][wd] = M['P'][weld[wd]]; N[n0:][wd] = M['N'][weld[wd]]; Sn[:, n0:][:, wd] = S0[:, weld[wd]]; bound[:, wd] = S0[:, weld[wd]]
    names = J['meshes'][mi].get('extras', {}).get('targetNames', [])
    # new accessors
    def add_acc(arr, ctype, typ, target=None, minmax=False, normalized=False):
        arr = np.ascontiguousarray(arr.astype(np.dtype(glbio.CT[ctype]))); q = dict(bufferView=add_view(arr.tobytes(), target), componentType=ctype, count=int(len(arr)), type=typ)
        if normalized: q['normalized'] = True
        if minmax: q['min'] = arr.reshape(len(arr), -1).min(0).tolist(); q['max'] = arr.reshape(len(arr), -1).max(0).tolist()
        J['accessors'].append(q); return len(J['accessors']) - 1
    def add_sparse(d):
        d = d.astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 0)[0]; q = dict(componentType=5126, count=int(len(d)), type='VEC3', min=d.min(0).tolist(), max=d.max(0).tolist())
        if not len(idx): idx = np.zeros(1, np.int64)
        small = len(d) < 65536; q['sparse'] = dict(count=int(len(idx)), indices=dict(bufferView=add_view(idx.astype('<u2' if small else '<u4').tobytes()), componentType=5123 if small else 5125), values=dict(bufferView=add_view(d[idx].astype('<f4').tobytes())))
        J['accessors'].append(q); return len(J['accessors']) - 1, int(len(idx))
    otherRows = {}
    old_rows = sum(J['accessors'][t['POSITION']].get('sparse', {}).get('count', 0) for t in pr.get('targets', []))
    C = np.r_[M['C'][keepP], np.ones((ne, M['C'].shape[1]))]; ca = J['accessors'][at['COLOR_0']]; cs = {5123: 65535.0, 5121: 255.0, 5126: 1.0}[ca['componentType']]
    at2 = dict(POSITION=add_acc(P, 5126, 'VEC3', 34962, True), NORMAL=add_acc(N, 5126, 'VEC3', 34962), TEXCOORD_0=add_acc(UV, 5126, 'VEC2', 34962),
               COLOR_0=add_acc(np.clip(np.round(C * cs), 0, cs) if cs > 1 else C, ca['componentType'], ca['type'], 34962, normalized=ca.get('normalized', False)))
    if '_PART' in at: at2['_PART'] = add_acc(np.r_[M.get('part', M.get('partBad')).ravel()[keepP], np.zeros(ne)], 5126, 'SCALAR', 34962)
    for k_ in sorted(set(at) - set(at2)):   # any other row of the head's points (a second unwrapping, as the rough head of merge 4 has): the head's rows kept, and each ear point takes the row of the kept head point nearest it
        ac_ = J['accessors'][at[k_]]; assert ac_['componentType'] == 5126 and 'sparse' not in ac_, (k_, ac_); nc_ = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)[ac_['type']]; bv_ = J['bufferViews'][ac_['bufferView']]; assert 'byteStride' not in bv_
        v_ = np.frombuffer(B, '<f4', ac_['count'] * nc_, bv_.get('byteOffset', 0) + ac_.get('byteOffset', 0)).reshape(-1, nc_).astype(np.float64)
        from scipy.spatial import cKDTree as _K; kp_ = np.nonzero(keepP)[0]; nn_ = kp_[_K(M['P'][kp_]).query(E['co'].astype(np.float64))[1]]
        at2[k_] = add_acc(np.r_[v_[keepP], v_[nn_]], 5126, ac_['type'], 34962); otherRows[k_] = dict(valuesAmongTheHeadsPoints=int(len(np.unique(v_, axis=0))), theEarsPointsTake='the row of the kept head point nearest each')
    assert set(at2) == set(at), (set(at), set(at2))
    pr['attributes'] = at2; pr['indices'] = add_acc(Tn.reshape(-1), 5123 if len(P) < 65536 else 5125, 'SCALAR', 34963); rows = 0; tg = []
    for k in range(K):
        i, n = add_sparse(Sn[k]); tg.append(dict(POSITION=i)); rows += n
    pr['targets'] = tg
    # drop the accessors nothing names is not needed for the bytes: only views carry bytes
    named = set()
    for m_ in J['meshes']:
        for p_ in m_['primitives']:
            named |= set(p_['attributes'].values()); named.add(p_['indices']); [named.update(t.values()) for t in p_.get('targets', [])]
    order = sorted(named); renum = {o: i for i, o in enumerate(order)}; J['accessors'] = [J['accessors'][o] for o in order]
    for m_ in J['meshes']:
        for p_ in m_['primitives']:
            p_['attributes'] = {k: renum[v] for k, v in p_['attributes'].items()}; p_['indices'] = renum[p_['indices']]
            if 'targets' in p_: p_['targets'] = [{k: renum[v] for k, v in t.items()} for t in p_['targets']]
    B2 = repack(J, B); glbio.save(a.out, J, B2); bytes1 = os.path.getsize(a.out)
    # ---- (2): how the ears follow, by measure
    wl = np.unique(weld[wd]); welded = dict(earPointsWelded=int(wd.sum()), theHeadsEdgePointsTheyStandOn=int(len(wl)))
    if wd.any():
        J2, B2_ = glbio.load(a.out); M2 = glbio.read_mesh(J2, B2_, 'head'); kh_ = keepP[weld[wd]]; kept_at = newi[weld[wd]][kh_]; ear_at = (n0 + np.nonzero(wd)[0])[kh_]; welded.update(weldedEarPointsWhoseHeadPointWentWithTheTrianglesTakenOut=int((~kh_).sum()))
        welded.update(readBackFromTheFileWritten=dict(mostApartAtRestM=float(np.abs(M2['P'][ear_at] - M2['P'][kept_at]).max()), mostApartInAnyShapeM=float(np.abs(M2['S'][:, ear_at] - M2['S'][:, kept_at]).max()),
                                                      normalsMostApart=float(np.abs(M2['N'][ear_at] - M2['N'][kept_at]).max())))
    loop = np.setdiff1d(np.unique(np.concatenate([np.load(os.path.join(a.work, 'ear_cut.%s.%s.npz' % (a.tier, s)))['loop'][np.load(os.path.join(a.work, 'ear_cut.%s.%s.npz' % (a.tier, s)))['loopOnSkin']] for s in ('hisLeft', 'hisRight')])), wl)
    gp = np.unique(M['T'][goes]); gone = gp[~usedp[gp]]
    mv = lambda idx: np.linalg.norm(S0[:, idx], axis=2) * 1000.0
    mvl = mv(loop); mvg = mv(gone); be = np.linalg.norm(bound, axis=2) * 1000.0; Et = E['tri'].astype(np.int64); Eco = E['co'].astype(np.float64)
    def gap(dl, de):
        """the hole's edge points, moved by dl, to the piece moved by de: mm to the piece's surface"""
        return Surf((Eco + de) * 1000.0, Et, 12).closest((M['P'][loop] + dl) * 1000.0)[0]
    g0 = gap(0, 0); zero = np.zeros_like(Eco); gB = {}; gS = {}
    for k in np.nonzero(mvl.max(1) > 0.05)[0]:
        gB[int(k)] = float((gap(S0[k, loop], bound[k]) - g0).max()); gS[int(k)] = float((gap(S0[k, loop], zero) - g0).max())
    LAUGH = dict(jawOpen=0.5, mouthSmileLeft=1.0, mouthSmileRight=1.0, cheekSquintLeft=0.75, cheekSquintRight=0.75, mouthLowerDownLeft=1.0, mouthLowerDownRight=1.0); laugh = None
    if names and all(n in names for n in LAUGH):
        wv = np.zeros(K); [wv.__setitem__(names.index(n), v) for n, v in LAUGH.items()]; dl = np.tensordot(wv, S0[:, loop], 1); de = np.tensordot(wv, bound, 1); dg = np.tensordot(wv, S0[:, gone], 1) if len(gone) else np.zeros((1, 3))
        laugh = dict(mix=LAUGH, mostMoveOfAPointTakenOutMm=round(float(np.linalg.norm(dg, axis=1).max() * 1000), 3), mostMoveOfAHolesEdgePointMm=round(float(np.linalg.norm(dl, axis=1).max() * 1000), 3),
                     mostMoveOfAnEarPointBoundMm=round(float(np.linalg.norm(de, axis=1).max() * 1000), 3), holesEdgeToThePieceAtRestMm_mean_most=[round(float(g0.mean()), 3), round(float(g0.max()), 3)],
                     holesEdgeToThePieceMoreThanAtRest_bound_most_mm=round(float((gap(dl, de) - g0).max()), 3), holesEdgeToThePieceMoreThanAtRest_still_most_mm=round(float((gap(dl, zero) - g0).max()), 3))
    nrm = M['N'][loop]; outw = np.abs((S0[:, loop] * nrm[None]).sum(2)) * 1000.0
    top = np.argsort(-mvl.max(1))[:8]
    follow.update(otherRowsOfTheHeadsPointsCarried=otherRows, theHeadsWeldedPointsSetOnHisSurface=moved, leastMoveWrittenM=a.least, shapes=K, welded=welded, theHolesLoopPointsOnTheSkinNotWelded=int(len(loop)), theHeadsPointsTakenOut=int(len(gone)),
        still=dict(what='the ears do not move; the skin at the seam does: the seam parts by the skin\'s move there', mostMoveOfALoopPointInOneShapeAtFullMm=round(float(mvl.max()), 3), inTheShape=names[int(mvl.max(1).argmax())] if names else int(mvl.max(1).argmax()),
                   ofThatAcrossTheSkinMm=round(float(outw.max()), 3), shapesInWhichALoopPointMovesOver0_1Mm=int((mvl.max(1) > 0.1).sum()), over0_3Mm=int((mvl.max(1) > 0.3).sum()),
                   theEightShapesThatMoveTheSeamMost=[dict(shape=names[int(i)] if names else int(i), mostMm=round(float(mvl[i].max()), 3), mostAcrossTheSkinMm=round(float(outw[i].max()), 3)) for i in top],
                   mostMoveOfAPointTakenOutMm=round(float(mvg.max()), 3) if len(gone) else None),
        bound=dict(what='each ear point takes the move of the nearest place on the skin of the head as it came (that triangle\'s three points, weighed by the place)', rowsWritten=int((np.abs(bound).max(2) > 0).sum()), bytesOfThoseRows=int((np.abs(bound).max(2) > 0).sum()) * 14,
                   earPointsToThatSkinMm_mean_most=[round(float(d_b.mean()), 3), round(float(d_b.max()), 3)], mostMoveOfAnEarPointMm=round(float(be.max()), 3), earPointsThatMoveInSomeShape=int((be.max(0) > 0).sum()), ofEarPoints=int(ne)),
        theHolesEdgeToThePiece=dict(what='each point of the hole\'s edge that lies on his skin and is NOT welded (the run\'s ends and short runs, at his hair), to the piece\'s surface under it, one shape at full: how much more than at rest (mm, the most over the points)',
                   atRestMm_mean_most=[round(float(g0.mean()), 3), round(float(g0.max()), 3)], shapesRead=len(gB), boundMostMm=round(max(gB.values()), 3) if gB else 0.0, boundInTheShape=(names[max(gB, key=gB.get)] if names and gB else None),
                   stillMostMm=round(max(gS.values()), 3) if gS else 0.0, stillInTheShape=(names[max(gS, key=gS.get)] if names and gS else None),
                   shapesOver0_1Mm=dict(bound=int(sum(v > 0.1 for v in gB.values())), still=int(sum(v > 0.1 for v in gS.values()))),
                   eachShape=[dict(shape=names[k] if names else k, boundMm=round(gB[k], 3), stillMm=round(gS[k], 3)) for k in sorted(gB, key=lambda k: -gS[k])]), theLaugh=laugh)
    rec = dict(tool='ear_in_head.py', tier=a.tier, head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), out=os.path.basename(a.out), outSha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest(),
        bytes=dict(before=bytes0, after=bytes1, more=bytes1 - bytes0), draws=dict(what='the file\'s primitives (a draw each), counted before and after', before=draws0, after=sum(len(m_['primitives']) for m_ in J['meshes']), more=sum(len(m_['primitives']) for m_ in J['meshes']) - draws0), pictures=dict(before=len(J['images']), after=len(J['images'])),
        headMesh=dict(pointsBefore=int(len(M['P'])), trianglesBefore=int(len(M['T'])), trianglesTakenOut=int(len(goes)), trianglesOfTheCutLeftInBecauseThePieceDoesNotCoverThem=int(len(stays)), pointsTakenOut=int((~keepP).sum()), earPointsAdded=int(ne), earTrianglesAdded=int(len(E['tri'])), pointsAfter=int(len(P)), trianglesAfter=int(len(Tn)),
                      shapeRowsBefore=int(old_rows), shapeRowsAfter=int(rows)), tileAt=[x0, y0], picturesMadeTallerForTheTile=bool(a.grow), everyPointsVTimes=vscale, picturesOfTheHead=pics, follow=follow)
    if M.get('faults'): rec['theHeadFilesRowsNotAsLongAsItsPoints'] = M['faults']
    json.dump(rec, open(a.json, 'w'), indent=1); print(json.dumps(rec, indent=1))


if __name__ == '__main__':
    main()
