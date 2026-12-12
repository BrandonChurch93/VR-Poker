#!/usr/bin/env python3
# c193.py <c160's own eight words, the print limit sixth, the TRIAL seventh> <the copy>  -- B6916 (3): by sum on files.
# No draw, no make. Writes nothing. Meets nothing. Names no value for the game.
# At the faces under the 412 px of row 1's block (picked by the trial, as c179, c189, c190 picked them): the angle between
#   (a) the normal the film stores with its NORMAL steps at the still's weights (the trial's own; then the copy's own,
#       which is the trial with mouthSmileLeft's step at nought), summed over the face's three corners by the hit's weights,
#   (b) the normal reckoned from the faces' MOVED places at the same weights (the trial's points moved by its POSITION
#       steps; the copy's points are the same bytes): once the face's own flat normal, once a smooth normal made anew
#       (every face's cross product summed at each point, points at one rest place taken as one, then summed by the weights).
# Both in the head's own space. The base's like figure is given beside them (its stored normal, which has no steps, against
# its own moved places) if the chain holds its moved points.
# c179's chain is run twice inside this one process, each in its own name space. Every line is kept under 200 letters.
import sys, json, time, re
import numpy as np
T0 = time.time(); argv0 = list(sys.argv); LIM = int(argv0[6]); TRIAL = argv0[7]; COPY = argv0[9]
SRC9 = open('/tmp/l99/c179.py').read().split('\n')
a9 = [k for k, s in enumerate(SRC9) if s.startswith('import sys')][0]; b9 = [k for k, s in enumerate(SRC9) if s.startswith('# the whole block')][0]
CODE = '\n'.join(SRC9[a9:b9])
def chain(film):
    sys.argv = argv0[:7] + [film, argv0[8]]; ns = {'__name__': 'c193chain', '__file__': '/tmp/l99/c179.py'}; exec(CODE, ns); return ns
A = chain(TRIAL); B = chain(COPY); sys.argv = argv0
L = []; out = L.append
def finish():
    for s in L[:LIM]: print(s[:200])
    print('(%d lines left out of %d; limit %d; lines longer than 200 letters: %d)' % (max(0, len(L) - LIM), len(L), LIM, sum(1 for s in L if len(s) > 200))); sys.exit(0)
need = [k for k in ('tP0', 'tP1', 'NS', 'NS0', 'N0', 'HT', 'front2', 'FELT', 'made', 'NM', 'EDGE') if k not in A]
if need: out('STOPPED: c179\'s chain does not hold %s; no sum. The file wanting is the one that would give them: c160.py\'s names.' % ', '.join(need)); finish()
front2, made, HT, N0, NM, FELT, EDGE = (A[k] for k in ('front2', 'made', 'HT', 'N0', 'NM', 'FELT', 'EDGE'))
X0, X1, Y0, Y1 = A['X0'], A['X1'], A['Y0'], A['Y1']
unit = lambda V: V / np.maximum(np.linalg.norm(V, axis=-1, keepdims=True), 1e-30)
def anew(P, Prest, ref):
    c = np.cross(P[HT[:, 1]] - P[HT[:, 0]], P[HT[:, 2]] - P[HT[:, 0]])
    sgn = 1.0 if float(np.mean(np.einsum('ij,ij->i', unit(c), unit(ref[HT[:, 0]] + ref[HT[:, 1]] + ref[HT[:, 2]])))) >= 0 else -1.0
    c = c * sgn; _, g = np.unique(np.round(Prest, 6), axis=0, return_inverse=True); g = g.reshape(-1)
    S = np.zeros((int(g.max()) + 1, 3))
    for k in range(3): np.add.at(S, g[HT[:, k]], c)
    return unit(c), unit(S[g]), sgn, int(g.max()) + 1
same = np.array_equal(A['tP1'], B['tP1']) and np.array_equal(A['tP0'], B['tP0']) and np.array_equal(A['NS0'], B['NS0'])
FNt, VNt, sg, groups = anew(A['tP1'], A['tP0'], A['NS0'])
out('THE FILMS: trial %s; copy %s. Their moved points, rest points and stored normals are the same bytes: %s' % (TRIAL.split('/')[-1], COPY.split('/')[-1], 'YES' if same else 'NO'))
out('   points %d, faces %d; points at one rest place taken as one: %d places; winding sign %+.0f; points the trial\'s POSITION steps move: %d' % (
    len(A['tP1']), len(HT), groups, sg, int((np.linalg.norm(A['tP1'] - A['tP0'], axis=1) > 1e-9).sum())))
