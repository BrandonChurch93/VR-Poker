#!/usr/bin/env python3
# f1err_b7228.py (B7228, the paper on proposals 2, 3, 4: F1's reads with my error by number; WORDS_b7228.md pushed first; pushed before it runs).
# By file alone, on the COPY of the approved F1 under /dev/shm/mi/b7194. b7194's reading (read_b7194.py with tz4's tooth rule) again with each of
# its three numbers moved one step each way: 27 readings. It prints each reading, the least and greatest of each count, rows (W0) to (W4).
import hashlib, time, itertools, numpy as np
from PIL import Image
from scipy import ndimage as ni
t0 = time.time(); C = '/dev/shm/mi/b7194/F1.png'; got = hashlib.sha256(open(C, 'rb').read()).hexdigest(); print(f"the copy {C}: sha256 {got[:16]}"); assert got.startswith('bb137d2b8b30864b')
im = np.array(Image.open(C).convert('RGB')).astype(float); x0, y0, x1, y1 = 1640, 470, 1900, 590; sx, sy, cig = 1760, 530, 1850
c = im[y0:y1, x0:x1]; Rr, G, B = c[..., 0], c[..., 1], c[..., 2]; lum = 0.2126 * Rr + 0.7152 * G + 0.0722 * B; mx = c.max(2); mn = c.min(2); sat = (mx - mn) / np.maximum(mx, 1)
dark0 = (lum < 60) & (sat > 0.6) & ((G - B) < 0.18 * Rr + 3); dark0[:, cig - x0:] = False; lab, n = ni.label(dark0); dark = lab == lab[sy - y0, sx - x0]
ys = np.nonzero(dark)[0]; mid = (ys.min() + ys.max()) / 2; near = ni.binary_dilation(dark, iterations=4)
def reading(lmin, gr, pmin):
    teeth0 = (G > gr * Rr) & (B > 0.5 * Rr) & (lum > lmin); lab2, n2 = ni.label(teeth0); up = np.zeros_like(dark); lo = np.zeros_like(dark); kept = 0; nlo = 0
    for k in range(1, n2 + 1):
        m = lab2 == k; s = int(m.sum())
        if (near & m).any() and pmin <= s < 6000:
            kept += 1; low = np.nonzero(m)[0].mean() >= mid; nlo += int(low); (lo if low else up)[m] = True
    op = dark | up | lo; ox = np.nonzero(op.any(0))[0]; r = dict(lmin=lmin, gr=gr, pmin=pmin, kept=kept, nlo=nlo, opcols=len(ox), opx0=int(ox.min() + x0), opx1=int(ox.max() + x0), opgreat=int(op.sum(0).max()))
    for nm, m in (('lo', lo), ('up', up)):
        col = m.sum(0); xx = np.nonzero(col)[0]
        r.update({nm + 'cols': len(xx), nm + 'x0': int(xx.min() + x0) if len(xx) else -1, nm + 'x1': int(xx.max() + x0) if len(xx) else -1, nm + 'great': int(col.max()), nm + 'px': int(m.sum()), nm + 'med': float(np.median(col[col > 0])) if len(xx) else 0.0})
    w = r['opx1'] - r['opx0'] + 1; r['w'] = w; r['start'] = (r['lox0'] - r['opx0']) / w; r['end'] = (r['lox1'] + 1 - r['opx0']) / w; r['share'] = r['locols'] / r['opcols']; r['boxshare'] = (r['lox1'] - r['lox0'] + 1) / w
    r['great'] = r['logreat'] / r['upgreat'] if r['upgreat'] else float('nan'); r['recw'] = r['locols'] / r['upcols'] if r['upcols'] else float('nan'); return r
