# Counts in the faces' owner's close cell (tests/faces.donnie-laugh-mouth.test.ts): 640x480 at 13.3 deg, 1.227 m,
# straight on in the head's frame, x -45..45 mm, y -135..-45 mm. usage: cell.py <glb> <name> [key=value ...]
import sys, math, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); import glbio
PXM = 480 / (2 * 1.227 * math.tan(13.3 * math.pi / 360)); STEP = 1 / PXM
x0, x1, y0, y1 = -0.045, 0.045, -0.135, -0.045
nx, ny = math.ceil((x1 - x0) / STEP), math.ceil((y1 - y0) / STEP)
glb = sys.argv[1]; W = {k: float(v) for k, v in (a.split('=') for a in sys.argv[3:])}
g, b = glbio.load(glb)
def deformed(node):
    D = glbio.read_draw(g, b, node); P = D['attrs']['POSITION'].astype(float).copy()
    for k, v in W.items():
        if k in D['names']: P += v * D['targets'][D['names'].index(k)]
    return D, P
layers = {}
D, P = deformed('head'); F = D['idx']
if '_PART' in D['attrs'] and np.round(D['attrs']['_PART'][:, 0]).max() >= 5 and (np.round(D['attrs']['_PART'][:, 0]) == 1).any():
    part = np.round(D['attrs']['_PART'][:, 0]).astype(int); part[part == 6] = 0; tp = part[F].min(1)
    for kind, ps in (('skin', (0, 6)), ('upper teeth', (1,)), ('lower teeth', (2,)), ('tongue', (3,)), ('gums', (4,)), ('hollow', (5,))):
        layers[kind] = (P, F[np.isin(tp, ps)])
else:
    layers['skin'] = (P, F)
    for kind, node in (('upper teeth', 'teeth_upper'), ('lower teeth', 'teeth_lower'), ('tongue', 'tongue')):
        if glbio.node_of(g, node)[1] is not None:
            d2, p2 = deformed(node); layers[kind] = (p2, d2['idx'])
def raster(P, F):
    z = np.full((ny, nx), -1e9)
    A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    keep = (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1)
    for a, b_, c, l, h in zip(A[keep], B[keep], C[keep], lo[keep], hi[keep]):
        i0, i1 = max(0, int((l[0] - x0) / STEP)), min(nx - 1, math.ceil((h[0] - x0) / STEP))
        j0, j1 = max(0, int((l[1] - y0) / STEP)), min(ny - 1, math.ceil((h[1] - y0) / STEP))
        den = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
        if abs(den) < 1e-12 or i1 < i0 or j1 < j0: continue
        px = x0 + (np.arange(i0, i1 + 1) + 0.5) * STEP; py = y0 + (np.arange(j0, j1 + 1) + 0.5) * STEP
        X, Y = np.meshgrid(px, py)
        w0 = ((b_[1] - c[1]) * (X - c[0]) + (c[0] - b_[0]) * (Y - c[1])) / den
        w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den
        w2 = 1 - w0 - w1; ok = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        zz = w0 * a[2] + w1 * b_[2] + w2 * c[2]
        sub = z[j0:j1 + 1, i0:i1 + 1]; np.maximum(sub, np.where(ok, zz, -1e9), out=sub)
    return z
Z = {k: raster(*v) for k, v in layers.items()}
kinds = list(Z); stack = np.stack([Z[k] for k in kinds]); near = stack.argmax(0); nearest = np.array(kinds)[near]; nearest[stack.max(0) < -1e8] = 'none'
xs = x0 + (np.arange(nx) + 0.5) * STEP
out = {'cell': f'{nx}x{ny} px of the 640x480 cell, {PXM/1000:.3f} px/mm'}
for k in kinds:
    m = nearest == k
    if k == 'skin': continue
    cols = m.sum(0); c = np.nonzero(cols)[0]
    out[k] = {'px': int(m.sum()), 'columns': int(len(c)), 'tallestColumnPx': int(cols.max()) if len(c) else 0,
              'xFromToMm': [round(float(xs[c[0]] * 1000), 1), round(float(xs[c[-1]] * 1000), 1)] if len(c) else None,
              'medianColumnPx': float(np.median(cols[c])) if len(c) else 0}
# the black between the upper lip and the upper teeth, as his row counts it: in the columns |x| <= 12 mm, from the
# top of the upper teeth where they are seen, upward, px where the skin does not stand 2 mm before the teeth
gaps = []; blacks = []
tu = nearest == 'upper teeth'
for ix in np.nonzero(np.abs(xs) <= 0.012)[0]:
    rows = np.nonzero(tu[:, ix])[0]
    if not len(rows): continue
    top = rows.max(); zref = Z['upper teeth'][top, ix]; gap = 0; black = 0
    for iy in range(top + 1, ny):
        if Z['skin'][iy, ix] >= zref + 0.002: break
        gap += 1; black += nearest[iy, ix] in ('hollow', 'none', 'skin')
    gaps.append(gap); blacks.append(black)
out['overTheUpperTeethMiddle24mm'] = {'columns': len(gaps), 'gapPxGreatest': max(gaps) if gaps else None, 'gapPxMedian': float(np.median(gaps)) if gaps else None,
                                      'ofItNotGumGreatest': max(blacks) if blacks else None, 'ofItNotGumMedian': float(np.median(blacks)) if blacks else None}
import json; print(sys.argv[2], json.dumps(out))
if '--map' in sys.argv[2]:
    ch = {'skin': '.', 'upper teeth': 'U', 'lower teeth': 'L', 'tongue': 'T', 'gums': 'g', 'hollow': '#', 'none': ' '}
    for iy in range(ny - 1, -1, -2): print(''.join(ch[nearest[iy, ix]] for ix in range(0, nx, 1)))
