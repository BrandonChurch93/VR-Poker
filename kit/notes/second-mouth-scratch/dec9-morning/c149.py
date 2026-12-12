#!/usr/bin/env python3
# c149.py <print limit> <base make report json> <make report json>...
# B6751 (1): reads make reports (my own kept files; json written by fit_mouth.py at a make). Reads only. No make.
# For the two records keep_in_head writes (flesh.py 327, 328): hollowKeptInTheHead and hollowsWallKeptInTheHeadByItsTriangles,
# and the record order_rings writes if it is found: per report, each face's entry in short; then, against the base's, the faces
# whose entry is not the base's, with both entries.
import sys, json, hashlib
LIM = int(sys.argv[1]); files = sys.argv[2:]
lines = []
def out(s): lines.append(s)
def find(o, key):
    if isinstance(o, dict):
        if key in o: return o[key]
        for v in o.values():
            r = find(v, key)
            if r is not None: return r
    if isinstance(o, list):
        for v in o:
            r = find(v, key)
            if r is not None: return r
    return None
def short(e):
    if not isinstance(e, dict): return json.dumps(e)[:80]
    return ', '.join('%s %s' % (k, json.dumps(v)) for k, v in e.items())
R = []
for f in files:
    b = open(f, 'rb').read(); R.append(('[%s %s]' % (f, hashlib.sha256(b).hexdigest()[:8]), json.loads(b)))
KEYS = ('hollowKeptInTheHead', 'hollowsWallKeptInTheHeadByItsTriangles')
for tag, J in R:
    for k in KEYS:
        d = find(J, k)
        out('%s %s: %s' % (tag, k, 'NOT FOUND' if d is None else '%d faces: %s' % (len(d), '; '.join('%s (%s)' % (n, short(e)) for n, e in d.items()))))
    rg = find(J, 'rings'); out('%s rings: %s' % (tag, json.dumps(rg)[:700] if rg is not None else 'NOT FOUND'))
bt, BJ = R[0]
for tag, J in R[1:]:
    for k in KEYS:
        a = find(BJ, k) or {}; c = find(J, k) or {}; names = [n for n in list(a) + [x for x in c if x not in a] if a.get(n) != c.get(n)]
        out('%s against %s, %s: faces whose entry is not the base\'s: %d%s' % (tag, bt, k, len(names), ''.join(' | %s: the base\'s (%s); this (%s)' % (n, short(a.get(n)), short(c.get(n))) for n in names)))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base\'s. No draw; no count counted anew.')
for s in lines[:LIM]: print(s[:3000])
print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM))
