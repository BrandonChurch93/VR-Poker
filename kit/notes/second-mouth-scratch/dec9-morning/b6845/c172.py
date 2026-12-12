#!/usr/bin/env python3
# c172.py <base film> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <trial film> <page_c140.film.log>
# B6845 (the read (3) of Mail 523, granted): by file and by sum. No draw, no make, no page. Writes nothing. Meets nothing.
# It runs c160.py to the letter up to its line "# (c) the px" (so c156's and c125's read of the base film, the lay, the
# control G1, the felt's factors as read from lights.ts at bcbbbe7c, and c160's read of the trial film: its stored NORMAL
# and its own normal at the still = stored + each shape's NORMAL step times its weight, made one long). No number named
# anew: the low edge of hfFelt is the 0.20 of c156's own line "felt".
# Then, at row 1's skin px (the 7 of the +x end first, then the 19 of the low end), px by px: the normal's dot with the way
# to the felt's point and hfFelt for: the base's stored normal; the trial's stored normal (no step); the trial's own (all
# steps); each shape with a NORMAL step and a weight at the still ALONE on the trial's stored normal; and the trial's own
# with that ONE shape's step taken out. So it names which shape's step takes the dot under the low edge, px by px.
import sys, json
import numpy as np
SRC0 = open('/tmp/l99/c160.py').read().split('\n')
a0 = [k for k, s in enumerate(SRC0) if s.startswith('import sys')][0]; b0 = [k for k, s in enumerate(SRC0) if s.startswith('# (c) the px')][0]
exec('\n'.join(SRC0[a0:b0]))
keep = [s for s in lines if s.startswith('CONTROL: ')]; lines.clear(); lines.extend(keep)
EDGE = 0.20
keepJ2, keepBIN2 = J, BIN
J = json.loads(raw_[20:20 + jl_]); BIN = raw_[20 + jl_ + 8:]
steps = []
for k_, t_ in enumerate(pp_.get('targets', [])):
    if k_ < len(names_) and names_[k_] in wts and wts[names_[k_]] != 0 and 'NORMAL' in t_:
        d_ = acc(t_['NORMAL']).copy()
        if float(np.abs(d_).max()) > 0: steps.append((names_[k_], float(wts[names_[k_]]), d_))
J, BIN = keepJ2, keepBIN2
out('SHAPES of the trial film with a NORMAL step and a weight at the still (the weights TAKEN from c124\'s log, as c160): %d: %s' % (len(steps), '; '.join('%s %.3f' % (s[0], s[1]) for s in steps) if steps else 'none'))
alone = [unit(tN + w_ * d_) for nm_, w_, d_ in steps]; without = [unit(tNs - w_ * d_) for nm_, w_, d_ in steps]
res = []
for x, y, r in rows:
    z, nm, t, w = front(x + 642 + 0.5, y + 0.5); i = tri[t]
    rest = w[0] * P0[i[0]] + w[1] * P0[i[1]] + w[2] * P0[i[2]]
    tf = FELT - r['G']; tf = tf / np.linalg.norm(tf)
    def at(N):
        v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; v = v / np.linalg.norm(v); n = NM @ v; n = n / np.linalg.norm(n)
        f = felt(r['G'], n, v, rest); return float(n @ tf), f['fe'], f['share']
    q = dict(x=x, y=y, base=at(N0), st=at(NS0), own=at(NS), alone=[at(N) for N in alone], wo=[at(N) for N in without],
             turned=[sum(1 for v in i if float(np.abs(d_[v]).max()) > 0) for nm_, w_, d_ in steps])
    res.append(q)
def one(q):
    a = '; '.join('%s alone %.3f, taken out %.3f, points with its step %d of 3' % (steps[k][0], q['alone'][k][0], q['wo'][k][0], q['turned'][k]) for k in range(len(steps)))
    return 'px %d,%d: the dot with the way to the felt\'s point: base %.3f, trial stored %.3f, trial own %.3f (hfFelt %.3f > %.3f > %.3f; share %.3f > %.3f). %s' % (
        q['x'], q['y'], q['base'][0], q['st'][0], q['own'][0], q['base'][1], q['st'][1], q['own'][1], q['base'][2], q['own'][2], a if a else 'no shape with a step')
for nm_, sel in (('+x END', [q for q in res if q['x'] >= 256]), ('LOW END', [q for q in res if q['x'] <= 142])):
    n = len(sel)
    out('%s, %d skin px: the dot under the low edge %.2f: base %d, trial stored %d, trial own %d. Mean dot: base %.3f, trial stored %.3f, trial own %.3f. Mean hfFelt: base %.3f, trial own %.3f' % (
        nm_, n, EDGE, sum(1 for q in sel if q['base'][0] < EDGE), sum(1 for q in sel if q['st'][0] < EDGE), sum(1 for q in sel if q['own'][0] < EDGE),
        np.mean([q['base'][0] for q in sel]), np.mean([q['st'][0] for q in sel]), np.mean([q['own'][0] for q in sel]), np.mean([q['base'][1] for q in sel]), np.mean([q['own'][1] for q in sel])))
    for k in range(len(steps)):
        out('%s, shape %s (weight %.3f): ALONE it takes the dot under %.2f at %d of %d px; TAKEN OUT of the trial\'s own, the dot is over %.2f again at %d of the %d px that stand under it; mean dot alone %.3f, taken out %.3f; px with one or more points that carry its step: %d' % (
            nm_, steps[k][0], steps[k][1], EDGE, sum(1 for q in sel if q['alone'][k][0] < EDGE), n, EDGE, sum(1 for q in sel if q['own'][0] < EDGE and q['wo'][k][0] >= EDGE), sum(1 for q in sel if q['own'][0] < EDGE),
            np.mean([q['alone'][k][0] for q in sel]), np.mean([q['wo'][k][0] for q in sel]), sum(1 for q in sel if q['turned'][k] > 0)))
out('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for q in [q for q in res if q['x'] >= 256] + [q for q in res if q['x'] <= 142]: out(one(q))
done()
