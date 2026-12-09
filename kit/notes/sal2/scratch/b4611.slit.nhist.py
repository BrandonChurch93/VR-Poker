# SCRATCH B4454: through the history of the rough body file, the wings' triangles with a corner whose stored normal is over 90 deg from the face.
import subprocess, sys, json, struct, numpy as np
exec(open('/tmp/k/thirteen/fold/clip.py').read().split("def clip(")[0])
def count(p, name='sal_body'):
    j, bn = glb(p)
    ms = [m for m in j['meshes'] if m['name'] == name]
    if not ms: return 'no mesh ' + name
    pr = ms[0]['primitives'][0]; a = pr['attributes']
    P = acc(j, bn, a['POSITION']).astype(float); N = acc(j, bn, a['NORMAL']).astype(float); I = acc(j, bn, pr['indices']).astype(int).reshape(-1, 3)
    n = len(P); par = list(range(n))
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    at = {}
    for i in range(n):
        k = tuple(np.round(P[i] * 20000).astype(int)); w = at.get(k)
        if w is None: at[k] = i
        else:
            ra, rb = find(w), find(i)
            if ra != rb: par[rb] = ra
    for t in I:
        for b in (t[1], t[2]):
            ra, rb = find(t[0]), find(b)
            if ra != rb: par[rb] = ra
    root = np.array([find(i) for i in range(n)]); wr = []
    for r in np.unique(root):
        q = P[root == r]
        if len(q) > 200 and abs(q[:, 1].min() - 0.939) < 0.004 and abs(q[:, 1].max() - 1.078) < 0.004 and q[:, 0].max() - q[:, 0].min() < 0.13: wr.append(r)
    if not wr: 
        return f'{n} points; no wing islands by the finder'
    isw = np.isin(root, wr); T = I[isw[I[:, 0]]]
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fn /= np.maximum(1e-12, np.linalg.norm(fn, axis=1))[:, None]
    Nn = N / np.maximum(1e-12, np.linalg.norm(N, axis=1))[:, None]
    bad = np.stack([(Nn[T[:, k]] * fn).sum(1) < 0 for k in range(3)], 1).any(1)
    return f'{n} points; wing islands {len(wr)}, {int(isw.sum())} points, {len(T)} triangles, {int(bad.sum())} with a corner over 90 deg'
path = 'public/assets/men/sal-body.rough.glb'
log = subprocess.run(['git', 'log', '--follow', '--format=%h|%ad|%s', '--date=format:%m-%d %H:%M', '--', path], capture_output=True, text=True).stdout.strip().split('\n')
last = None
for line in reversed(log):
    h, ad, s = line.split('|', 2)
    blob = subprocess.run(['git', 'show', f'{h}:{path}'], capture_output=True).stdout
    if not blob: continue
    open('/tmp/k/thirteen/slit/tmp.glb', 'wb').write(blob)
    try: sig = count('/tmp/k/thirteen/slit/tmp.glb')
    except Exception as e: sig = 'read failed: ' + str(e)[:60]
    if sig != last: print(h, ad, '|', sig, '|', s[:100]); last = sig
import os; os.remove('/tmp/k/thirteen/slit/tmp.glb')
