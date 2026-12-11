# rw3.py: from rows_weight.py's tables at frames 400, 833 and 1500 (t_rows_weight_F.txt), per frame and tier over the lines of the right
# cuff: the rim over the tool's cuff and over the cloth alone (thread steps left out of the band 0.06 to 0.18 W), the tiers' gap in each,
# the tool's cuff over the cloth alone, the thread's steps of 25 and its luma at most. Means over lines are said as means. A table of
# numbers already printed; no picture is opened.
import re, numpy as np
print('frame | tier | lines | rim over the cuff, by line | rim over the cloth alone, by line | cuff over the cloth alone, by line | thread steps of 25 | thread luma at most over the cuff')
G = {}
for F in ('400', '833', '1500'):
    M = {}
    for l in open('/tmp/wp/hemr/t_rows_weight_%s.txt' % F):
        p = [x.strip() for x in l.split('|')]
        m = re.match(r'ours (rough|film) (\d+) right, line (\d)', p[0])
        if not m or len(p) < 7: continue
        M.setdefault(m.group(1), []).append((float(p[5]), float(p[6]), float(p[4]), int(p[1].split()[0]), float(p[2].split(' to ')[1])))
    for t in ('rough', 'film'):
        a = np.array(M[t]); G[(F, t)] = a
        print('%s | %s | %d | %s | %s | %s | %s | %s' % (F, t, len(a), ', '.join('%.3f' % v for v in a[:, 0]), ', '.join('%.3f' % v for v in a[:, 1]), ', '.join('%.3f' % v for v in a[:, 2]), ', '.join('%d' % v for v in a[:, 3]), ', '.join('%.2f' % v for v in a[:, 4])))
print()
print('frame | gap over the cuff, rough less film, by line | mean | gap over the cloth alone, by line | mean | the mean gap the thread holds | rim over the cloth alone against (H1n) 1.279 to 1.403: rough mean, film mean')
for F in ('400', '833', '1500'):
    r, f = G[(F, 'rough')], G[(F, 'film')]; n = min(len(r), len(f)); a = r[:n, 0] - f[:n, 0]; b = r[:n, 1] - f[:n, 1]
    print('%s | %s | %.3f | %s | %.3f | %.3f | %.3f, %.3f' % (F, ', '.join('%+.3f' % v for v in a), a.mean(), ', '.join('%+.3f' % v for v in b), b.mean(), a.mean() - b.mean(), r[:, 1].mean(), f[:, 1].mean()))
