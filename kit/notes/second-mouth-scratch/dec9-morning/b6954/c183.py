#!/usr/bin/env python3
# c183.py <c160's own eight words, the print limit sixth> <base draw's log> <trial draw's log>  -- B6881 (1): by file alone.
# The mean Lum the two page draws of last night printed (row 1's block, 132 x 41 px, first still and felt-at-nought still),
# trial against base, at the 412 px that c179 finds under hfFelt's edge by the trial's own steps and not by the base.
# The px sets come from c179's own code, run to the letter up to its line "n = len(res)". The logs are read as c171 reads them.
# Writes nothing. No draw, no make. Meets nothing. Names no value.
import sys, json, time
import numpy as np
LOGB, LOGT = sys.argv[9], sys.argv[10]
SRC9 = open('/tmp/l99/c179.py').read().split('\n')
a9 = [k for k, s in enumerate(SRC9) if s.startswith('import sys')][0]; b9 = [k for k, s in enumerate(SRC9) if s.startswith('n = len(res)')][0]
exec('\n'.join(SRC9[a9:b9]))
def blocks(path):
    pr = [s.split('] film probe ', 1)[1].rstrip() for s in open(path, errors='replace') if '] film probe ' in s]; o = {}
    for nm in ('p3 block first', 'p4 block control', 'p4 block nought'):
        m = [s[len(nm) + 2:] for s in pr if s.startswith(nm + ': ') and len(s) == len(nm) + 2 + 132 * 41 * 6]
        o[nm] = m[0] if len(m) == 1 else None
    return o
def lum(h, bx, sy):
    k = ((sy - 518) * 132 + (bx + 642 - 774)) * 6; r, g, b = int(h[k:k + 2], 16), int(h[k + 2:k + 4], 16), int(h[k + 4:k + 6], 16)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
B = blocks(LOGB); T = blocks(LOGT)
have = dict(base_first=B['p3 block first'] is not None, base_nought=B['p4 block nought'] is not None, trial_first=T['p3 block first'] is not None, trial_nought=T['p4 block nought'] is not None)
out('THE LOGS: a whole block of 132 x 41 px (5,412) stands in: the base\'s first still %s, the base\'s nought still %s, the trial\'s first still %s, the trial\'s nought still %s' % tuple('YES' if have[k] else 'NO' for k in ('base_first', 'base_nought', 'trial_first', 'trial_nought')))
if not all(have.values()):
    out('NOT READ: a block is missing; nothing more is summed.'); done()
headpx = {(q['x'], q['y']): q for q in res}
new = [(q['x'], q['y']) for q in res if q['own'][0] < EDGE and q['base'][0] >= EDGE]
other = [(q['x'], q['y']) for q in res if not (q['own'][0] < EDGE and q['base'][0] >= EDGE)]
teeth = [(sx - 642, sy) for sy in range(Y0, Y1 + 1) for sx in range(X0, X1 + 1) if (sx - 642, sy) not in headpx]
seven = [(256, 533), (257, 533), (258, 533), (258, 532), (260, 533), (260, 532), (260, 531)]
def row(nm_, sel):
    if not sel: out('%s: 0 px' % nm_); return
    b0 = np.array([lum(B['p3 block first'], x, y) for x, y in sel]); b1 = np.array([lum(B['p4 block nought'], x, y) for x, y in sel])
    t0 = np.array([lum(T['p3 block first'], x, y) for x, y in sel]); t1 = np.array([lum(T['p4 block nought'], x, y) for x, y in sel])
    out('%s, %d px: mean Lum as it stands: base %.1f, trial %.1f (trial less base %+.1f; trial under base at %d px, over at %d). With the felt\'s lamp at nought: base %.1f, trial %.1f (%+.1f; under at %d). The lamp\'s part (stands less nought): base %.1f, trial %.1f' % (
        nm_, len(sel), b0.mean(), t0.mean(), (t0 - b0).mean(), int((t0 < b0).sum()), int((t0 > b0).sum()), b1.mean(), t1.mean(), (t1 - b1).mean(), int((t1 < b1).sum()), (b0 - b1).mean(), (t0 - t1).mean()))
row('CONTROL, the 7 px of the +x end (c166 and c171 had base 53.6 and 26.2, trial 43.3 and 43.1)', seven)
row('THE 412 PX (under the edge by the trial\'s own steps, not by the base)', new)
row('  of them, box x 242..263', [p for p in new if p[0] >= 242])
row('  of them, box x 220..241', [p for p in new if p[0] < 242])
row('THE OTHER HEAD PX of the block', other)
row('  of them, box x 220..263', [p for p in other if p[0] >= 220])
row('  of them, box x 132..219', [p for p in other if p[0] < 220])
row('THE PX WHERE teeth_upper stands in front by depth', teeth)
out('NOT READ: whether the page draws another thing in front of the head at a px. The two stills are one draw each; what moves between two draws of one film is not read.')
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
done()
