"""The pieces as handed to a head's builder whose route takes a piece in HIS file's frame and units (fit_head.py --piece: an npz with co, no, tri, uv).

    python3 -B ear_hand.py --name vince --tier film --work <folder> --ears <name>_ears.<tier>.npz --head <head.glb> --frames frames.json --key vince.film --out <folder>

Writes <name>_ears.<tier>.his.npz: co (HIS units: (head metres - t) / s, no turn), no, tri, uv (0..1 in the piece's own tile, v down; tilePx), side (0 his left,
1 his right), weld (for each point the head mesh's point it must stand on, by number in the head file named, -1 none), weldPlaceHis (that head point's place in
his units, so it can be found again by place after a rebuild), goes (the head mesh's triangles that go, by number), goesPlacesHis (their corners' places),
stays (triangles of the cut that the reduced piece does not cover: left in the head), weldToHis (1: the head point of `weld` and every head point at its
place must MOVE to this point's co, which is on his surface, and take its normal), said.
"""
import sys, os, json, hashlib, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); fr = json.load(open(arg['--frames']))[arg['--key']]; s = fr['s']; R = np.array(fr['R']); t = np.array(fr['t']); assert np.allclose(R, np.eye(3))
E = np.load(arg['--ears']); J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head'); Q = M['P'].astype(np.float64); HT = M['T']; W = arg['--work']; tier = arg['--tier']
his = lambda p: (np.asarray(p, np.float64) - t) / s
goes = np.concatenate([np.load('%s/ear_cut.%s.%s.npz' % (W, tier, n))['goes'] for n in ('hisLeft', 'hisRight')]); st = [np.load('%s/ear_low.%s.%s.npz' % (W, tier, n)) for n in ('hisLeft', 'hisRight')]
stays = np.concatenate([x['stays'] if 'stays' in x.files else np.zeros(0, np.int64) for x in st]); goes = np.setdiff1d(goes, stays); goes = np.union1d(goes, np.concatenate([x['goesMore'] if 'goesMore' in x.files else np.zeros(0, np.int64) for x in st]).astype(np.int64)); w = E['weld'].astype(np.int64); wp = np.full((len(w), 3), np.nan); wp[w >= 0] = his(Q[w[w >= 0]])
said = dict(tool='ear_hand.py', name=arg['--name'], tier=tier, headFile=dict(name=os.path.basename(arg['--head']), bytes=os.path.getsize(arg['--head']), sha256=hashlib.sha256(open(arg['--head'], 'rb').read()).hexdigest(), headMeshPoints=int(len(Q)), headMeshTriangles=int(len(HT))),
            frame=dict(headMetres='his x s + t, no turn', s=s, t=t.tolist()), tilePx=json.loads(str(E['said']))['tilePx'], points=int(len(w)), triangles=int(len(E['tri'])), pointsThatMustStandOnAHeadPoint=int((w >= 0).sum()), headPointsTheyStandOn=int(len(np.unique(w[w >= 0]))),
            headTrianglesThatGo=int(len(goes)), headPointsUsedOnlyByThem=int(len(np.setdiff1d(np.unique(HT[goes]), np.unique(np.delete(HT, goes, 0))))), trianglesOfTheCutLeftIn=int(len(stays)))
out = os.path.join(arg['--out'], '%s_ears.%s.his.npz' % (arg['--name'], tier))
np.savez_compressed(out, co=his(E['co']), no=E['no'].astype(np.float64), tri=E['tri'].astype(np.int32), uv=E['uv'].astype(np.float64), side=E['side'], weld=w.astype(np.int32), weldPlaceHis=wp, goes=goes.astype(np.int32), goesPlacesHis=his(Q[HT[goes]]), stays=stays.astype(np.int32), weldToHis=(E['weldToHis'] if 'weldToHis' in E.files else np.zeros(len(w), bool)), said=json.dumps(said))
said['file'] = dict(name=os.path.basename(out), bytes=os.path.getsize(out), sha256=hashlib.sha256(open(out, 'rb').read()).hexdigest()); json.dump(said, open(out[:-4] + '.json', 'w'), indent=1); print(json.dumps(said))
