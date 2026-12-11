#!/usr/bin/env python3
# c111read2.py <log>: c111read.py with ONE line changed: the px are split at '; ' only where a px's own 'x,y (' follows
# (c111read.py split inside each px at its '; next', and read 0 px of a made-up line: seen before the draw's log stood).
# A read at rest of c111's print (the hold's two corner boxes by the nearest triangle as drawn).
# Draws nothing, makes nothing, moves no bar. Prints the draws, the check, and for each box: the totals as the page
# printed them, the dark px by the parts' name against the triangle drawn, the skin px's least points (and which of the 13
# points printed at the peak show), what lies next behind the skin px, the depths, and the box px by px in short form.
import re, sys
log = open(sys.argv[1], errors='replace').read().split('\n')
ln = [l for l in log if '[mouthhold SCRATCH c111] film' in l]
if not ln: print('no c111 line in this log'); sys.exit(1)
body = ln[0].split('no bar: ', 1)[1]; parts = body.split(' || ')
THIRTEEN = {1333, 1556, 1559, 1703, 1702, 2106, 1664, 1732, 1755, 1756, 1834, 1979, 1980}
for p in parts:
    if p.startswith('draws under the mount') or p.startswith('the check') or p.startswith('the print failed'): print(p[:900])
corner = {m[0]: float(m[1]) for m in re.findall(r'loop point (\d+) by the print\'s own sums at px [\d.]+, [\d.]+, ([\d.]+) mm', body)}
cz = list(corner.values())
rx = re.compile(r'(\d+),(\d+) \(([a-z ]+), Lum ([\d.]+)( dark)?\): as drawn (.*?) ([\d.]+) mm, point (\d+); next (nothing|(.*?) ([\d.]+) mm, point (\d+))$')
k = 0
for p in parts:
    if ', box x ' not in p or 'px by px: ' not in p: continue
    side = p.split(', box x ')[0]; tot, dark, pxs = p.split(' | ', 2); zc = cz[k] if k < len(cz) else None; k += 1
    print('==== %s ====' % side); print(tot[:600]); print(dark[:600])
    rows = [rx.match(q) for q in re.split(r'; (?=\d+,\d+ \()', pxs.split('px by px: ', 1)[1])]
    bad = sum(1 for r in rows if not r); rows = [r for r in rows if r]
    print('px read: %d%s' % (len(rows), (', NOT READ: %d' % bad) if bad else ''))
    def tally(sel, f):
        t = {}
        for r in rows:
            if sel(r): t[f(r)] = t.get(f(r), 0) + 1
        return ', '.join('%s %d' % (a, b) for a, b in sorted(t.items(), key=lambda z: -z[1])) or 'none'
    print('the dark px, the parts\' name against the triangle drawn: ' + tally(lambda r: r[5], lambda r: '%s = %s' % (r[3], r[6])))
    print('the px named lower teeth, as drawn: ' + tally(lambda r: r[3] == 'lower teeth', lambda r: r[6]))
    print('all px, the parts\' name against the triangle drawn: ' + tally(lambda r: True, lambda r: '%s = %s' % (r[3], r[6])))
    skin = [r for r in rows if ' 000 ' in r[6] + ' ']
    pts = sorted({int(r[8]) for r in skin})
    print('px drawn as the head\'s 000: %d; their least points: %s; of the 13 printed at the peak: %s' % (len(skin), ', '.join(map(str, pts)) or 'none', ', '.join(str(q) for q in pts if q in THIRTEEN) or 'none'))
    print('next behind the px drawn as 000: ' + tally(lambda r: ' 000 ' in r[6] + ' ', lambda r: r[10] if r[10] else 'nothing'))
    if skin:
        z = [float(r[7]) for r in skin]; gap = [float(r[11]) - float(r[7]) for r in skin if r[10] and ' 555 ' in r[10] + ' ']
        print('the 000 px: %.1f to %.1f mm from the eye; the hollow next behind them: %s' % (min(z), max(z), ('%.1f to %.1f mm behind (%d px)' % (min(gap), max(gap), len(gap))) if gap else 'none'))
    hol = [r for r in rows if ' 555 ' in r[6] + ' ']
    if hol:
        z = [float(r[7]) for r in hol]; zd = [float(r[7]) for r in hol if r[5]]
        print('the 555 px: %d, %.1f to %.1f mm from the eye; the dark ones: %d%s' % (len(hol), min(z), max(z), len(zd), (', %.1f to %.1f mm' % (min(zd), max(zd))) if zd else ''))
        if zc is not None and zd:
            n = sum(1 for v in zd if 10 <= v - zc <= 35)
            print('the corner point stands %.1f mm from the eye; the dark 555 px stand %.1f to %.1f mm behind it; 10 to 35 mm behind: %d of %d' % (zc, min(zd) - zc, max(zd) - zc, n, len(zd)))
        print('the 555 px by their least point: ' + tally(lambda r: ' 555 ' in r[6] + ' ', lambda r: r[8]))
    ys = sorted({int(r[2]) for r in rows})
    for y in ys:
        print('   y %d: ' % y + ' '.join('%s%s%s' % ('H' if ' 555 ' in r[6] + ' ' else 'S' if ' 000 ' in r[6] + ' ' else '?', 'd' if r[5] else '.', r[4].split('.')[0].rjust(3)) for r in rows if int(r[2]) == y))
    print('   (H the hollow 555, S the head\'s 000, ? another; d under the dark cut; then Lum; x runs %d to %d)' % (min(int(r[1]) for r in rows), max(int(r[1]) for r in rows)))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
