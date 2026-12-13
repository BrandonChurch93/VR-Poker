#!/usr/bin/env python3
"""parts_b7538.py (B7538 (5)(iii); WORDS_b7538.md pushed first; pushed before it runs; run ONCE; by file, on kept stills and b7390's pushed maps; no page). Whether the 34 px (of no part of
1 to 5 on ROUGH's map, made on the rough head's page) are of no part on FILM's own map too; still 2 (film's head on the rough page, the shadow on) against the film still px by px; the shift
of a 101 by 101 px window that fits best. It names no cause."""
import hashlib, os, re, time, numpy as np
from PIL import Image
t0 = time.time(); HERE = os.path.dirname(os.path.abspath(__file__)); C0, C1 = 544, 549
MASK = {}; sec = None
for ln in open(os.path.join(HERE, '..', 'b7390', 'out', 'read9_1.txt')):
    if ln.startswith('FILM:'): sec = 'film'
    elif ln.startswith('ROUGH:'): sec = 'rough'
    m = re.match(r'^\s+(\d{3}): (.+?)\s+mean', ln)
    if m and sec: MASK.setdefault(sec, {})[int(m.group(1))] = [tok[-1] for tok in m.group(2).split()]
ALL = [(x, y) for y in range(543, 554) for x in range(C0, C1 + 1)]
ch = lambda s, x, y: MASK[s][y][x - C0] if y in MASK.get(s, {}) and x - C0 < len(MASK[s][y]) else '?'
R34 = [p for p in ALL if ch('rough', *p) == '.']; FN = [p for p in ALL if ch('film', *p) == '.']; BOTH = [p for p in R34 if p in FN]
print(f"the maps of b7390 (out/read9_1.txt): rows of rough's map {len(MASK.get('rough', {}))}, of film's {len(MASK.get('film', {}))}; the mark of each px is its token's last letter ('.' no part of 1 to 5)")
print("      row: rough's map | film's own map  (columns 544 to 549)")
for y in range(543, 554): print(f"      {y}: {' '.join(ch('rough', x, y) for x in range(C0, C1 + 1))} | {' '.join(ch('film', x, y) for x in range(C0, C1 + 1))}")
tally = lambda s, px: ', '.join(f"'{k}' {v}" for k, v in sorted({c: sum(1 for p in px if ch(s, *p) == c) for c in set(ch(s, *p) for p in px)}.items()))
print(f"all 66 px: rough's map: {tally('rough', ALL)}; film's own map: {tally('film', ALL)}")
print(f"the 34 px (rough's no part): on film's own map: {tally('film', R34)}; of no part on both maps: {len(BOTH)} of 34; film's own no-part px of the 66: {len(FN)}; of them not among the 34: {len([p for p in FN if p not in R34])}")
D = '/dev/shm/mi/b7529/draw'
STILLS = [('still 1 (film head on rough)', D + '/rough_f46_c1_seat.plain.png'), ('still 2 (film head on rough, shadow)', D + '/rough_f46_c1_seat.shadow.png'), ('kept rough head', '/dev/shm/mi/b7419/draw/rough_f46_c1_seat.plain.png'),
          ('kept rough head, shadow', '/dev/shm/mi/b7419/draw/rough_f46_c1_seat.shadow.png'), ('kept film', '/dev/shm/mi/b7325/draw/film_f46_c1_seat.plain.png')]
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]; A = {}
for n, p in STILLS:
    if not os.path.isfile(p): print(f"{n}: NOT THERE ({p})"); continue
    A[n] = np.asarray(Image.open(p).convert('RGB')).astype(float); print(f"{n}: sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]}")
mean = lambda n, px: float(np.mean([lum(A[n][y, x]) for x, y in px])) if px else float('nan')
print("==== Lum by set of px")
for label, px in [("the 34 (rough's no part)", R34), ("film's own no part of the 66", FN), ("no part on both maps", BOTH), ("the 34 that are a part on film's map", [p for p in R34 if p not in FN])]:
    print(f"{label}: {len(px)} px: " + '; '.join(f"{n} {mean(n, px):.1f}" for n in A))
S2, F, RS, S1, R0 = (A.get(k) for k in ('still 2 (film head on rough, shadow)', 'kept film', 'kept rough head, shadow', 'still 1 (film head on rough)', 'kept rough head'))
if S2 is not None and F is not None:
    eq = lambda P, Q, x, y: bool((P[y, x] == Q[y, x]).all())
    print("==== still 2 against the kept film still, px by px ('=' the same bytes, 'x' not; the letter is film's own map)")
    for y in range(543, 554): print(f"      {y}: " + ' '.join(('=' if eq(S2, F, x, y) else 'x') + ch('film', x, y) for x in range(C0, C1 + 1)))
    for c in sorted(set(ch('film', *p) for p in ALL)):
        px = [p for p in ALL if ch('film', *p) == c]; print(f"film's map '{c}': {len(px)} px; same bytes as film {sum(eq(S2, F, *p) for p in px)}; Lum still 2 {mean('still 2 (film head on rough, shadow)', px):.1f}, film {mean('kept film', px):.1f}" + (f", rough head with shadow {mean('kept rough head, shadow', px):.1f}" if RS is not None else ''))
    print(f"the 34: same bytes as film {sum(eq(S2, F, *p) for p in R34)}; as the rough head with the shadow {sum(eq(S2, RS, *p) for p in R34) if RS is not None else 'NOT READ'}")
print("==== the window columns 497 to 597, rows 498 to 598 (101 by 101 px): mean of |Lum a - Lum b| with b moved by (dx, dy), -3 to 3")
def fit(a, b, la, lb):
    if a is None or b is None: print(f"{la} against {lb}: NOT READ"); return
    La, Lb = lum(a), lum(b); best = []
    for dy in range(-3, 4):
        for dx in range(-3, 4): best.append((float(np.abs(La[498:599, 497:598] - Lb[498 + dy:599 + dy, 497 + dx:598 + dx]).mean()), dx, dy))
    best.sort(); z = [b_ for b_ in best if b_[1] == 0 and b_[2] == 0][0]
    print(f"{la} against {lb}: least {best[0][0]:.2f} at (dx {best[0][1]}, dy {best[0][2]}); next {best[1][0]:.2f} at ({best[1][1]}, {best[1][2]}); at (0, 0) {z[0]:.2f}")
fit(S2, F, 'still 2', 'the film still'); fit(S2, RS, 'still 2', 'the rough head with the shadow'); fit(S1, R0, 'still 1', 'the rough head as it stands'); fit(RS, F, 'the rough head with the shadow', 'the film still')
print(f"seconds {time.time() - t0:.1f}")
