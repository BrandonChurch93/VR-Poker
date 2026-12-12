#!/usr/bin/env python3
# c190.py <c160's own eight words, the print limit sixth, the TRIAL seventh> <the copy>  -- B6910 (1): by file alone.
# No draw, no make. Writes nothing. Meets nothing. Names no value for the game.
# c189's sum of the 10 lights (c123's light(): strength x colour's light x fall with distance x cone x max(0, normal . way);
# a hemisphere light by the normal's up part) at the SAME 412 px of row 1's block, three ways: with the base's stored
# normals, with the trial's own, and with the copy's own (the copy of B6881 (4): the trial with mouthSmileLeft's stored
# NORMAL step at nought). The 412 px are picked as c179 and c189 picked them: by the trial (its own normal's dot with the
# way to the felt's point under hfFelt's low edge 0.20, the base's not under).
# c179's chain is run twice, each in its own name space: once with the trial, once with the copy as the seventh word.
# NOT IN THE SUM: shadows; the page's WRAP and FELT terms; shine; the curve from light to Lum; any other thing in front.
# Every line is kept under the print's width: nothing is cut.
import sys, json, time, re
import numpy as np
T0 = time.time(); argv0 = list(sys.argv); LIM = int(argv0[6]); TRIAL = argv0[7]; COPY = argv0[9]
SRC9 = open('/tmp/l99/c179.py').read().split('\n')
a9 = [k for k, s in enumerate(SRC9) if s.startswith('import sys')][0]; b9 = [k for k, s in enumerate(SRC9) if s.startswith('# the whole block')][0]
CODE = '\n'.join(SRC9[a9:b9])
def chain(film):
    sys.argv = argv0[:7] + [film, argv0[8]]; ns = {'__name__': 'c190chain', '__file__': '/tmp/l99/c179.py'}; exec(CODE, ns); return ns
A = chain(TRIAL); B = chain(COPY); sys.argv = argv0
L = []; out = L.append
def finish():
    for s in L[:LIM]: print(s[:200])
    print('(%d lines left out of %d; limit %d; lines longer than 200 letters: %d)' % (max(0, len(L) - LIM), len(L), LIM, sum(1 for s in L if len(s) > 200))); sys.exit(0)
def own7(ns):
    for s in ns['lines']:
        m = re.search(r'\+x end \((\d+) px\) base ([\d.]+), trial stored ([\d.]+), trial own ([\d.]+)', s)
        if m: return '%s px: base %s, own %s' % (m.group(1), m.group(2), m.group(4))
    return 'no such line'
out('CONTROLS, the 7 px at the +x end by c179\'s chain: with the trial %s (c179: 0.582, 0.118);' % own7(A))
out('   with the copy %s (c179 on the copy: 0.582, 0.541)' % own7(B))
same = all(np.array_equal(A[k], B[k]) for k in ('N0', 'P0', 'HW', 'HT', 'NM', 'FELT'))
out('   the two runs hold the same base normals, points, triangles and felt\'s point: %s; lamps %d and %d' % ('YES' if same else 'NO', len(A.get('lamps', [])), len(B.get('lamps', []))))
if 'light' not in A or not A.get('lamps'): out('STOPPED: no light() or no lamps in c179\'s chain; no sum'); finish()
front2, made, HT, P0, N0, NM, FELT, light, felt, EDGE, lamps = (A[k] for k in ('front2', 'made', 'HT', 'P0', 'N0', 'NM', 'FELT', 'light', 'felt', 'EDGE', 'lamps'))
NSa = A['NS']; NSc = B['NS']; X0, X1, Y0, Y1 = A['X0'], A['X1'], A['Y0'], A['Y1']
short = lambda s: s.split('.')[-1]
res = []
for sy in range(Y0, Y1 + 1):
    for sx in range(X0, X1 + 1):
        f = front2(sx + 0.5, sy + 0.5)
        if f is None or f[1] != 'head': continue
        t, w = f[2], f[3]; G = made(t, w); i = HT[t]; rest = w[0] * P0[i[0]] + w[1] * P0[i[1]] + w[2] * P0[i[2]]; tf = FELT - G; tf = tf / np.linalg.norm(tf)
        q = dict(x=sx - 642, y=sy)
        for tag, N in (('b', N0), ('t', NSa), ('c', NSc)):
            v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; v = v / np.linalg.norm(v); n = NM @ v; n = n / np.linalg.norm(n)
            E, said = light(G, n, 'A'); q[tag] = dict(d=float(n @ tf), f=felt(G, n, v, rest)['fe'], E=E, s=said, ny=float(n[1]))
        res.append(q)
