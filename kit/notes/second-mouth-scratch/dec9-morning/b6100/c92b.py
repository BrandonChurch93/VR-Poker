#!/usr/bin/env python3
"""SCRATCH c92b.py <label> <film.glb>: see c92b.words.txt. Reads one film file and the base's kept still's record; writes nothing. No light, no draw, no bar."""
import sys, numpy as np, io, contextlib
label, glb = sys.argv[1], sys.argv[2]; END = 263 if 'base' in label else 257
sys.argv = ['t2_row13k.py', '/tmp/t2d/gl', glb, 'x', '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json', 'x', 'x', 'film']
src = open('/tmp/l26/t2_row13k.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('S0 = np.vstack(Ss)'))
with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 't2_row13k.py', 'exec'), globals())
H = glbio.read_draw(g, b, 'head'); SH = px(world(posed(H))); TH = H['idx'].reshape(-1, 3).astype(int); part = np.round(H['attrs']['_PART'].reshape(len(SH), -1)[:, 0]).astype(int)
Lw = glbio.read_draw(g, b, 'teeth_lower'); SL = px(world(posed(Lw))); TL = Lw['idx'].reshape(-1, 3).astype(int)
S0 = np.vstack([SH, SL]); T0 = np.vstack([TH, TL + len(SH)]); nH = len(TH); bx = (box[0], box[1] - 30, box[2], box[3])
z0, t0 = nearest(S0, T0, np.zeros(len(T0), int), bx, sgn)[0]; z1, t1 = nearest(SU, TU, np.zeros(len(TU), int), bx, sgn)[0]
tpart = np.array([np.bincount(part[t]).argmax() for t in TH]); CODE = {0: 'S', 5: 'H', 4: 'G', 3: 'T'}
def ch(y, x):
    if z1[y, x] < 1e8 and z1[y, x] <= z0[y, x]: return 'U'
    t = t0[y, x]
    return '.' if t < 0 else 'L' if t >= nH else CODE.get(int(tpart[t]), 'O')
shown = (z1 < 1e8) & (z1 <= z0); cols = np.flatnonzero(shown.any(0)); OFF = END - (cols[-1] + bx[0])
print('%s (%s): the outline that shows stands on the tool\'s x %d to %d, %d columns, %d px (the page\'s log: %s); page x = the tool\'s x %+d; rows are the tool\'s y' % (
    label, glb.split('/')[-1], cols[0] + bx[0], cols[-1] + bx[0], len(cols), int(shown.sum()), '2379 px in 132' if 'base' in label else '2252 px in 126', OFF))
print('   page x: runs from 25 px over the first outline px that shows down to the last (draw and px count; U upper teeth, S skin, H hollow, G gums, T tongue, L lower teeth, O other, . nothing) | skin under an outline px')
tall = []
for c in cols[-30:]:
    ys = np.flatnonzero(shown[:, c]); top, end = ys[0], ys[-1]; s = ''.join(ch(y, c) for y in range(max(top - 25, 0), end + 1)); runs = []; i = 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and s[j + 1] == s[i]: j += 1
        runs.append('%s%d' % (s[i], j - i + 1)); i = j + 1
    under = [(y + bx[1]) for y in range(top, end + 1) if ch(y, c) == 'S']; over = 0; y = top - 1
    while y >= 0 and ch(y, c) == 'S': over += 1; y -= 1
    tall.append((len(under), c + bx[0] + OFF, top + bx[1], end + bx[1], under, over))
    print('   %4d: %-46s | outline y %d to %d (%d px that show); skin under an outline px: %s; skin right over the first outline px: %d px' % (
        c + bx[0] + OFF, ' '.join(runs), top + bx[1], end + bx[1], len(ys), ('%d px, y %d to %d' % (len(under), under[0], under[-1])) if under else 'none', over))
n, x, top, end, under, over = max(tall)
print('   THE COLUMN with the most skin under an outline px: page x %d, %d px%s; its outline y %d to %d. Columns with any: %d; their sum %d px.' % (
    x, n, (', y %d to %d' % (under[0], under[-1])) if under else '', top, end, sum(t[0] > 0 for t in tall), sum(t[0] for t in tall)))
