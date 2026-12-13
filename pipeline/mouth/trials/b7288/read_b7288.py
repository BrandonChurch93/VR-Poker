#!/usr/bin/env python3
"""read_b7288.py (B7288 (1), (3); WORDS_b7288.md pushed first; pushed before it runs; run ONCE). By file alone, no page, no draw.
(3) px and share under Lum 12, Lum 32, luma 12, luma 32 in ONE box (x 497..579, y 529..553) of b7251's four stills at c1 (rough and film,
the plain and the lift), and in F2's opening's box (x 1706..1894, y 527..587 of my COPY, never the approved file) brought to 83 px of width.
(1) sheet 20's twelve cells against the eight cuts of the stills, by bytes: which kind stands at A and at B in each row. The key is NOT opened.
It names no cause."""
import hashlib, time, itertools, numpy as np
from PIL import Image
t0 = time.time(); D = '/dev/shm/mi/b7251/draw'; F2 = '/dev/shm/mi/apcopy/F2.png'; SH = '/dev/shm/mi/b7251/vince_laugh_sheet_20.png'
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); assert 'references/approved' not in F2
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]; L6 = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
fn = lambda t, k: f"{D}/{t}_f46_c1_seat.{'plain' if k == 'the plain' else 'lift5'}.png"; KINDS = ('the plain', 'the lift')
WANT = {('rough', 'the plain'): '9da0ca59754e210a', ('rough', 'the lift'): 'd5905d1d7876fc28', ('film', 'the plain'): 'cf80c7d9a17622e5', ('film', 'the lift'): '0e37c7b324c90f47'}
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
hs = {k: sha(fn(*k))[:16] for k in WANT}; h2 = sha(F2)[:16]; hsheet = sha(SH)
print('hashes: ' + '; '.join(f"{t} {k} {hs[(t, k)]}" for t, k in WANT) + f"; F2's copy {h2}; the sheet {hsheet}")
def counts(c):
    a, b = L9(c), L6(c); n = a.size; return dict(n=n, Lum12=int((a < 12).sum()), Lum32=int((a < 32).sum()), luma12=int((b < 12).sum()), luma32=int((b < 32).sum()))
say = lambda c: f"{c['n']} px | under Lum 12: {c['Lum12']} ({c['Lum12'] / c['n']:.3f}); under Lum 32: {c['Lum32']} ({c['Lum32'] / c['n']:.3f}) | under luma 12: {c['luma12']} ({c['luma12'] / c['n']:.3f}); under luma 32: {c['luma32']} ({c['luma32'] / c['n']:.3f})"
print('==== (3) the box x 497..579, y 529..553 (83 by 25) of the still at c1, frame 46; each tier apart')
C = {}; IM = {}
for t, k in WANT:
    IM[(t, k)] = Image.open(fn(t, k)).convert('RGB'); A = np.asarray(IM[(t, k)]).astype(float); assert A.shape == (1080, 1080, 3); C[(t, k)] = counts(A[529:554, 497:580]); print(f"   {t}, {k}: {say(C[(t, k)])}")
b = Image.open(F2).convert('RGB').crop((1706, 527, 1895, 588)); assert b.size == (189, 61); hgt = max(1, round(61 * 83 / 189)); f2s = np.asarray(b.resize((83, hgt), Image.BOX)).astype(float)
CF = counts(f2s); CO = counts(np.asarray(b).astype(float)); print(f"   the approved copy (F2), its opening's box brought to 83 by {hgt}: {say(CF)}"); print(f"   the approved copy at its own size, 189 by 61: {say(CO)}")
for lim in ('Lum12', 'Lum32', 'luma12', 'luma32'):
    print(f"   {lim}, px (share): F2 {CF[lim]} ({CF[lim] / CF['n']:.3f}) | rough: the plain {C[('rough', 'the plain')][lim]} ({C[('rough', 'the plain')][lim] / 2075:.3f}), the lift {C[('rough', 'the lift')][lim]} ({C[('rough', 'the lift')][lim] / 2075:.3f}) | film: the plain {C[('film', 'the plain')][lim]} ({C[('film', 'the plain')][lim] / 2075:.3f}), the lift {C[('film', 'the lift')][lim]} ({C[('film', 'the lift')][lim] / 2075:.3f})")
print('==== (1) sheet 20: each cell against the eight cuts, by bytes (the key not opened)')
S = Image.open(SH).convert('RGB'); assert S.size == (1842, 3076), S.size; SEAT = (180, 316, 900, 764); CL = (448, 485, 628, 597)
cut = lambda t, k, v: np.asarray(IM[(t, k)].crop(SEAT) if v == 'seat' else IM[(t, k)].crop(CL).resize((720, 448), Image.NEAREST))
CUTS = {(t, v, k): cut(t, k, v) for t in ('rough', 'film') for v in ('seat', '4 times') for k in KINDS}
both = []; matched = 0; rowsout = []
for r in range(6):
    y = 44 + r * 460; got = []
    for i in range(2):
        x = 346 + i * 732; cell = np.asarray(S.crop((x, y, x + 720, y + 448))); m = [key for key, c in CUTS.items() if np.array_equal(cell, c)]; matched += len(m) == 1
        got.append((m[0] if len(m) == 1 else None, int((L9(cell.astype(float)) < 12).sum())))
    (a, na), (bb, nb) = got; kind = lambda g: f"{g[2]} ({g[0]}, {g[1]})" if g else 'NO CUT HAS ITS BYTES'
    mark = '' if not (a and bb) else (' | the same picture twice' if a == bb else '')
    print(f"   row {r + 1}: A = {kind(a)}, px under Lum 12 in the cell {na} | B = {kind(bb)}, px under Lum 12 in the cell {nb}{mark}"); rowsout.append((a, bb, na, nb))
    if a and bb and a != bb: both.append((a[:2], a[2], bb[2]))
