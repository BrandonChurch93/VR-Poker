# e8_hemtab.py X: no picture opened. From the prints of e8_read.sh X and the seventh way's kept prints: the hem's rim and last 3 px, in steps of 255
# and over the cuff, by the tool as it stands, by the kept lay, and by the one rule (the zero between the grid's lines), each still and cuff.
import re, sys
X = sys.argv[1]; T = '/tmp/wp/thr2/'
def rd(f):
    o = {}
    try: L = open(T + f).read().splitlines()
    except OSError: return o
    for l in L:
        m = re.search(r'^(\w+) (\w+) (\w+)\s+cuff (\d+\.\d) \| sleeve (\d+\.\d) .*rim (\d\.\d{3}) = (\d+\.\d) \| last 3 px (\d\.\d{3}) = (\d+\.\d)', l)
        if m: o[(m.group(1), m.group(2), m.group(3))] = m.groups()[3:]
    return o
for t in ('rough', 'film'):
    S = {'this tip, tool': rd('t_e8%s_%s_hem.txt' % (X, t)), 'this tip, kept lay (its own as it stands)': rd('t_e8%s_%s_frozen_hem.txt' % (X, t)), 'this tip, one rule': rd('t_e8%s_%s_zsub_hem.txt' % (X, t)),
         'seventh way, tool': rd('t_frw8_%s_hem.txt' % t), 'seventh way, kept lay': rd('t_frw8_%s_frozen_hem.txt' % t), 'seventh way, one rule': rd('t_lay_rule_zsub_%s8.txt' % t), 'standing still again, tool / one rule': rd('t_e8%s_%s_std_hem.txt' % (X, t))}
    for nm, o in S.items():
        for c in ('left', 'right'):
            a, d = o.get((t, 'as_it_stands', c)), o.get((t, 'd008', c)); s = o.get((t, 'standing', c))
            if a and d: print('%s %s | %s | as it stands: cuff %s, rim %s = %s, last 3 px %s = %s | fed: cuff %s, rim %s = %s, last 3 px %s = %s | moved, steps: rim %+.1f, last 3 px %+.1f' % (t, c, nm, a[0], a[2], a[3], a[4], a[5], d[0], d[2], d[3], d[4], d[5], float(d[3]) - float(a[3]), float(d[5]) - float(a[5])))
            elif d: print('%s %s | %s | fed alone in this print: cuff %s, rim %s = %s, last 3 px %s = %s' % (t, c, nm, d[0], d[2], d[3], d[4], d[5]))
            elif s: print('%s %s | %s (the last print read wins) | cuff %s, rim %s = %s, last 3 px %s = %s' % (t, c, nm, s[0], s[2], s[3], s[4], s[5]))
