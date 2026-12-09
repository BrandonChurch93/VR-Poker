# SCRATCH B4454: the px under Sal's chin by parts. python3 read.py <dir> <tier> [x0 x1 y0 y1] [DARK=lum]
import json, sys, os, numpy as np
from PIL import Image
from collections import Counter
d, tier = sys.argv[1], sys.argv[2]
x0, x1, y0, y1 = (int(a) for a in sys.argv[3:7]) if len(sys.argv) > 6 else (209, 257, 301, 313)
DARK = float(os.environ.get('DARK', '40'))
J = json.load(open(f'{d}/{tier}.names.json')); W, H = J['w'], J['h']; names = J['names']; mats = J['mats']
still = np.asarray(Image.open(f'{d}/{tier}.still.png').convert('RGB')).astype(float)
def rd(n): return np.frombuffer(open(f'{d}/{tier}.{n}.rgba', 'rb').read(), np.uint8).reshape(H, W, 4)[::-1]  # the target's rows are bottom up
ID, PA, DE, WI = rd('id'), rd('paint'), rd('depth'), rd('wing')
idx = ID[..., 0].astype(int) + ID[..., 1].astype(int) * 256; front = ID[..., 2] > 127
depth = (DE[..., 0].astype(int) * 256 + DE[..., 1].astype(int)) / 20000.0
wing = WI[..., 0] > 127
lum = 0.2126 * still[..., 0] + 0.7152 * still[..., 1] + 0.0722 * still[..., 2]
def part(y, x):
    i = idx[y, x]
    if i >= len(names): return 'nothing'
    n = names[i]; first = n.split('<')[0]
    if 'sal_head_mount' in n: return 'head' if first == 'head' else 'head:' + first
    if first == 'sal_body' and tier == 'rough':
        if wing[y, x]: return 'collar'
        r, g, b = PA[y, x, :3] / 255.0
        if r > 0.55 and g > 0.4: return 'shirt'
        return 'body paint %.2f,%.2f,%.2f' % (round(r * 10) / 10, round(g * 10) / 10, round(b * 10) / 10)
    if first == 'sal_shirt': return 'collar' if wing[y, x] else 'shirt'
    return first
print(f'{tier}, head {J["head"]}: box x {x0} to {x1}, y {y0} to {y1}; dark = still luma under {DARK:g}')
print('luma of the still (two hex digits a px):')
for y in range(y0 - 3, y1 + 4): print('%3d ' % y + ''.join('%02x' % int(lum[y, x]) for x in range(x0 - 4, x1 + 5)))
ch = {}
def c(p):
    if p not in ch: ch[p] = 'CSHhNJabcdefgijklmnopq'[len(ch)] if p not in ('collar', 'shirt', 'head') else {'collar': 'C', 'shirt': 'S', 'head': 'H'}[p]
    return ch[p]
ch.update({'collar': 'C', 'shirt': 'S', 'head': 'H'})
rows = []
for y in range(y0 - 3, y1 + 4):
    rows.append('%3d ' % y + ''.join((c(part(y, x)).lower() if lum[y, x] < DARK and c(part(y, x)) in 'CSH' else ('*' if lum[y, x] < DARK else c(part(y, x)))) for x in range(x0 - 4, x1 + 5)))
print('parts (one sample a px; small letter or * = the still is dark there):'); print('\n'.join(rows)); print('key:', {v: k for k, v in ch.items()})
dk = [(y, x) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if lum[y, x] < DARK]
print('dark px in the box:', len(dk))
cnt = Counter((part(y, x), 'front' if front[y, x] else 'back') for y, x in dk)
for k, v in cnt.most_common(): print('  ', v, k)
# for each dark px: the paint under it, the depth, and the depth of the nearest collar px above and of the nearest head px
by = {}
for y, x in dk:
    p = part(y, x); r = by.setdefault(p, {'paint': [], 'depth': [], 'still': [], 'gapC': [], 'gapH': []})
    r['paint'].append(PA[y, x, :3]); r['depth'].append(depth[y, x]); r['still'].append(still[y, x])
    for key, want in (('gapC', 'collar'), ('gapH', 'head')):
        best = None
        for rad in range(1, 12):
            for yy in range(y - rad, y + rad + 1):
                for xx in range(x - rad, x + rad + 1):
                    if max(abs(yy - y), abs(xx - x)) == rad and part(yy, xx) == want: best = depth[yy, xx] if best is None else min(best, depth[yy, xx])
            if best is not None: break
        if best is not None: r[key].append((depth[y, x] - best) * 1000)
for p, r in by.items():
    pa = np.array(r['paint']).mean(0); st = np.array(r['still']).mean(0); de = np.array(r['depth'])
    print(f'  {p}: {len(de)} px; paint (unlit base colour, linear x255) mean {pa.round(0)}; still mean {st.round(0)}; depth from the eye {de.min():.4f} to {de.max():.4f} m;',
          ('behind the nearest collar px by %.1f to %.1f mm;' % (min(r['gapC']), max(r['gapC'])) if r['gapC'] else 'no collar px within 11;'),
          ('behind the nearest head px by %.1f to %.1f mm' % (min(r['gapH']), max(r['gapH'])) if r['gapH'] else 'no head px within 11'))
# pieces of the dark px (8-joined)
seen = set(); pieces = []
S = set(dk)
for p in dk:
    if p in seen: continue
    st = [p]; seen.add(p); comp = []
    while st:
        y, x = st.pop(); comp.append((y, x))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                q = (y + dy, x + dx)
                if q in S and q not in seen: seen.add(q); st.append(q)
    pieces.append(comp)
print('pieces:', [(len(c_), 'x %d to %d' % (min(x for _, x in c_), max(x for _, x in c_)), 'y %d to %d' % (min(y for y, _ in c_), max(y for y, _ in c_))) for c_ in sorted(pieces, key=lambda c_: min(x for _, x in c_))])
