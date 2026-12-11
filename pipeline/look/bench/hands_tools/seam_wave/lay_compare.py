# lay_compare.py: from t_copies_lay.txt and t_sw2_lay.txt (no picture opened): the slide's size over the changed lays, the copies beside ours.
# Lays 1 to 8 moved whole, 9 and 10 tilted, 11 to 16 wobbled (the order of the prints).
import re, numpy as np
G = {}
for f in ('t_copies_lay.txt', 't_sw2_lay.txt'):
    for l in open('/tmp/wp/lay/' + f):
        m = re.match(r'\s+(.*), (first|last) against the middle, by the ([\w ]+?): .*?\| (.*)', l)
        if not m: continue
        v = [float(x) for x in re.findall(r'([-+][0-9.]+)\[', m.group(4))][:16]; n = m.group(1)
        g = 'the copies' if n.startswith('H') else ('the build' if n.startswith('build') else ('standing right cuffs' if 'right' in n else 'standing left cuffs'))
        G.setdefault((g, m.group(3)), []).append(v)
for (g, w), V in G.items():
    A = np.abs(np.array(V)); S = A[:, :10]; W = A[:, 10:]
    print('%-21s by the %s: %d pairs | all 16 lays: size median %.3f, greatest %.3f, inside the bar on %d of %d (%.0f in 100) | moved and tilted alone: median %.3f, greatest %.3f, inside on %d of %d (%.0f in 100) | wobbled alone: median %.3f, greatest %.3f, inside on %d of %d (%.0f in 100)' % (g, w, len(V), np.median(A), A.max(), (A < 0.0025).sum(), A.size, 100 * (A < 0.0025).mean(), np.median(S), S.max(), (S < 0.0025).sum(), S.size, 100 * (S < 0.0025).mean(), np.median(W), W.max(), (W < 0.0025).sum(), W.size, 100 * (W < 0.0025).mean()))
