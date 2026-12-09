import sys, numpy as np
sys.path.insert(0, '/tmp/vh/ulr'); import second_form_sum as F
D = F.D; nf = len(D['film']['pts']); nr = len(D['rough']['pts']); R = D['rough']; Fm = D['film']
wf = np.isin(Fm['pts'], [6027, 6028, 6029, 6042, 6043, 5838]); mid = F.touching('film', [(x, y) for x in range(641, 645) for y in range(357, 364)]) & ~wf; wr = np.isin(R['pts'], [1838, 1889])
print('film: white', int(wf.sum()), 'middle', int(mid.sum()), Fm['pts'][mid].tolist(), [(round(float(a), 1), round(float(b), 1)) for a, b in zip(Fm['px'][mid], Fm['py'][mid])])
t = lambda c: (255 - c) / 51
print('ONE colour on the set less the 6 film points and the 2 rough points:')
for c in (217, 204, 198, 191, 188, 185, 182, 179, 172):
    tf = np.full(nf, t(c)); tf[wf] = 0; tr = np.full(nr, t(c)); tr[wr] = 0; o = F.read(tf, tr); print('  (255,%d,%d)' % (c, c), '|', F.line('film', o['film']), '||', F.line('rough', o['rough']))
print('TWO colours on film: the base on the set less the 6, the 9 middle points at a second colour; rough at the base less the 2:')
for c in (210, 204, 198):
    for cm in (191, 185, 179, 172, 166, 160, 153):
        tf = np.full(nf, t(c)); tf[mid] = t(cm); tf[wf] = 0; tr = np.full(nr, t(c)); tr[wr] = 0; o = F.read(tf, tr); print('  base %d middle %d' % (c, cm), '|', F.line('film', o['film']), '||', F.line('rough', o['rough']))
