#!/usr/bin/env python3
# c112read.py <c112 log>: reads the log's own [mouthpage SCRATCH c112] film lines (B6346 (2)): the lamps' head line and
# the 3 px right over the outline's top in every column. Groups the px and prints, for each group: how many, on which
# draw and part, Lum as lit, Lum with the paint alone, the share, the flat normal's angle with straight up, with the way
# to the eye and with the way to each lit lamp, and how many px stand outside a cone. Groups: E the ends' px under Lum 70
# in one run right over the top (row 1's own px outside the outline); EL the lit px of the same columns; M1 the middle's
# px right over the top; M3 the middle's three px; then the ends by side. Draws nothing, makes nothing, moves no bar.
import re, sys, math
log = open(sys.argv[1], errors='replace').read().split('\n')
ls = [l for l in log if l.startswith('[mouthpage SCRATCH c112] film')]
print('c112 lines of the film: %d' % len(ls))
body = [l.split(', no bar: ', 1)[1] for l in ls]
fail = [b for b in body if b.startswith('the print failed')]
if fail: print('THE PRINT FAILED: ' + fail[0][:300])
head = [b for b in body if b.startswith('lamps: ')]
if head:
    h = head[0]
    m = re.search(r'under the root \((.*?)\) (\d+) lamps, (\d+) with a strength over 0: (.*); the root\'s surround map: (\w+); the eye at (.*) mm$', h)
    print('the root: %s; lamps %s, lit %s; surround map: %s; the eye at %s mm' % (m.group(1), m.group(2), m.group(3), m.group(5), m.group(6)))
    lamps = m.group(4).split('; ')
    for l in lamps: print('  ' + l[:230])
else:
    lamps = []
PX = re.compile(r'^(\d+),(\d+): lit ([\d.]+), paint ([\d.]+); (.*)$')
TR = re.compile(r'^(.+?), (skin|mark \d|tongue|gums|hollow|mixed \d+|its own draw), (front|back), point (\d+), ([\d.]+) mm, at (-?\d+) (-?\d+) (-?\d+); up (\S+), eye (\S+), lamps ?(.*)$')
px = []
for b in body:
    if not b.startswith('px: '): continue
    for s in b[4:].split(' | '):
        m = PX.match(s.strip())
        if not m: print('UNREAD: ' + s[:120]); continue
        d = {'x': int(m.group(1)), 'y': int(m.group(2)), 'lit': float(m.group(3)), 'paint': float(m.group(4)), 'tri': None}
        t = TR.match(m.group(5))
        if t:
            d.update(tri=t.group(1), part=t.group(2), face=t.group(3), point=int(t.group(4)), mm=float(t.group(5)), at=(int(t.group(6)), int(t.group(7)), int(t.group(8))), up=t.group(9), eye=t.group(10), lamps=t.group(11).split())
        px.append(d)
cols = {}
for d in px: cols.setdefault(d['x'], []).append(d)
xs = sorted(cols)
print('px read: %d in %d columns (box x %d to %d); with nothing drawn by the sums: %d' % (len(px), len(xs), xs[0], xs[-1], sum(1 for d in px if d['tri'] is None)))
for x in xs: cols[x].sort(key=lambda d: -d['y'])
MID0, MID1 = 153, 242
E, EL, M1, M3 = [], [], [], []
for x in xs:
    c = cols[x]
    if MID0 <= x <= MID1:
        M1.append(c[0]); M3.extend(c)
    else:
        run = True
        for d in c:
            if run and d['lit'] < 70: E.append(d)
            else: run = False; EL.append(d)
def num(s):
    try: return float(s.rstrip('os'))
    except ValueError: return None
def mean(v):
    v = [q for q in v if q is not None]
    return sum(v) / len(v) if v else float('nan')
