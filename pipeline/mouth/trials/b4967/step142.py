"""B4967 (4)(b): ONE print, no mend. Which of the fit's own steps puts the tongue's paint over the 142 px of the lower row over pair n (laugh, film, 13.3 degrees).
Reads the two fitted film files (the fit over pair x and the same recipe's fit over pair n) and their two stills with the parts' stills; fits nothing, draws nothing.
 A. In the files (mesh 3, by _PART): rest places and each target the laugh uses, the laugh's place = rest + sum(weight * target); what differs, by part and by target.
 B. The lower row's points whose laugh place differs: grouped by the step's length (a whole tooth steps together), each tooth's step in the laugh in mm (the head's x, y up, z forward).
 C. What the jaw's turn alone would give: the greatest difference of the jawOpen target over the lower parts' points OUTSIDE the teeth found in B.
 D. On the stills: per column of the lower row, its top px (least y with the lower row's paint) in both stills; the px whose part changed, by column band; the bands of B's teeth.
 E. The chin's rows: the fit over pair n's own piece at the recipe's face jawOpen1 (where the rooms' step moved the two teeth over pair x), counted in the flesh by the fit's own
    reader (flesh.py's flesh_mask and through: the skin and part 5), once with pair n's skin as fitted and once with the head's rows (part 0, rest and targets) of the fit over pair x laid in.
usage: step142.py <fit over x .glb> <fit over n .glb> <recipe.json> <still over x .png> <still over n .png>   (VTOOL names the tree whose pipeline/mouth/flesh.py is read)"""
import sys, json, struct, numpy as np
from PIL import Image
from collections import Counter
def load(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); bin_ = f[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; DT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; dt = DT[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        def view(bvi, bo, dt, k, n):
            bv = j['bufferViews'][bvi]; off = bv.get('byteOffset', 0) + bo; isz = np.dtype(dt).itemsize * k; st = bv.get('byteStride') or isz
            if st == isz: return np.frombuffer(bin_, dt, k * n, off).reshape(n, k).astype(float)
            return np.array([np.frombuffer(bin_, dt, k, off + r * st) for r in range(n)]).astype(float)
        out = view(a['bufferView'], a.get('byteOffset', 0), dt, k, a['count']).copy() if 'bufferView' in a else np.zeros((a['count'], k))
        if 'sparse' in a:   # a sparse accessor: the named rows carry the values, the others the base (0 without a view)
            sp = a['sparse']; ii = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), DT[sp['indices']['componentType']], 1, sp['count'])[:, 0].astype(int)
            out[ii] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, k, sp['count'])
        return out
    m = j['meshes'][3]; pr = m['primitives'][0]; names = m['extras']['targetNames']
    return acc(pr['attributes']['POSITION']), acc(pr['attributes']['_PART'])[:, 0].astype(int), {n: t['POSITION'] for n, t in zip(names, pr['targets'])}, acc
fx, fn, rec, sx, sn = sys.argv[1:6]
(px, qx, tx, ax), (pn, qn, tn, an) = load(fx), load(fn); R = json.load(open(rec)); W = R['faces']['laugh']; sc, org = R['scale'], np.array(R['origin'])
assert len(px) == len(pn) and (qx == qn).all()
mm = lambda v: 1000.0 * v
print(f"A. mesh 3: {len(px)} rows in both, _PART the same row for row. The laugh's weights: {W}")
piece = qx > 0; names = {1: 'upper row', 2: 'lower row', 3: 'part 3', 4: 'part 4', 5: 'part 5', 6: 'part 6', 7: 'part 7'}
dr = mm(np.linalg.norm(px - pn, axis=1)); print("   rest places that differ by over 0.001 mm, by _PART (0 = the head's skin): " + str({int(k): int(((qx == k) & (dr > 0.001)).sum()) for k in sorted(set(qx))}) + f"; greatest in the piece (parts 1..7) {dr[piece].max():.3f} mm")
lx, ln = px.copy(), pn.copy(); dT = {}
for n, w in W.items():
    a, b = ax(tx[n]), an(tn[n]); lx += w * a; ln += w * b; dT[n] = mm(np.linalg.norm(a - b, axis=1))
