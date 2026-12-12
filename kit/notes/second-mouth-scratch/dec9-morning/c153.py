#!/usr/bin/env python3
# c153.py <print limit> <base film glb> <control film glb> <control rows> <control mm> <trial film glb>
# B6764 ruling 4, by file. No draw, no make. Writes nothing. It meets nothing.
# CONTROL FIRST, as c144.py and c146.py: the control film's rest places off the base's in exactly <control rows> rows, each <control mm>.
#   Else print and stop.
# Then, in the head's draw (the one with the most points; node moves not applied; mm; x as stored in the file):
# (1) the draw: points, x from..to, part numbers (the _PART store), rows by side of x. Side: +x is x > 0.5 mm, -x is x < -0.5 mm,
#     middle is the rest. The same for the base's NORMAL steps (how many shapes carry any).
# (2) for every shape of the trial whose NORMAL step is not 0 in any row (any of the three numbers not 0): rows; by part; by side;
#     the x reach on each side (the largest |x| of such a row, mm); the largest step on each side (length, no unit: a normal's step).
# (3) the same for the rows taken together (a row counts once), by part and side together, and the sum over shapes.
# (4) the pairs Left/Right: the Left shape's rows on +x and -x beside the Right shape's rows on -x and +x.
# (5) ALIKE, as said in the words before the run: taken together, rows on +x and on -x differ by under 10 in 100 of the larger,
#     and the x reach on the two sides by under 2.0 mm. YES or NO, with the numbers.
import sys, json, struct, hashlib
from collections import Counter
import numpy as np
LIM = int(sys.argv[1]); BASE = sys.argv[2]; CTL = sys.argv[3]; CN = int(sys.argv[4]); CMM = float(sys.argv[5]); FILM = sys.argv[6]
lines = []
def out(s): lines.append(s)
def done(code=0):
    for s in lines[:LIM]: print(s[:900])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(code)
SRC = open('/tmp/l99/c144.py').read().split('\n')
a = [k for k, s in enumerate(SRC) if s.startswith('DT = ')][0]; b = [k for k, s in enumerate(SRC) if s.startswith('HB = head(BASE)')][0]
src = '\n'.join(SRC[a:b]).replace("'mesh': m.get('name', '?')}", "'mesh': m.get('name', '?'), 'part': acc(J, B, [v for k, v in p['attributes'].items() if k.lower() == '_part'][0])[:, 0]}")
exec(src)
HB = head(BASE); n = len(HB['P']); HC = head(CTL)
dl = np.linalg.norm((HC['P'] - HB['P']) * 1000, axis=1) if len(HC['P']) == n else np.zeros(0); w = np.where(dl > 0.0005)[0]; okc = len(w) == CN and bool(np.all(np.abs(dl[w] - CMM) <= 0.001))
out('CONTROL %s against %s: rest places off in %d rows (said %d), each %.3f mm (said): %s' % (HC['tag'], HB['tag'], len(w), CN, CMM, 'HELD' if okc else 'FAILED; stopped here'))
if not okc: done(2)
H = head(FILM); t = '%s' % H['tag']
if len(H['P']) != n: out('%s NOT READ: %d points against %d' % (t, len(H['P']), n)); done(2)
part = np.round(H['part']).astype(int); x = H['P'][:, 0] * 1000.0
samex = bool(np.array_equal(H['P'], HB['P'])); samep = bool(np.array_equal(part, np.round(HB['part']).astype(int)))
SP = x > 0.5; SM = x < -0.5; S0 = ~SP & ~SM
PARTS = sorted(set(part.tolist()))
def bypart(r): return ', '.join('part %d: %d' % (p, int((r & (part == p)).sum())) for p in PARTS if (r & (part == p)).any()) or 'none'
def byside(r): return '+x %d, -x %d, middle %d' % (int((r & SP).sum()), int((r & SM).sum()), int((r & S0).sum()))
def reach(r): return '+x %.1f, -x %.1f' % (float(x[r & SP].max()) if (r & SP).any() else 0.0, float(-x[r & SM].min()) if (r & SM).any() else 0.0)
allr = np.ones(n, bool)
nb = sum(1 for v in HB['TN'] if v is not None and np.any(v != 0))
out('(1) %s, the head\'s draw: %d points; rest places the base\'s: %s; part numbers the base\'s: %s; x from %.1f to %.1f mm; all rows: %s; %s. Shapes of the base with a NORMAL step not 0: %d of %d' % (
    t, n, 'YES' if samex else 'NO', 'YES' if samep else 'NO', float(x.min()), float(x.max()), bypart(allr), byside(allr), nb, len(HB['TN'])))
U = np.zeros(n, bool); tot = 0; per = {}
for k, v in enumerate(H['TN']):
    if v is None: continue
    r = np.any(v != 0, axis=1)
    if not r.any(): continue
    ln = np.linalg.norm(v, axis=1); U |= r; tot += int(r.sum()); per[H['names'][k]] = r
    out('(2) %s %s: rows not 0: %d; %s; %s; x reach %s mm; largest step +x %.3f, -x %.3f, middle %.3f' % (
        H['tag'], H['names'][k], int(r.sum()), bypart(r), byside(r), reach(r),
        float(ln[r & SP].max()) if (r & SP).any() else 0.0, float(ln[r & SM].max()) if (r & SM).any() else 0.0, float(ln[r & S0].max()) if (r & S0).any() else 0.0))
out('(3) %s, taken together: shapes with a NORMAL step not 0: %d; the sum over shapes: %d rows; rows counted once: %d; %s; %s; x reach %s mm; loop rows (the last 81) among them: %d' % (
    t, len(per), tot, int(U.sum()), bypart(U), byside(U), reach(U), int(U[n - 81:].sum())))
for p in PARTS:
    r = U & (part == p)
    if r.any(): out('(3) %s, taken together, part %d: %d rows; %s; x reach %s mm' % (H['tag'], p, int(r.sum()), byside(r), reach(r)))
for nm in sorted(per):
    if nm.endswith('Left') and (nm[:-4] + 'Right') in per:
        l = per[nm]; r = per[nm[:-4] + 'Right']
        out('(4) %s the pair %s: Left has +x %d, -x %d, middle %d; Right has -x %d, +x %d, middle %d' % (
            H['tag'], nm[:-4], int((l & SP).sum()), int((l & SM).sum()), int((l & S0).sum()), int((r & SM).sum()), int((r & SP).sum()), int((r & S0).sum())))
cp = int((U & SP).sum()); cm = int((U & SM).sum()); rp = float(x[U & SP].max()) if cp else 0.0; rm = float(-x[U & SM].min()) if cm else 0.0
dc = abs(cp - cm) / max(cp, cm, 1) * 100.0; dr = abs(rp - rm)
out('(5) %s ALIKE by the words (rows differ by under 10 in 100, reach by under 2.0 mm): rows +x %d, -x %d, differ by %.1f in 100; reach +x %.1f, -x %.1f mm, differ by %.1f mm: %s' % (
    t, cp, cm, dc, rp, rm, dr, 'YES' if (dc < 10.0 and dr < 2.0) else 'NO'))
out('This read meets nothing: it is a sum by file, not a draw. It moves no line of the NOT MET list.')
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base\'s; nothing drawn, nothing counted anew.')
done()
