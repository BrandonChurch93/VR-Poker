import sys, os
src = open('pipeline/heads/vince/export_head.py').read()
src = src[:src.rindex('main()')]
g = {'__name__': 'x', '__file__': os.path.abspath('pipeline/heads/vince/export_head.py')}
exec(compile(src, 'export_head.py', 'exec'), g)
np = g['np']; json = g['json']
H = g['reduce'](g['load'](), g['NAMES'], g['FILM'])
g['tuck'](H, g['NAMES'])
V = H['verts']; polys, hard = g['soft_and_hard'](H)
rest = g['odd_points'](V, polys, hard)
pre = json.load(open('pipeline/heads/vince/presets.json'))
out = {}
for nm, mix in list(pre['faces'].items()) + list(pre['more'].items()):
    d = np.zeros_like(V)
    for k, w in mix.items(): d = d + w * H['shapes'][k]
    now = g['odd_points'](V + d, polys, hard)
    rows = []
    for n, (f, dep) in now.items():
        new = f & ~rest[n][0]
        for i in hard[n][new]:
            rows.append([n, int(i)] + [round(float(x) * 1000, 1) for x in (V + d)[i]] + [round(float(dep[list(hard[n]).index(i)]) * 1000, 2)])
    out[nm] = rows
    print(nm, len(rows))
    # which single shapes of the mix, alone at their weight, give the same points
    for k, w in mix.items():
        one = g['odd_points'](V + w * H['shapes'][k], polys, hard)
        c = sum(int((f & ~rest[n][0]).sum()) for n, (f, _) in one.items())
        if c: print('   alone at', w, k, c)
json.dump(out, open('/tmp/vh/facedbg.json', 'w'))
np.savez('/tmp/vh/facedbg_H.npz', verts=V, part=H['part'].astype(str), polys=np.array([list(p) + [-1] * (4 - len(p)) for p in H['polys']]))
