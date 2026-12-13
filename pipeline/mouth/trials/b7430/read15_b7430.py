#!/usr/bin/env python3
"""read15_b7430.py (B7430 (4) and (6); WORDS_b7430.md pushed first; pushed before it runs; run ONCE; by file, on kept stills; no page). The 34 px and the 66 px on the four
stills of the start, on b7419's control and shadow stills and on my kept film still; rough over film for each; and, by b7398's pushed px-to-triangle list, the same on the
23 px of triangle 11929 and on the other 11. It names no cause."""
import hashlib, os, re, time, numpy as np
from PIL import Image
t0 = time.time(); HERE = os.path.dirname(os.path.abspath(__file__)); C0, C1 = 544, 549
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
MASK = {}; sec = None   # the masks' maps from b7390's own pushed print
for ln in open(os.path.join(HERE, '..', 'b7390', 'out', 'read9_1.txt')):
    if ln.startswith('FILM:'): sec = 'film'
    elif ln.startswith('ROUGH:'): sec = 'rough'
    m = re.match(r'^\s+(\d{3}): (.+?)\s+mean', ln)
    if m and sec: MASK.setdefault(sec, {})[int(m.group(1))] = [tok[-1] for tok in m.group(2).split()]
PX = [(x, y) for y in range(543, 554) for x in range(C0, C1 + 1) if MASK['rough'][y][x - C0] == '.']; ALL = [(x, y) for y in range(543, 554) for x in range(C0, C1 + 1)]
TRI = {}   # px to triangle, from b7398's own pushed print
for ln in open(os.path.join(HERE, '..', 'b7398', 'out', 'read10_1.txt')):
    m = re.match(r'^\s+\((\d+), (\d+)\): head/0; triangle (\d+);', ln)
    if m: TRI[(int(m.group(1)), int(m.group(2)))] = int(m.group(3))
print(f"the px: {len(PX)} of no part of 1 to 5 on rough (b7390's map); all {len(ALL)} px of columns 544 to 549, rows 543 to 553; b7398's list: {len(TRI)} px, the same px as the 34: {set(TRI) == set(PX)}")
T23 = [p for p in PX if TRI.get(p) == 11929]; T11 = [p for p in PX if TRI.get(p) != 11929]; cnt = {}
for p in PX: cnt[TRI.get(p)] = cnt.get(TRI.get(p), 0) + 1
print(f"(6) the 34 px by triangle: {cnt}; on 11929: {len(T23)}: {T23}; beside it: {len(T11)}: {[(p, TRI.get(p)) for p in T11]}")
D = '/dev/shm/mi/b7430/draw'; B = '/dev/shm/mi/b7419/draw'; FILM = '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png'
STILLS = [('b7419 the control (shadow off)', B + '/rough_f46_c1_seat.plain.png'), ('b7419 the shadow (both on)', B + '/rough_f46_c1_seat.shadow.png'), ('1 the control', D + '/rough_f46_c1_seat.plain.png'), ('2 half A, heads and eyeballs cast', D + '/rough_f46_c1_seat.heads.png'), ('3 half B, top lights cast', D + '/rough_f46_c1_seat.tops.png'), ('4 the control again', D + '/rough_f46_c1_seat.plain_again.png')]
def load(p): b = open(p, 'rb').read(); return hashlib.sha256(b).hexdigest()[:16], np.asarray(Image.open(p).convert('RGB')).astype(float)
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
def at(A, px): v = np.array([A[y, x] for x, y in px]); return v.mean(0), int((lum(v) < 32).sum()), float(lum(v).mean())
SETS = [('the 34 px', PX), ('all 66 px', ALL), ('the 23 px of 11929', T23), ('the other 11 px', T11)]
fs, FA = load(FILM); F = {k: at(FA, px) for k, px in SETS}
print(f"film kept (b7325): sha256 {fs}; " + '; '.join(f"{k}: {F[k][0].round(1).tolist()}, Lum {F[k][2]:.1f}, under Lum 32: {F[k][1]} of {len(px)}" for k, px in SETS))
got = {}; ctl = None
for name, p in STILLS:
    if not os.path.isfile(p): print(f"{name}: NOT THERE ({p})"); continue
    s, A = load(p); R = {k: at(A, px) for k, px in SETS}; got[name] = dict(sha=s, ratio={k: R[k][0] / F[k][0] for k, _ in SETS}, mean={k: R[k][0] for k, _ in SETS})
    if name == '1 the control': ctl = A
    df = '' if ctl is None or name == '1 the control' else f"\n      px that differ from still 1: {int((np.abs(A - ctl).max(2) > 0).sum())} of {A.shape[0] * A.shape[1]} in the whole still, {int((np.abs(A - ctl)[529:554, 497:580].max(2) > 0).sum())} of 2075 in the box, {sum(1 for x, y in PX if np.abs(A[y, x] - ctl[y, x]).max() > 0)} of the 34"
    print(f"{name}: sha256 {s}" + ''.join(f"\n      {k}: {R[k][0].round(1).tolist()}, Lum {R[k][2]:.1f}, under Lum 32: {R[k][1]} of {len(px)}; ROUGH OVER FILM {got[name]['ratio'][k].round(3).tolist()}" for k, px in SETS) + df)
