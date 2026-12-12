#!/usr/bin/env python3
# c189.py <c160's own eight words, the print limit sixth> <the trial draw's log>  -- B6901 (1), second read: by file alone.
# No draw, no make. Writes nothing. Meets nothing. Names no value for the game.
# The sum of each of the 10 lights at the 412 px of row 1's block (the head px whose normal's dot with the way to the
# felt's point stands under hfFelt's low edge 0.20 by the trial's own normals and not by the base's), once with the
# base's stored normals and once with the trial's own (its stored normal moved by its NORMAL steps at the still's weights).
# The lights are c123's: read from the page's own line in the fifth word's log (kind, strength, colour, place, aim, cone,
# reach, decay), summed by c123's light(): strength x colour's light x fall with distance x cone x max(0, normal . way).
# NOT IN THE SUM: shadows; the page's WRAP and FELT terms on the skin; shine; the curve from light to Lum; whether the page
# draws another thing in front. So the sum can name which lamp a turned normal faces more; it cannot say what the page draws.
import sys, json, time, re
import numpy as np
SRC9 = open('/tmp/l99/c179.py').read().split('\n')
a9 = [k for k, s in enumerate(SRC9) if s.startswith('import sys')][0]; b9 = [k for k, s in enumerate(SRC9) if s.startswith('# the whole block')][0]
exec('\n'.join(SRC9[a9:b9]))
LIM = int(sys.argv[6]); LOGT = sys.argv[9] if len(sys.argv) > 9 else None
def finish():
    for s in lines[:LIM]: print(s[:200])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
how = 'already in c179\'s chain'
if 'light' not in globals() or 'lamps' not in globals() or not globals().get('lamps'):
    SRC3 = open('/tmp/l99/c123.py').read().split('\n')
    a3 = [k for k, s in enumerate(SRC3) if s.startswith('# lamps of c112')][0]; b3 = [k for k, s in enumerate(SRC3) if s.startswith('rows = []; lampsum')][0]
    if 'rd' not in globals(): rd = lambda p: open(p, errors='replace').read().split('\n')
    if 'LOG112' not in globals(): LOG112 = sys.argv[5]
    if 'W709' not in globals(): W709 = np.array([0.2126, 0.7152, 0.0722])
    exec('\n'.join(SRC3[a3:b3])); how = 'taken anew from c123.py lines %d to %d' % (a3 + 1, b3)
if not lamps: out('STOPPED: no lamp read from the fifth word\'s log; no sum'); finish()
short = lambda s: s.split('.')[-1]
now = {}
if LOGT:
    for s in open(LOGT, errors='replace').read().split('\n'):
        if 'p3 lamps:' in s:
            for m in re.finditer(r'world\.light\.([\w\-]+)=([\d.]+)', s): now[m.group(1)] = float(m.group(2))
            break
agree = sum(1 for Lq in lamps if short(Lq['name']) in now and abs(now[short(Lq['name'])] - Lq['s']) < 1e-3)
out('THE LAMPS (%s): %d read from %s. CONTROL against last night\'s draw of the trial (%s): %d names there, %d of mine with the same name and strength' % (how, len(lamps), sys.argv[5], LOGT, len(now), agree))
fl9 = [Lq for Lq in lamps if short(Lq['name']) == 'lamp-bounce']
out('   kinds: %s. The felt\'s point of c156 stands %s from the lamp named lamp-bounce' % (', '.join('L%d %s %s' % (Lq['k'], short(Lq['name']), Lq['kind'].replace('Light', '')) for Lq in lamps),
    ('%.0f mm' % (float(np.linalg.norm(fl9[0]['at'] - FELT)) * 1000)) if fl9 else 'no such lamp'))