dl = mm(np.linalg.norm(lx - ln, axis=1))
print("   the laugh's places that differ by over 0.01 mm, by _PART: " + str({int(k): int(((qx == k) & (dl > 0.01)).sum()) for k in sorted(set(qx))}))
print("   by target (points of parts 1..7 whose target differs by over 0.01 mm; greatest mm at weight 1; times the laugh's weight):")
for n, w in W.items():
    d = dT[n]; c = {int(k): int(((qx == k) & (d > 0.01)).sum()) for k in range(1, 8) if ((qx == k) & (d > 0.01)).any()}
    print(f"      {n} (weight {w}): {c if c else 'none'}; greatest {d[piece].max():.3f} mm; in the laugh {w * d[piece].max():.3f} mm")
low = qx == 2; mv = low & (dl > 0.01); X = (px[:, 0] - org[0]) * 1000.0 / sc; Z = (px[:, 2] - org[2]) * 1000.0 / sc
print(f"B. the lower row (part 2, {int(low.sum())} points): {int(mv.sum())} points stand elsewhere in the laugh. ")
big = low & (dl > 0.1); print(f"   of them {int(big.sum())} by over 0.1 mm, the other {int((mv & ~big).sum())} by no more than {dl[mv & ~big].max() if (mv & ~big).any() else 0:.3f} mm. The points over 0.1 mm, grouped by the step's length (a whole tooth steps together), named as the fit's report names a tooth (the head's own mm at rest):")
teeth = []
for L in sorted(set(np.round(dl[big], 2))):
    g = np.nonzero(big & (np.round(dl, 2) == L))[0]; step = mm(ln[g] - lx[g]); jo = mm(an(tn['jawOpen'])[g] - ax(tx['jawOpen'])[g]); sd = np.linalg.norm(step, axis=1)
    teeth.append(g); print(f"      lower x {mm(px[g, 0]).mean():+.1f} z {mm(px[g, 2]).mean():+.1f}: {len(g)} points; the laugh's place over pair n less over pair x, mean (x, y up, z forward) = ({step[:, 0].mean():+.3f}, {step[:, 1].mean():+.3f}, {step[:, 2].mean():+.3f}) mm, length {sd.min():.3f}..{sd.max():.3f} mm; all of it in the jawOpen target: {bool(np.allclose(W['jawOpen'] * jo, step, atol=0.002))} (that target's own difference at weight 1: length {np.linalg.norm(jo, axis=1).min():.3f}..{np.linalg.norm(jo, axis=1).max():.3f} mm)")
allt = np.concatenate(teeth) if teeth else np.array([], int); rest = np.ones(len(px), bool); rest[allt] = False
print("C. the jaw's turn alone: the jawOpen target's difference over the piece's points outside B's teeth (parts 1, 4 and 5 hold the rooms' and the later steps' own moves too):")
for k in range(1, 8):
    s = (qx == k) & rest; d = dT['jawOpen'][s]
    print(f"      part {k}: {int(s.sum())} points, greatest {d.max():.4f} mm at weight 1 ({0.5 * d.max():.4f} mm in the laugh), points over 0.01 mm: {int((d > 0.01).sum())}")
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def parts(f):
    M = np.array(Image.open(f[:-4] + '.parts.png').convert('RGB')).astype(int); out = np.full(M.shape[:2], 'mixed', dtype=object)
    for n, c in PAL.items(): out[np.abs(M - np.array(c)).max(2) < 14] = n
    out[:500] = 'far'; out[760:] = 'far'; return out
