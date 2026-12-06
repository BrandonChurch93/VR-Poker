"""A hand file of ear_hand.py written again for a piece that changed AFTER it was bound, where the head file the first hand file was made on is gone.

    python3 -B ear_hand_patch.py --hand <first name_ears.tier.his.npz> --ears <piece changed .npz> --bound <piece as read out of the bound head .npz>
        --head <the builder's bound head.glb> --goesMore 13334,13333 (rows of that head's mesh that go as well) --frames f.json --key sal.film --out <folder>
        [--pictures <new tile stem> --picturesWas <tile stem as bound>] [--standsAt piecePoint:headPoint,...]

Every array of the first hand file is kept as it was but: `co` at the points that moved (HIS units: (head metres - t) / s) and `tri` at the rows that changed.
`uv` and `no` at the points where they changed (uvChangedPoints, normalChangedPoints), --pictures: the tile's three pictures written again, named in `said`
(picturesChanged) with sha256 and the texels that differ; --standsAt: piece points that now hold the place and normal of a point of the BOUND head (standsAt).
New keys, which the first file's reader does not know and so does not use by itself: goesMore (the head triangles that go as well, by number in the BOUND
head file named in `said`), goesMorePlacesHis (their corners' places in his units: find them by place), movedPoints, changedRows. A welded point that
moved is refused. `goes` and `goesPlacesHis` are NOT touched (they are numbers in the head the first file was made on).
"""
import sys, os, json, hashlib, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); fr = json.load(open(arg['--frames']))[arg['--key']]; s = fr['s']; t = np.array(fr['t']); his = lambda p: (np.asarray(p, np.float64) - t) / s
H = dict(np.load(arg['--hand'], allow_pickle=True)); E = np.load(arg['--ears'], allow_pickle=True); A = np.load(arg['--bound'], allow_pickle=True); J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head'); Q = M['P'].astype(np.float64); HT = M['T']
mv = np.nonzero((E['co'] != A['co']).any(1))[0]; assert (H['weld'][mv] < 0).all(), 'a welded point moved'; ch = np.nonzero((E['tri'] != A['tri']).any(1))[0]; assert (H['tri'][np.setdiff1d(np.arange(len(H['tri'])), ch)] == E['tri'][np.setdiff1d(np.arange(len(H['tri'])), ch)]).all()
co = H['co'].copy(); co[mv] = his(E['co'][mv].astype(np.float64)); tri = H['tri'].copy(); tri[ch] = E['tri'][ch]; gm = np.array([int(v) for v in arg['--goesMore'].split(',')], np.int32) if arg.get('--goesMore') else np.zeros(0, np.int32)
first = json.loads(str(H['said'])); said = dict(tool='ear_hand_patch.py', name=first.get('name'), tier=first.get('tier'), firstHandFile=dict(sha256=hashlib.sha256(open(arg['--hand'], 'rb').read()).hexdigest(), madeOnHead=first.get('headFile')),
            boundHeadFile=dict(name=os.path.basename(arg['--head']), bytes=os.path.getsize(arg['--head']), sha256=hashlib.sha256(open(arg['--head'], 'rb').read()).hexdigest(), headMeshPoints=int(len(Q)), headMeshTriangles=int(len(HT))),
            frame=dict(headMetres='his x s + t, no turn', s=s, t=t.tolist()), points=int(len(co)), triangles=int(len(tri)), pointsMoved=int(len(mv)), mostMoveMm=round(float(np.linalg.norm((E['co'][mv] - A['co'][mv]).astype(np.float64), axis=1).max() * 1000), 3) if len(mv) else 0.0,
            rowsChanged={int(i): dict(was=A['tri'][i].tolist(), now=E['tri'][i].tolist()) for i in ch}, headTrianglesThatGoAsWell={int(r): HT[r].tolist() for r in gm}, picturesChanged=False)
uvc = np.nonzero((E['uv'] != A['uv']).any(1))[0]; noc = np.nonzero((E['no'] != A['no']).any(1))[0]; uv = H['uv'].copy(); no = H['no'].copy(); said['uvChangedPoints'] = uvc.tolist(); said['normalChangedPoints'] = noc.tolist()
if len(uvc) or len(noc):
    assert np.abs(H['uv'] - A['uv']).max() < 1e-6 and np.abs(H['no'] - A['no']).max() < 1e-4, 'the first hand file and the bound piece do not hold the same uv / normals'; uv[uvc] = E['uv'][uvc]; no[noc] = E['no'][noc]
    said['uvNow_tilePx'] = {int(i): (E['uv'][i].astype(np.float64) * [2048, 512]).round(2).tolist() for i in uvc} if arg.get('--tilePx', '2048,512') == '2048,512' else None
if arg.get('--pictures'):      # the tile's three pictures written again (ear_patch_bake.py): named with size, sha256 and the texels that differ from the tile as bound
    from PIL import Image
    said['picturesChanged'] = {}
    for k in ('colour', 'normal', 'rough'):
        f = arg['--pictures'] + '.%s.png' % k; a_ = np.asarray(Image.open(arg['--picturesWas'] + '.%s.png' % k)); b_ = np.asarray(Image.open(f)); d_ = (a_ != b_).any(2); yy, xx = np.nonzero(d_)
        said['picturesChanged'][k] = dict(file=os.path.basename(f), bytes=os.path.getsize(f), sha256=hashlib.sha256(open(f, 'rb').read()).hexdigest(), px=[int(b_.shape[1]), int(b_.shape[0])], texelsChanged=int(d_.sum()), boxPx=[int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())] if len(yy) else None)
if arg.get('--standsAt'):      # piece point : head point of the BOUND head whose place and normal the piece's point holds (weld them; `weld` itself is not touched: its numbers are of the first head)
    sa = [[int(v) for v in q.split(':')] for q in arg['--standsAt'].split(',')]; N_ = M['N']
    for p_, h_ in sa: assert np.abs(E['co'][p_].astype(np.float64) - Q[h_]).max() < 1e-6, 'point %d is not at head point %d' % (p_, h_)
    said['standsAtHeadPointOfTheBoundHead'] = {int(p_): dict(headPoint=int(h_), placeHis=his(Q[h_]).tolist(), headNormal=N_[h_].tolist(), pieceNormal=E['no'][p_].tolist()) for p_, h_ in sa}; H['standsAt'] = np.array(sa, np.int32); H['standsAtPlacesHis'] = his(Q[[h_ for _, h_ in sa]])
H.update(uv=uv, no=no, uvChangedPoints=uvc.astype(np.int32), normalChangedPoints=noc.astype(np.int32))
H.update(co=co, tri=tri, goesMore=gm, goesMorePlacesHis=his(Q[HT[gm]]), movedPoints=mv.astype(np.int32), changedRows=ch.astype(np.int32), said=json.dumps(said)); out = os.path.join(arg['--out'], os.path.basename(arg['--hand'])); os.makedirs(arg['--out'], exist_ok=True); np.savez_compressed(out, **H)
said['file'] = dict(name=os.path.basename(out), bytes=os.path.getsize(out), sha256=hashlib.sha256(open(out, 'rb').read()).hexdigest()); json.dump(said, open(out[:-4] + '.json', 'w'), indent=1); print(json.dumps(said))