RR = [reading(a, b, p) for a, b, p in itertools.product((60, 70, 80), (0.74, 0.78, 0.82), (10, 20, 30))]
print("Lum over | G over R times | pieces of | kept (lower) | opening columns, x | lower row columns, x, px, greatest, median | upper row columns, greatest | lower over opening (columns; box) | starts | ends | greatest, record's way | width, record's way")
for r in RR:
    print(f"{r['lmin']} | {r['gr']:.2f} | {r['pmin']} | {r['kept']} ({r['nlo']}) | {r['opcols']}, {r['opx0']}..{r['opx1']} | {r['locols']}, {r['lox0']}..{r['lox1']}, {r['lopx']}, {r['logreat']}, {r['lomed']:.1f} | {r['upcols']}, {r['upgreat']} | {r['share']:.3f}; {r['boxshare']:.3f} | {r['start']:.3f} | {r['end']:.3f} | {r['great']:.3f} | {r['recw']:.3f}")
rng = lambda k: (min(r[k] for r in RR), max(r[k] for r in RR)); M = next(r for r in RR if (r['lmin'], r['gr'], r['pmin']) == (70, 0.78, 20))
print("least and greatest over the 27: " + '; '.join(f"{nm} {rng(k)[0]:.3f} to {rng(k)[1]:.3f}" if isinstance(M[k], float) else f"{nm} {rng(k)[0]} to {rng(k)[1]}" for nm, k in (("opening columns", 'opcols'), ("opening's first x", 'opx0'), ("opening's last x", 'opx1'), ("lower row columns", 'locols'), ("lower row's first x", 'lox0'), ("lower row's last x", 'lox1'), ("lower row's greatest", 'logreat'), ("upper row's greatest", 'upgreat'), ("upper row columns", 'upcols'), ("lower pieces", 'nlo'), ("share of the opening", 'share'), ("starts", 'start'), ("ends", 'end'), ("greatest, record's way", 'great'), ("width, record's way", 'recw'))))
one = [r for r in RR if r['nlo'] == 1]; print(f"readings with ONE lower piece: {len(one)} of 27" + (f"; over them: lower row columns {min(r['locols'] for r in one)} to {max(r['locols'] for r in one)}; share {min(r['share'] for r in one):.3f} to {max(r['share'] for r in one):.3f}; starts {min(r['start'] for r in one):.3f} to {max(r['start'] for r in one):.3f}; ends {min(r['end'] for r in one):.3f} to {max(r['end'] for r in one):.3f}; greatest, record's way {min(r['great'] for r in one):.3f} to {max(r['great'] for r in one):.3f}" if one else ''))
dt = time.time() - t0; row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
row('W0', dt < 30 and (M['opcols'], M['locols'], M['lox0'], M['lox1'], M['logreat'], M['upgreat']) == (176, 69, 1785, 1853, 5, 16), "exit 0, under 30 s; the middle reading gives b7194's own: opening 176, lower row 69 columns from 1785 to 1853, greatest 5, upper greatest 16", f"{dt:.1f} s; {M['opcols']}, {M['locols']}, {M['lox0']} to {M['lox1']}, {M['logreat']}, {M['upgreat']}")
a, b = rng('locols'); s0, s1 = rng('start'); e0, e1 = rng('end')
row('W1', 66 <= a and b <= 72 and 0.48 <= s0 and s1 <= 0.51 and 0.875 <= e0 and e1 <= 0.895, "the lower row's columns 66 to 72; its start 0.48 to 0.51 of the opening; its end 0.875 to 0.895", f"{a} to {b}; {s0:.3f} to {s1:.3f}; {e0:.3f} to {e1:.3f}")
a, b = rng('opcols'); row('W2', 174 <= a and b <= 178, "the opening's columns 174 to 178", f"{a} to {b}")
a, b = rng('logreat'); u0, u1 = rng('upgreat'); row('W3', 4 <= a and b <= 6 and 14 <= u0 and u1 <= 18, "the lower row's greatest column 4 to 6 px; the upper row's greatest 14 to 18 px", f"{a} to {b}; {u0} to {u1}")
a, b = rng('share'); g0, g1 = rng('great'); row('W4', 0.37 <= a and b <= 0.41 and 0.22 <= g0 and g1 <= 0.43, "width over the opening 0.37 to 0.41; greatest, the record's way, 0.22 to 0.43", f"{a:.3f} to {b:.3f}; {g0:.3f} to {g1:.3f}")
print(f"{time.time() - t0:.1f} s")
