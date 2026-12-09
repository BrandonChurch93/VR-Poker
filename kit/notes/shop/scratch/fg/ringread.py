import json, sys, math, statistics
r = json.load(open(sys.argv[1]))
box, end = r['box'], r['end']
bw = box['x1'] - box['x0'] + 1
def at(a, x, y, ch): return a[((y - box['y0']) * bw + (x - box['x0'])) * 3 + ch]
film, bare = r['film'], r['bare']
def inbox(x, y): return box['x0'] <= x <= box['x1'] and box['y0'] <= y <= box['y1']
def pid(x, y):
    i, mixed = 0, False
    for b, f in enumerate(r['bitFrames']):
        l = (at(f, x, y, 0) + at(f, x, y, 1) + at(f, x, y, 2)) / 3
        if l > 215: i |= 1 << b
        elif l >= 40: mixed = True
    return -1 if mixed else i
PID = {}
for y in range(box['y0'], box['y1'] + 1):
    for x in range(box['x0'], box['x1'] + 1): PID[(x, y)] = pid(x, y)
names = {i + 1: p['name'] for i, p in enumerate(r['parts'])}
felt = [i for i, n in names.items() if n == 'tablefelt']
print('parts numbered', len(r['parts']), '; shapes left out of the numbering', len(r['skipped']), '; materials swapped back by the game during the draws', r['swapped'], '; parts named tablefelt', felt)
F = felt[0]
def green(x, y): return at(bare, x, y, 1) > at(bare, x, y, 0)
def rule(x, y): return all(green(x + dx, y + dy) for dy in range(-2, 3) for dx in range(-2, 3))
def bypart(x, y): return all(PID[(x + dx, y + dy)] == F for dy in range(-2, 3) for dx in range(-2, 3))
def med(l): l = sorted(l); return l[(len(l) - 1) // 2] if l else None
def med3(px, a): return [med([at(a, x, y, c) for x, y in px]) for c in range(3)] if px else None
ring = [(x, y) for y in range(end['y'] - 55, end['y'] + 56) for x in range(end['x'] - 55, end['x'] + 56) if 25 <= math.hypot(x - end['x'], y - end['y']) <= 55]
own = [p for p in ring if not green(*p)]
nb = [p for p in ring if green(*p) and not rule(*p)]
ok = [p for p in ring if rule(*p)]
print(f"the ring 25 to 55 px about x {end['x']}, y {end['y']}: {len(ring)} px; cloth by the row's rule {len(ok)}; fail {len(own) + len(nb)}: by the px's own term (not greener than red) {len(own)}, by the 2 px about it alone {len(nb)}")
print('median colour in the rough frame with no piece of the flare (the frame the rule reads): all that fail', med3(own + nb, bare), '; own term', med3(own, bare), '; the 2 px alone', med3(nb, bare), '; those that pass', med3(ok, bare))
print('median colour of the same px in the film still: all that fail', med3(own + nb, film), '; own term', med3(own, film))
d = [at(bare, x, y, 0) - at(bare, x, y, 1) for x, y in own]
print('own term, R over G in the rough frame: median', med(d), 'least', min(d), 'most', max(d))
white = [p for p in ring if sum(at(r['allWhite'], p[0], p[1], c) for c in range(3)) / 3 <= 215]
print('ring px that no numbered part draws white with every part white:', len(white))
tab = {}
for p in ring:
    i = PID[p]; k = '(an edge px: two parts in it)' if i == -1 else ('(no numbered part)' if i == 0 else names.get(i, f'(number {i})'))
    t = tab.setdefault(k, {'px': [], 'ok': 0, 'own': [], 'nb': 0})
    t['px'].append(p)
    if rule(*p): t['ok'] += 1
    elif not green(*p): t['own'].append(p)
    else: t['nb'] += 1
print('THE RING BY PART: part | px | cloth by the rule | fail own term | fail the 2 px alone | median rough-bare RGB | median film RGB')
for k, t in sorted(tab.items(), key=lambda kv: -len(kv[1]['px'])):
    print(f"  {k} | {len(t['px'])} | {t['ok']} | {len(t['own'])} | {t['nb']} | {med3(t['px'], bare)} | {med3(t['px'], film)}")
fpx = [p for p in ring if PID[p] == F]
fd = [at(bare, x, y, 0) - at(bare, x, y, 1) for x, y in fpx]
print(f"the felt's own px of the ring: {len(fpx)}; greener than red in the rough frame {sum(1 for v in fd if v < 0)}; R over G: median {med(fd)}, least {min(fd)}, most {max(fd)}")
# NO BAR: the three rows as they would read with cloth counted by part (the felt, and every px within 2 px the felt)
bp = [p for p in ring if bypart(*p)]
hot = [p for p in bp if at(film, p[0], p[1], 0) > 240]
up = [p for p in bp if p[1] < end['y']]; uph = [p for p in up if at(film, p[0], p[1], 0) > 240]
print(f"NO BAR, cloth counted by part (the px and every px within 2 px of it drawn by tablefelt): the ring's px {len(bp)}; with film R over 240: {len(hot)}, {len(hot) / max(1, len(bp)):.3f} of them (above the end {len(uph)} of {len(up)}; below it {len(hot) - len(uph)} of {len(bp) - len(up)}); the row's bar is at most 0.35")
print('   film R of those px: median', med([at(film, x, y, 0) for x, y in bp]), 'least', min(at(film, x, y, 0) for x, y in bp), 'most', max(at(film, x, y, 0) for x, y in bp))
steps = []
for y in range(end['y'] - 55, end['y'] + 55):
    a = b = n = 0
    for x in range(end['x'] - 86, end['x'] + 86):
        if not (bypart(x, y) and bypart(x, y + 1)): continue
        a += at(film, x, y, 0); b += at(film, x, y + 1, 0); n += 1
    if n: steps.append((abs(a / n - b / n), y, n, a / n, b / n))
steps.sort(reverse=True)
print(f"NO BAR, by part: pairs of neighbouring rows read {len(steps)} of 110; the greatest: " + '; '.join(f"{s[0]:.1f} between y {s[1]} and y {s[1] + 1} (R {s[3]:.0f} and {s[4]:.0f}, {s[2]} px)" for s in steps[:3]) + '; the row\'s bar is at most 12')
def patch(cx, cy, f):
    px = [(x, y) for y in range(cy - 2, cy + 3) for x in range(cx - 2, cx + 3) if f(x, y)]
    return (sum(at(film, x, y, 0) for x, y in px) / len(px) if px else float('nan')), len(px)
for name, f in (('by the row\'s rule', rule), ('NO BAR, by part', bypart)):
    n, f_ = patch(818, 533, f), patch(789, 481, f)
    print(f"{name}: the patch 25 px past the tip (x 818, y 533) mean film R {n[0]:.1f} over {n[1]} of 25; 85 px (x 789, y 481) mean film R {f_[0]:.1f} over {f_[1]} of 25; the first over the second by {n[0] - f_[0]:.1f}; the row's bar is at least 12")
