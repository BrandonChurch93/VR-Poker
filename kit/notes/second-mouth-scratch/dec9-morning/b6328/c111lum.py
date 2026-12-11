#!/usr/bin/env python3
# c111lum.py <log>: a read at rest of c111's print. For each corner box, the px drawn as the hollow (555) by their least
# point: how many, how many under the row's dark cut of 40, their Lum from least to most, and their mm behind the corner
# point. And the px drawn as the head's 000 under Lum 60. Draws nothing, makes nothing, moves no bar.
import re, sys
log = open(sys.argv[1], errors='replace').read().split('\n')
body = [l for l in log if '[mouthhold SCRATCH c111] film' in l][0].split('no bar: ', 1)[1]; parts = body.split(' || ')
cz = [float(m) for m in re.findall(r'by the print\'s own sums at px [\d.]+, [\d.]+, ([\d.]+) mm', body)]
rx = re.compile(r'(\d+),(\d+) \(([a-z ]+), Lum ([\d.]+)( dark)?\): as drawn (.*?) ([\d.]+) mm, point (\d+); next')
k = 0
for p in parts:
    if 'px by px: ' not in p: continue
    side = p.split(', box x ')[0]; zc = cz[k]; k += 1
    rows = [rx.match(q) for q in re.split(r'; (?=\d+,\d+ \()', p.split('px by px: ', 1)[1])]
    print('==== %s (the corner point %.1f mm from the eye) ====' % (side, zc))
    for pt in sorted({r[8] for r in rows if ' 555 ' in r[6] + ' '}):
        g = [r for r in rows if ' 555 ' in r[6] + ' ' and r[8] == pt]; L = [float(r[4]) for r in g]; z = [float(r[7]) - zc for r in g]
        print('  hollow, least point %s: %d px, %d under Lum 40; Lum %.1f to %.1f (middle %.1f); %.1f to %.1f mm behind the corner point; x %d to %d' % (pt, len(g), sum(1 for r in g if r[5]), min(L), max(L), sorted(L)[len(L) // 2], min(z), max(z), min(int(r[1]) for r in g), max(int(r[1]) for r in g)))
    H = [float(r[4]) for r in rows if ' 555 ' in r[6] + ' ']
    print('  the hollow\'s px by Lum: under 10: %d; 10 to 19.9: %d; 20 to 29.9: %d; 30 to 39.9: %d; 40 to 59.9: %d; 60 and over: %d' % tuple(sum(1 for v in H if a <= v < b) for a, b in ((0, 10), (10, 20), (20, 30), (30, 40), (40, 60), (60, 999))))
    S = [r for r in rows if ' 000 ' in r[6] + ' ']
    print('  the head\'s 000 px: %d; under Lum 40: %d; 40 to 59.9: %d; 60 and over: %d; least Lum %.1f' % (len(S), sum(1 for r in S if float(r[4]) < 40), sum(1 for r in S if 40 <= float(r[4]) < 60), sum(1 for r in S if float(r[4]) >= 60), min(float(r[4]) for r in S)))
