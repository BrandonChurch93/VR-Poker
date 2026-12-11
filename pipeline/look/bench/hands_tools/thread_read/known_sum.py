# known_sum.py: the tools' own prints of the 22 copies (t_known_tools.txt) set beside known.py's print of the same copies (t_known.txt): the known answer,
# the control, and the three reads less the as-it-stands reads of the same files (the tool and the kept lay 35.9 steps, the one rule 37.0; rim 58.6).
import re
T = open('/tmp/wp/thr2/t_known_tools.txt').read().split('KEPT ')[1:]; K = [l.split(' | ') for l in open('/tmp/wp/thr2/t_known.txt').read().splitlines()[2:]]
g = lambda s, k: float(re.search(k + r' [\d.]+ = ([\d.]+)', s).group(1))
print('copy | kind | d, px | mean move along the normals, px | v = KNOWN ANSWER, steps | control | used | BY THE TOOL AS IT STANDS (its file; the copy of its lay) | rim by the tool | KEPT LAY (file; copy) | ONE RULE (file; copy) | gives the known answer within 0.3 (tool, kept, rule) | side of the 1 step bar: known; tool, kept, rule')
n = [0, 0, 0]; nb = [0, 0, 0]; used = 0; worst = [0, 0, 0]
for ci, (blk, k) in enumerate(zip(T, K)):
    L = blk.splitlines(); t, kp, ru = [l for l in L if 'tool:' in l][0], [l for l in L if 'kept:' in l][0], [l for l in L if 'rule:' in l][0]
    v = float(k[4]); ctl = float(k[5]); ok = abs(ctl - v) <= 0.2 + 1e-9
    r = [g(t, 'last 3 px') - 35.9, g(kp, 'last 3 px') - 35.9, g(ru, 'last 3 px') - 37.0]; rim = g(t, 'rim') - 58.6
    hit = [abs(x - v) <= 0.3 + 1e-9 for x in r]; side = lambda x: 'in' if abs(x) <= 1.0 + 1e-9 else 'OUT'; sb = [side(x) == side(v) for x in r]
    if ok:
        used += 1
        for i in range(3): n[i] += hit[i]; nb[i] += sb[i]; worst[i] = max(worst[i], abs(r[i] - v))
    print('%2d | %s | %s | %s | %+.1f | %+.2f | %s | %+.1f; %+.2f | %+.1f | %+.1f; %+.2f | %+.1f; %+.2f | %s | %s; %s' % (ci, k[0], k[1], k[2], v, ctl, 'yes' if ok else 'NO', r[0], float(k[6]), rim, r[1], float(k[7]), r[2], float(k[8]),
          ', '.join('yes' if h else 'no' for h in hit), side(v), ', '.join(side(x) for x in r)))
print('copies used (control within 0.2): %d of %d' % (used, len(K)))
for i, nm in enumerate(('the tool as it stands', 'the kept lay', 'the one rule')):
    print('%s: gives the known answer within 0.3 on %d of %d; on the known answer\'s side of the 1 step bar on %d of %d; farthest from the known answer %.1f steps' % (nm, n[i], used, nb[i], used, worst[i]))