res = []
for sy in range(Y0, Y1 + 1):
    for sx in range(X0, X1 + 1):
        f = front2(sx + 0.5, sy + 0.5)
        if f is None or f[1] != 'head': continue
        t, w = f[2], f[3]; G = made(t, w); i = HT[t]; rest = w[0] * P0[i[0]] + w[1] * P0[i[1]] + w[2] * P0[i[2]]; tf = FELT - G; tf = tf / np.linalg.norm(tf)
        def nv(N):
            v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; v = v / np.linalg.norm(v); n = NM @ v; return v, n / np.linalg.norm(n)
        vb, nb = nv(N0); vo, no = nv(NS)
        Eb, sb = light(G, nb, 'A'); Eo, so = light(G, no, 'A')
        res.append(dict(x=sx - 642, y=sy, db=float(nb @ tf), do=float(no @ tf), fb=felt(G, nb, vb, rest)['fe'], fo=felt(G, no, vo, rest)['fe'], Eb=Eb, Eo=Eo, sb=sb, so=so, nyb=float(nb[1]), nyo=float(no[1])))
mm = lambda v: float(np.mean(v)) if len(v) else float('nan')
the = [q for q in res if q['do'] < EDGE and q['db'] >= EDGE]; oth = [q for q in res if not (q['do'] < EDGE and q['db'] >= EDGE)]
out('CONTROL: head px of the block %d (c179: 3124); under the edge by the trial\'s own and not by the base %d (c179: 412); of them box x 242..263 %d (353), box x 220..241 %d (59)' % (
    len(res), len(the), sum(1 for q in the if 242 <= q['x'] <= 263), sum(1 for q in the if 220 <= q['x'] <= 241)))
def block(tag, sel):
    if not sel: out('%s: no px' % tag); return
    out('%s (%d px): the 10 lights summed: base %.4f, trial %.4f (trial - base %+.4f; trial over base at %d px, under at %d). hfFelt: base %.3f, trial %.3f. The normal\'s up part: base %.3f, trial %.3f' % (
        tag, len(sel), mm([q['Eb'] for q in sel]), mm([q['Eo'] for q in sel]), mm([q['Eo'] - q['Eb'] for q in sel]), sum(1 for q in sel if q['Eo'] > q['Eb'] + 1e-9), sum(1 for q in sel if q['Eo'] < q['Eb'] - 1e-9),
        mm([q['fb'] for q in sel]), mm([q['fo'] for q in sel]), mm([q['nyb'] for q in sel]), mm([q['nyo'] for q in sel])))
    rows_ = []
    for Lq in lamps:
        k = Lq['k']; b = [q['sb'].get(k, 0.0) for q in sel]; o = [q['so'].get(k, 0.0) for q in sel]
        rows_.append((mm(o) - mm(b), k, short(Lq['name']), mm(b), mm(o), sum(1 for p_, q_ in zip(b, o) if q_ > p_ + 1e-9), sum(1 for p_, q_ in zip(b, o) if q_ < p_ - 1e-9), sum(1 for p_ in b if p_ > 0), sum(1 for q_ in o if q_ > 0)))
    for d_, k, nm_, b_, o_, up, dn, lb, lo in sorted(rows_, reverse=True):
        out('   L%d %s: base %.4f, trial %.4f (%+.4f); the trial over at %d px, under at %d; px it lights at all: base %d, trial %d' % (k, nm_, b_, o_, d_, up, dn, lb, lo))
block('THE 412 PX', the)
block('   OF THEM box x 242..263', [q for q in the if 242 <= q['x'] <= 263])
block('THE OTHER HEAD PX OF THE BLOCK', oth)
out('READ WITH IT (c183.out, the page\'s own stills): at the 412 px mean Lum with the felt\'s lamp at nought: base 75.0, trial 86.3; as drawn 81.5 and 86.3.')
out('NOT IN THE SUM: shadows, the page\'s WRAP and FELT terms, shine, the curve from light to Lum, any other thing drawn in front. A sum on files, not a draw. It meets nothing.')
out('SECONDS by the tool\'s own count: %.1f' % (time.time() - T_START))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
finish()
