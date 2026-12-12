#!/usr/bin/env python3
# c146.py <print limit> <base film glb> <control film glb> <control rows> <control mm> <film glb>
# B6747 (4), by sum. No draw, no make. Writes nothing. Every line stands beside the path and hash of the two files it was read from.
# The film (bk1) against the base, the head's draw (the one with the most points); node moves not applied; mm.
# CONTROL FIRST, as c144.py: the control film's rest places off the base's in exactly <control rows> rows, each <control mm>. Else print and stop.
# (1) the rows whose rest place is off the base's (more than 0.0005 mm): those off by 0.05 mm or more and those off by less, each group's
#     part numbers (the _PART store) with their counts.
# (2) every shape whose POSITION step is off the base's (more than 0.0005 mm in any row): its name, rows, the largest.
# (3) the rows with a step off in any shape, taken together: how many; how many of them are rows of (1), by group; how many are not; their
#     part numbers; the rows by name.
# (4) the shape with the largest difference: each of its rows off, with the base's step and the film's step (three numbers, mm).
import sys, json, struct, hashlib
from collections import Counter
import numpy as np
LIM = int(sys.argv[1]); BASE = sys.argv[2]; CTL = sys.argv[3]; CN = int(sys.argv[4]); CMM = float(sys.argv[5]); FILM = sys.argv[6]
lines = []
def out(s): lines.append(s)
def done(code=0):
    for s in lines[:LIM]: print(s[:2600])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(code)
SRC = open('/tmp/l99/c144.py').read().split('\n')
a = [k for k, s in enumerate(SRC) if s.startswith('DT = ')][0]; b = [k for k, s in enumerate(SRC) if s.startswith('HB = head(BASE)')][0]
src = '\n'.join(SRC[a:b]).replace("'mesh': m.get('name', '?')}", "'mesh': m.get('name', '?'), 'part': acc(J, B, [v for k, v in p['attributes'].items() if k.lower() == '_part'][0])[:, 0]}")
exec(src)
HB = head(BASE); n = len(HB['P']); HC = head(CTL)
dl = np.linalg.norm((HC['P'] - HB['P']) * 1000, axis=1) if len(HC['P']) == n else np.zeros(0); w = np.where(dl > 0.0005)[0]; okc = len(w) == CN and bool(np.all(np.abs(dl[w] - CMM) <= 0.001))
out('CONTROL %s against %s: rest places off in %d rows (said %d), each %.3f mm (said): %s' % (HC['tag'], HB['tag'], len(w), CN, CMM, 'HELD' if okc else 'FAILED; stopped here'))
if not okc: done(2)
H = head(FILM); t = '%s against %s' % (H['tag'], HB['tag'])
if len(H['P']) != n: out('%s NOT READ: %d points against %d' % (t, len(H['P']), n)); done(2)
part = np.round(HB['part']).astype(int); samep = bool(np.array_equal(np.round(H['part']).astype(int), part))
dl = np.linalg.norm((H['P'] - HB['P']) * 1000, axis=1); W = np.where(dl > 0.0005)[0]; Wb = W[dl[W] >= 0.05]; Ws = W[dl[W] < 0.05]
pc = lambda rows: ', '.join('part %d: %d' % (k, v) for k, v in sorted(Counter(part[rows].tolist()).items())) if len(rows) else 'none'
out('(1) %s: the part numbers the base\'s: %s. Rest places off in %d rows. Off by 0.05 mm or more: %d rows (%s). Off by less: %d rows (%s). Part numbers of all %d rows of the draw: %s' % (
    t, 'YES' if samep else 'NO', len(W), len(Wb), pc(Wb), len(Ws), pc(Ws), n, pc(np.arange(n))))
U = np.zeros(n, bool); said = []; worst = (0.0, -1)
for k in range(len(HB['TP'])):
    d = np.linalg.norm((H['TP'][k] - HB['TP'][k]) * 1000, axis=1); r = d > 0.0005
    if r.any():
        U |= r; said.append('%s (%d rows, %.3f)' % (H['names'][k], int(r.sum()), float(d.max())))
        if d.max() > worst[0]: worst = (float(d.max()), k)
out('(2) %s: shapes with a POSITION step off the base\'s: %d of %d: %s' % (t, len(said), len(HB['TP']), ', '.join(said)))
u = np.where(U)[0]; inb = np.isin(u, Wb); ins = np.isin(u, Ws)
out('(3) %s: rows with a step off in any shape: %d; of them rows of (1) off by 0.05 mm or more: %d (of %d); off by less: %d (of %d); rows whose rest place is the base\'s: %d. Their part numbers: %s. Loop rows (the last 81) among them: %d' % (
    t, len(u), int(inb.sum()), len(Wb), int(ins.sum()), len(Ws), int((~inb & ~ins).sum()), pc(u), int((u >= n - 81).sum())))
for a_ in range(0, len(u), 40): out('(3) %s the rows: %s' % (H['tag'], ' '.join(str(int(k)) for k in u[a_:a_ + 40])))
if worst[1] >= 0:
    k = worst[1]; d = np.linalg.norm((H['TP'][k] - HB['TP'][k]) * 1000, axis=1); rr = np.where(d > 0.0005)[0]
    out('(4) %s: the shape with the largest difference, %s: %s' % (t, H['names'][k], '; '.join('row %d (rest off %.3f): the base\'s step %.3f %.3f %.3f, the film\'s %.3f %.3f %.3f' % (
        (int(q), float(dl[q])) + tuple(float(v) * 1000 for v in HB['TP'][k][q]) + tuple(float(v) * 1000 for v in H['TP'][k][q])) for q in rr[:12])))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base\'s. No draw; no count counted anew.')
done()
