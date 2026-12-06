"""What the fringe's own surface costs in triangles: Brandon's hair triangles inside the fringe window reduced by Blender's collapse to named counts.

  step 1 (python):  python3 -B fringe_reduce.py cut --out /tmp/x/fringe_his.npz [--win -56,58,56,100] [--zmin -40]
  step 2 (Blender): .tools/blender/blender -b --python fringe_reduce.py -- reduce --cut /tmp/x/fringe_his.npz --counts 250,500,1000,2000,4000 --out /tmp/x/fringe_low
  step 3 (python):  python3 -B fringe_reduce.py read --cut /tmp/x/fringe_his.npz --low /tmp/x/fringe_low --counts 250,500,1000,2000,4000 --rough rough.glb --json out.json

read: for each count, the distance from his fringe points (every one) to the reduced surface, and to the rough head's fringe rows as they stand: the nearest of
--samples points laid evenly by area on that surface (so a distance under the samples' own spacing, which is written, is not told from nought)."""
import sys, os, json, argparse
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser(); ap.add_argument('step'); ap.add_argument('--out'); ap.add_argument('--cut'); ap.add_argument('--low'); ap.add_argument('--counts', default='250,500,1000,2000,4000'); ap.add_argument('--rough'); ap.add_argument('--json')
ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--samples', type=int, default=400000)
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
a = ap.parse_args(argv); counts = [int(c) for c in a.counts.split(',')]; x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]
inwin = lambda mid: (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin)
area = lambda P, T: 0.5 * np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1)

if a.step == 'cut':
    F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); Ih = I[kept]
    P = (F['s'] * (np.load(a.his + '/P.npy').astype(float) @ np.array(F['R']).T) + np.array(F['t'])) * 1000; fr = Ih[inwin(P[Ih].mean(1))]; q, inv = np.unique(fr, return_inverse=True)
    np.savez(a.out, P=P[q], T=inv.reshape(fr.shape).astype(np.int32)); print('his fringe: points', len(q), 'triangles', len(fr), 'area mm2', round(float(area(P[q], inv.reshape(fr.shape)).sum()), 1))
elif a.step == 'reduce':
    import bpy
    Z = np.load(a.cut); P = Z['P']; T = Z['T']
    for c in counts:
        me = bpy.data.meshes.new('f'); me.from_pydata(P.tolist(), [], T.tolist()); me.update(); ob = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
        m = ob.modifiers.new('d', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = c / len(T); m.use_collapse_triangulate = True
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
        LP = np.array([v.co[:] for v in ev.vertices]); LT = np.array([t.vertices[:] for t in ev.loop_triangles], np.int32); np.savez(f'{a.out}.{c}.npz', P=LP, T=LT); print('asked', c, 'got', len(LT), 'points', len(LP))
        bpy.data.objects.remove(ob)
else:
    from scipy.spatial import cKDTree
    sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); import ear_glbio as g
    Z = np.load(a.cut); P = Z['P']; T = Z['T']; rng = np.random.default_rng(7)
    def lay(LP, LT):
        ar = area(LP, LT); k = rng.choice(len(LT), a.samples, p=ar / ar.sum()); u = rng.random((a.samples, 2)); f = u.sum(1) > 1; u[f] = 1 - u[f]
        return LP[LT[k, 0]] + u[:, :1] * (LP[LT[k, 1]] - LP[LT[k, 0]]) + u[:, 1:] * (LP[LT[k, 2]] - LP[LT[k, 0]]), float(ar.sum())
    def read(LP, LT):
        S, ar = lay(LP, LT); d = cKDTree(S).query(P)[0]
        return {'triangles': int(len(LT)), 'points': int(len(np.unique(LT))), 'areaMm2': round(ar, 1), 'samplesSpacingMm': round(float(np.sqrt(ar / a.samples)), 3), 'hisPointsToItMm_mean_p50_p95_most': [round(float(v), 3) for v in (d.mean(), np.median(d), np.percentile(d, 95), d.max())],
                'hisPointsOver_0p4mm_percent': round(float((d > 0.4).mean() * 100), 1), 'hisPointsOver_1mm_percent': round(float((d > 1.0).mean() * 100), 1)}
    out = {'his': {'points': int(len(P)), 'triangles': int(len(T)), 'areaMm2': round(float(area(P, T).sum()), 1)}, 'window': a.win, 'reduced': {}}
    for c in counts: Lz = np.load(f'{a.low}.{c}.npz'); out['reduced'][str(c)] = read(Lz['P'], Lz['T'])
    if a.rough:
        M = g.read_mesh(*g.load(a.rough), 'head'); RP = M['P'].astype(float) * 1000; RT = M['T']; part = M['part'].ravel(); hair = (part[RT] == 6).all(1); fr = hair & inwin(RP[RT].mean(1))
        out['roughAsItStands'] = read(RP, RT[fr]); out['roughAsItStands']['allHairRows'] = read(RP, RT[hair]); out['roughRows'] = {'head': int(len(RT)), 'hair': int(hair.sum()), 'fringe': int(fr.sum())}
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
