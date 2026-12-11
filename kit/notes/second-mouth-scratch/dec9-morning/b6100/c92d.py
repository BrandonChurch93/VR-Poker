#!/usr/bin/env python3
"""SCRATCH c92d.py <label> <film.glb>: see c92d.words.txt. Reads one film file and the base's kept still's record; writes nothing. No light, no draw, no bar."""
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
own = z1 < 1e8; oc = np.flatnonzero(own.any(0)); page = 2379 if 'base' in label else 2252
print('   the upper teeth\'s own outline, nothing hiding it: page x %d to %d, %d columns, %d px (the page\'s log: %d). CHECK within 30 px: %s' % (
    oc[0] + bx[0], oc[-1] + bx[0], len(oc), int(own.sum()), page, 'met' if abs(int(own.sum()) - page) <= 30 else 'MISSED'))
rows = []
for c in oc:
    ys = np.flatnonzero(own[:, c]); top, end = ys[0], ys[-1]; sh = np.flatnonzero(shown[:, c]); first = sh[0] if len(sh) else end + 1
    s = ''.join(ch(y, c) for y in range(top, end + 1)); n = 0
    while n < len(s) and n < first - top and s[n] == 'S': n += 1
    allskin = s.count('S'); runs = []; i = 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and s[j + 1] == s[i]: j += 1
        runs.append('%s%d' % (s[i], j - i + 1)); i = j + 1
    rows.append((n, c + bx[0], top + bx[1], top + bx[1] + n - 1, end + bx[1], allskin, ' '.join(runs)))
want = set(int(v) for v in WANT.split(',')) if WANT else set()
print('   columns with skin inside the outline\'s own run, from its top: %d of %d; their sum %d px; skin anywhere in the run, all columns: %d px' % (sum(r[0] > 0 for r in rows), len(rows), sum(r[0] for r in rows), sum(r[5] for r in rows)))
print('   box x (page x): skin px from the outline\'s top down, their rows | the outline\'s own rows | skin anywhere in the run | runs from the outline\'s top down')
for r in sorted(rows, key=lambda r: -r[0])[:10] + [r for r in rows if (r[1] - 642) in want]:
    print('   %4d (%4d): %2d px%s | y %d to %d | %d | %s' % (r[1] - 642, r[1], r[0], (', y %d to %d' % (r[2], r[3])) if r[0] else '', r[2], r[4], r[5], r[6]))
n = max(rows); print('   THE COLUMN where skin covers the most of the outline\'s own run: box x %d (page x %d), %d px, y %d to %d. By files alone; which px are dark is the light\'s.' % (n[1] - 642, n[1], n[0], n[2], n[3]))
