# dbg.py: where the lay of the there-and-back copy parts from the still's (prints of hem_rows_g_dbg.py, a copy of the tool with its lay's steps printed; the tool's own file untouched). Paper.
import numpy as np
def rd(f):
    o = {}
    for l in open(f):
        w = l.split()
        if not w: continue
        if w[0] in ('raw0', 'fit0'): o[w[0]] = np.array([float(v) for v in w[1:]])
        elif w[0] in ('best', 'smth'): o.setdefault(w[0], []).append(np.array([float(v) for v in w[1:]]))
        elif w[0] == 'kept0': o['kept0'] = l.strip()
    return o
S, C = rd('t_dbg_still.txt'), rd('t_dbg_copy.txt'); n = len(S['raw0'])
def thirds(d): return '%+.3f, %+.3f, %+.3f' % (d[:n//3].mean(), d[n//3:2*n//3].mean(), d[2*n//3:].mean())
print('columns %d; first step kept: still %s, copy %s' % (n, S['kept0'], C['kept0']))
d = C['raw0'] - S['raw0']; print('step 1, each column\'s steepest fall (4 px blur, half px steps): %d of %d columns differ; by 0.5 px %d, by 1 px or more %d; the still\'s own spread about its curve sd %.2f px' % ((d != 0).sum(), n, (np.abs(d) == 0.5).sum(), (np.abs(d) >= 1).sum(), (S['raw0'] - S['fit0']).std()))
d = C['fit0'] - S['fit0']; print('step 1, the curve through them, copy less still: mean %+.3f, by thirds %s' % (d.mean(), thirds(d)))
for r in (0, 1):
    d = C['best'][r] - S['best'][r]; print('step 2 round %d, each column laid on the median (half px lags): %d of %d columns differ; still\'s lags from %+.1f to %+.1f, %d not 0; copy\'s %d not 0' % (r + 1, (d != 0).sum(), n, S['best'][r].min(), S['best'][r].max(), (S['best'][r] != 0).sum(), (C['best'][r] != 0).sum()))
    d = C['smth'][r] - S['smth'][r]; print('   the curve through those lags, copy less still: mean %+.3f, by thirds %s' % (d.mean(), thirds(d)))
tot = (C['fit0'] + C['smth'][0] + C['smth'][1]) - (S['fit0'] + S['smth'][0] + S['smth'][1]); print('all three before the zero, copy less still: mean %+.3f, by thirds %s, sd %.3f' % (tot.mean(), thirds(tot), tot.std()))