print("==== THE ROWS OF THE FORECAST"); K = 'the 34 px'; inr = lambda v, lo, hi: all(lo[i] <= v[i] <= hi[i] for i in range(3))
c = got.get('1 the control'); a = got.get('2 half A, heads and eyeballs cast'); b = got.get('3 half B, top lights cast'); z = got.get('4 the control again'); w0 = got.get('b7419 the control (shadow off)'); w1 = got.get('b7419 the shadow (both on)')
if c:
    row('H0', c['sha'] == '9da0ca59754e210a', 'still 1 has the bytes 9da0ca59754e210a', c['sha'])
    row('H1', bool(z) and z['sha'] == c['sha'], "still 4 has still 1's bytes", z['sha'] if z else 'not there')
    if a: ma = a['ratio'][K] - c['ratio'][K]; row('H2', inr(a['ratio'][K], (1.10, 1.25, 1.25), (1.62, 2.15, 2.25)), 'half A on the 34 px: R 1.40 (1.10 to 1.62), G 1.80 (1.25 to 2.15), B 1.85 (1.25 to 2.25)', f"{a['ratio'][K].round(3).tolist()}; moved by {ma.round(3).tolist()}")
    else: print("(H2) NOT READ: no still of half A")
    if b: mb = b['ratio'][K] - c['ratio'][K]; row('H3', all(abs(v) <= 0.05 for v in mb), 'half B on the 34 px: each ratio within 0.05 of the control (whether the lights cast and the heads do not is in the page\'s print, not here)', f"{b['ratio'][K].round(3).tolist()}; moved by {mb.round(3).tolist()}")
    else: print("(H3) NOT READ: no still of half B")
    if a and b and w1: whole = w1['ratio'][K] - c['ratio'][K]; part = (ma + mb) / whole; row('H4', all(v < 0.8 for v in part), "the two halves' moves sum to under 0.8 of b7419's whole move, each channel", f"the whole move {whole.round(3).tolist()}; the halves' sum {(ma + mb).round(3).tolist()}; the sum over the whole {part.round(3).tolist()}")
    else: print("(H4) NOT READ")
else: print("(H0) to (H4) NOT READ: no control still")
if w0 and w1:
    r23, r11 = w1['ratio']['the 23 px of 11929'], w1['ratio']['the other 11 px']
    row('H5', all(r23 >= r11) and inr(r23, (0.95,) * 3, (1.60,) * 3), 'shadow on: rough over film on the 23 px of 11929 not under that on the other 11, each channel; the 23 within 0.95 to 1.60', f"the 23: {r23.round(3).tolist()}; the other 11: {r11.round(3).tolist()}; shadow off: the 23 {w0['ratio']['the 23 px of 11929'].round(3).tolist()}, the other 11 {w0['ratio']['the other 11 px'].round(3).tolist()}")
else: print("(H5) NOT READ: b7419's stills not there")
print(f"seconds {time.time() - t0:.1f}")
