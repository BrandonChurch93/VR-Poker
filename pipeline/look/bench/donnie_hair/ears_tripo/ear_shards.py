"""What of the head stands OVER the ear piece (B1248: name the shards' cause): the head's triangles that stay, read at 7 places each against the reduced piece.

    python3 -B ear_shards.py --head <head.glb> --tier rough --work <folder of ear_cut/ear_low npz> [--over 0.3 --hairPart 6 --his <his arrays> --hairKept <name>.hair.kept.npz] [--ears <name>_ears.<tier>.npz] [--drop 1] [--json out.json]

A place of a head triangle is "over the ear" when its nearest place on the piece is not on the piece's rim (farther than 0.5 mm from a rim edge) and it stands
more than --over mm on the outer side of the piece there (along the piece's own normal); with --his, only where the piece there is his bare skin and not the piece's margin. Sorted by what the triangle is: left in by ear_cover.py (`stays`),
mixed (hair and skin points), hair (all three points hair), skin (all skin, outside the cut). For each: triangles, their area, the area over the ear, the most mm; and of that area the part where the piece there faces outward (its normal more than 0.3
to the ear's side): the rest stands over the ear's back, where the scalp behind the ear faces it and is no shard.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g, ear_surf
from scipy.spatial import cKDTree
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); tier = arg['--tier']; W = arg['--work']; OVER = float(arg.get('--over', 0.3)); HP = int(arg.get('--hairPart', 6))
J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head'); Q = M['P'].astype(np.float64) * 1000; HT = M['T']; part = M['part'].ravel().astype(int) if 'part' in M else np.zeros(len(Q), int)
if '--ears' in arg:   # ear_bake.py --weldToHis: the head's welded points (and those at their place) stand where the piece's points are, as ear_in_head.py writes them
    E = np.load(arg['--ears'])
    if 'weldToHis' in E.files and E['weldToHis'].any():
        Q0 = Q.copy(); _, inv = np.unique(np.round(Q0 * 1e3).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel()
        for h, c in zip(E['weld'].astype(np.int64)[E['weldToHis']], E['co'].astype(np.float64)[E['weldToHis']] * 1000): Q[inv == inv[h]] = c
bary = np.array([[1/3, 1/3, 1/3], [.6, .2, .2], [.2, .6, .2], [.2, .2, .6], [.8, .1, .1], [.1, .8, .1], [.1, .1, .8]]); out = dict(tool='ear_shards.py', head=os.path.basename(arg['--head']), tier=tier, overMm=OVER, sides={})
for nm in ('hisLeft', 'hisRight'):
    Z = np.load('%s/ear_cut.%s.%s.npz' % (W, tier, nm)); L = np.load('%s/ear_low.%s.%s.npz' % (W, tier, nm)); co = L['co'].astype(np.float64).copy(); w = L['weld']; co[w >= 0] = Q[w[w >= 0]]; tri = L['tri'].astype(np.int64)
    hair = part == HP
    if 'headHair' in Z.files: hair = hair.copy(); hair[Z['headHair']] = True
    stays = L['stays'] if 'stays' in L.files else np.zeros(0, np.int64); goes = np.setdiff1d(Z['goes'], stays); goes = np.union1d(goes, L['goesMore']) if 'goesMore' in L.files else goes; keep = np.ones(len(HT), bool); keep[goes] = False
    lo = co.min(0) - 6; hi = co.max(0) + 6; c = Q[HT].mean(1); near = keep & ((c > lo) & (c < hi)).all(1); ti = np.nonzero(near)[0]
    S = ear_surf.Surf(co, tri); n = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    ed = np.sort(np.r_[tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]], axis=1); ue, cnt = np.unique(ed, axis=0, return_counts=True); rim = ue[cnt == 1]; rp = np.concatenate([co[rim[:, 0]] + (co[rim[:, 1]] - co[rim[:, 0]]) * f for f in np.linspace(0, 1, 9)]); rt = cKDTree(rp)
    vis = np.ones(len(tri), bool)
    if '--his' in arg:  # only where the piece is his bare skin (not his hair as brought, not hair or brow by kind): there nothing of the head should stand over it
        kd = np.load(arg['--his'] + '/kinds.npy')[Z['hisTriangle']]; kz = np.load(arg['--hairKept']); kp = np.unpackbits(kz['kept'])[:int(kz['triangles'])].astype(bool)[Z['hisTriangle']]
        _, _, t0 = ear_surf.Surf(Z['co'].astype(np.float64), Z['tri'].astype(np.int64)).closest(co[tri].mean(1)); vis = (kd[t0] == 1) & ~kp[t0] & Z['core'].astype(bool)[t0]
    pl = np.einsum('kj,tjc->tkc', bary, Q[HT[ti]]).reshape(-1, 3); d, cp, tr = S.closest(pl); sgn = ((pl - cp) * n[tr]).sum(1); dr, _ = rt.query(cp); over = ((sgn > OVER) & (dr > 0.5) & vis[tr]).reshape(-1, 7); outw = (over.ravel() & ((1.0 if nm == 'hisLeft' else -1.0) * n[tr][:, 0] > 0.3)).reshape(-1, 7); mm = np.where(over, sgn.reshape(-1, 7), 0.0)
    area = 0.5 * np.linalg.norm(np.cross(Q[HT[ti, 1]] - Q[HT[ti, 0]], Q[HT[ti, 2]] - Q[HT[ti, 0]]), axis=1); st = np.isin(ti, stays); hp = hair[HT[ti]]
    kind = np.where(st, 0, np.where(hp.all(1), 2, np.where(hp.any(1), 1, 3))); res = {}
    for k, name in enumerate(('leftInByEarCover', 'mixedHairAndSkin', 'hair', 'skinOutsideTheCut')):
        m = kind == k; ov = over[m].any(1); res[name] = dict(trianglesNearTheEar=int(m.sum()), ofThoseWithAPlaceOverTheEar=int(ov.sum()), theirAreaMm2=round(float(area[m][ov].sum()), 1), areaOverTheEarMm2=round(float((area[m] * over[m].mean(1)).sum()), 1), ofThatWhereThePieceFacesOutwardMm2=round(float((area[m] * outw[m].mean(1)).sum()), 1), mostMmOver=round(float(mm[m].max()) if m.any() else 0.0, 2))
    out['sides'][nm] = res; print(nm, json.dumps(res))
    if arg.get('--drop') == '1':  # the triangles left in by ear_cover.py and the mixed hair-and-skin triangles that stand over the ear's bare skin go: written into ear_low as `stays` (less) and `goesMore`
        f = '%s/ear_low.%s.%s.npz' % (W, tier, nm); D = dict(np.load(f)); ovt = over.any(1); D['stays'] = np.setdiff1d(stays, ti[(kind == 0) & ovt]).astype(np.int64); D['goesMore'] = np.union1d(D['goesMore'] if 'goesMore' in D else np.zeros(0, np.int64), ti[(kind == 1) & ovt]).astype(np.int64); D['goesMore'] = np.setdiff1d(D['goesMore'], D['putBack']) if 'putBack' in D else D['goesMore']; np.savez(f, **D)   # a second go adds to the first, it does not undo it
        res['dropped'] = dict(leftInByEarCoverThatNowGo=int(((kind == 0) & ovt).sum()), mixedThatNowGo=int(((kind == 1) & ovt).sum())); print(nm, 'dropped', res['dropped'])
    if '--save' in arg: np.savez(arg['--save'] + '.' + nm + '.npz', ti=ti, kind=kind, over=over)
if '--json' in arg: json.dump(out, open(arg['--json'], 'w'), indent=1)
