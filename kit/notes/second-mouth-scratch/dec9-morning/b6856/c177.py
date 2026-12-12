#!/usr/bin/env python3
# c177.py <base film> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <trial film> <page_c140.film.log>
# B6856 (3): by file alone. No draw, no make, no page. Writes nothing. Meets nothing. Names no value for the game.
# Are the trial film's NORMAL steps true to its own moved points? It runs c160.py to the letter up to its line
# "# (c) the px" (c156's and c125's read of the base, the lay, the control G1, the felt's factors; c160's read of the trial).
# Then it makes the head's normals ANEW from points: each triangle's own normal summed at each of its three points and
# made one long. Four ways, each printed with its own control: the triangle's normal by its size (the cross product, as
# three.js's computeVertexNormals) or made one long first; and points that share a rest place summed together (welded) or
# each point by itself. CONTROL: anew from the REST points against the film's stored NORMAL (angle, and the dot at the px).
# Then anew from the trial's points as moved at the still's weights by the nine shapes that carry a NORMAL step, by
# mouthSmileLeft alone, and by every shape with a weight; and the stored normal turned by (anew moved - anew rest), which is
# how a step would be made from points. At row 1's 7 px of the +x end: the dot with the way to the felt's point, beside the
# trial's own (its steps) and the base's stored. Then the 19 px of the low end, in one line.
import sys, json
import numpy as np
SRC0 = open('/tmp/l99/c160.py').read().split('\n')
a0 = [k for k, s in enumerate(SRC0) if s.startswith('import sys')][0]; b0 = [k for k, s in enumerate(SRC0) if s.startswith('# (c) the px')][0]
exec('\n'.join(SRC0[a0:b0]))
keep = [s for s in lines if s.startswith('CONTROL: ')]; lines.clear(); lines.extend(keep)
EDGE = 0.20
keepJ2, keepBIN2 = J, BIN
J = json.loads(raw_[20:20 + jl_]); BIN = raw_[20 + jl_ + 8:]
pos = {}; nine = []
for k_, t_ in enumerate(pp_.get('targets', [])):
    if k_ < len(names_) and names_[k_] in wts and wts[names_[k_]] != 0:
        if 'POSITION' in t_: pos[names_[k_]] = (float(wts[names_[k_]]), acc(t_['POSITION']).astype(float).copy())
        if 'NORMAL' in t_ and float(np.abs(acc(t_['NORMAL'])).max()) > 0:
            nine.append(names_[k_])
            if names_[k_] == 'mouthSmileLeft': SL = unit(tN.astype(float) + float(wts[names_[k_]]) * acc(t_['NORMAL']).astype(float))
J, BIN = keepJ2, keepBIN2
R0 = tP0.astype(float)
def moved(names): return R0 + sum((pos[n][0] * pos[n][1] for n in names if n in pos), np.zeros_like(R0))
uq, grp = np.unique(np.round(R0, 6), axis=0, return_inverse=True); grp = grp.reshape(-1)
def anew(P, by_size, weld):
    fn = np.cross(P[ttri[:, 1]] - P[ttri[:, 0]], P[ttri[:, 2]] - P[ttri[:, 0]])
    if not by_size: fn = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-30)
    if weld:
        acc_ = np.zeros((len(uq), 3)); [np.add.at(acc_, grp[ttri[:, c]], fn) for c in range(3)]; v = acc_[grp]
    else:
        v = np.zeros_like(P); [np.add.at(v, ttri[:, c], fn) for c in range(3)]
    return unit(v)
st = unit(tN.astype(float))
sel7 = [(x, y, r) for x, y, r in rows if x >= 256]; sel19 = [(x, y, r) for x, y, r in rows if x <= 142]
def dots(N, sel):
    o = []
    for x, y, r in sel:
        z, nm, t, w = front(x + 642 + 0.5, y + 0.5); i = tri[t]
        v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; v = v / np.linalg.norm(v); n = NM @ v; n = n / np.linalg.norm(n)
        tf = FELT - r['G']; tf = tf / np.linalg.norm(tf); o.append(float(n @ tf))
    return o
