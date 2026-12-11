# known_sum2.py TAG: known_sum.py made general (B6122 (3)): the tools' own prints of the 22 copies (t_known_tools_TAG.txt) beside known.py's print of
# the same copies (t_known_TAG.txt): the known answer, the control, and the three reads less the as-it-stands reads of the same still by the same
# files (t_known_as_TAG.txt). Same tolerances: used when the control is within 0.2; gives the known answer within 0.3; the bar's side 1 step.
import re, sys
tag = sys.argv[1]; D = '/tmp/wp/thr2/'
T = open(D + 't_known_tools_%s.txt' % tag).read().split('KEPT ')[1:]; K = [l.split(' | ') for l in open(D + 't_known_%s.txt' % tag).read().splitlines()[2:]]
g = lambda s, k: float(re.search(k + r' [\d.]+ = ([\d.]+)', s).group(1))
AS = {l.split(':')[0].strip(): l for l in open(D + 't_known_as_%s.txt' % tag).read().splitlines()}
b = [g(AS['tool'], 'last 3 px'), g(AS['kept'], 'last 3 px'), g(AS['rule'], 'last 3 px')]; brim = g(AS['tool'], 'rim')
print('as it stands, last 3 px in steps: by the old tool %.1f, kept lay %.1f, one rule %.1f; rim by the old tool %.1f' % (b[0], b[1], b[2], brim))
print('copy | kind | d, px | mean move along the normals, px | v = KNOWN ANSWER, steps | control | used | BY THE OLD TOOL (its file; the copy of its lay) | rim by the old tool | KEPT LAY (file; copy) | ONE RULE (file; copy) | gives the known answer within 0.3 (old tool, kept, rule) | side of the 1 step bar: known; old tool, kept, rule')
n = [0, 0, 0]; nb = [0, 0, 0]; used = 0; worst = [0, 0, 0]; miss = []
for ci, (blk, k) in enumerate(zip(T, K)):
    L = blk.splitlines(); t, kp, ru = [l for l in L if 'tool:' in l][0], [l for l in L if 'kept:' in l][0], [l for l in L if 'rule:' in l][0]
    v = float(k[4]); ctl = float(k[5]); ok = abs(ctl - v) <= 0.2 + 1e-9
    r = [g(t, 'last 3 px') - b[0], g(kp, 'last 3 px') - b[1], g(ru, 'last 3 px') - b[2]]; rim = g(t, 'rim') - brim
    hit = [abs(x - v) <= 0.3 + 1e-9 for x in r]; side = lambda x: 'in' if abs(x) <= 1.0 + 1e-9 else 'OUT'; sb = [side(x) == side(v) for x in r]
    if ok:
        used += 1
        for i in range(3): n[i] += hit[i]; nb[i] += sb[i]; worst[i] = max(worst[i], abs(r[i] - v))
        if not sb[2]: miss.append('copy %d (%s, d %s, v %+.1f): the rule reads %+.1f' % (ci, k[0], k[1], v, r[2]))
    print('%2d | %s | %s | %s | %+.1f | %+.2f | %s | %+.1f; %+.2f | %+.1f | %+.1f; %+.2f | %+.1f; %+.2f | %s | %s; %s' % (ci, k[0], k[1], k[2], v, ctl, 'yes' if ok else 'NO', r[0], float(k[6]), rim, r[1], float(k[7]), r[2], float(k[8]),
          ', '.join('yes' if h else 'no' for h in hit), side(v), ', '.join(side(x) for x in r)))
print('copies used (control within 0.2): %d of %d' % (used, len(K)))
for i, nm in enumerate(('the old tool', 'the kept lay', 'the one rule')):
    print('%s: gives the known answer within 0.3 on %d of %d; on the known answer\'s side of the 1 step bar on %d of %d; farthest from the known answer %.1f steps' % (nm, n[i], used, nb[i], used, worst[i]))
print('the one rule off the bar\'s side on used copies: %s' % ('; '.join(miss) if miss else 'none'))
