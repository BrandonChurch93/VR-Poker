#!/usr/bin/env python3
"""SCRATCH c92c.py <label> <film.glb>: see c92c.words.txt. Reads one film file and the base's kept still's record; writes nothing. No light, no draw, no bar."""
import sys, numpy as np, io, contextlib
label, glb = sys.argv[1], sys.argv[2]; WANT = sys.argv[3] if len(sys.argv) > 3 else ''
sys.argv = ['t2_row13k.py', '/tmp/t2d/gl', glb, 'x', '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json', 'x', 'x', 'film']
src = open('/tmp/l26/t2_row13k.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('S0 = np.vstack(Ss)'))
with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 't2_row13k.py', 'exec'), globals())
EYE = aim + dist * fwd
def own_sign(W3, S, T, keep=None):
    d = np.linalg.norm(W3[T].mean(1) - EYE, axis=1); f = facing(S, T); ok = np.abs(f) > 1e-9
    if keep is not None: ok &= keep
    i = np.flatnonzero(ok); i = i[np.argsort(d[i])[: max(len(i) // 20, 50)]]; return (1.0 if np.median(f[i]) > 0 else -1.0), float((f[i] > 0).mean())
H = glbio.read_draw(g, b, 'head'); WH = world(posed(H)); SH = px(WH); TH = H['idx'].reshape(-1, 3).astype(int); part = np.round(H['attrs']['_PART'].reshape(len(SH), -1)[:, 0]).astype(int)
tpart = np.array([np.bincount(part[t]).argmax() for t in TH]); CODE = {0: 'S', 5: 'H', 4: 'G', 3: 'T'}
Lw = glbio.read_draw(g, b, 'teeth_lower'); WL = world(posed(Lw)); SL = px(WL); TL = Lw['idx'].reshape(-1, 3).astype(int)
sH, shH = own_sign(WH, SH, TH, tpart == 0); sU, shU = own_sign(world(PU), SU, TU); sL, shL = own_sign(WL, SL, TL)
print('%s (%s). The facing kept, by each draw\'s own nearest triangles: head (skin) %+d (%.2f of them that way), upper teeth %+d (%.2f), lower teeth %+d (%.2f); the reckoner kept %+d for all.' % (
    label, glb.split('/')[-1], sH, shH, sU, shU, sL, shL, sgn))
bx = (box[0], box[1] - 30, box[2], box[3]); z = np.zeros
zh, th = nearest(SH, TH, z(len(TH), int), bx, sH)[0]; zl, tl = nearest(SL, TL, z(len(TL), int), bx, sL)[0]; z1, t1 = nearest(SU, TU, z(len(TU), int), bx, sU)[0]
def ch(y, x):
    m = min(z1[y, x], zh[y, x], zl[y, x])
    if m > 1e8: return '.'
    if z1[y, x] == m: return 'U'
    if zl[y, x] == m: return 'L'
    return CODE.get(int(tpart[th[y, x]]), 'O')
shown = (z1 < 1e8) & (z1 <= zh) & (z1 <= zl); cols = np.flatnonzero(shown.any(0))
print('   the outline that shows: page x %d to %d (box x %d to %d; box x = page x - 642), %d columns, %d px (the page\'s log: %s). Rows are page y.' % (
    cols[0] + bx[0], cols[-1] + bx[0], cols[0] + bx[0] - 642, cols[-1] + bx[0] - 642, len(cols), int(shown.sum()), '2379 px in 132' if 'base' in label else '2252 px in 126'))
rows = []
for c in cols:
    ys = np.flatnonzero(shown[:, c]); top, end = ys[0], ys[-1]; s = ''.join(ch(y, c) for y in range(0, end + 1)); best = (0, 0, 0); inside = 0; y = 0
    while y <= end:
        if s[y] == 'S':
            j = y
            while j + 1 <= end and s[j + 1] == 'S': j += 1
            if j + 1 <= end and s[j + 1] == 'U' and j - y + 1 > best[0]: best = (j - y + 1, y, j)
            y = j + 1
        else: y += 1
    inside = sum(1 for y in range(top, end + 1) if s[y] == 'S'); runs = []; i = max(top - 25, 0)
    while i <= end:
        j = i
        while j + 1 <= end and s[j + 1] == s[i]: j += 1
        runs.append('%s%d' % (s[i], j - i + 1)); i = j + 1
    rows.append((best[0], c + bx[0], best[1] + bx[1], best[2] + bx[1], top + bx[1], end + bx[1], inside, ' '.join(runs)))
want = set(int(v) for v in WANT.split(',')) if WANT else set()
print('   columns with a run of skin of 4 px or more right over an upper tooth px: %d; with any: %d; the sum of the tallest runs over all columns %d px' % (sum(r[0] >= 4 for r in rows), sum(r[0] > 0 for r in rows), sum(r[0] for r in rows)))
print('   box x (page x): tallest skin run right over a tooth px, its rows | outline rows | skin px inside the outline\'s own column run | runs from 25 px over the outline\'s top down')
for r in sorted(rows, key=lambda r: -r[0])[:12] + [r for r in rows if (r[1] - 642) in want]:
    print('   %4d (%4d): %2d px%s | y %d to %d | %d | %s' % (r[1] - 642, r[1], r[0], (', y %d to %d' % (r[2], r[3])) if r[0] else '', r[4], r[5], r[6], r[7]))
n = max(rows); print('   THE COLUMN where skin stands tallest right over a tooth px: box x %d (page x %d), %d px, y %d to %d. By files alone; which px are dark is the light\'s.' % (n[1] - 642, n[1], n[0], n[2], n[3]))