seen = {}; first, again = [], []
for v, ka, kb in both: (again if v in seen else first).append((v, ka, kb)); seen.setdefault(v, (ka, kb))
print(f"   rows of both kinds: {len(both)}; views shown once or first: {len(first)}; shown twice: {[v for v, _, _ in again]}")
viewc = {}
for v, ka, kb in both: viewc.setdefault(v, []).append('the plain at ' + ('A' if ka == 'the plain' else 'B'))
print('   by view: ' + '; '.join(f"{v[0]} {v[1]}: {', '.join(x)}" for v, x in viewc.items()))
darkB = sum(1 for a, bb, na, nb in rowsout if a and bb and a != bb and nb > na); darkA = sum(1 for a, bb, na, nb in rowsout if a and bb and a != bb and na > nb)
print(f"   of the rows of both kinds, the cell with more px under Lum 12 is B in {darkB}, A in {darkA}")
dt = time.time() - t0; R, RL, F, FL = (C[k] for k in WANT)
row('R0', dt < 20 and [R['Lum12'], R['Lum32'], RL['Lum12'], RL['Lum32'], CF['Lum12'], CF['Lum32']] == [173, 277, 49, 272, 86, 435] and all(hs[k] == WANT[k] for k in WANT) and h2 == '3fb0dfb9e2d3dc1d' and hsheet.startswith('a112c481facde383'), 'rough under Lum 12, 32: the plain 173, 277; the lift 49, 272; F2 at 83 px 86, 435; the hashes; under 20 s', f"{R['Lum12']}, {R['Lum32']}; {RL['Lum12']}, {RL['Lum32']}; {CF['Lum12']}, {CF['Lum32']}; {dt:.1f} s")
row('R1', 130 <= F['Lum12'] <= 200 and 250 <= F['Lum32'] <= 340 and 40 <= FL['Lum12'] <= 90 and abs(FL['Lum32'] - F['Lum32']) <= 15, 'film: the plain under Lum 12 130 to 200, under 32 250 to 340; the lift under 12 40 to 90, under 32 within 15 px of the plain', f"the plain {F['Lum12']}, {F['Lum32']}; the lift {FL['Lum12']}, {FL['Lum32']}")
allc = [R, RL, F, FL, CF]; drop = [(c['Lum12'] - c['luma12'], c['Lum12'], c['Lum32'] - c['luma32'], c['Lum32']) for c in allc]
row('R2', all(0 <= d12 <= 0.25 * max(n12, 1) and 0 <= d32 <= 0.25 * max(n32, 1) for d12, n12, d32, n32 in drop), 'every luma count at or under its Lum count, by 0 to 25 in 100', '; '.join(f"12: {n12 - d12} of {n12}, 32: {n32 - d32} of {n32}" for d12, n12, d32, n32 in drop) + ' (rough plain, rough lift, film plain, film lift, F2)')
row('R3', 60 <= CF['luma12'] <= 86 and 380 <= CF['luma32'] <= 435, 'F2 under luma 12: 60 to 86; under luma 32: 380 to 435', f"{CF['luma12']}, {CF['luma32']}")
nB = sum(1 for v, ka, kb in both if kb == 'the plain'); nA = sum(1 for v, ka, kb in both if ka == 'the plain'); twice = [v for v, x in viewc.items() if len(x) == 2]; rr = [(na, nb) for a, bb, na, nb in rowsout if a and bb and a != bb and a[:2] == ('rough', '4 times')]
row('R4', matched == 12 and len(both) == 5 and len(viewc) == 4 and nB == 4 and nA == 1 and len(twice) == 1 and sorted(viewc[twice[0]]) == ['the plain at A', 'the plain at B'] and any(sorted(x) == [1728, 3728] for x in rr), 'all 12 cells have the bytes of one cut; 5 rows of both kinds over 4 views, the plain at B in 4 and at A in 1; the view shown twice holds it once each way (which of its two rows was drawn first the bytes do not say); a rough 4-times row 3,728 and 1,728 px under Lum 12', f"cells matched {matched} of 12; rows of both kinds {len(both)}, views {len(viewc)}; the plain at B in {nB}, at A in {nA}; shown twice {twice}; the rough 4-times rows' cells {rr}")
print(f"{time.time() - t0:.1f} s")
