#!/usr/bin/env python3
"""read_b7345.py (B7345 (4)(a), (b); WORDS_b7345.md pushed first; pushed before it runs; run ONCE). By file alone: no page, no still drawn, nothing made.
(a) the 78 px of the control's box under Lum 32 that film's painted still left unchanged; (b) the gums on film: the file's point colours, the px's Lum, and
a SUM (sRGB to linear, times a gain, back) of how many gums px would stay under Lum 32 at another point colour, with the same sum checked on the lining
against the lift's still. Film's mask is b7325's second reader's (the seen colours within 45; part names STATED by hue). It names no cause."""
import hashlib, json, os, struct, subprocess, numpy as np
from collections import Counter
from PIL import Image
D = '/dev/shm/mi/b7325/draw'; B = '/dev/shm/mi/b6803/draw2'; LIM = 45
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
PN = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gums', 'lining', 'hair', 'brow']; SEEN = np.array([[252, 12, 20], [156, 220, 84], [-9999, -9999, -9999], [252, 36, 220], [244, 220, 100], [164, 220, 220], [236, 220, 220], [252, 148, 36]], float)
P = ld(f'{D}/film_f46_c1_seat.plain.png'); Q = ld(f'{D}/film_f46_c1_seat.parts.png'); box = np.zeros(P.shape[:2], bool); box[529:554, 497:580] = True
df = (Q != P).any(2); dist = np.sqrt(((Q[:, :, None, :] - SEEN[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2)
pm = [df & (near == k) & (dmin <= LIM) for k in range(8)]; uns = df & (dmin > LIM); same = ~df; dk = (L9(P) < 32) & box; N = same & dk
lab = np.full(P.shape[:2], 9); [lab.__setitem__(pm[k], k) for k in range(8)]; lab[uns] = 8; NAMES = PN + ['unsorted', 'not changed']
print(f"(a) the px of the control's box under Lum 32 that the painted still left unchanged: {int(N.sum())}; all unchanged px of the box {int((same & box).sum())}")
ys, xs = np.where(N); print('   a row: px, columns from to: ' + '; '.join(f"y {y}: {int((ys == y).sum())}, x {int(xs[ys == y].min())} to {int(xs[ys == y].max())}" for y in sorted(set(ys.tolist()))))
ya, xa = np.where(same & box); print('   ALL unchanged px of the box, a row: ' + '; '.join(f"y {y}: {int((ya == y).sum())}, x {int(xa[ya == y].min())} to {int(xa[ya == y].max())}" for y in sorted(set(ya.tolist()))))
nb = Counter()
for y, x in zip(ys, xs):
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if (dy or dx) and not N[y + dy, x + dx]: nb[NAMES[lab[y + dy, x + dx]]] += 1
tot = sum(nb.values()); print(f"   their neighbours that are not of the 78 (8 a px), by film's mask: {dict(nb.most_common())}; in all {tot}")
row('A2', (nb['gums'] + nb['skin']) >= 0.6 * tot, 'gums or skin at 60 of 100 or more of their neighbours', f"gums {nb['gums']}, skin {nb['skin']} of {tot}")
mc = lambda m: [round(float(v), 1) for v in P[m].mean(0)] if m.any() else None
print(f"   the control's mean colour: the 78: {mc(N)} (Lum {L9(P[N]).mean():.1f}, least {L9(P[N]).min():.1f}, greatest {L9(P[N]).max():.1f}); film's gums px of the box {mc(pm[4] & box)}; gums under Lum 32 {mc(pm[4] & dk)}; lining {mc(pm[5] & box)}; skin {mc(pm[0] & box)}; tongue {mc(pm[3] & box)}; the unchanged px of the box that are NOT under Lum 32 {mc(same & box & ~dk)}")
ST = {'63, 16, 16': '/dev/shm/mi/b7311/draw/film_f46_c1_seat.c63_16_16.png', '89, 22, 22': '/dev/shm/mi/b7311/draw/film_f46_c1_seat.c89_22_22.png', 'the lift 115, 29, 29': '/dev/shm/mi/b7251/draw/film_f46_c1_seat.lift5.png'}; LIFT = ld(ST['the lift 115, 29, 29'])
ch = {nm: int(((ld(f) != P).any(2) & N).sum()) for nm, f in ST.items()}; print(f"   of the 78, px whose bytes change when part 5's colour changes: {ch}")
row('A1', all(v == 0 for v in ch.values()), "0 of the 78 change when part 5's colour changes", ch)
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
bpl = np.asarray(Image.open(f'{B}/f46_c1_seat.png').convert('RGB')); rm = {k: rule(np.asarray(Image.open(f'{B}/f46_c1_seat.part{k}.png').convert('RGB'))) & ~rule(bpl) for k in range(1, 6)}
print(f"   what ROUGH's mask (b6803; near, another head) calls the 78: {dict((PN[k], int((rm[k] & N).sum())) for k in range(1, 6))}; none of parts 1 to 5 {int((N & ~np.any(list(rm.values()), 0)).sum())}")
# ---- the film head's file, as the tip holds it ----
G = None
try:
    raw = subprocess.run(['git', '-C', '/dev/shm/c79', 'cat-file', 'blob', '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:public/assets/men/vince-head.film.glb'], capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), check=True).stdout
    print(f"the film head's file from the clone's store: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}")
    jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl + 8; BIN = raw[bo:bo + struct.unpack('<I', raw[20 + jl:24 + jl])[0]]
    print(f"   extensions used: {J.get('extensionsUsed')}; required: {J.get('extensionsRequired')}")
    CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = np.dtype('<' + CT[a['componentType']]); st = bv.get('byteStride') or dt.itemsize * n; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.stack([np.frombuffer(BIN, dt, n, o + st * r) for r in range(a['count'])]) if st != dt.itemsize * n else np.frombuffer(BIN, dt, n * a['count'], o).reshape(a['count'], n)
    pr = next(p for m in J['meshes'] for p in m['primitives'] if any(k.upper() in ('_PART', 'PART') for k in p['attributes'])); key = next(k for k in pr['attributes'] if k.upper() in ('_PART', 'PART'))
    part = np.rint(acc(pr['attributes'][key])[:, 0]).astype(int); col = acc(pr['attributes']['COLOR_0']); idx = acc(pr['indices']).reshape(-1, 3); ca = J['accessors'][pr['attributes']['COLOR_0']]
    print(f"   the head's primitive: rows {len(part)}; rows a part {dict(sorted(Counter(part.tolist()).items()))}; triangles {len(idx)}; COLOR_0: componentType {ca['componentType']}, type {ca['type']}, normalized {ca.get('normalized')}")
    tp = part[idx]; mixed = ~((tp[:, 0] == tp[:, 1]) & (tp[:, 1] == tp[:, 2])); sets = Counter(tuple(sorted(set(t.tolist()))) for t in tp[mixed]); withm = int(sum(v for s, v in sets.items() if any(1 <= p <= 5 for p in s)))
    print(f"   triangles of mixed parts {int(mixed.sum())}; with a row of parts 1 to 5 {withm}; by their set of parts: " + '; '.join(f"{' + '.join(PN[p] for p in s)}: {v}" for s, v in sets.most_common()))
    no5 = int(sum(v for s, v in sets.items() if 5 not in s and any(1 <= p <= 4 for p in s))); print(f"   of those with a row of parts 1 to 4 and NO row of the lining: {no5}; with a row of the lining: {int(sum(v for s, v in sets.items() if 5 in s))}")
    row('A3', int(mixed.sum()) == 885 and withm == 395, '885 triangles of mixed parts, 395 with a row of parts 1 to 5', f"{int(mixed.sum())}, {withm}")
    G = {}
    for k in (3, 4, 5): c = Counter(map(tuple, col[part == k].tolist())); G[k] = c; print(f"   (b) the file's point colours of {PN[k]}: {len(c)} colour(s) on {int((part == k).sum())} rows; the commonest {c.most_common(3)}")
    row('B1', len(G[4]) == 1 and tuple(list(G[4])[0][:3]) == (115, 29, 29) and int((part == 4).sum()) == 1117, "part 4's point colour is ONE colour, 115, 29, 29, on all 1,117 rows", f"{G[4].most_common(2)} on {int((part == 4).sum())} rows")
except Exception as e: print(f"the film head's file: NOT READ: {type(e).__name__}: {str(e)[:300]}")
# ---- (b) the gums' px and the sum ----
g = pm[4] & box; gl = L9(P[g]); print(f"(b) film's gums px in the box {int(g.sum())}; under Lum 32 at the control {int((gl < 32).sum())}; their Lum: least {gl.min():.1f}, quarter {np.percentile(gl, 25):.1f}, middle {np.percentile(gl, 50):.1f}, three quarters {np.percentile(gl, 75):.1f}, greatest {gl.max():.1f}; under 12: {int((gl < 12).sum())}; 12 to 20: {int(((gl >= 12) & (gl < 20)).sum())}; 20 to 26: {int(((gl >= 20) & (gl < 26)).sum())}; 26 to 32: {int(((gl >= 26) & (gl < 32)).sum())}")
row('B2', int(g.sum()) == 401 and int((gl < 32).sum()) == 342, "film's gums px in the box 401; 342 under Lum 32", f"{int(g.sum())}; {int((gl < 32).sum())}")
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - 0.055)
def summed(px, old, new): gain = np.array(new, float) / np.array(old, float); return np.rint(np.clip(srgb(np.clip(lin(px / 255) * gain, 0, 1)), 0, 1) * 255)
l5 = pm[5] & box; s5 = summed(P[l5], (10, 2, 2), (115, 29, 29)); m5 = int((L9(LIFT[l5]) < 32).sum()); b5 = int((L9(P[l5]) < 32).sum())
print(f"   THE SUM CHECKED on the lining (10, 2, 2 to 115, 29, 29): film's lining px of the box {int(l5.sum())}; under Lum 32 at the build {b5}; by the sum after {int((L9(s5) < 32).sum())}; MEASURED in the lift's still {m5}. Mean Lum: build {L9(P[l5]).mean():.1f}; by the sum {L9(s5).mean():.1f}; measured {L9(LIFT[l5]).mean():.1f}")
row('B3', int((L9(s5) < 32).sum()) < m5, 'the sum says fewer lining px stay under Lum 32 than the lift\'s still measured', f"sum {int((L9(s5) < 32).sum())}; measured {m5}")
kk = (L9(LIFT[l5]).mean() - L9(P[l5]).mean()) / max(L9(s5).mean() - L9(P[l5]).mean(), 1e-9); print(f"   share of the sum's rise in mean Lum that the still showed on the lining: {kk:.3f}")
for new in ((140, 55, 55), (168, 88, 88), (200, 120, 120), (255, 160, 160)):
    s4 = summed(P[g], (115, 29, 29), new); print(f"   THE SUM for the gums at {new} (over 115, 29, 29): of {int(g.sum())} px, under Lum 32: {int((L9(s4) < 32).sum())} (now {int((gl < 32).sum())}); under Lum 12: {int((L9(s4) < 12).sum())} (now {int((gl < 12).sum())})")
    if new == (168, 88, 88): row('B4', 150 <= int((L9(s4) < 32).sum()) <= 300, 'by the sum 150 to 300 of the 342 stay under Lum 32 at 168, 88, 88', int((L9(s4) < 32).sum()))
print(f"   the gums px that part 5's lift changed at all (a light that reaches them from the lining): {int(((LIFT != P).any(2) & g).sum())} of {int(g.sum())}")
