"""An ear cut from Brandon's own surface (his Tripo file as it came), for one head file of one tier (B1184 (1)).

    python3 ear_cut.py --his <folder of his arrays P,N,UV,I,kinds .npy> --hairKept <name>.hair.kept.npz --frames frames.json --key donnie.film
        --head <head>.glb --tier film --out <folder> [--zFront -90 --yLow -84 --yHigh 40 --slope 0.6 --kneeY -50 --margin 4 --onSkin 0.3 --onSkinFar 0 --hairByHis 0 --notNearHair 0 --alsoGo <npz: hisLeft, hisRight = head triangles> --alsoGoReach 8 --goesReach 1 --hairBack <mm | left,right> --hairBackZ -105]
    --goesReach <mm>: his skin under a head triangle that goes joins the piece when it lies within that far of it (1 mm; more on a coarse tier, whose large
    triangles span the hollow under the lobe, so that the piece reaches the hole's edge there and carries its own skin to it).

Everything is in the head file's own frame, in mm (frames.json[key]: head = s R his + t, metres).
1. the core by place: his triangles that are not in the hair piece (hairKept: the triangles of the hair as it was brought), not cloth and not chain, whose
   middle lies behind --zFront, between --yLow and --yHigh, and (below --kneeY) behind the slanted line z = zFront - slope (kneeY - y); the joined piece
   that holds the ear. For Donnie: the ear, the skin behind it up to his hair, and a strip of cheek and neck skin in front of and under it.
2. the head's triangles that go: every triangle of the head's mesh (all three points skin where the mesh says which are hair, _PART) with a point whose
   nearest place on his surface lies on the core. The hole's loop is the edges those share with the triangles that stay.
3. what the hole uncovers beyond the core (his triangles nearer a triangle that goes than any that stays) is added to the core; then the margin: his
   triangles of any kind but cloth and chain with their middle within --margin mm of the core. The piece is core + margin, joined.
Writes <out>/ear_cut.<tier>.<side>.npz (his sub-surface: co mm, no, tri, uvc his unwrapping at each corner, core 1/0 a triangle; goes: the head's
triangles that go; loop: the loop's points in the head's mesh; loopOnSkin: those within --onSkin mm of the piece, or within --onSkinFar mm of a place of it that is not his hair as it was brought: a coarse
tier's edge points stand off his surface) and <out>/ear_cut.<tier>.json (counts).
"""
import argparse, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'tripo'))
import ear_glbio as glbio, ear_surf, tripo_kinds as TK  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    for k in ('his', 'hairKept', 'frames', 'key', 'head', 'tier', 'out'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--zFront', type=float, default=-90.0); ap.add_argument('--yLow', type=float, default=-84.0); ap.add_argument('--yHigh', type=float, default=40.0)
    ap.add_argument('--slope', type=float, default=0.6); ap.add_argument('--kneeY', type=float, default=-50.0); ap.add_argument('--margin', type=float, default=4.0)
    ap.add_argument('--goesReach', type=float, default=1.0); ap.add_argument('--onSkin', type=float, default=0.3); ap.add_argument('--onSkinFar', type=float, default=0.0); ap.add_argument('--hairByHis', type=int, default=0); ap.add_argument('--notNearHair', type=float, default=0.0); ap.add_argument('--island', type=int, default=400); ap.add_argument('--xLeast', type=float, default=60.0); ap.add_argument('--zBack', type=float, default=-185.0); ap.add_argument('--hairBack', default='0'); ap.add_argument('--hairBackZ', type=float, default=-105.0); ap.add_argument('--alsoGo', default=''); ap.add_argument('--alsoGoReach', type=float, default=8.0)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    P0 = np.load(a.his + '/P.npy').astype(np.float64); I0 = np.load(a.his + '/I.npy').astype(np.int64); N0 = np.load(a.his + '/N.npy').astype(np.float64); UV0 = np.load(a.his + '/UV.npy')
    kind0 = np.load(a.his + '/kinds.npy'); kz = np.load(a.hairKept); kept0 = np.unpackbits(kz['kept'])[:len(I0)].astype(bool)
    fr = ear_surf.frame(a.key, a.frames); H = ear_surf.to_head_mm(P0, fr); mid0 = H[I0].mean(1)
    hbs = [float(v) for v in str(a.hairBack).split(',')] * 2; more = (max(hbs) + a.margin) if max(hbs) > 0 else 0.0   # the widening behind the helix reaches further back than --zBack: his surface and the head's points are read that much further
    reg = (np.abs(mid0[:, 0]) > a.xLeast - 35) & (mid0[:, 1] > a.yLow - 45) & (mid0[:, 1] < a.yHigh + 50) & (mid0[:, 2] > a.zBack - 15 - more) & (mid0[:, 2] < a.zFront + 90)
    src = np.nonzero(reg)[0]; used, inv = np.unique(I0[reg], return_inverse=True); P = H[used]; T = inv.reshape(-1, 3); kind = kind0[reg]; kept = kept0[reg]; mid = mid0[reg]
    Nn = N0[used] @ np.array(fr[1]).T; uvc = UV0[I0[reg]]
    _, w = np.unique(np.round(P, 4), axis=0, return_inverse=True); W = w[T]; nv = int(w.max()) + 1
    S = ear_surf.Surf(P, T); area = 0.5 * np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1)
    notcloth = (kind != TK.K['cloth']) & (kind != TK.K['chain'])
    J, B = glbio.load(a.head); M = glbio.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; HT = M['T']; part = M.get('part'); skinpt = np.ones(len(Q), bool) if part is None else (part.ravel() == 0)
    near = (np.abs(Q[:, 0]) > a.xLeast - 5) & (Q[:, 1] > a.yLow - 41) & (Q[:, 1] < a.yHigh + 45) & (Q[:, 2] > a.zBack - 10 - more) & (Q[:, 2] < a.zFront + 65); qi = np.nonzero(near)[0]
    d, cp, tr = S.closest(Q[qi]); hh = np.zeros(len(Q), bool)
    if a.hairByHis:  # a head whose mesh does not say which points are hair (Sal: _PART 0 is skin and hair): a head point is hair where the nearest place on his surface is his hair as brought, his hair or his brow
        hh[qi] = kept[tr] | (kind[tr] == TK.K['hair']) | (kind[tr] == TK.K['brow']); skinpt &= ~hh
    res = dict(tool='ear_cut.py', key=a.key, head=os.path.basename(a.head), headSha256=__import__('hashlib').sha256(open(a.head, 'rb').read()).hexdigest(), tier=a.tier,
        byPlace=dict(zFront=a.zFront, yLow=a.yLow, yHigh=a.yHigh, slope=a.slope, kneeY=a.kneeY, xLeast=a.xLeast, zBack=a.zBack, marginMm=a.margin, aLoopPointIsOnHisSkinWithinMm=a.onSkin, orWithinMmOfAPlaceThatIsNotHisHair=a.onSkinFar), headMesh=dict(points=int(len(Q)), triangles=int(len(HT)), pointsTakenAsHairByHisSurface=int(hh.sum())), sides={})
    for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
        z = mid[:, 2]; y = mid[:, 1]
        c = (~kept) & notcloth & (sg * mid[:, 0] > a.xLeast) & (y > a.yLow) & (y < a.yHigh) & (z < a.zFront) & (z > a.zBack) & ((y >= a.kneeY) | (z < a.zFront - a.slope * (a.kneeY - y)))
        pc = TK.pieces(W, c, nv); ids, iv = np.unique(pc[c], return_inverse=True); n = np.bincount(iv); core = c & (pc == ids[n.argmax()])
        wide = np.zeros(len(T), bool); hb = hbs[0 if sg == 1 else 1]
        if hb > 0:  # B1299 (3): behind the helix the cut is widened to where the built head's hair is one whole surface: his surface of any kind but cloth and chain (his hair too) within --hairBack mm of the core, behind --hairBackZ, joins the core, and the head's triangles over it go, hair or not
            dw, _ = cKDTree(P[np.unique(T[core])]).query(mid, distance_upper_bound=hb); wide = (dw < hb) & notcloth & ~core & (sg * mid[:, 0] > a.xLeast - 5) & (z < a.hairBackZ) & (y > a.yLow)
            c2 = core | wide; pc = TK.pieces(W, c2, nv); wide &= pc == pc[np.nonzero(core)[0][0]]; core = core | wide
        pin = np.zeros(len(Q), bool); pin[qi] = core[tr] & (sg * Q[qi, 0] > 0); goes = pin[HT].any(1) & skinpt[HT].all(1)
        if hb > 0: pw = np.zeros(len(Q), bool); pw[qi] = wide[tr] & (sg * Q[qi, 0] > 0); goes |= pw[HT].any(1)
        also = np.zeros(len(HT), bool)
        if a.alsoGo:  # ear_shards.py: the head's triangles at the hair's edge that stand over the ear go too (a hair point or not), and his surface under them joins the piece
            ag_ = np.load(a.alsoGo)[nm].astype(np.int64); bad_ = int((sg * Q[HT[ag_]][:, :, 0].mean(1) < 0).sum())
            if bad_: raise SystemExit('ear_cut.py: %d of the %d triangles of --alsoGo (%s) lie on the other side of this head: the list is of another head file' % (bad_, len(ag_), nm))
            also[ag_] = True; also &= ~goes; goes |= also
        nearT = near[HT].all(1) & (sg * Q[HT][:, :, 0].min(1) > 0); Sk = ear_surf.Surf(Q, HT[nearT & ~goes]); Sd = ear_surf.Surf(Q, HT[goes])
        cand = (~kept) & notcloth & (sg * mid[:, 0] > a.xLeast - 5); ci = np.nonzero(cand)[0]; dk, _, _ = Sk.closest(mid[ci]); dd, _, _ = Sd.closest(mid[ci])
        unc = np.zeros(len(T), bool); unc[ci] = (dd <= dk + 0.02) & (dd < a.goesReach)
        uncH = np.zeros(len(T), bool)
        if also.any():
            Sa = ear_surf.Surf(Q, HT[also]); da, _, _ = Sa.closest(mid[ci]); unc[ci] |= (da <= dk + 0.02) & (da < a.alsoGoReach)
            ch_ = np.nonzero(kept & notcloth & (sg * mid[:, 0] > a.xLeast - 5))[0]; dkh, _, _ = Sk.closest(mid[ch_]); dah, _, _ = Sa.closest(mid[ch_]); uncH[ch_] = (dah <= dkh + 0.02) & (dah < a.alsoGoReach)  # his hair as brought under them: joins as margin
        c1 = core | unc; pc = TK.pieces(W, c1, nv); c1 &= pc == pc[np.nonzero(core)[0][0]]
        tree = cKDTree(P[np.unique(T[c1])]); dm, _ = tree.query(mid, distance_upper_bound=a.margin); mar = ((dm < a.margin) | uncH) & ~c1 & notcloth & (sg * mid[:, 0] > a.xLeast - 5)
        allp = c1 | mar; pc = TK.pieces(W, allp, nv); allp &= pc == pc[np.nonzero(core)[0][0]]; mar &= allp
        # small islands of his surface left inside the piece (a scrap of the hair piece, a triangle of another kind) are taken in: the piece has one rim
        rest = ~allp & (sg * mid[:, 0] > a.xLeast - 5); pr_ = TK.pieces(W, rest, nv); ids2, iv2, n2 = np.unique(pr_[rest], return_inverse=True, return_counts=True)
        touch = np.zeros(nv, bool); touch[W[allp].ravel()] = True; small = np.zeros(len(T), bool); small[np.nonzero(rest)[0]] = (n2[iv2] < a.island)
        small &= np.isin(pr_, np.unique(pr_[small & touch[W].any(1)])); islands = int(small.sum()); allp |= small; mar |= small
        e = np.sort(np.r_[HT[:, [0, 1]], HT[:, [1, 2]], HT[:, [2, 0]]], axis=1); et = np.tile(np.arange(len(HT)), 3); key = e[:, 0] * 1000000 + e[:, 1]
        loop = np.intersect1d(np.unique(key[goes[et]]), np.unique(key[~goes[et]])); lp = np.unique(np.r_[loop // 1000000, loop % 1000000])
        # the sub-surface of the piece, welded by place
        ut, ti = np.unique(W[allp], return_inverse=True); tri = ti.reshape(-1, 3); Pw = np.zeros((nv, 3)); Pw[w] = P; Nw = np.zeros((nv, 3)); np.add.at(Nw, w, Nn); Nw /= np.maximum(np.linalg.norm(Nw, axis=1, keepdims=True), 1e-12)
        ed = np.sort(np.r_[tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]], axis=1); ue, cnt = np.unique(ed, axis=0, return_counts=True)
        Sp = ear_surf.Surf(Pw[ut], tri); dl, _, trl = Sp.closest(Q[lp]); on = (dl < a.onSkin) | ((dl < a.onSkinFar) & ~kept[allp][trl]); rt = cKDTree(Pw[ut][np.unique(ue[cnt == 1])]); dr, _ = rt.query(Q[lp])
        if a.hairByHis and a.notNearHair > 0 and hh.any():  # a loop point within --notNearHair mm of a head point that is hair is not welded: the hole's edge along the hair is a saw's, and a strip to it folds
            dh_, _ = cKDTree(Q[hh]).query(Q[lp]); on &= dh_ > a.notNearHair
        if a.hairByHis: on &= ~(kept[allp][trl] | (kind[allp][trl] == TK.K['hair']) | (kind[allp][trl] == TK.K['brow']))  # where the head's own net is his hair, the piece laps under it (not welded): the hole's edge there is a saw's
        res['sides'][nm] = dict(headTrianglesThatGo=int(goes.sum()), ofThoseNamedByAlsoGo=int(also.sum()), headPointsWhoseNearestPlaceIsTheCore=int(pin.sum()), widenedBehindTheHelix=dict(mm=hb, behindZ=a.hairBackZ, hisTriangles=int(wide.sum()), ofThoseHisHairAsBrought=int((wide & kept).sum()), areaMm2=round(float(area[wide].sum()), 1)),
            hisTriangles=dict(coreByPlace=int(core.sum()), uncoveredByTheHoleBeyondIt=int((c1 & ~core).sum()), margin=int(mar.sum()), ofTheMarginHisHairUnderTheTrianglesNamedByAlsoGo=int((uncH & mar).sum()), ofTheMarginIslandsTakenIn=islands, piece=int(allp.sum())), hisPoints=int(len(ut)),
            areaMm2=dict(coreByPlace=round(float(area[core].sum()), 1), piece=round(float(area[allp].sum()), 1)), kindsInThePiece={k: int((kind[allp] == i).sum()) for k, i in TK.K.items() if (kind[allp] == i).any()},
            edgesOnThePiecesRim=int((cnt == 1).sum()), edgesOfMoreThanTwo=int((cnt > 2).sum()), eulerNumber=int(len(ut) - len(ue) + len(tri)),
            holesLoop=dict(edges=int(len(loop)), points=int(len(lp)), pointsOnThePiece=int(on.sum()), ofThoseLeastMmInsideThePiecesRim=round(float(dr[on].min()), 2) if on.any() else None,
                           pointsNotOnThePiece=int((~on).sum()), note='the points not on the piece lie on the head\'s skin under his hair, behind and over the ear'),
            boxMm=[Pw[ut].min(0).round(1).tolist(), Pw[ut].max(0).round(1).tolist()])
        np.savez_compressed(os.path.join(a.out, 'ear_cut.%s.%s.npz' % (a.tier, nm)), co=Pw[ut].astype(np.float32), no=Nw[ut].astype(np.float32), tri=tri.astype(np.int32), uvc=uvc[allp].astype(np.float32),
                            core=c1[allp], goes=np.nonzero(goes)[0].astype(np.int32), loop=lp.astype(np.int32), loopOnSkin=on, headHair=np.nonzero(hh)[0].astype(np.int32), hisTriangle=src[allp].astype(np.int32))
        print(nm, json.dumps(res['sides'][nm]), flush=True)
    json.dump(res, open(os.path.join(a.out, 'ear_cut.%s.json' % a.tier), 'w'), indent=1)


if __name__ == '__main__':
    main()
