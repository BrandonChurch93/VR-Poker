# sw_tab.py: no picture opened. From sw_read.sh's prints: per tier, cuff and stretch, the standing tree's kept still beside the build's, by the old
# tool (skew_read.py, hem_rows.py) and by the one rule (hem_rows_g.py, HEM_ZERO=sub): the first row's place, the rim, the last 3 px, the teeth; and how
# far the hem's found line lies on the build's still from the standing still's, px, at the standing line's eight points (plus = lower in the still).
import re
def rd(f):
    r = {}; ln = {}
    for l in open(f):
        m = re.match(r'\s+(\S+) (left|right), (\w+): rows ([0-9., ]+) W in \| rim ([0-9.]+), last 3 px ([0-9.]+), teeth ([0-9.]+)', l)
        if m: w = [float(x) for x in m.group(4).split(',')]; r[(m.group(2), m.group(3))] = (w, float(m.group(5)), float(m.group(6)), float(m.group(7)))
        m = re.match(r'(\S+) (left|right): the found line less the old, px: (.*)', l)
        if m: ln[m.group(2)] = [float(x) for x in m.group(3).split()]
    return r, ln
for tier in ('rough', 'film'):
    for tool, pre in (('by the old tool', 't_skew'), ('by the one rule', 't_skewg')):
        a, la = rd('%s_st_%s.txt' % (pre, tier)); b, lb = rd('%s_os_%s.txt' % (pre, tier)); mv = [[], [], []]
        for side in ('left', 'right'):
            if tool == 'by the old tool': print('%s %s: the hem\'s found line, the build less the standing, px: %s' % (tier, side, ' '.join('%+.1f' % (y - x) for x, y in zip(la[side], lb[side]))))
            for tag in ('first', 'middle', 'last'):
                p, q = a[(side, tag)], b[(side, tag)]
                for k in range(3): mv[k].append(q[k + 1] - p[k + 1])
                print('%s %s, %s, %s: rows %s -> %s W in | rim %.3f -> %.3f | last 3 px %.3f -> %.3f | teeth %.3f -> %.3f' % (tier, side, tag, tool, ', '.join('%.3f' % x for x in p[0]), ', '.join('%.3f' % x for x in q[0]), p[1], q[1], p[2], q[2], p[3], q[3]))
        print('%s, %s: the moves: rim %+.3f to %+.3f | last 3 px %+.3f to %+.3f | teeth %+.3f to %+.3f | on the build: rim %.3f to %.3f, last 3 px %.3f to %.3f, teeth %.3f to %.3f' % (tier, tool, min(mv[0]), max(mv[0]), min(mv[1]), max(mv[1]), min(mv[2]), max(mv[2]),
              min(v[1] for v in b.values()), max(v[1] for v in b.values()), min(v[2] for v in b.values()), max(v[2] for v in b.values()), min(v[3] for v in b.values()), max(v[3] for v in b.values())))
