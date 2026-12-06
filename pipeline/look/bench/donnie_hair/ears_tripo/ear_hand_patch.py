"""A hand file of ear_hand.py written again for a piece that changed AFTER it was bound, where the head file the first hand file was made on is gone.

    python3 -B ear_hand_patch.py --hand <first name_ears.tier.his.npz> --ears <piece changed .npz> --bound <piece as read out of the bound head .npz>
        --head <the builder's bound head.glb> --goesMore 13334,13333 (rows of that head's mesh that go as well) --frames f.json --key sal.film --out <folder>

Every array of the first hand file is kept as it was but: `co` at the points that moved (HIS units: (head metres - t) / s) and `tri` at the rows that changed.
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
H.update(co=co, tri=tri, goesMore=gm, goesMorePlacesHis=his(Q[HT[gm]]), movedPoints=mv.astype(np.int32), changedRows=ch.astype(np.int32), said=json.dumps(said)); out = os.path.join(arg['--out'], os.path.basename(arg['--hand'])); os.makedirs(arg['--out'], exist_ok=True); np.savez_compressed(out, **H)
said['file'] = dict(name=os.path.basename(out), bytes=os.path.getsize(out), sha256=hashlib.sha256(open(out, 'rb').read()).hexdigest()); json.dump(said, open(out[:-4] + '.json', 'w'), indent=1); print(json.dumps(said))
