#!/usr/bin/env python3
# c117.py <c115 log> [limit of print lines, default 40]
# B6475 (4), the paper's sums: from the kept c115 log alone (each outline px's R, G, B in the first still, at the
# key's own turn, and in the still with the normals turned). No draw, no make, no file written, no number moved.
# A stand-in of the row as lit (page's Lum over 100 and green over 0.7 of red; no join) is checked twice against
# the page's own taper lines (the base and the turned still). Then two families of a SHADE ON THE TEETH'S PAINT are
# laid on the first still's px by sum, each px's three channels times a share (a share on the screen's numbers, not
# a key's number): U, one share for the whole row; E, a straight ramp from the outline's end columns inward (depth
# g at the end column, nothing from w columns in), on both ends or on the picture's left end alone.
# For each: row 7 (mean over the band), row 12 left and right, the row as lit's width over the mouth (row 13's
# third part), the corners' dark (a column that leaves the row adds to its corner's dark only if its lightest px
# stands under 70), row 3 (ends' light), and the outline px under 70 in row 1's columns.
# The shares are places on a table of forecasts; none is named for placing.
# The print stops at the limit and says how many lines it left out.
import sys, re
import numpy as np
LOG = sys.argv[1]; LIM = int(sys.argv[2]) if len(sys.argv) > 2 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1400] + (' ...[%d letters left out]' % (len(s) - 1400) if len(s) > 1400 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
a = open(LOG, errors='replace').read().split('\n'); px = {}
for s in a:
    if 'c115 px: ' not in s: continue
    for tok in s.split('c115 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$', tok)
        if q: px[(int(q.group(1)), int(q.group(2)))] = [int(q.group(k)) for k in range(3, 9)]
if not px: out('no c115 px in the log; no sum'); done()
K = sorted(px); X = np.array([k[0] for k in K]); Y = np.array([k[1] for k in K]); V = np.array([px[k] for k in K], dtype=float)
A0, A1 = V[:, 0:3], V[:, 3:6]; PWT = np.array([0.2126, 0.7152, 0.0722]); RW = np.array([0.299, 0.587, 0.114])
cols = sorted(set(X.tolist())); x0, x1 = cols[0], cols[-1]; nc = len(cols); sixth, third = round(nc / 6), round(nc / 3)
BAND = (A0 @ RW).mean() / 1.058; MOUTH = 157.0; R1 = [132, 134, 135, 136, 137, 138, 139, 140, 141, 142, 256, 257, 258, 260, 263]
def read(Aq):
    L = Aq @ PWT; lit = (L > 100) & (Aq[:, 1] > 0.7 * Aq[:, 0]); h = {c: 0 for c in cols}; top = {c: 0.0 for c in cols}
    for x_, l_, v_ in zip(X, lit, L):
        if l_: h[x_] += 1
        if v_ > top[x_]: top[x_] = v_
    lc = [c for c in cols if h[c] > 0]; f, t = lc[0], lc[-1]; n = t - f + 1; tk = max(1, round(n / 10)); ms = f + (n - tk) // 2
    hl = np.mean([h.get(c, 0) for c in range(f, f + tk)]); hr = np.mean([h.get(c, 0) for c in range(t - tk + 1, t + 1)]); hm = np.mean([h.get(c, 0) for c in range(ms, ms + tk)])
    dl = 12 + sum(1 for c in range(133, f) if top.get(c, 0) < 70); dr = 15 + sum(1 for c in range(t + 1, 263) if top.get(c, 0) < 70)
    grey = sum(1 for c in list(range(133, f)) + list(range(t + 1, 263)) if top.get(c, 0) >= 70)
    Lr = Aq @ RW; ci = X - x0; mid = Lr[(ci >= third) & (ci < nc - third)].mean()
    return dict(f=f, t=t, n=n, tk=tk, hl=hl, hr=hr, hm=hm, l=hl / hm, r=hr / hm, row=n / MOUTH, dl=dl / MOUTH, dr=dr / MOUTH, grey=grey, r7=Lr.mean() / BAND, r3l=Lr[ci < sixth].mean() / mid, r3r=Lr[ci >= nc - sixth].mean() / mid, d1=int(((Aq @ PWT < 70) & np.isin(X, R1)).sum()), lit=int(lit.sum()))
b, t = read(A0), read(A1)
ok = lambda r, hl, hr, hm: abs(r['hl'] - hl) <= 0.3 and abs(r['hr'] - hr) <= 0.3 and abs(r['hm'] - hm) <= 0.3
out('Z1, THE STAND-IN CHECKED: the base (first still): the row as lit on box x %d to %d, a tenth %d columns, left %.1f, right %.1f, middle %.1f px: %.3f and %.3f; lit px %d (the page: x 133 to 262, 13 columns, 13.8, 13.7, 20.5 px, 0.673 and 0.668; 2220 px) -> %s. The turned still: x %d to %d, left %.1f, right %.1f, middle %.1f px: %.3f and %.3f; lit px %d (the page: 13.8, 12.7, 20.3 px, 0.68 and 0.626; 2184 px) -> %s' % (b['f'], b['t'], b['tk'], b['hl'], b['hr'], b['hm'], b['l'], b['r'], b['lit'], 'HELD' if ok(b, 13.8, 13.7, 20.5) else 'MISSED', t['f'], t['t'], t['hl'], t['hr'], t['hm'], t['l'], t['r'], t['lit'], 'HELD' if ok(t, 13.8, 12.7, 20.3) else 'MISSED'))
out('THE BARS on the stand-ins: row 7 0.936 to 1.036; row 12 left 0.383 to 0.503, right 0.637 to 0.757; row 13: the row 0.695 to 0.775 of the mouth (held at 157 px), the corners\' dark left 0.057 to 0.137, right 0.128 to 0.208; row 3 no more than 0.84 left, 0.72 right. Outline px under 70 in row 1\'s 15 columns now: %d.' % b['d1'])
def line(nm, r):
    c7 = 0.936 <= r['r7'] <= 1.036; cl = 0.383 <= r['l'] <= 0.503; cr = 0.637 <= r['r'] <= 0.757; cw = 0.695 <= r['row'] <= 0.775; cdl = 0.057 <= r['dl'] <= 0.137; cdr = 0.128 <= r['dr'] <= 0.208; c3 = r['r3l'] <= 0.84 and r['r3r'] <= 0.72
    y = lambda q: 'in' if q else 'OUT'
    out('   %s: row 7 %.3f %s | row 12 left %.3f %s, right %.3f %s | the row x %d to %d, %.3f of the mouth %s; dark left %.3f %s, right %.3f %s; columns left neither lit nor dark %d | row 3 %.3f, %.3f %s | px under 70 in row 1\'s columns %d | all of 7, 12, 13: %s' % (nm, r['r7'], y(c7), r['l'], y(cl), r['r'], y(cr), r['f'], r['t'], r['row'], y(cw), r['dl'], y(cdl), r['dr'], y(cdr), r['grey'], r['r3l'], r['r3r'], y(c3), r['d1'], 'YES' if c7 and cl and cr and cw and cdl and cdr else 'no'))
    return c7 and cl and cr and cw and cdl and cdr
line('the base, no shade', b)
out('U, ONE SHARE FOR THE WHOLE ROW (the share on the screen\'s numbers):')
for f in (0.98, 0.96, 0.94, 0.92, 0.90): line('U %.2f' % f, read(A0 * f))
d = np.minimum(X - x0, x1 - X).astype(float); dL = (X - x0).astype(float); dR = (x1 - X).astype(float); hits = []
def ramp(dd, g, w): return 1 - g * np.clip(1 - dd / w, 0, None)
out('E, A RAMP FROM BOTH ENDS (depth g at the end column, nothing from w columns in):')
for g in (0.3, 0.5, 0.7):
    for w in (13, 26, 40):
        if line('E both g %.1f w %d' % (g, w), read(A0 * ramp(d, g, w)[:, None])): hits.append('both g %.1f w %d' % (g, w))
out('E, A RAMP FROM THE PICTURE\'S LEFT END ALONE:')
for g in (0.5, 0.7, 0.9):
    for w in (13, 26, 40):
        if line('E left g %.1f w %d' % (g, w), read(A0 * ramp(dL, g, w)[:, None])): hits.append('left g %.1f w %d' % (g, w))
out('E, LEFT AND RIGHT APART (left g 0.7 w 26 with a right ramp):')
for g in (0.3, 0.5, 0.7):
    for w in (6, 10, 13):
        if line('E left 0.7/26, right g %.1f w %d' % (g, w), read(A0 * (ramp(dL, 0.7, 26) * ramp(dR, g, w))[:, None])): hits.append('left 0.7/26 right %.1f/%d' % (g, w))
out('SETS OF THE TABLE THAT HOLD ROWS 7, 12 AND 13 TOGETHER BY THE STAND-INS: %s' % (', '.join(hits) if hits else 'NONE'))
out('WHAT THE SUM IS NOT: a shade laid on the screen\'s numbers of one still, not a make and not a draw. The key\'s own shape in fit_mouth.py is not read here. The mouth is held at 157 px and the outline as it stands. Rows 1, 5, 9 and 8 are not carried; rows 5 and 9 read the outline\'s shape, which no paint moves.')
done()
