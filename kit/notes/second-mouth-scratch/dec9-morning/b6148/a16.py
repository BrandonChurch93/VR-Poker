#!/usr/bin/env python3
"""SCRATCH a16.py: see a16.words.txt. Column by column on the two laugh cells of sheet s96 (row 1: the tip's left, bcbbbe7c's right; the seat's eye),
by rule P's own px: bcbbbe7c's column Lum over its middle third, over the tip's the same, against the gain my ends paint lays in that column from the
seat (a13's reckoning). Reads one sheet, one film, one fit, one record; writes nothing. No draw, no bar."""
import io, math, contextlib, numpy as np
def quiet(path, name):
    G = {}
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(open(path).read(), name, 'exec'), G)
    return G
Q = quiet('/tmp/l99/q2ends.py', 'q2ends.py'); A = quiet('/tmp/l99/a13.py', 'a13.py')
cell, lum, rule_px, page_piece = Q['cell'], Q['lum'], Q['rule_px'], Q['page_piece']
def row(im):
    t = page_piece(rule_px(im)['P']); L = lum(im); cols = [(x, float(L[:, x][t[:, x]].mean()), int(t[:, x].sum())) for x in range(t.shape[1]) if t[:, x].any()]
    n = len(cols); third = round(n / 3); m = sum(c[1] * c[2] for c in cols[third:n - third]) / sum(c[2] for c in cols[third:n - third]); return cols, m
tipc, tm = row(cell(1, 0)); basc, bm = row(cell(1, 1))
print("Rule P's row on the cells: bcbbbe7c's cell x %d to %d (%d columns), middle third Lum %.1f; the tip's x %d to %d (%d columns), middle third %.1f." % (basc[0][0], basc[-1][0], len(basc), bm, tipc[0][0], tipc[-1][0], len(tipc), tm))
# the key's gain by column from the seat, bcbbbe7c's film (a13's part 3, by columns)
D = A['reader'](A['LAUGH'], True)(A['BASE']); glbio = D['glbio']; g, bn = glbio.load(A['BASE']); U = glbio.read_draw(g, bn, 'teeth_upper'); fb = A['fb']
P = U['attrs']['POSITION'].reshape(-1, 3).astype(float); T = U['idx'].reshape(-1, 3).astype(int); S = np.asarray(D['px'](D['world'](D['posed'](U))))[:, :2]
xm = (P[:, 0] - (P[:, 0].min() + P[:, 0].max()) / 2) * 1000 / float(fb['scale']); gp = A['gain'](xm); t = S[T]
ar = 0.5 * ((t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])); cx = t[:, :, 0].mean(1) - 642; gt = gp[T].mean(1)
front = ar * (1 if (ar > 0).sum() >= (ar < 0).sum() else -1) > 0
def colgain(x):
    s = front & (cx >= x) & (cx < x + 1); w = np.abs(ar[s]); return float((gt[s] * w).sum() / w.sum()) if w.sum() > 0 else None
nb, nt = len(basc), len(tipc); half = nb // 2; rowsL, rowsR = [], []
for i in range(nb):
    x, lb, cnt = basc[i]; left = i < half; j = i if left else nt - (nb - i); gcol = colgain(x)
    if gcol is None: continue
    (rowsL if left else rowsR).append((x, gcol, (lb / bm) / (tipc[j][1] / tm), cnt))
allr = rowsL + rowsR; chk = [r[2] for r in allr if r[1] > 0.98]; ok = 0.97 <= np.mean(chk) <= 1.03
print('THE CHECK: %d columns with gain over 0.98; mean r %.3f (%.3f to %.3f): %s' % (len(chk), np.mean(chk), min(chk), max(chk), 'holds' if ok else 'MISSED'))
BINS = ((0.45, 0.60), (0.60, 0.70), (0.70, 0.80), (0.80, 0.90), (0.90, 0.98))
for nm, rows in (("THE PICTURE'S LEFT END", rowsL), ("THE PICTURE'S RIGHT END", rowsR)):
    print(nm + ' (columns without a facing triangle left out: %d read):' % len(rows))
    for lo, hi in BINS:
        s = [r for r in rows if lo <= r[1] < hi]
        if not s: print('   gain %.2f to %.2f: no column' % (lo, hi)); continue
        mg, mr = np.mean([r[1] for r in s]), np.mean([r[2] for r in s]); ks = [math.log(r[2]) / math.log(r[1]) for r in s]
        print('   gain %.2f to %.2f: cell x %d to %d (%d columns); mean gain %.3f; mean r %.3f (%.3f to %.3f); k from the means %.2f; k by column %.2f to %.2f' % (lo, hi, min(r[0] for r in s), max(r[0] for r in s), len(s), mg, mr, min(r[2] for r in s), max(r[2] for r in s), math.log(mr) / math.log(mg), min(ks), max(ks)))
