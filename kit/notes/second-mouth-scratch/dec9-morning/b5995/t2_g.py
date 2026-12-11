#!/usr/bin/env python3
"""SCRATCH t2_g.py <glbio dir> <base rough glb> <closed part's glb> <far_keep dir> <trial rough glb> <base spoken record.json> [<base spoken still> <trial spoken still>]
B5995 (4c), the bar added to (a) to (f) for the ONE make, in this tool's own terms. Nothing is written. It runs t2_far.py's own code from
beside this file with no point named.
THE BAR (g): "at the spoken frame, close, no px on skin outside the mouth differs from the base's still."
 In the tool's terms: the base's rough is laid at the spoken still's own eye (its record), over the sheet's box of that frame (642,443 to
 962,661), at 64 places a px (8 x 8). A px is ON SKIN when skin is the nearest triangle that faces the eye at every one of its 64 places on
 the base. A px is ON THE RIM when skin is nearest at some of its places and not at others. The two stills (1600 by 900, drawn the same way
 as the rough part's) are laid px by px; a px differs when any of its numbers differs.
 (g) is MET when 0 px that differ are ON SKIN. Printed beside, no bar: the px that differ ON THE RIM, the px that differ where no place is
 skin, and the px that differ outside the box (bar (e) holds those).
BY FILES, before any still (no bar, the reckoning): the trial's file laid the same way (the trial's rest points less the base's, carried into
the frame; the shapes' steps are printed as the same or not): px touched where skin is nearest on the base and something that is not skin is
nearest in the trial (A), where a triangle that is not skin is nearest on the base and skin in the trial (B); and the far class by my rule
at ticks 40, 71, 100, 125 in the box about point 6714, with how many of the row's own class px are left."""
import sys, os, io, json, contextlib, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); trial = sys.argv[5]; rec = sys.argv[6]; stills = sys.argv[7:9]
src = open(os.path.join(here, 't2_far.py')).read().replace("points = [int(v) for v in sys.argv[5].split(',')]", "points = []")
sys.argv = sys.argv[:5] + ['', rec]; ns = {'__name__': 'far'}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 't2_far.py', 'exec'), ns)
P0, T, kind, nearest, D, FAR, NEAR, farclass, farbox, glbio = (ns[k] for k in ('P0', 'T', 'kind', 'nearest', 'D', 'FAR', 'NEAR', 'farclass', 'farbox', 'glbio'))
g2, b2 = glbio.load(trial); D1 = glbio.read_draw(g2, b2, 'head'); P1 = D1['attrs']['POSITION'].astype(float); T1 = D1['idx'].reshape(-1, 3).astype(int); dP = P1 - P0; mv = np.flatnonzero(np.abs(dP).max(1) > 1e-9)
same = len(D1['targets']) == len(D['targets']) and all(np.array_equal(a, b) for a, b in zip(D1['targets'], D['targets']))
print('trial against the base: points that differ at rest: %s; by (mm) %s; the triangles\' lists the same: %s; the shapes\' steps the same: %s' % (mv.tolist(), ' '.join('%.2f %.2f %.2f' % tuple(dP[i] * 1000) for i in mv), bool(T1.shape == T.shape and (T1 == T).all()), same))
G = 8; allk = np.zeros(len(T), int); skin = kind == 2; N = NEAR[0]; box = (642, 443, 962, 661); h, w = box[3] - box[1] + 1, box[2] - box[0] + 1
def lay(Wd): return nearest(N['px'](Wd), T, allk, box, N['sign'], G)[0][1]
def px_any(m): return m.reshape(h, G, w, G).any(axis=(1, 3))
o0 = lay(N['W']); o1 = lay(N['W'] + dP @ N['M'].T); s0 = (o0 >= 0) & skin[np.clip(o0, 0, None)]; s1 = (o1 >= 0) & skin[np.clip(o1, 0, None)]
A = px_any(s0 & (o1 >= 0) & ~s1); B = px_any((o0 >= 0) & ~s0 & s1); allskin = s0.reshape(h, G, w, G).all(axis=(1, 3)); anyskin = px_any(s0)
print('near, the spoken eye (%s), by files, the box %d,%d to %d,%d at 64 places a px: A (skin on the base, not skin in the trial) %d px, %d places; B (not skin on the base, skin in the trial) %d px' % (N['name'], *box, int(A.sum()), int((s0 & (o1 >= 0) & ~s1).sum()), int(B.sum())))
for nm, m in (('A', A), ('B', B)):
    ys, xs = np.nonzero(m); print('   %s px: %s' % (nm, ' '.join('%d,%d' % (x + box[0], y + box[1]) for y, x in zip(ys, xs)) or 'none'))
for t, F in FAR.items():
    fb = farbox(F, 6714); f0 = farclass(F, F['W'], fb); f1 = farclass(F, F['W'] + dP @ F['M'].T, fb)
    print('far tick %d, by files: class px in the box: base %d, trial %d (new against the base %d); of the row\'s own %d class px my rule finds on the base %d, on the trial %d' % (t, len(f0), len(f1), len(f1 - f0), len(F['rows']), len(set(F['rows']) & f0), len(set(F['rows']) & f1)))
if len(stills) == 2:
    from PIL import Image
    a = np.asarray(Image.open(stills[0]).convert('RGBA')).astype(int); b = np.asarray(Image.open(stills[1]).convert('RGBA')).astype(int); d = (a != b).any(2); ys, xs = np.nonzero(d)
    inb = (xs >= box[0]) & (xs <= box[2]) & (ys >= box[1]) & (ys <= box[3]); on = rim = no = 0; said = []
    for x, y in zip(xs[inb], ys[inb]):
        c = 'ON SKIN' if allskin[y - box[1], x - box[0]] else ('rim' if anyskin[y - box[1], x - box[0]] else 'no skin'); on += c == 'ON SKIN'; rim += c == 'rim'; no += c == 'no skin'
        said.append('%d,%d %s (largest step %d)' % (x, y, c, int(np.abs(a[y, x] - b[y, x]).max())))
    print('the stills %s px: px that differ %d; in the box %d: ON SKIN %d, on the rim %d, no skin %d; outside the box %d' % (a.shape[:2][::-1], int(d.sum()), int(inb.sum()), on, rim, no, int((~inb).sum())))
    print('   ' + '; '.join(said[:80])); print('BAR (g): %s (%d px that differ are ON SKIN)' % ('MET' if on == 0 and a.shape == b.shape else 'NOT MET', on))
