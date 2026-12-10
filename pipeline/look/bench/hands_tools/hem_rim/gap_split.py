# gap_split.py: from t_fit_tab.txt: with one plain material on both tiers the film's cuff reads brighter than the rough's by one factor (shape, lights
# and shadows alone). That factor is taken out of the film's own luma as it stands, and what is left of the tiers' gap is split between the body and the rim.
import re
R = {}
for l in open('/tmp/wp/hemr/t_fit_tab.txt').read().splitlines()[1:]:
    p = [x.strip() for x in l.split('|')]
    if p[1] in ('rough', 'film'): R[(p[0], p[1])] = {'cuff': [float(v) for v in p[5].split(',')], 'rim': [float(v) for v in p[6].split(',')]}
f1 = lambda v: ', '.join('%.1f' % x for x in v); f3 = lambda v: ', '.join('%+.3f' % x for x in v)
fb = [b / a for a, b in zip(R[('plain', 'rough')]['cuff'], R[('plain', 'film')]['cuff'])]; fr = [b / a for a, b in zip(R[('plain', 'rough')]['rim'], R[('plain', 'film')]['rim'])]
print('plain: film over rough, the cuff: %s; the rim: %s' % (', '.join('%.3f' % x for x in fb), ', '.join('%.3f' % x for x in fr)))
A, B = R[('as_it_stands', 'rough')], R[('as_it_stands', 'film')]
eb = [a * f for a, f in zip(A['cuff'], fb)]; er = [a * f for a, f in zip(A['rim'], fr)]
print('film as it stands, the cuff: %s; rough times the factor: %s; film over that by: %s (%s in 100)' % (f1(B['cuff']), f1(eb), ', '.join('%+.1f' % (b - e) for b, e in zip(B['cuff'], eb)), ', '.join('%+.1f' % (100 * (b - e) / e) for b, e in zip(B['cuff'], eb))))
print('film as it stands, the rim: %s; rough times the factor: %s; film over that by: %s (%s in 100)' % (f1(B['rim']), f1(er), ', '.join('%+.1f' % (b - e) for b, e in zip(B['rim'], er)), ', '.join('%+.1f' % (100 * (b - e) / e) for b, e in zip(B['rim'], er))))
gap = [a['r'] for a in []]
g = [ar / ac - br / bc for ar, ac, br, bc in zip(A['rim'], A['cuff'], B['rim'], B['cuff'])]
gb = [ar / ac - ar * f2 / bc for ar, ac, bc, f2 in zip(A['rim'], A['cuff'], B['cuff'], fr)]   # the gap if the film's rim were the rough's times the factor: the body's part
print('the gap by own luma: %s; the part the body holds (the film\'s rim put at rough times the factor): %s; the part the rim holds: %s' % (f3(g), f3(gb), f3([x - y for x, y in zip(g, gb)])))
print('the rim\'s part of the gap, in 100: %s' % ', '.join('%.0f' % (100 * (x - y) / x) for x, y in zip(g, gb)))
