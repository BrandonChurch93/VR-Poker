# gap_steps.py: the tiers' gap in rim over cuff (rough less film) at frame 833 by line, down the steps read: as it stands; matte (the colour picture
# under the lamps, sheen, shine, bend and shade picture off); unlit (the colour picture drawn with no lamp, strength 0.5); plain (one plain material).
# From t_matte.txt, t_unlit.txt, t_fit_tab.txt. What each step holds is the fall of the gap from the step before; means over the four lines.
import re
def gaps(f, still):
    R = {}
    for l in open('/tmp/wp/hemr/' + f).read().splitlines()[1:]:
        p = [x.strip() for x in l.split('|')]
        if p[0] == still and p[1] in ('rough', 'film'): R[p[1]] = [float(v) for v in p[2].split(',')]
    return [a - b for a, b in zip(R['rough'], R['film'])], R
S = [('as it stands', 't_matte.txt', 'as_it_stands'), ('shine off', 't_matte.txt', 'shine'), ('matte', 't_matte.txt', 'matte'), ('unlit', 't_unlit.txt', 'unlit_0p5'), ('plain', 't_fit_tab.txt', 'plain')]
G = {}
print('step | rim rough | rim film | gap by line | mean')
for n, f, s in S:
    g, R = gaps(f, s); G[n] = g; print('%s | %s | %s | %s | %.3f' % (n, ', '.join('%.3f' % v for v in R['rough']), ', '.join('%.3f' % v for v in R['film']), ', '.join('%+.3f' % v for v in g), sum(g) / 4))
for a, b, w in [('as it stands', 'matte', 'sheen, shine, bend and the shade picture together'), ('matte', 'unlit', 'the lamps on the colour picture'), ('unlit', 'plain', 'the colour picture as drawn with no lamp')]:
    d = [x - y for x, y in zip(G[a], G[b])]; print('%s hold: %s; mean %.3f' % (w, ', '.join('%+.3f' % v for v in d), sum(d) / 4))