A, B = parts(sx), parts(sn); la, lb = A == 'lower row', B == 'lower row'
print(f"D. the stills (laugh, film, 13.3 degrees): lower row px over pair x {int(la.sum())}, over pair n {int(lb.sum())} ({int(lb.sum()) - int(la.sum()):+d}); px whose part differs {int((A != B).sum())}: " + str(dict(Counter(f'{a} -> {b}' for a, b in zip(A[A != B], B[A != B])).most_common(6))))
cols = np.nonzero(la.any(0) | lb.any(0))[0]; top = lambda m, x: int(np.nonzero(m[:, x])[0].min()) if m[:, x].any() else None
bands = [(401, 440), (441, 479), (480, 520), (521, 575)]
print("   by column band (the bands are parted at the dark lines of the trace, x 441 and x 479, and at x 520): columns; lower row px over x, over n; px whose part differs; the row's top px (least y) over x and over n, median; columns whose top stands lower over n")
for a, b in bands:
    xs = [x for x in cols if a <= x <= b]; ta = [top(la, x) for x in xs]; tb = [top(lb, x) for x in xs]; both = [(u, v) for u, v in zip(ta, tb) if u is not None and v is not None]
    print(f"      x {a}..{b}: {len(xs)}; {int(la[:, a:b + 1].sum())}, {int(lb[:, a:b + 1].sum())} ({int(lb[:, a:b + 1].sum()) - int(la[:, a:b + 1].sum()):+d}); {int((A != B)[:, a:b + 1].sum())}; {np.median([u for u, _ in both]):.0f}, {np.median([v for _, v in both]):.0f}; {sum(1 for u, v in both if v > u)} of {len(both)} (by 1 px {sum(1 for u, v in both if v - u == 1)}, by 2 px {sum(1 for u, v in both if v - u == 2)}, by 3 or more {sum(1 for u, v in both if v - u >= 3)}); columns whose top stands higher over n {sum(1 for u, v in both if v < u)}")
import os; sys.path.insert(0, os.path.join(os.environ.get('VTOOL', '.'), 'pipeline', 'mouth')); import flesh
def tris(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); return j['meshes'][3]['primitives'][0]['indices']
F = an(tris(fn))[:, 0].astype(int).reshape(-1, 3); Fx = ax(tris(fx))[:, 0].astype(int).reshape(-1, 3); face = R['faces']['jawOpen1']
print(f"E. the recipe's face jawOpen1 = {face}; triangles the same in both files: {bool(F.shape == Fx.shape and (F == Fx).all())}")
soft = F[np.isin(qn[F[:, 0]], (0, 5))]; skin = qn == 0
def pose(P0, T, acc):
    P = P0.copy()
    for n, w in face.items(): P = P + w * acc(T[n])
    return P
Pn, Px = pose(pn, tn, an), pose(px, tx, ax); Pm = Pn.copy(); Pm[skin] = Px[skin]
ds = mm(np.linalg.norm(Pn - Px, axis=1)); tp = np.concatenate(teeth); from scipy.spatial import cKDTree
near = np.unique(np.concatenate([np.array(v, int) for v in cKDTree(Pn[skin]).query_ball_point(Pn[tp], 0.006)])); sk = np.nonzero(skin)[0][near]
print(f"   the head's rows within 6 mm of the two teeth's points at that face: {len(sk)}; of them standing elsewhere over pair n than over pair x by over 0.01 mm: {int((ds[sk] > 0.01).sum())}, greatest {ds[sk].max():.3f} mm, mean of those (x, y up, z forward) = " + (str(tuple(round(float(v), 3) for v in mm(Pn[sk] - Px[sk])[ds[sk] > 0.01].mean(0))) if (ds[sk] > 0.01).any() else 'none'))
p5 = qn == 5; Pm5 = Pm.copy(); Pm5[p5] = Px[p5]; d5 = ds[p5]
print(f"   part 5 (the other part the reader counts as flesh), {int(p5.sum())} points: standing elsewhere at that face over pair n than over pair x by over 0.01 mm: {int((d5 > 0.01).sum())}, greatest {d5.max():.3f} mm")
for name, P in (("pair n's skin as fitted", Pn), ("the head's rows of the fit over pair x laid in", Pm), ("the head's rows and part 5 of the fit over pair x laid in", Pm5)):
    for k, pname in ((2, 'lower row'), (1, 'upper row')):
        hard = np.nonzero(qn == k)[0]; thr, depth = flesh.through(P, soft, hard)
        byt = [int(np.isin(thr, g).sum()) for g in teeth]
        print(f"   {name}: {pname} points in the flesh {len(thr)}" + (f", deepest {depth.max():.2f} mm; of them in B's teeth {byt}" if len(thr) else ""))
