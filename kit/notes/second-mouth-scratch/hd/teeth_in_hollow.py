# teeth_in_hollow.py <glb>: at the laugh's peak (shapes of /tmp/hd/shapes.json), the upper teeth's points against the hollow's wall (part 5 of the head's draw).
# For each upper tooth point: the hollow's points within 5 mm of it in y and z on its own side; told by bands of the tooth point's |x|:
# how many tooth points stand farther from the middle line than every such hollow point (outside the wall), and by how many mm at the median.
import sys, json, numpy as np
sys.path.insert(0, '/tmp/scr/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); h = glbio.read_draw(g, b, 'head'); u = glbio.read_draw(g, b, 'teeth_upper')
sh = json.load(open('/tmp/hd/shapes.json')); sh = sh.get('laugh', sh)
P = h['attrs']['POSITION'].astype(float).copy(); used = 0
for nm, t in zip(h['names'], h['targets']):
    w = float(sh.get(nm, 0) or 0)
    if w: P += w * t; used += 1
T = u['attrs']['POSITION'].astype(float).copy()
for nm, t in zip(u['names'], u['targets']):
    w = float(sh.get(nm, 0) or 0)
    if w: T += w * t
part = h['attrs']['_PART'][:, 0].astype(int) if h['attrs']['_PART'].ndim > 1 else h['attrs']['_PART'].astype(int)
H = P[part == 5] * 1000; T = T * 1000; cx = np.median(T[:, 0])
print(f'{sys.argv[1].split("/")[-1]}: shapes used {used}; hollow points {len(H)}, upper teeth points {len(T)}, teeth x {T[:,0].min()-cx:.1f}..{T[:,0].max()-cx:.1f} mm about their middle, z {T[:,2].min():.1f}..{T[:,2].max():.1f}')
for lo, hi in ((0, 12), (12, 18), (18, 24), (24, 30), (30, 45)):
    out = []; n = 0
    for p in T:
        ax = abs(p[0] - cx)
        if not lo <= ax < hi: continue
        n += 1; s = np.sign(p[0] - cx) or 1
        near = H[(abs(H[:, 1] - p[1]) < 5) & (abs(H[:, 2] - p[2]) < 5) & ((H[:, 0] - cx) * s > 0)]
        if len(near) and ax > abs(near[:, 0] - cx).max(): out.append(ax - abs(near[:, 0] - cx).max())
    print(f'   |x| {lo}-{hi} mm: {n} tooth points, {len(out)} outside the wall' + (f', by {np.median(out):.1f} mm at the median' if out else ''))
