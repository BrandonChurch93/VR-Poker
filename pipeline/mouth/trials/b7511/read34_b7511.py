#!/usr/bin/env python3
"""read34_b7511.py (B7511 (4); WORDS_b7511.md pushed first; pushed before it runs; run ONCE; by file, on kept stills; no page). The 34 px (b7390's map of rough) and all 66 px of
columns 544 to 549, rows 543 to 553, on the ONE still of the start and on b7325's kept film still; the px that differ between the two. It names no cause."""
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
STILLS = [('b7325 the kept film still', '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png'), ('1 the control of b7511', '/dev/shm/mi/b7511/draw/film_f46_c1_seat.plain.png')]
def load(p): b = open(p, 'rb').read(); return hashlib.sha256(b).hexdigest()[:16], np.asarray(Image.open(p).convert('RGB')).astype(float)
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
def at(A, px): v = np.array([A[y, x] for x, y in px]); l = lum(v); return v.mean(0), int((l < 32).sum()), float(l.mean()), float(l.min()), float(l.max())
SETS = [('the 34 px', PX), ('all 66 px', ALL)]; got = {}; arr = {}
for name, p in STILLS:
    if not os.path.isfile(p): print(f"{name}: NOT THERE ({p})"); continue
    s, A = load(p); arr[name] = A; got[name] = dict(sha=s, **{k: at(A, px) for k, px in SETS})
    print(f"{name}: sha256 {s}; {A.shape[1]} by {A.shape[0]}" + ''.join(f"\n      {k}: R G B {got[name][k][0].round(1).tolist()}, Lum {got[name][k][2]:.1f} (least {got[name][k][3]:.1f}, most {got[name][k][4]:.1f}), under Lum 32: {got[name][k][1]} of {len(px)}" for k, px in SETS))
z, a = got.get('b7325 the kept film still'), got.get('1 the control of b7511')
print("==== THE NEW STILL AGAINST THE KEPT ONE")
if a and z:
    d = np.abs(arr['1 the control of b7511'] - arr['b7325 the kept film still']).max(2) > 0
    print(f"px that differ: {int(d.sum())} of {d.size} in the whole still; {sum(1 for x, y in PX if d[y, x])} of the 34; {sum(1 for x, y in ALL if d[y, x])} of the 66")
else: print("NOT READ: one of the two stills is not there")
if a:
    A1 = arr['1 the control of b7511']
    for y in range(543, 554): print(f"      row {y}: " + '  '.join(f"{lum(A1[y, x]):5.1f}{'*' if (x, y) in PX else ' '}" for x in range(C0, C1 + 1)))
    print("      (Lum on the new still, columns 544 to 549; * one of the 34)")
print("==== THE ROWS OF THE FORECAST"); K = 'the 34 px'
if a:
    row('F3', a['sha'] == 'cf80c7d9a17622e5', 'the still has the bytes cf80c7d9a17622e5', f"{a['sha']}; the kept film still on disk: {z['sha'] if z else 'not there'}")
    row('F4', 25.3 <= a[K][2] <= 26.3, 'the 34 px: Lum 25.8 (25.3 to 26.3)', f"Lum {a[K][2]:.1f} (least {a[K][3]:.1f}, most {a[K][4]:.1f}); under Lum 32: {a[K][1]} of 34")
else: print("(F3), (F4) NOT READ: no still of the start")
print("(F1), (F2), (F5) to (F8) stand in the page's print and the chain's, not here.")
print(f"seconds {time.time() - t0:.1f}")
