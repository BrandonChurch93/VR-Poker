#!/usr/bin/env python3
"""read2_b7345.py (B7345 (4)(a); WORDS2_b7345.md pushed first; pushed before it runs; run ONCE). By file alone. The box's lower rows as letters by film's mask
(b7325's second reader's rule), the names in the film head's file, and the px sorted to brow's and hair's seen colours by what they touch. It names no cause."""
import json, os, struct, subprocess, numpy as np
from collections import Counter
from PIL import Image
D = '/dev/shm/mi/b7325/draw'; LIM = 45
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
SEEN = np.array([[252, 12, 20], [156, 220, 84], [-9999, -9999, -9999], [252, 36, 220], [244, 220, 100], [164, 220, 220], [236, 220, 220], [252, 148, 36]], float)
P = ld(f'{D}/film_f46_c1_seat.plain.png'); Q = ld(f'{D}/film_f46_c1_seat.parts.png'); box = np.zeros(P.shape[:2], bool); box[529:554, 497:580] = True
df = (Q != P).any(2); dist = np.sqrt(((Q[:, :, None, :] - SEEN[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2)
lab = np.full(P.shape[:2], 9); lab[df & (dmin > LIM)] = 8
for k in range(8): lab[df & (near == k) & (dmin <= LIM)] = k
dark = L9(P) < 32; CH = 'sU_tglhb?'; ch = lambda y, x: (CH[lab[y, x]] if lab[y, x] < 9 else ('#' if dark[y, x] else 'o'))
print("letters: s skin, U upper teeth, t tongue, g gums, l lining, h hair, b brow, ? unsorted, # unchanged and under Lum 32, o unchanged and not under Lum 32. Columns x 497 to 585, rows y 541 to 560 (the box ends at x 579, y 553)")
for y in range(541, 561): print(f"y {y} " + ''.join(ch(y, x) for x in range(497, 586)))
same = ~df; runs = {}
for y in range(545, 554):
    xs = [x for x in range(497, 580) if same[y, x]]; r = [];
    for x in xs:
        if r and x == r[-1][1] + 1: r[-1][1] = x
        else: r.append([x, x])
    runs[y] = r; print(f"   y {y}: unchanged runs {['%d to %d' % (a, b) if a != b else str(a) for a, b in r]}")
row('M1', all(len(runs[y]) >= 2 for y in range(547, 554)), 'in each of rows 547 to 553 the unchanged px lie in 2 or more runs apart', {y: len(runs[y]) for y in range(547, 554)})
far = same & ~box; print(f"   unchanged px of the whole still {int(same.sum())} of {same.size}; in rows 554 to 600, columns 497 to 620: {int(same[554:601, 497:621].sum())} of {47 * 124}; of those under Lum 32: {int((same & dark)[554:601, 497:621].sum())}")
lt = same & box & ~dark; cc = {nm: int(((ld(f) != P).any(2) & lt).sum()) for nm, f in {'63, 16, 16': '/dev/shm/mi/b7311/draw/film_f46_c1_seat.c63_16_16.png', '89, 22, 22': '/dev/shm/mi/b7311/draw/film_f46_c1_seat.c89_22_22.png', 'the lift': '/dev/shm/mi/b7251/draw/film_f46_c1_seat.lift5.png'}.items()}
row('M4', all(v == 0 for v in cc.values()), "0 of the light unchanged px change when part 5's colour changes", f"{cc} of {int(lt.sum())}")
def touch(m):
    out = []
    for y, x in zip(*np.where(m)): out.append(frozenset(int(lab[y + dy, x + dx]) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx))
    return out
PN = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gums', 'lining', 'hair', 'brow', 'unsorted', 'not changed']
for k in (7, 6):
    m = (lab == k) & box; t = touch(m); both = sum(1 for s in t if 0 in s and (4 in s or 1 in s)); c = Counter(tuple(sorted(PN[i] for i in s if i != k)) for s in t)
    print(f"   px of the box sorted to {PN[k]}'s seen colour: {int(m.sum())}; that touch both a skin px and a gums or upper teeth px: {both}; by what they touch: {dict(c.most_common(6))}; their mean painted colour {[round(float(v), 1) for v in Q[m].mean(0)] if m.any() else None}; mean control colour {[round(float(v), 1) for v in P[m].mean(0)] if m.any() else None}; under Lum 32 at the control {int((m & dark).sum())}")
    if k == 7: row('M3', both >= 20, "20 or more of the px sorted to brow's seen colour touch both a skin px and a gums or upper teeth px", f"{both} of {int(m.sum())}")
u = (lab == 8) & box; t = touch(u); c = Counter(tuple(sorted(PN[i] for i in s if i != 8)) for s in t); print(f"   unsorted px of the box {int(u.sum())}; under Lum 32 {int((u & dark).sum())}; by what they touch: {dict(c.most_common(8))}")
try:
    raw = subprocess.run(['git', '-C', '/dev/shm/c79', 'cat-file', 'blob', '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:public/assets/men/vince-head.film.glb'], capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), check=True).stdout
    jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl])
    print(f"the film head's file: meshes {[(m.get('name'), len(m['primitives'])) for m in J['meshes']]}; nodes that carry a mesh {[(n.get('name'), n['mesh']) for n in J['nodes'] if 'mesh' in n]}; all nodes {len(J['nodes'])}; materials {[m.get('name') for m in J.get('materials', [])]}")
    nm = sum(1 for n in J['nodes'] if 'mesh' in n); row('M2', nm >= 2 or len(J['meshes']) >= 2, '2 or more meshes or nodes that carry a mesh', f"meshes {len(J['meshes'])}, nodes with a mesh {nm}")
except Exception as e: print(f"the film head's file: NOT READ: {type(e).__name__}: {str(e)[:300]}")
