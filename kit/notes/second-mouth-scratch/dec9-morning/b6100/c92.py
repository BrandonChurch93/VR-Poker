#!/usr/bin/env python3
"""SCRATCH c92.py <label> <film.glb>: see c92.words.txt. Reads one film file and the base's kept still's record; writes nothing. No light, no draw, no bar."""
import sys, numpy as np
label, glb = sys.argv[1], sys.argv[2]
sys.argv = ['t2_row13k.py', '/tmp/t2d/gl', glb, 'x', '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json', 'x', 'x', 'film']
src = open('/tmp/l26/t2_row13k.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('S0 = np.vstack(Ss)'))
import io, contextlib
buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile('\n'.join(src[:cut]), 't2_row13k.py', 'exec'), globals())
H = glbio.read_draw(g, b, 'head'); PH = world(posed(H)); SH = px(PH); TH = H['idx'].reshape(-1, 3).astype(int); part = np.round(H['attrs']['_PART'].reshape(len(SH), -1)[:, 0]).astype(int)
Lw = glbio.read_draw(g, b, 'teeth_lower'); SL = px(world(posed(Lw))); TL = Lw['idx'].reshape(-1, 3).astype(int)
S0 = np.vstack([SH, SL]); T0 = np.vstack([TH, TL + len(SH)]); nH = len(TH)
bx = (box[0], box[1] - 30, box[2], box[3])
z0, t0 = nearest(S0, T0, np.zeros(len(T0), int), bx, sgn)[0]; z1, t1 = nearest(SU, TU, np.zeros(len(TU), int), bx, sgn)[0]
A, B_, C = PH[TH[:, 0]], PH[TH[:, 1]], PH[TH[:, 2]]; nrm = np.cross(B_ - A, C - A); nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]
toeye = (aim + dist * fwd) - (A + B_ + C) / 3; flip = np.where((nrm * toeye).sum(1) < 0, -1.0, 1.0); up = nrm[:, 1] * flip
tpart = np.array([np.bincount(part[t]).argmax() for t in TH])
def what(y, x):
    t = t0[y, x]
    if t < 0: return 'nothing'
    if t >= nH: return 'teeth_lower'
    return 'skin' if tpart[t] == 0 else 'part %d' % tpart[t]
out = z1 < 1e8; cols = np.flatnonzero(out.any(0)); x0, x1 = cols[0], cols[-1]
print('%s (%s): the outline of teeth_upper stands on the tool\'s x %d to %d, %d columns; y of the box\'s top row %d. The page\'s log: x 132 to %s of its box.' % (label, glb.split('/')[-1], x0 + bx[0], x1 + bx[0], len(cols), bx[1], '263' if 'base' in label else '257'))
OFF = (263 if 'base' in label else 257) - (x1 + bx[0]); print('   so the page\'s box x = the tool\'s x %+d (laid end to end at the picture\'s right; the tool\'s own check stands 0.8 px off on one count)' % OFF)
rows = []
for c in cols[-30:]:
    ys = np.flatnonzero(out[:, c]); top, end = ys[0], ys[-1]; hid = [(y, what(y, c)) for y in ys if z0[y, c] < z1[y, c]]; shown = [y for y in ys if not z0[y, c] < z1[y, c]]
    first = shown[0] if shown else end + 1
    n_skin = 0; n_down = 0; y = first - 1; still_down = True
    while y >= 0 and what(y, c) == 'skin':
        n_skin += 1
        if still_down and up[t0[y, c]] < 0: n_down += 1
        else: still_down = False
        y -= 1
    by = {}
    for _, w in hid: by[w] = by.get(w, 0) + 1
    hid_top = 0
    for yy in ys:
        if z0[yy, c] < z1[yy, c] and what(yy, c) == 'skin': hid_top += 1
        else: break
    rows.append(dict(x=c + bx[0] + OFF, top=top + bx[1], end=end + bx[1], n=len(ys), hid=by, first=first + bx[1], shown=len(shown), down=n_down, hidtop=hid_top, skinrun=n_skin))
print('   page x | outline top to end (px) | behind another draw | first px that shows at y | skin before the outline from its top down | skin leaning down right over the first px that shows')
for r in rows: print('   %4d | %d to %d (%2d) | %-28s | %s | %2d | %2d' % (r['x'], r['top'], r['end'], r['n'], ', '.join('%s %d' % kv for kv in sorted(r['hid'].items())) or 'none', r['first'] if r['shown'] else 'none shows', r['hidtop'], r['down']))
best = max(rows, key=lambda r: (r['down'], r['hidtop']))
print('   THE COLUMN with the tallest run of down-leaning skin right over the first px that shows: page x %d, %d px, rows y %d to %d (the tool\'s y); of them %d stand before the outline; the outline there y %d to %d' % (
    best['x'], best['down'], best['first'] - best['down'], best['first'] - 1, min(best['hidtop'], best['down']), best['top'], best['end']))
print('   sums over these 30 columns: down-leaning skin right over the first px that shows %d px in %d columns; skin before the outline from its top %d px in %d columns; columns where no outline px shows: %d' % (
    sum(r['down'] for r in rows), sum(r['down'] > 0 for r in rows), sum(r['hidtop'] for r in rows), sum(r['hidtop'] > 0 for r in rows), sum(r['shown'] == 0 for r in rows)))
