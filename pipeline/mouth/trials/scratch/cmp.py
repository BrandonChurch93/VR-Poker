import sys, json, numpy as np
sys.path.insert(0, '.')
import glbio
a, b = sys.argv[1:3]
ga, ba = glbio.load(a); gb, bb = glbio.load(b)
da = glbio.read_draw(ga, ba, 'head'); db = glbio.read_draw(gb, bb, 'head')
pa, pb = da['attrs']['POSITION'], db['attrs']['POSITION']
print('points', len(pa), len(pb), 'tris', len(da['idx']), len(db['idx']), 'idx same', da['idx'].shape == db['idx'].shape and bool((da['idx'] == db['idx']).all()))
if pa.shape == pb.shape:
    d = np.linalg.norm(pa - pb, axis=1); w = np.where(d > 1e-7)[0]
    print(' rest: points differing', len(w), 'largest mm', round(float(d.max()) * 1000, 3), 'where (mm) x', np.round(pa[w, 0].min() * 1000, 1) if len(w) else None, np.round(pa[w, 0].max() * 1000, 1) if len(w) else None, 'y', np.round(pa[w, 1].min() * 1000, 1) if len(w) else None, np.round(pa[w, 1].max() * 1000, 1) if len(w) else None, 'z', np.round(pa[w, 2].min() * 1000, 1) if len(w) else None, np.round(pa[w, 2].max() * 1000, 1) if len(w) else None)
    tot = 0; worst = 0; names = []
    for n, ta, tb in zip(da['names'], da['targets'], db['targets']):
        dd = np.linalg.norm(ta - tb, axis=1); k = int((dd > 1e-7).sum()); tot += k; worst = max(worst, float(dd.max()))
        if k: names.append((n, k, round(float(dd.max()) * 1000, 3)))
    print(' shapes: differing point-shapes', tot, 'largest mm', round(worst * 1000, 3), names[:12])
    for k in da['attrs']:
        if k != 'POSITION' and da['attrs'][k].shape == db['attrs'][k].shape:
            print(' ', k, 'differing', int((np.abs(da['attrs'][k] - db['attrs'][k]).max(axis=1) > 1e-6).sum()))
na = {n.get('name'): n for n in ga['nodes']}; nb = {n.get('name'): n for n in gb['nodes']}
print(' nodes', sorted(na) == sorted(nb), [k for k in na if k in nb and json.dumps(na[k], sort_keys=True) != json.dumps(nb[k], sort_keys=True)])
