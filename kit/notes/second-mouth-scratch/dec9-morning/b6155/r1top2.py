#!/usr/bin/env python3
"""SCRATCH r1top2.py: see r1top2.words.txt. The check of r1top.py built again: the file's colour of each upper-teeth point against the fit's own chain
(gain over the palest texel, brought down, teethLift, teethTopShade, teethEndsShade). Reads the film, the piece, the fit and the record; writes nothing."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
g, bn = glbio.load('/tmp/s113/base.film.glb'); U = glbio.read_draw(g, bn, 'teeth_upper'); P = U['attrs']['POSITION'].reshape(-1, 3).astype(float); FC = np.asarray(U['attrs']['COLOR_0'], float)[:, :3]
fb = json.load(open('/tmp/l99/fit.base.json')); te = fb['teethEndsShade']['film']; tt = fb['teethTopShade']['film']; lift = float(fb['teethLift']['film']['1'])
rec = json.load(open('/tmp/l100/donnie.film.bcbb.json'))
def find(o, k):
    if isinstance(o, dict):
        if k in o: return o[k]
        for v in o.values():
            r = find(v, k)
            if r is not None: return r
texel = np.array(find(rec, 'texel')['linear'], float); down = np.array(find(rec, 'teethBroughtDownBy'), float)
z = np.load('/tmp/l100/piece.film.npz', allow_pickle=True); part = z['part']; col = z['col'].astype(float); m1 = part == 1; tooth = np.isin(part, (1, 2)); pv = z['v'][m1].astype(float); pc = col[m1]
mx = col[tooth].max(0); gain = down[2] * texel[2] / mx[2]; dg = max(mx[1] * gain / texel[1], 1.0); dr = max(mx[0] * gain / texel[0], 1.0)
print('THE RECORD of bcbbbe7c: texel.linear %s; teethBroughtDownBy %s; teethLift (upper) %s.' % (texel.tolist(), down.tolist(), lift))
print('THE GAIN from the blue channel: %.4f (the teeth\'s palest blue in the piece %.4f). ITS CHECK on the other two: brought down by %.4f (green; the record says %.4f) and %.4f (red; the record says %.4f).' % (gain, mx[2], dg, down[1], dr, down[0]))
xm = (P[:, 0] - (P[:, 0].min() + P[:, 0].max()) / 2) * 1000 / float(fb['scale'])
ends = np.where(xm < 0, np.interp(np.abs(xm), [q[0] for q in te['left']], [q[1] for q in te['left']]), np.interp(np.abs(xm), [q[0] for q in te['right']], [q[1] for q in te['right']]))
top = 1.0 - (1.0 - float(tt['gain'])) * np.clip((pv[:, 1] - float(tt['from'])) / (float(tt['to']) - float(tt['from'])), 0, 1)
c = np.clip(pc * gain / texel / down, 0, 1); lifted = 1.0 - (1.0 - c) ** lift
def count(nm, want):
    d = np.abs(FC - np.clip(want, 0, 1)).max(1)
    print('   %-44s within 0.02 on all three channels at %d of %d points; within 0.005 at %d; the greatest miss %.3f; the middle miss %.4f' % (nm, (d <= 0.02).sum(), len(d), (d <= 0.005).sum(), d.max(), np.median(d))); return d
print('THE CHECK, point by point, the file\'s colour against the chain:')
d = count('lift, top paint and ends paint:', lifted * (top * ends)[:, None])
count('lift and ends paint, the top paint left out:', lifted * ends[:, None]); count('lift and top paint, the ends paint left out:', lifted * top[:, None]); count('lift alone:', lifted)
bad = np.flatnonzero(d > 0.02)
if len(bad): print('   the points that miss by over 0.02: %d; their piece\'s height %.1f to %.1f mm; their place along the row %.1f to %.1f mm; top %.2f to %.2f; ends %.2f to %.2f' % (len(bad), pv[bad, 1].min(), pv[bad, 1].max(), xm[bad].min(), xm[bad].max(), top[bad].min(), top[bad].max(), ends[bad].min(), ends[bad].max()))
print('THE POINTS UNDER EACH PAINT: top paint under 1 at %d of %d; ends paint under 1 at %d; both at %d.' % ((top < 1).sum(), len(top), (ends < 1).sum(), ((top < 1) & (ends < 1)).sum()))
print('THE LIFTED COLOUR before the paints, mean of the three channels: least %.3f, a twentieth %.3f, middle %.3f, most %.3f.' % tuple(np.percentile(lifted.mean(1), [0, 5, 50, 100])))
