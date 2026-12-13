#!/usr/bin/env python3
"""read14_b7419.py (B7419 (5); WORDS_b7419.md pushed first; pushed before it runs; run ONCE; by file, on kept stills; no page). The 34 px (b7390's pushed print) on my kept
rough still, on the four stills of the start and on my kept film still; rough over film for each; how many px differ from the control. It names no cause."""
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
print(f"the px: {len(PX)} of no part of 1 to 5 on rough (b7390's map), rows {min(y for x, y in PX)} to {max(y for x, y in PX)}; beside them all {len(ALL)} px of columns 544 to 549, rows 543 to 553")
D = '/dev/shm/mi/b7419/draw'; FILM = '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png'
STILLS = [('rough kept (b7296)', '/dev/shm/mi/b7296/draw/rough_f46_c1_seat.plain.png'), ('1 the control', D + '/rough_f46_c1_seat.plain.png'), ('2 frame 46 asked again', D + '/rough_f46_c1_seat.reask.png'), ('3 the shadow', D + '/rough_f46_c1_seat.shadow.png'), ('4 back', D + '/rough_f46_c1_seat.plain_again.png')]
def load(p): b = open(p, 'rb').read(); return hashlib.sha256(b).hexdigest()[:16], np.asarray(Image.open(p).convert('RGB')).astype(float)
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
def at(A, px): v = np.array([A[y, x] for x, y in px]); return v.mean(0), int((lum(v) < 32).sum()), float(lum(v).mean())
fs, FA = load(FILM); fm, fd, fl = at(FA, PX); fm2, fd2, fl2 = at(FA, ALL)
print(f"film kept (b7325): sha256 {fs}, {FA.shape[1]} by {FA.shape[0]}; the 34 px: {fm.round(1).tolist()}, Lum {fl:.1f}, under Lum 32: {fd}; all 66 px: {fm2.round(1).tolist()}, Lum {fl2:.1f}, under Lum 32: {fd2}")
got = {}; ctl = None
for name, p in STILLS:
    if not os.path.isfile(p): print(f"{name}: NOT THERE ({p})"); continue
    s, A = load(p); m, d, l = at(A, PX); m2, d2, l2 = at(A, ALL); got[name] = dict(sha=s, mean=m, ratio=m / fm, ratio2=m2 / fm2)
    if name == '1 the control': ctl = A
    df = '' if ctl is None or name == 'rough kept (b7296)' else f"; px that differ from the control: {int((np.abs(A - ctl).max(2) > 0).sum())} of {A.shape[0] * A.shape[1]} in the whole still, {int((np.abs(A - ctl)[529:554, 497:580].max(2) > 0).sum())} of 2075 in the box x 497 to 579, y 529 to 553, {sum(1 for x, y in PX if np.abs(A[y, x] - ctl[y, x]).max() > 0)} of the 34"
    print(f"{name}: sha256 {s}; the 34 px: {m.round(1).tolist()}, Lum {l:.1f}, under Lum 32: {d}; ROUGH OVER FILM {got[name]['ratio'].round(3).tolist()}; all 66 px: {m2.round(1).tolist()}, Lum {l2:.1f}, under Lum 32: {d2}; rough over film {got[name]['ratio2'].round(3).tolist()}{df}")
print("==== THE ROWS OF THE FORECAST"); c = got.get('1 the control'); s3 = got.get('3 the shadow'); inr = lambda v, lo, hi: all(lo[i] <= v[i] <= hi[i] for i in range(3))
if c:
    row('Q0', c['sha'] == '9da0ca59754e210a', 'the control has the bytes 9da0ca59754e210a', c['sha'])
    row('Q1', all(k in got and got[k]['sha'] == c['sha'] for k in ('2 frame 46 asked again', '4 back')), "still 2 and still 4 have still 1's bytes", '; '.join(f"{k}: {got[k]['sha'] if k in got else 'not there'}" for k in ('2 frame 46 asked again', '4 back')))
    row('Q2', all(abs(c['mean'][i] - v) <= 0.05 for i, v in enumerate((106.3, 34.5, 26.1))) and inr(c['ratio'], (1.50, 2.05, 2.15), (1.85, 2.85, 2.95)), "the control's 34 px 106.3, 34.5, 26.1; over film's: R 1.66 (1.50 to 1.85), G 2.45 (2.05 to 2.85), B 2.55 (2.15 to 2.95)", f"{c['mean'].round(1).tolist()}; over film's {c['ratio'].round(3).tolist()}")
    if s3: mv = s3['ratio'] - c['ratio']; row('Q4', inr(s3['ratio'], (0.95, 1.00, 1.00), (1.45, 1.90, 2.00)) and all(v <= -0.10 for v in mv), 'the shadow still: all three ratios fall, R to 1.20 (0.95 to 1.45), G to 1.45 (1.00 to 1.90), B to 1.50 (1.00 to 2.00); each by 0.10 or more (whether the lights cast is in the page\'s print, not here)', f"{s3['ratio'].round(3).tolist()}; moved by {mv.round(3).tolist()}")
    else: print("(Q4) NOT READ: no shadow still")
else: print("(Q0) (Q1) (Q2) (Q4) NOT READ: no control still")
print(f"seconds {time.time() - t0:.1f}")