def say(label, g):
    if not g: print('%s: none' % label); return
    by = {}
    for d in g:
        k = 'nothing' if d['tri'] is None else '%s, %s, %s' % (d['tri'], d['part'], d['face'])
        by[k] = by.get(k, 0) + 1
    t = [d for d in g if d['tri'] is not None]
    sh = [d['lit'] / max(1.0, d['paint']) for d in g]
    out = '%s: %d px in %d columns; as drawn: %s; lit Lum %.1f to %.1f, mean %.1f; paint alone %.1f to %.1f, mean %.1f; share lit over paint %.2f to %.2f, mean %.2f' % (
        label, len(g), len({d['x'] for d in g}), '; '.join('%s: %d' % kv for kv in sorted(by.items(), key=lambda kv: -kv[1])), min(d['lit'] for d in g), max(d['lit'] for d in g), mean([d['lit'] for d in g]),
        min(d['paint'] for d in g), max(d['paint'] for d in g), mean([d['paint'] for d in g]), min(sh), max(sh), mean(sh))
    if t:
        out += '; least points %d to %d; mm from the eye %.1f to %.1f' % (min(d['point'] for d in t), max(d['point'] for d in t), min(d['mm'] for d in t), max(d['mm'] for d in t))
        out += '; the flat normal with straight up: mean %.0f degrees (%.0f to %.0f); with the way to the eye: mean %.0f (%.0f to %.0f)' % (
            mean([num(d['up']) for d in t]), min(num(d['up']) for d in t), max(num(d['up']) for d in t), mean([num(d['eye']) for d in t]), min(num(d['eye']) for d in t), max(num(d['eye']) for d in t))
        nl = max(len(d['lamps']) for d in t)
        parts = []
        for k in range(nl):
            a = [num(d['lamps'][k]) for d in t if k < len(d['lamps'])]
            o = sum(1 for d in t if k < len(d['lamps']) and d['lamps'][k].endswith('o'))
            s = any(d['lamps'][k].endswith('s') for d in t if k < len(d['lamps']))
            cs = mean([max(0.0, math.cos(math.radians(q))) for q in a if q is not None])
            parts.append('L%d%s mean %.0f (%.0f to %.0f), mean cosine above 0 %.2f, px facing away (over 90) %d%s' % (k, ' (sky lamp, its up)' if s else '', mean(a), min(q for q in a if q is not None), max(q for q in a if q is not None), cs, sum(1 for q in a if q is not None and q > 90), ', outside its cone %d' % o if o else ''))
        out += '; with the way to each lamp: ' + '; '.join(parts)
    print(out)
say('E, the ends\' px under Lum 70 in one run right over the top (box x under %d or over %d)' % (MID0, MID1), E)
say('E left (box x under %d)' % MID0, [d for d in E if d['x'] < MID0])
say('E right (box x over %d)' % MID1, [d for d in E if d['x'] > MID1])
say('EL, the other px of the ends\' columns', EL)
say('EL left', [d for d in EL if d['x'] < MID0])
say('EL right', [d for d in EL if d['x'] > MID1])
say('M1, the middle\'s px right over the top (box x %d to %d)' % (MID0, MID1), M1)
say('M3, the middle\'s three px', M3)
m1skin = [d for d in M1 if d['tri'] is not None and d['part'] == 'skin' and 'head' in d['tri']]
print('M1: on the head\'s skin %d of %d columns; of those at Lum 70 or more: %d; M1 px under Lum 70: %d (%s)' % (len(m1skin), len(M1), sum(1 for d in m1skin if d['lit'] >= 70), sum(1 for d in M1 if d['lit'] < 70), ', '.join('%d,%d %.0f' % (d['x'], d['y'], d['lit']) for d in M1 if d['lit'] < 70)[:300]))
r1 = [d for d in px if (134 <= d['x'] <= 142 and 532 <= d['y'] <= 534) or (256 <= d['x'] <= 260 and 531 <= d['y'] <= 533)]
r1d = [d for d in r1 if d['lit'] < 70]
print('row 1\'s B and C by their boxes: px printed %d, under Lum 70: %d; of those on the head\'s draw, skin, front: %d' % (len(r1), len(r1d), sum(1 for d in r1d if d['tri'] is not None and 'head' in d['tri'] and d['part'] == 'skin' and d['face'] == 'front')))
print('E px one by one (box x,y: lit, paint; as drawn; point; up, eye, lamps): ' + ' | '.join('%d,%d: %.0f, %.0f; %s; %s; up %s, eye %s, lamps %s' % (d['x'], d['y'], d['lit'], d['paint'], 'nothing' if d['tri'] is None else '%s %s %s' % (d['tri'], d['part'], d['face']), d.get('point', '-'), d.get('up', '-'), d.get('eye', '-'), ' '.join(d.get('lamps', []))) for d in E))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