baseP = A.get('P1') if (A.get('P1') is not None and getattr(A.get('P1'), 'shape', None) == A['tP1'].shape) else None
if baseP is not None: FNb, VNb, _, _ = anew(baseP, A['P0'], N0)
dg = lambda a, b: float(np.degrees(np.arccos(max(-1.0, min(1.0, float(a @ b))))))
res = []
for sy in range(Y0, Y1 + 1):
    for sx in range(X0, X1 + 1):
        f = front2(sx + 0.5, sy + 0.5)
        if f is None or f[1] != 'head': continue
        t, w = f[2], f[3]; G = made(t, w); i = HT[t]; tf = FELT - G; tf = tf / np.linalg.norm(tf)
        mix = lambda N: unit(w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]])
        wd = lambda N: float(unit(NM @ mix(N)) @ tf)
        q = dict(x=sx - 642, y=sy, t=t, pick=(wd(A['NS']) < EDGE and wd(N0) >= EDGE))
        sm = mix(VNt); fl = FNt[t]
        q['tr'] = (dg(mix(A['NS']), sm), dg(mix(A['NS']), fl)); q['co'] = (dg(mix(B['NS']), sm), dg(mix(B['NS']), fl)); q['st'] = (dg(mix(A['NS0']), sm), dg(mix(A['NS0']), fl))
        q['ff'] = dg(sm, fl)
        if baseP is not None: q['ba'] = (dg(mix(N0), mix(VNb)), dg(mix(N0), FNb[t]))
        res.append(q)
the = [q for q in res if q['pick']]; oth = [q for q in res if not q['pick']]
out('CONTROL: head px of the block %d (c179: 3124); the px picked by the trial %d (412); box x 242..263 %d (353); distinct faces under the picked px: %d' % (
    len(res), len(the), sum(1 for q in the if 242 <= q['x'] <= 263), len(set(q['t'] for q in the))))
def st3(v): v = np.array(v); return '%.1f mean, %.1f middle, %.1f greatest' % (float(v.mean()), float(np.median(v)), float(v.max()))
def block(tag, sel):
    if not sel: out('%s: no px' % tag); return
    out('%s (%d px, %d faces). Degrees between the stored normal with its steps and the normal reckoned from the moved places:' % (tag, len(sel), len(set(q['t'] for q in sel))))
    for key, nm in (('tr', 'THE TRIAL (all its steps)'), ('co', 'THE COPY (mouthSmileLeft\'s step at nought)'), ('st', 'the trial\'s stored normal with NO step')):
        out('   %s: against the smooth normal made anew: %s' % (nm, st3([q[key][0] for q in sel])))
        out('      against the face\'s own flat normal: %s; px over 20 degrees (smooth): %d; over 40: %d' % (
            st3([q[key][1] for q in sel]), sum(1 for q in sel if q[key][0] > 20), sum(1 for q in sel if q[key][0] > 40)))
    if 'ba' in sel[0]:
        out('   THE BASE (its stored normal, no steps, against its own moved places): smooth %s' % st3([q['ba'][0] for q in sel]))
        out('      flat: %s' % st3([q['ba'][1] for q in sel]))
    else: out('   THE BASE: the chain does not hold its moved points in the trial\'s shape; not summed')
    out('   the smooth normal made anew against the face\'s flat normal: %s' % st3([q['ff'] for q in sel]))
    out('   px where the copy stands nearer the smooth normal than the trial does: %d; farther: %d' % (
        sum(1 for q in sel if q['co'][0] < q['tr'][0] - 1e-9), sum(1 for q in sel if q['co'][0] > q['tr'][0] + 1e-9)))
block('THE 412 PX', the)
block('OF THEM box x 242..263', [q for q in the if 242 <= q['x'] <= 263])
block('THE OTHER HEAD PX OF THE BLOCK', oth)
out('NOT IN THE SUM: how the head\'s builder reckoned his steps; the page\'s own shading. A smooth normal made anew is one way of summing;')
out('   c178 showed four ways give different figures. A sum on files, not a draw. It meets nothing.')
out('SECONDS by the tool\'s own count: %.1f' % (time.time() - T0))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
out('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
finish()
