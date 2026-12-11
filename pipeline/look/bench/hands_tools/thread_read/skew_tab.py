# skew_tab.py: no picture opened. From t_skew_TIER.txt (skew_read.py's print): per tier and stretch, as it stands beside the wave out:
# the least top found (the first row's place, W in), the rim, the last 3 px and the teeth; then the moves' least and greatest.
import re
for tier in ('rough', 'film'):
    r = {}
    for l in open('/tmp/wp/thr2/t_skew_%s.txt' % tier):
        m = re.match(r'\s+(\S+) (left|right), (\w+): rows ([0-9., ]+) W in \| rim ([0-9.]+), last 3 px ([0-9.]+), teeth ([0-9.]+)', l)
        if m: r[(m.group(1), m.group(2), m.group(3))] = (min(float(x) for x in m.group(4).split(',')), float(m.group(5)), float(m.group(6)), float(m.group(7)))
    mv = [[], [], []]
    for side in ('left', 'right'):
        for tag in ('first', 'middle', 'last'):
            a, b = r[('as_it_stands', side, tag)], r[('flat', side, tag)]
            for k in range(3): mv[k].append(b[k + 1] - a[k + 1])
            print('%s %s, %s: first top %.3f -> %.3f W in | rim %.3f -> %.3f | last 3 px %.3f -> %.3f | teeth %.3f -> %.3f' % (tier, side, tag, a[0], b[0], a[1], b[1], a[2], b[2], a[3], b[3]))
    print('%s: the moves: rim %+.3f to %+.3f | last 3 px %+.3f to %+.3f | teeth %+.3f to %+.3f | teeth with the wave out %.3f to %.3f | last 3 px as it stands %.3f to %.3f, wave out %.3f to %.3f' % (tier, min(mv[0]), max(mv[0]), min(mv[1]), max(mv[1]), min(mv[2]), max(mv[2]), min(v[3] for k, v in r.items() if k[0] == 'flat'), max(v[3] for k, v in r.items() if k[0] == 'flat'), min(v[2] for k, v in r.items() if k[0] == 'as_it_stands'), max(v[2] for k, v in r.items() if k[0] == 'as_it_stands'), min(v[2] for k, v in r.items() if k[0] == 'flat'), max(v[2] for k, v in r.items() if k[0] == 'flat')))
