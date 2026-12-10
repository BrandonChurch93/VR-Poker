# prof_gap.py: from t_prof_tab.txt (the hem's profile px by px, four lines averaged, both tiers), film less rough px by px for each still
# (each over its own cuff), and for each still the widest and the mean gap over -12..-8 px (where the lit rim lies) and over -7..-1 px
# (the hem's foot). Then the unlit picture's rise: the px where each tier first reads 1.10 of its cuff coming from inside. A read.
import re, sys
import numpy as np
rows = {}
for l in open('/tmp/wp/hemr/t_prof_tab.txt'):
    p = [x.strip() for x in l.split('|')]
    if len(p) < 20: continue
    if p[0].startswith('px'): px = [int(v) for v in p[1:]]; continue
    m = re.match(r'(\w+), (rough|film), over its cuff', p[0])
    if m: rows[(m.group(1), m.group(2))] = np.array([float(v) for v in p[1:]])
px = np.array(px)
print('px from the edge | ' + ' | '.join('%+d' % v for v in px))
for s in ['as_it_stands', 'matte', 'unlit', 'plain']:
    d = rows[(s, 'film')] - rows[(s, 'rough')]
    print('%s, film less rough, over the cuff | %s' % (s, ' | '.join('%+.3f' % v for v in d)))
print()
for s in ['as_it_stands', 'matte', 'unlit', 'plain']:
    d = rows[(s, 'film')] - rows[(s, 'rough')]
    a = (px >= -12) & (px <= -8); b = (px >= -7) & (px <= -1)
    print('%s: film less rough, mean over -12..-8 px %+.3f (from %+.3f to %+.3f); mean over -7..-1 px %+.3f (from %+.3f to %+.3f)' % (s, d[a].mean(), d[a].min(), d[a].max(), d[b].mean(), d[b].min(), d[b].max()))
print()
for t in ['rough', 'film']:
    for s in ['unlit', 'matte', 'as_it_stands']:
        r = rows[(s, t)]; k = int(np.argmax(r[:17])); i = next(j for j in range(len(r)) if r[j] >= 1.10)
        x = px[i - 1] + (1.10 - r[i - 1]) / (r[i] - r[i - 1]) if i > 0 else px[0]
        j = next(q for q in range(k, len(r)) if r[q] < 1.0); y = px[j - 1] + (r[j - 1] - 1.0) / (r[j - 1] - r[j])
        print('%s, %s: reads 1.10 of the cuff first at %+.1f px; the most %.3f at %+d px; falls under the cuff (1.000) at %+.1f px; over 1.10 for %.1f px' % (s, t, x, r[k], px[k], y, (px[next(q for q in range(k, len(r)) if r[q] < 1.10) - 1] + (r[next(q for q in range(k, len(r)) if r[q] < 1.10) - 1] - 1.10) / (r[next(q for q in range(k, len(r)) if r[q] < 1.10) - 1] - r[next(q for q in range(k, len(r)) if r[q] < 1.10)])) - x))
