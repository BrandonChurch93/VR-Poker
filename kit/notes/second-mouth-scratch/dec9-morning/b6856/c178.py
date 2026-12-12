#!/usr/bin/env python3
# c178.py <c160's own eight words, the print limit sixth>  -- B6856 (3), second part: by file alone. No draw, no make.
# Writes nothing. Meets nothing. Names no value for the game.
# c177 showed: one shape's step alone stands near what its moved points give, the nine together do not. This asks two
# things of the same files, with c177's own code (run to the letter up to its line "m = lambda"):
# (A) HOW THE FILM'S STEPS STAND AGAINST STEPS MADE FROM POINTS, shape by shape: for each of the nine and each of c177's
#     four ways, the film's NORMAL step against (anew from rest + that shape's full move) - (anew from rest), and against
#     the same less the stored NORMAL; the mean length of the difference over the rows that carry a step. Near 0 would
#     say how the steps were made.
# (B) ADDING: at the 7 px of the +x end, the dot of the stored normal turned by the SUM of nine steps made from points one
#     shape at a time (each made at the shape's full move and taken at its weight), beside the stored turned by ONE step
#     made from the nine's move together, beside the film's own (0.118) and the base's (0.582).
import sys, json
import numpy as np
SRC7 = open('/tmp/l99/c177.py').read().split('\n')
a7 = [k for k, s in enumerate(SRC7) if s.startswith('import sys')][0]; b7 = [k for k, s in enumerate(SRC7) if s.startswith('m = lambda')][0]
exec('\n'.join(SRC7[a7:b7]))
EDGE = 0.20; m = lambda v: float(np.mean(v)); under = lambda v: sum(1 for q in v if q < EDGE)
keepJ3, keepBIN3 = J, BIN
J = json.loads(raw_[20:20 + jl_]); BIN = raw_[20 + jl_ + 8:]
fs = {}
for k_, t_ in enumerate(pp_.get('targets', [])):
    if k_ < len(names_) and names_[k_] in nine: fs[names_[k_]] = acc(t_['NORMAL']).astype(float).copy()
J, BIN = keepJ3, keepBIN3
own7 = dots(NS, sel7); base7 = dots(unit(N0.astype(float)), sel7)
out('+x END, 7 px: the film\'s own (its nine steps at their weights) %.3f; the base\'s stored %.3f' % (m(own7), m(base7)))
flen = {n: float(np.linalg.norm(fs[n][np.abs(fs[n]).max(axis=1) > 0], axis=1).mean()) for n in nine}
for by_size in (True, False):
    for weld in (True, False):
        nm_ = '%s, %s' % ('by size' if by_size else 'one long first', 'welded' if weld else 'each point alone')
        A0 = anew(R0, by_size, weld); sgn = 1.0 if float(np.mean(np.sum(A0 * st, axis=1))) >= 0 else -1.0; A0 = A0 * sgn
        S = np.zeros_like(R0); da = []; db = []
        for n in nine:
            w_, d_ = pos[n]; A1 = anew(R0 + d_, by_size, weld) * sgn; rows_ = np.abs(fs[n]).max(axis=1) > 0
            da.append(float(np.linalg.norm((A1 - A0)[rows_] - fs[n][rows_], axis=1).mean())); db.append(float(np.linalg.norm((A1 - st)[rows_] - fs[n][rows_], axis=1).mean()))
            S += w_ * (A1 - A0)
        one = dots(unit(st + (anew(moved(nine), by_size, weld) * sgn - A0)), sel7); add = dots(unit(st + S), sel7)
        out('WAY %s. (A) the film\'s step less the step made from points, mean length over the rows with a step, the nine shapes: %.3f to %.3f (against anew at rest), %.3f to %.3f (against the stored); the film\'s steps\' own mean length %.3f to %.3f' % (
            nm_, min(da), max(da), min(db), max(db), min(flen.values()), max(flen.values())))
        out('WAY %s. (B) the stored turned by nine steps made from points and ADDED: dot %.3f (under the edge %d of 7); by ONE step made from the nine\'s move together: %.3f (%d). The film\'s own %.3f (%d)' % (nm_, m(add), under(add), m(one), under(one), m(own7), under(own7)))
out('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
done()
