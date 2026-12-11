# trough_tab.py: the needle's trough beside the twin rows, read from the print already made (t_thr_place.txt: hem_rows.py --rows, the luma
# across the cuff over the cuff's body, 41 steps of 0.005 W from the hem's seen edge inward). No picture is opened: a table from a table.
# For each cuff: the rows' places (the least and the greatest peak printed), the least luma from 0.020 W on the hem's side of the first row
# to 0.020 W past the second (the trough), the greatest luma there (the thread's own), and the trough over the thread.
import re, sys
L = open('/tmp/wp/thr2/t_thr_place.txt').read().splitlines(); rows = []
for i, l in enumerate(L):
    if l.startswith('   rows:'):
        name = L[i - 1].split(':')[0]; w = [float(x) for x in re.findall(r'= ([\d.]+) W in', l)]; lu = [float(x) for x in L[i + 2].split()[1:]]
        a, b = min(w) - 0.020, max(w) + 0.020; idx = [k for k in range(len(lu)) if a - 1e-9 <= k * 0.005 <= b + 1e-9]; seg = [lu[k] for k in idx]
        between = [lu[k] for k in range(len(lu)) if min(w) + 0.015 <= k * 0.005 <= max(w) - 0.015]
        rows.append((name, min(w), max(w), min(seg), max(seg), min(seg) / max(seg), min(between) if between else float('nan')))
        print('%-28s rows %.3f, %.3f W in | least %.2f | greatest %.2f | least over greatest %.3f | least between the rows %.2f' % rows[-1])
for nm, sel in (('the copies', [r for r in rows if not r[0].startswith('ours')]), ('ours', [r for r in rows if r[0].startswith('ours')])):
    print('%s (%d cuffs): least %.2f to %.2f; greatest %.2f to %.2f; least over greatest %.3f to %.3f; least between the rows %.2f to %.2f' % (nm, len(sel), min(r[3] for r in sel), max(r[3] for r in sel), min(r[4] for r in sel), max(r[4] for r in sel), min(r[5] for r in sel), max(r[5] for r in sel), min(r[6] for r in sel), max(r[6] for r in sel)))
