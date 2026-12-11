#!/usr/bin/env python3
# c112b.py <c112 log>: a second read at rest of the c112 print. For row 1's own B and C px (the px under Lum 70 in the
# boxes box x 134 to 142, y 532 to 534 and box x 256 to 260, y 531 to 533) and for the middle's px right over the top
# (box x 153 to 242), by side: the two lamps whose cones hold him (L4 his top lamp, L5 his fill): each px's angle off
# the lamp's own line (from the triangle's middle and the lamp's place and aim in the head line), three's cone share
# for it (smoothstep between the cone's cosine and the soft edge's cosine), the flat normal's cosine to the lamp, and
# the two sky lamps' share ((cosine with up + 1) / 2). Then one line per group. Draws nothing, moves no bar.
import re, sys, math
log = open(sys.argv[1], errors='replace').read().split('\n')
body = [l.split(', no bar: ', 1)[1] for l in log if l.startswith('[mouthpage SCRATCH c112] film')]
head = [b for b in body if b.startswith('lamps: ')][0]
L = {}
for m in re.finditer(r'L(\d+) (\w+) (\S+), strength ([\d.]+), colour \w+, at (-?\d+) (-?\d+) (-?\d+) mm(?:, aimed at (-?\d+) (-?\d+) (-?\d+) mm, cone ([\d.]+) degrees, softness ([\d.]+))?', head):
    L[int(m.group(1))] = dict(kind=m.group(2), name=m.group(3), s=float(m.group(4)), at=[float(m.group(k)) for k in (5, 6, 7)], aim=[float(m.group(k)) for k in (8, 9, 10)] if m.group(8) else None, cone=float(m.group(11)) if m.group(11) else None, soft=float(m.group(12)) if m.group(12) else None)
PX = re.compile(r'^(\d+),(\d+): lit ([\d.]+), paint ([\d.]+); (.+?), (skin|mark \d|tongue|gums|hollow|mixed \d+|its own draw), (front|back), point (\d+), ([\d.]+) mm, at (-?\d+) (-?\d+) (-?\d+); up (\S+), eye (\S+), lamps ?(.*)$')
px = []
for b in body:
    if not b.startswith('px: '): continue
    for s in b[4:].split(' | '):
        m = PX.match(s.strip())
        if m: px.append(dict(x=int(m.group(1)), y=int(m.group(2)), lit=float(m.group(3)), paint=float(m.group(4)), point=int(m.group(8)), at=[float(m.group(k)) for k in (10, 11, 12)], up=float(m.group(13)), lamps=m.group(15).split()))
print('px read: %d; lamps read: %d' % (len(px), len(L)))
def off(l, at):
    a = [at[k] - l['at'][k] for k in range(3)]; b = [l['aim'][k] - l['at'][k] for k in range(3)]
    c = sum(a[k] * b[k] for k in range(3)) / math.hypot(*a) / math.hypot(*b)
    return math.degrees(math.acos(max(-1, min(1, c)))), c
def cone(l, c):
    lo, hi = math.cos(math.radians(l['cone'])), math.cos(math.radians(l['cone'] * (1 - l['soft'])))
    t = max(0.0, min(1.0, (c - lo) / (hi - lo))) if hi > lo else (1.0 if c >= lo else 0.0)
    return t * t * (3 - 2 * t)
def mean(v): return sum(v) / len(v) if v else float('nan')
def say(label, g):
    if not g: print('%s: none' % label); return
    out = '%s: %d px; lit mean %.1f; paint alone mean %.1f; share mean %.2f' % (label, len(g), mean([d['lit'] for d in g]), mean([d['paint'] for d in g]), mean([d['lit'] / d['paint'] for d in g]))
    for k in (4, 5):
        l = L[k]; o = [off(l, d['at']) for d in g]; cf = [cone(l, c) for _, c in o]
        cs = [max(0.0, math.cos(math.radians(float(d['lamps'][k].rstrip('os'))))) for d in g]
        out += '; L%d %s (strength %.2f, cone %.1f, soft from %.1f degrees): off its line %.1f to %.1f degrees, cone share mean %.2f (%.2f to %.2f), flat cosine mean %.2f, cone share times cosine mean %.2f' % (
            k, l['name'], l['s'], l['cone'], l['cone'] * (1 - l['soft']), min(a for a, _ in o), max(a for a, _ in o), mean(cf), min(cf), max(cf), mean(cs), mean([cf[i] * cs[i] for i in range(len(g))]))
    out += '; the sky lamps\' share (cosine with up + 1) / 2: mean %.2f (%.2f to %.2f)' % (mean([(math.cos(math.radians(d['up'])) + 1) / 2 for d in g]), min((math.cos(math.radians(d['up'])) + 1) / 2 for d in g), max((math.cos(math.radians(d['up'])) + 1) / 2 for d in g))
    out += '; the triangles\' middles x %.0f to %.0f, y %.0f to %.0f, z %.0f to %.0f mm; least points %d to %d' % (min(d['at'][0] for d in g), max(d['at'][0] for d in g), min(d['at'][1] for d in g), max(d['at'][1] for d in g), min(d['at'][2] for d in g), max(d['at'][2] for d in g), min(d['point'] for d in g), max(d['point'] for d in g))
    print(out)
B = [d for d in px if 134 <= d['x'] <= 142 and 532 <= d['y'] <= 534 and d['lit'] < 70]
C = [d for d in px if 256 <= d['x'] <= 260 and 531 <= d['y'] <= 533 and d['lit'] < 70]
cols = {}
for d in px: cols.setdefault(d['x'], []).append(d)
M1 = [max(cols[x], key=lambda d: d['y']) for x in sorted(cols) if 153 <= x <= 242]
say('B, row 1\'s left px', B); say('C, row 1\'s right px', C)
say('M1, the middle\'s px right over the top', M1)
say('M1 left half (box x 153 to 197)', [d for d in M1 if d['x'] <= 197]); say('M1 right half (box x 198 to 242)', [d for d in M1 if d['x'] > 197])
say('the lit px over B (same columns, Lum 70 or more)', [d for d in px if 134 <= d['x'] <= 142 and d['lit'] >= 70])
say('the lit px over C (same columns, Lum 70 or more)', [d for d in px if 256 <= d['x'] <= 260 and d['lit'] >= 70])
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