m = lambda v: float(np.mean(v)); under = lambda v: sum(1 for q in v if q < EDGE)
d_base, d_st, d_own = dots(unit(N0.astype(float)), sel7), dots(st, sel7), dots(NS, sel7)
out('SHAPES: with a NORMAL step not 0 and a weight: %d (%s). With a POSITION step and a weight: %d. Points %d, rest places after welding %d, triangles %d' % (len(nine), ', '.join(nine), len(pos), len(R0), len(uq), len(ttri)))
out('+x END, 7 px, the dot as c172 had it: base stored %.3f, trial stored %.3f, trial own (its steps) %.3f; under the edge %.2f: %d, %d, %d' % (m(d_base), m(d_st), m(d_own), EDGE, under(d_base), under(d_st), under(d_own)))
P9 = moved(nine); P1s = moved(['mouthSmileLeft']); Pall = moved(list(pos))
out('the points: moved by the nine against moved by every shape with a weight: apart at most %.4f mm over the head' % (float(np.abs(P9 - Pall).max()) * 1000))
best = None; per = {}
for by_size in (True, False):
    for weld in (True, False):
        A0 = anew(R0, by_size, weld); sgn = 1.0 if float(np.mean(np.sum(A0 * st, axis=1))) >= 0 else -1.0; A0 = A0 * sgn
        ang0 = np.degrees(np.arccos(np.clip(np.sum(A0 * st, axis=1), -1, 1)))
        A9 = anew(P9, by_size, weld) * sgn; A1 = anew(P1s, by_size, weld) * sgn; AA = anew(Pall, by_size, weld) * sgn
        T9 = unit(st + (A9 - A0)); T1 = unit(st + (A1 - A0))
        c0, c9, c1, ca, t9, t1 = (dots(N, sel7) for N in (A0, A9, A1, AA, T9, T1))
        nm_ = '%s, %s' % ('by size' if by_size else 'one long first', 'welded' if weld else 'each point alone')
        out('WAY %s. CONTROL at rest: anew against the stored NORMAL over the head: mean %.2f degrees, most %.1f; at the 7 px the dot %.3f against the stored %.3f' % (nm_, float(ang0.mean()), float(ang0.max()), m(c0), m(d_st)))
        out('WAY %s. ANEW FROM THE MOVED POINTS, the dot at the 7 px: the nine %.3f (under the edge %d of 7); mouthSmileLeft alone %.3f (%d); every weighted shape %.3f. The stored turned by (anew moved - anew rest): the nine %.3f (%d), mouthSmileLeft alone %.3f (%d)' % (
            nm_, m(c9), under(c9), m(c1), under(c1), m(ca), m(t9), under(t9), m(t1), under(t1)))
        gap = abs(m(c0) - m(d_st))
        if best is None or gap < best[0]: best = (gap, nm_, m(c9), m(c1), m(t9), m(t1), m(c0)); per = dict(c9=c9, c1=c1, t9=t9, c0=c0)
        if by_size and weld: l19 = (m(dots(A0, sel19)), m(dots(A9, sel19)), under(dots(A9, sel19)))
g, nm_, c9, c1, t9, t1, c0 = best
out('THE WAY WHOSE CONTROL STANDS NEAREST THE STORED (%s; off by %.3f at the 7 px): the nine anew %.3f: from the trial\'s own 0.118 by %+.3f, from the base\'s 0.582 by %+.3f. mouthSmileLeft alone anew %.3f: from its step\'s alone %.3f by %+.3f, from 0.582 by %+.3f. The stored turned: the nine %.3f' % (
    nm_, g, c9, c9 - m(d_own), c9 - m(d_base), c1, m(dots(SL, sel7)), c1 - m(dots(SL, sel7)), c1 - m(d_base), t9))
out('LOW END, 19 px (by size, welded): the dot anew at rest %.3f, anew from the nine\'s moved points %.3f (under the edge %d of 19); c172 had base 0.862, trial own 0.856' % l19)
out('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for k, (x, y, r) in enumerate(sel7): out('px %d,%d (%s): base stored %.3f; trial own %.3f; anew at rest %.3f; anew, the nine %.3f; anew, mouthSmileLeft alone %.3f; stored turned, the nine %.3f' % (x, y, nm_, d_base[k], d_own[k], per['c0'][k], per['c9'][k], per['c1'][k], per['t9'][k]))
done()