mm = lambda v: float(np.mean(v)) if len(v) else float('nan')
the = [q for q in res if q['t']['d'] < EDGE and q['b']['d'] >= EDGE]; oth = [q for q in res if not (q['t']['d'] < EDGE and q['b']['d'] >= EDGE)]
out('CONTROL: head px of the block %d (c179: 3124); the px picked by the trial %d (412); box x 242..263 %d (353); box x 220..241 %d (59)' % (
    len(res), len(the), sum(1 for q in the if 242 <= q['x'] <= 263), sum(1 for q in the if 220 <= q['x'] <= 241)))
def three(sel, key): return tuple(mm([q[g][key] for q in sel]) for g in 'btc')
def block(tag, sel):
    if not sel: out('%s: no px' % tag); return
    out('%s (%d px): the 10 lights summed: base %.4f, trial %.4f, copy %.4f' % ((tag, len(sel)) + three(sel, 'E')))
    out('   copy - base %+.4f; copy - trial %+.4f; the copy over the base at %d px, under at %d, the same at %d' % (
        mm([q['c']['E'] - q['b']['E'] for q in sel]), mm([q['c']['E'] - q['t']['E'] for q in sel]), sum(1 for q in sel if q['c']['E'] > q['b']['E'] + 1e-9),
        sum(1 for q in sel if q['c']['E'] < q['b']['E'] - 1e-9), sum(1 for q in sel if abs(q['c']['E'] - q['b']['E']) <= 1e-9)))
    out('   hfFelt: base %.3f, trial %.3f, copy %.3f. The normal\'s up part: base %.3f, trial %.3f, copy %.3f' % (three(sel, 'f') + three(sel, 'ny')))
    out('   the dot with the way to the felt\'s point: base %.3f, trial %.3f, copy %.3f; px under the edge 0.20: base %d, trial %d, copy %d' % (
        three(sel, 'd') + tuple(sum(1 for q in sel if q[g]['d'] < EDGE) for g in 'btc')))
    dark = 0
    for Lq in lamps:
        k = Lq['k']; v = tuple(mm([q[g]['s'].get(k, 0.0) for q in sel]) for g in 'btc')
        if max(v) <= 0: dark += 1; continue
        out('   L%d %s (%s): base %.4f, trial %.4f, copy %.4f (copy - base %+.4f)' % ((k, short(Lq['name']), Lq['kind'].replace('Light', '')) + v + (v[2] - v[0],)))
    out('   lamps that give 0 at every one of these px, all three ways: %d of %d' % (dark, len(lamps)))
block('THE 412 PX', the)
block('OF THEM box x 242..263', [q for q in the if 242 <= q['x'] <= 263])
block('THE OTHER HEAD PX OF THE BLOCK', oth)
out('READ WITH IT (c183.out, the page\'s stills of the base and the trial): at the 412 px mean Lum as drawn 81.5 and 86.3.')
out('   The copy has no still: no draw of it has been run.')
out('NOT IN THE SUM: shadows, the page\'s WRAP and FELT terms, shine, the curve from light to Lum, any other thing in front.')
out('   A sum on files, not a draw. It meets nothing.')
out('SECONDS by the tool\'s own count: %.1f' % (time.time() - T0))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
out('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
finish()
