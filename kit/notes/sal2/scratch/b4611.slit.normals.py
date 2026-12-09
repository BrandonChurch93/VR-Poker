# SCRATCH B4454: the collar wings' stored normals against the faces' own, in the body files (a read of the file).
import json, struct, sys, numpy as np
exec(open('/tmp/k/thirteen/fold/clip.py').read().split("def clip(")[0])
def mesh(p, name):
    j, bn = glb(p)
    for m in j['meshes']:
        if m['name'] == name or any(n.get('name') == name and n.get('mesh') == j['meshes'].index(m) for n in j['nodes']):
            out = []
            for pr in m['primitives']:
                a = pr['attributes']; out.append((acc(j, bn, a['POSITION']).astype(float), acc(j, bn, a['NORMAL']).astype(float), acc(j, bn, pr['indices']).astype(int).reshape(-1, 3), acc(j, bn, a['COLOR_0']).astype(float) if 'COLOR_0' in a else None, list(a)))
            return out
for tier, name in (('rough', 'sal_body'), ('film', 'sal_shirt')):
    for P, N, I, C, attrs in mesh(f'public/assets/men/sal-body.{tier}.glb', name):
        n = len(P); par = np.arange(n)
        def find(a):
            while par[a] != a: par[a] = par[par[a]]; a = par[a]
            return a
        def join(a, b):
            a, b = find(a), find(b)
            if a != b: par[b] = a
        at = {}
        for i in range(n):
            k = tuple(np.round(P[i] * 20000).astype(int)); w = at.get(k)
            if w is None: at[k] = i
            else: join(w, i)
        for t in I: join(t[0], t[1]); join(t[0], t[2])
        root = np.array([find(i) for i in range(n)])
        wr = []
        for r in np.unique(root):
            q = P[root == r]
            if len(q) > 200 and abs(q[:, 1].min() - 0.939) < 0.004 and abs(q[:, 1].max() - 1.078) < 0.004 and q[:, 0].max() - q[:, 0].min() < 0.13: wr.append(r)
        isw = np.isin(root, wr); T = I[isw[I[:, 0]]]
        fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(fn, axis=1) / 2; fn = fn / np.maximum(1e-12, np.linalg.norm(fn, axis=1))[:, None]
        Nn = N / np.maximum(1e-12, np.linalg.norm(N, axis=1))[:, None]
        dots = np.stack([(Nn[T[:, k]] * fn).sum(1) for k in range(3)], 1)
        ang = np.degrees(np.arccos(np.clip(dots, -1, 1)))
        bad = (ang > 90).any(1); allbad = (ang > 90).all(1)
        print(f'{tier} {name}: {n} points, {len(I)} triangles, attributes {attrs}; wing islands {len(wr)}, {int(isw.sum())} points, {len(T)} triangles')
        print(f'   triangles with a corner whose stored normal is over 90 deg from the face\'s own: {int(bad.sum())} of {len(T)} ({area[bad].sum() / area.sum() * 100:.1f}% of the wings\' area); with all three corners over 90: {int(allbad.sum())}')
        for lab, sel in (('over 90 at a corner', bad), ('the rest', ~bad)):
            if not sel.any(): continue
            c = P[T[sel]].mean(1)
            print(f'   {lab}: centres x {c[:,0].min():.3f} to {c[:,0].max():.3f}, y {c[:,1].min():.3f} to {c[:,1].max():.3f}, z {c[:,2].min():.3f} to {c[:,2].max():.3f}; face normal mean {fn[sel].mean(0).round(2)}; stored normal mean {Nn[T[sel]].reshape(-1,3).mean(0).round(2)}; worst corner angle middle {np.median(ang[sel].max(1)):.0f} deg')
        # the band the dark px lie in: file y 1.050 to 1.061, z over 0.165, |x| under 0.055
        c = P[T].mean(1); band = (c[:, 1] > 1.050) & (c[:, 1] < 1.061) & (c[:, 2] > 0.165) & (np.abs(c[:, 0]) < 0.055)
        print(f'   in the band of the dark px (y 1.050 to 1.061, z over 0.165, |x| under 0.055): {int(band.sum())} triangles, {int((band & bad).sum())} with a corner over 90 deg; face normal mean {fn[band].mean(0).round(2) if band.any() else None}; stored normal mean {Nn[T[band]].reshape(-1,3).mean(0).round(2) if band.any() else None}')
        # points that carry two triangles whose faces are over 90 deg apart (one normal for two leaves)
        from collections import defaultdict
        vf = defaultdict(list)
        for ti, t in enumerate(T):
            for k in t: vf[k].append(ti)
        two = sum(1 for k, ts in vf.items() if len(ts) > 1 and (fn[ts] @ fn[ts].T).min() < 0)
        print(f'   wing points that carry faces over 90 deg apart from each other (one stored normal for two leaves): {two} of {len(vf)}')
