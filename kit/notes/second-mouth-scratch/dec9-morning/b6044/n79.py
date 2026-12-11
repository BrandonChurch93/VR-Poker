#!/usr/bin/env python3
"""SCRATCH n79.py: see n79.words.txt. Reads the base's rough file; writes nothing. No bar."""
import sys, re, numpy as np; sys.path.insert(0, '/tmp/t2d/gl'); import glbio
g, b = glbio.load('/tmp/s113/base.rough.glb'); D = glbio.read_draw(g, b, 'teeth_upper'); names = D['names']
P = D['attrs']['POSITION'].astype(float).reshape(-1, 3); N = D['attrs']['NORMAL'].astype(float).reshape(-1, 3); C = D['attrs'].get('COLOR_0')
src = open('/tmp/l41/mouthpage.ts').read(); W = {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+)', re.search(r'LAUGH_PEAK: Record<string, number> = \{([^}]*)\}', src).group(1))}
T = [t.reshape(-1, 3) for t in D['targets']]; TN = D.get('targetNormals')
Pp = P + sum(v * T[names.index(k)] for k, v in W.items() if k in names); Np = N.copy()
if TN is not None:
    for k, v in W.items():
        if k in names and TN[names.index(k)] is not None: Np = Np + v * np.asarray(TN[names.index(k)]).reshape(-1, 3)
Np /= np.maximum(np.linalg.norm(Np, axis=1), 1e-9)[:, None]
print('teeth_upper: points %d; shapes of the peak in the draw: %s; shape normals in the file: %s; COLOR_0: %s' % (len(P), [k for k in W if k in names], TN is not None and any(t is not None for t in TN), None if C is None else np.asarray(C).shape))
lum = None
if C is not None:
    c = np.asarray(C).astype(float).reshape(len(P), -1)[:, :3]; c = c / (65535.0 if c.max() > 255 else 255.0 if c.max() > 1.5 else 1.0); lum = .2126 * c[:, 0] + .7152 * c[:, 1] + .0722 * c[:, 2]
front = np.abs(Pp[:, 0]) < .012; y = Pp[:, 1] * 1000; y0 = np.percentile(y[front], 1); h = y - y0
print('the middle 24 mm of the row (|x| < 12 mm), %d points; biting edge at y %.2f mm; front part n.z over 0.3 alone:' % (int(front.sum()), y0))
for a, bb in ((0, 2), (2, 4), (4, 6), (6, 8), (8, 10), (10, 12), (12, 16), (16, 30)):
    m = front & (h >= a) & (h < bb) & (Np[:, 2] > .3)
    if m.sum(): print('  %2d to %2d mm over the edge: %4d points; colour %.3f; normal up %.3f, front %.3f; z %.2f mm' % (a, bb, int(m.sum()), -1 if lum is None else lum[m].mean(), Np[m, 1].mean(), Np[m, 2].mean(), Pp[m, 2].mean() * 1000))
