#!/usr/bin/env python3
"""read16_b7493.py (B7493 (4); WORDS_b7493.md pushed first; pushed before it runs; run ONCE; by file, on kept stills; no page). The 34 px (b7390's map) and all 66 px of
columns 544 to 549, rows 543 to 553, on the three stills of the start and on b7430's control; the px that differ between still 1 and still 2. It names no cause."""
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
print(f"the px: {len(PX)} of no part of 1 to 5 on rough (b7390's map), rows {min(y for _, y in PX)} to {max(y for _, y in PX)}, columns {min(x for x, _ in PX)} to {max(x for x, _ in PX)}; all {len(ALL)} px of columns 544 to 549, rows 543 to 553")
D = '/dev/shm/mi/b7493/draw'; B = '/dev/shm/mi/b7430/draw'
STILLS = [('b7430 the control', B + '/rough_f46_c1_seat.plain.png'), ('1 the multiply as it stands', D + '/rough_f46_c1_seat.plain.png'), ("2 the multiply's number made 1.0", D + '/rough_f46_c1_seat.one.png'), ('3 as it stands again', D + '/rough_f46_c1_seat.plain_again.png')]
def load(p): b = open(p, 'rb').read(); return hashlib.sha256(b).hexdigest()[:16], np.asarray(Image.open(p).convert('RGB')).astype(float)
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
def at(A, px): v = np.array([A[y, x] for x, y in px]); l = lum(v); return v.mean(0), int((l < 32).sum()), float(l.mean()), float(l.min()), float(l.max())
SETS = [('the 34 px', PX), ('all 66 px', ALL)]; got = {}; arr = {}
for name, p in STILLS:
    if not os.path.isfile(p): print(f"{name}: NOT THERE ({p})"); continue
    s, A = load(p); arr[name] = A; got[name] = dict(sha=s, **{k: at(A, px) for k, px in SETS})
    print(f"{name}: sha256 {s}; {A.shape[1]} by {A.shape[0]}" + ''.join(f"\n      {k}: R G B {got[name][k][0].round(1).tolist()}, Lum {got[name][k][2]:.1f} (least {got[name][k][3]:.1f}, most {got[name][k][4]:.1f}), under Lum 32: {got[name][k][1]} of {len(px)}" for k, px in SETS))
a, b, c, z = (got.get(n) for n in ('1 the multiply as it stands', "2 the multiply's number made 1.0", '3 as it stands again', 'b7430 the control'))
print("==== STILL 2 AGAINST STILL 1"); whole = n34 = None
if a and b:
    A1, A2 = arr['1 the multiply as it stands'], arr["2 the multiply's number made 1.0"]; d = np.abs(A2 - A1).max(2) > 0; whole = int(d.sum()); n34 = sum(1 for x, y in PX if d[y, x]); ys, xs = np.nonzero(d)
    print(f"px that differ: {whole} of {d.size} in the whole still; {int(d[529:554, 497:580].sum())} of 2075 in the box (rows 529 to 553, columns 497 to 579); {n34} of the 34; {sum(1 for x, y in ALL if d[y, x])} of the 66")
    if whole: print(f"the px that differ stand in rows {ys.min()} to {ys.max()}, columns {xs.min()} to {xs.max()}; of them lighter on still 2 (by Lum): {int((lum(A2)[d] > lum(A1)[d]).sum())}, darker: {int((lum(A2)[d] < lum(A1)[d]).sum())}")
    print(f"the 34 px, Lum, still 2 over still 1: {b['the 34 px'][2] / a['the 34 px'][2]:.3f}; R G B still 2 over still 1: {(b['the 34 px'][0] / a['the 34 px'][0]).round(3).tolist()}")
    for y in range(543, 554): print(f"      row {y}: " + '  '.join(f"{lum(A1[y, x]):5.1f}>{lum(A2[y, x]):5.1f}{'*' if (x, y) in PX else ' '}" for x in range(C0, C1 + 1)))
    print("      (Lum on still 1 > Lum on still 2, columns 544 to 549; * one of the 34)")
print("==== THE ROWS OF THE FORECAST"); K = 'the 34 px'
if a:
    row('N0', a['sha'] == '9da0ca59754e210a', 'still 1 has the bytes 9da0ca59754e210a', f"{a['sha']}; b7430's control on disk: {z['sha'] if z else 'not there'}")
    row('N1', bool(c) and c['sha'] == a['sha'], "still 3 has still 1's bytes", c['sha'] if c else 'not there')
    row('N2', 48.7 <= a[K][2] <= 49.7 and a[K][1] == 0, 'the 34 px on still 1: Lum 49.2 (48.7 to 49.7); under Lum 32: 0 of 34', f"Lum {a[K][2]:.1f}; under Lum 32: {a[K][1]} of 34")
    if b: row('N3', 80 <= b[K][2] <= 220, 'the 34 px on still 2: Lum 140 (80 to 220)', f"Lum {b[K][2]:.1f}; under Lum 32: {b[K][1]} of 34; the same as still 1 within 1.0: {abs(b[K][2] - a[K][2]) <= 1.0}")
    else: print("(N3) NOT READ: no still 2")
    if whole is not None: row('N5', 80 <= whole <= 5000 and 30 <= n34 <= 34, 'px that differ between still 1 and still 2: 500 (80 to 5,000) in the whole still; of the 34: 34 (30 to 34)', f"{whole} in the whole still; {n34} of the 34")
    else: print("(N5) NOT READ")
else: print("(N0) to (N5) NOT READ: no still 1")
print("(N4), (N6), (N7) stand in the page's print and the chain's, not here.")
print(f"seconds {time.time() - t0:.1f}")
