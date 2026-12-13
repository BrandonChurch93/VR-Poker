#!/usr/bin/env python3
"""read34_b7529.py (B7529 (6); WORDS2_b7529.md pushed first; pushed before it runs; run ONCE; by file, on kept stills; no page). The 34 px (b7390's map of rough) and all 66 px of
columns 544 to 549, rows 543 to 553, on the three stills of the start and on three kept stills (rough as it stands, rough with the shadow, film). It names no cause."""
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
D = '/dev/shm/mi/b7529/draw'
STILLS = [('kept: rough as it stands (b7419)', '/dev/shm/mi/b7419/draw/rough_f46_c1_seat.plain.png'), ('kept: rough, the shadow (b7419)', '/dev/shm/mi/b7419/draw/rough_f46_c1_seat.shadow.png'), ('kept: film (b7325)', '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png'),
          ('1 as it stands', D + '/rough_f46_c1_seat.plain.png'), ('2 the shadow', D + '/rough_f46_c1_seat.shadow.png'), ('3 back', D + '/rough_f46_c1_seat.plain_again.png')]
def load(p): b = open(p, 'rb').read(); return hashlib.sha256(b).hexdigest()[:16], np.asarray(Image.open(p).convert('RGB')).astype(float)
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
def at(A, px): v = np.array([A[y, x] for x, y in px]); l = lum(v); return v.mean(0), int((l < 32).sum()), float(l.mean()), float(l.min()), float(l.max())
SETS = [('the 34 px', PX), ('all 66 px', ALL)]; got = {}; arr = {}
for name, p in STILLS:
    if not os.path.isfile(p): print(f"{name}: NOT THERE ({p})"); continue
    s, A = load(p); arr[name] = A; got[name] = dict(sha=s, **{k: at(A, px) for k, px in SETS})
    print(f"{name}: sha256 {s}; {A.shape[1]} by {A.shape[0]}" + ''.join(f"\n      {k}: R G B {got[name][k][0].round(1).tolist()}, Lum {got[name][k][2]:.1f} (least {got[name][k][3]:.1f}, most {got[name][k][4]:.1f}), under Lum 32: {got[name][k][1]} of {len(px)}" for k, px in SETS))
K = 'the 34 px'; a, b, c = got.get('1 as it stands'), got.get('2 the shadow'), got.get('3 back'); film, rs, r0 = got.get('kept: film (b7325)'), got.get('kept: rough, the shadow (b7419)'), got.get('kept: rough as it stands (b7419)')
def diff(n1, n2):
    if n1 not in arr or n2 not in arr: return f"{n1} against {n2}: NOT READ"
    d = np.abs(arr[n1] - arr[n2]).max(2) > 0; return f"{n1} against {n2}: px that differ {int(d.sum())} of {d.size} in the whole still; {sum(1 for x, y in PX if d[y, x])} of the 34; {sum(1 for x, y in ALL if d[y, x])} of the 66"
print("==== STILL AGAINST STILL")
for n1, n2 in [('2 the shadow', '1 as it stands'), ('3 back', '1 as it stands'), ('1 as it stands', 'kept: rough as it stands (b7419)'), ('2 the shadow', 'kept: rough, the shadow (b7419)'), ('2 the shadow', 'kept: film (b7325)')]: print(diff(n1, n2))
if film:
    for n, g in [('kept: rough as it stands (b7419)', r0), ('kept: rough, the shadow (b7419)', rs), ('1 as it stands', a), ('2 the shadow', b)]:
        if g: print(f"over film, the 34 px, R G B: {n}: {(g[K][0] / film[K][0]).round(3).tolist()}; Lum {g[K][2]:.1f} beside film's {film[K][2]:.1f}")
if b:
    A2 = arr['2 the shadow']; F = arr.get('kept: film (b7325)'); R = arr.get('kept: rough, the shadow (b7419)')
    for y in range(543, 554): print(f"      row {y}: " + '  '.join(f"{lum(A2[y, x]):5.1f}/{lum(R[y, x]) if R is not None else -1:5.1f}/{lum(F[y, x]) if F is not None else -1:5.1f}{'*' if (x, y) in PX else ' '}" for x in range(C0, C1 + 1)))
    print("      (Lum: still 2 / kept rough with the shadow / kept film, columns 544 to 549; * one of the 34)")
print("==== THE ROWS OF THE FORECAST")
if a: row('S1', 36 <= a[K][2] <= 52, 'still 1, the 34 px: Lum 45 (36 to 52)', f"Lum {a[K][2]:.1f} (least {a[K][3]:.1f}, most {a[K][4]:.1f}); under Lum 32: {a[K][1]} of 34; sha256 {a['sha']}")
else: print("(S1) NOT READ: no still 1")
if b:
    v = b[K][2]; row('S2', 24.5 <= v <= 31.0, 'still 2, the 34 px: Lum 27.5 (24.5 to 31.0)', f"Lum {v:.1f} (least {b[K][3]:.1f}, most {b[K][4]:.1f}); under Lum 32: {b[K][1]} of 34; sha256 {b['sha']}")
    grp = 'within 1.0 of 25.8: what is left travels with the head\'s file' if 24.8 <= v <= 26.8 else 'within 1.0 of 29.6: what is left stays with the tier' if 28.6 <= v <= 30.6 else 'between: both share' if 26.8 < v < 28.6 else 'outside all three: no group named'
    print(f"my rule, said before, on still 2's Lum {v:.2f}: {grp}")
else: print("(S2) NOT READ: no still 2")
if a and c: row('S3', c['sha'] == a['sha'], "still 3 has still 1's bytes", f"still 1 {a['sha']}, still 3 {c['sha']}")
else: print("(S3) NOT READ")
print("(S0), (S4) to (S8) stand in the page's print and the chain's, not here.")
print(f"seconds {time.time() - t0:.1f}")
