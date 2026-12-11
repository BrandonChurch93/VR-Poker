# edge_fall.py: the fall of the cuff's luma toward the hem's edge, the copies' eleven beside ours, from tables already printed
# (thr_place.py's t_thr_place.txt for the copies; hem_rows.py --rows for ours at frames 400, 833, 1500: "lu" = luma over the tool's cuff at
# steps of 0.005 W from the edge inward). Per cuff: lu at 0.000 to 0.050 W; how far in (W) the luma first stands at 1.00 and at 1.10 of the
# cuff (between steps, by a straight line); the most within 0.06 W and where. No picture is opened. A read; no bar is called MET on it.
import re, sys, numpy as np
def blocks(path):
    L = open(path).read().splitlines(); out = []
    for i, l in enumerate(L):
        if l.startswith('   lu '):
            j = i
            while not re.match(r'^\S', L[j]): j -= 1
            name = L[j].split(':')[0]; W = int(re.search(r'W (\d+)', L[j]).group(1)); out.append((name, W, np.array([float(v) for v in l.split()[1:]])))
    return out
def cross(lu, lvl):
    for k in range(1, 13):
        if lu[k] >= lvl:
            return 0.005 * (k - 1 + (lvl - lu[k - 1]) / (lu[k] - lu[k - 1])) if lu[k - 1] < lvl else 0.005 * (k - 1)
    return float('nan')
def row(name, W, lu):
    k = int(np.argmax(lu[:13])); a, b = cross(lu, 1.00), cross(lu, 1.10)
    return '%s | %d | %s | %.4f (%.1f px) | %.4f (%.1f px) | %.2f at %.3f W (%.1f px)' % (name, W, ' '.join('%.2f' % v for v in lu[:11]), a, a * W, b, b * W, lu[k], 0.005 * k, 0.005 * k * W), a, b, lu
print('cuff | W px | luma over the cuff at 0.000, 0.005 ... 0.050 W in from the edge | first at 1.00 of the cuff | first at 1.10 | the most within 0.06 W')
C = [row(*b) for b in blocks('/tmp/wp/thr2/t_thr_place.txt') if b[0].startswith('H')]   # the copies alone; that table's own rows of ours are left out
for r in C: print(r[0])
O = {}
for F in ('400', '833', '1500'):
    for name, W, lu in blocks('/tmp/wp/hemr/t_rows_%s.txt' % F):
        t = name.split()[1]; O.setdefault((F, t), []).append((W, lu))
print()
for (F, t), v in O.items():
    lu = np.mean([x[1] for x in v], axis=0); r = row('ours %s %s right, mean of %d lines' % (t, F, len(v)), v[0][0], lu); print(r[0]); O[(F, t)] = r
print()
ca = np.array([r[1] for r in C]); cb = np.array([r[2] for r in C]); cl = np.array([r[3][:11] for r in C])
print('the copies\' %d: first at 1.00 from %.4f to %.4f W in; first at 1.10 from %.4f to %.4f W (reached by %d of %d within 0.06 W)' % (len(C), np.nanmin(ca), np.nanmax(ca), np.nanmin(cb), np.nanmax(cb), int(np.sum(~np.isnan(cb))), len(C)))
print('the copies\' luma by step, least to most: ' + ' | '.join('%.2f to %.2f' % (cl[:, k].min(), cl[:, k].max()) for k in range(11)))
for (F, t), r in O.items():
    under = [k for k in range(11) if r[3][k] < cl[:, k].min()]
    print('ours %s %s: first at 1.00 at %.4f W, at 1.10 at %.4f W; under the copies\' least at steps %s (0.005 W each); by %s' % (t, F, r[1], r[2], ', '.join('%d' % k for k in under), ', '.join('%.2f' % (cl[:, k].min() - r[3][k]) for k in under)))
