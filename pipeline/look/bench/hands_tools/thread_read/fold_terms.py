# fold_terms.py: what tests/hands.sleeve-folds.test.ts's own two takings-off leave of each of the builder's four fold terms, by sum outside Blender
# (no build, no test run or touched). The sleeve's rings and strips are laid as pipeline/blender/hands/build_hands.py's build_denim_cuff lays them
# (lines 1948 to 2136 as they stand on ad2d9f1e, the sleeve's first part alone: the far part lies past 90 mm); the read is the test's lines 57 to 71
# and 128 to 203, in Python. It is a sum, not the built file: the control is all terms together against the built files' MEASURED ranges.
import math, numpy as np
def sm(x): x = max(0.0, min(1.0, x)); return x * x * (3.0 - 2.0 * x)
CUFF, Y0, END, STEP, GIN, SEAMU, LIPBACK = 0.048, -0.001, -0.285, 0.0022, 0.020, 0.08, 0.0215
def build(side, level, terms):
    S = 56 if level == 'film' else 28; rings = 30 if level == 'film' else 14; t = 1 if side == 'left' else -1
    urx, urz = 0.0456 - STEP, 0.0320 - STEP; span = abs(END) - abs(Y0 - CUFF - 0.0075)
    turn = 2.0 * math.pi * 9 / 28.0; thp = (-math.radians(32.0) + turn) if t > 0 else (math.pi + math.radians(32.0) - turn)
    R = np.zeros((rings + 1, S)); Y = np.zeros((rings + 1, S)); P = np.zeros((rings + 1, S, 3))
    for k in range(1, rings + 1):
        u = k / float(rings); dy = -CUFF - 0.0075 - u * span; rx = urx + (0.0560 - urx) * u ** 0.85; rz = urz + (0.0420 - urz) * u ** 0.85; v = 0.206 + u * 0.794
        for s in range(S):
            uf = s / float(S); th = (uf - 0.5) * 2.0 * math.pi + thp; cx, cz = math.cos(th), math.sin(th); y = Y0 + dy; ax, az = rx, rz
            if side == 'left' and cz > 0.0:
                w = cz ** 1.6; y -= LIPBACK * w * max(0.0, 1.0 - max(0.0, -dy) / 0.085); keep = 1.0 - sm((-dy - CUFF - 0.0075) / GIN); az += 0.0044 * w * keep; ax += 0.0018 * w * keep
            sl = max(0.0, (v - 0.20) / 0.80)
            gather = math.exp(-sl / 0.22) * (math.sin(th * 5.0 + 0.5) * 0.0026 + math.cos(th * 8.0 - 0.3) * 0.0015)
            d1 = math.sin(th * 2.0 + sl * 14.0 + 0.4) * 0.0046 * (0.35 + 0.65 * sl); d2 = math.sin(th * 3.0 - sl * 19.0 + 1.6) * 0.0032 * (0.30 + 0.70 * sl)
            cf = math.cos(sl * 26.0 + th * 1.5) * 0.0026 * (0.35 + 0.65 * math.sin(sl * math.pi)) * sm(uf / SEAMU) * sm((1.0 - uf) / SEAMU)
            g = sm((-dy - CUFF - 0.0075) / GIN); dyh = -CUFF - 0.0045
            hf = math.sin(th * 3.0 + dyh * 28.0 + 0.6) * 0.0009 + math.cos(th * 5.0 - dyh * 18.0) * 0.0005
            if 0.462 <= uf <= 0.548:
                if uf < 0.474: q = (uf - 0.462) / 0.012; hf += q * q * (3.0 - 2.0 * q) * 0.0028
                elif uf <= 0.532: hf += 0.0028
                else: q = 1.0 - (uf - 0.532) / 0.016; hf += q * q * (3.0 - 2.0 * q) * 0.0028
            f = (gather * ('gather' in terms) + d1 * ('diag1' in terms) + d2 * ('diag2' in terms) + cf * ('cross_f' in terms)) * g + hf * (1.0 - g) * ('hem_fold' in terms)
            x = cx * (ax + f); z = cz * (az + f) - 0.002; R[k, s] = math.hypot(x, z); Y[k, s] = y; P[k, s] = (x, y, z)
    return R, Y, P, S, rings
def smooth_off(row):
    n = len(row); i = np.arange(n); out = row.copy()
    for h in range(4):
        c = (row * np.cos(2 * np.pi * h * i / n)).sum(); s = (row * np.sin(2 * np.pi * h * i / n)).sum(); kk = 1.0 / n if h == 0 else 2.0 / n
        out -= kk * (c * np.cos(2 * np.pi * h * i / n) + s * np.sin(2 * np.pi * h * i / n))
    return out
def read(side, level, terms):
    R, Y, P, S, rings = build(side, level, terms); hem = Y0 - CUFF - 0.0028; D = np.abs(Y - hem)
    rel = np.zeros_like(R); up = np.full(rings + 1, np.nan)
    for k in range(1, rings + 1): rel[k] = smooth_off(R[k]); up[k] = D[k].mean()
    sl = np.zeros_like(R)
    for k in range(1, rings + 1):
        near = [q for q in range(1, rings + 1) if abs(up[q] - up[k]) <= 0.0165]; sl[k] = rel[k] - rel[near].mean(0)
    inr = [k for k in range(1, rings + 1) if D[k, 0] <= 0.09 + 1e-9]; a, b = S // 4, (S * 3) // 4
    ok = lambda k, s: 1 <= k <= rings and a <= s <= b and D[k, 0] <= 0.09 + 1e-9 and sl[k, s] <= -0.0008
    seen = set(); L = []
    for k in range(1, rings + 1):
        for s in range(a, b + 1):
            if not ok(k, s) or (k, s) in seen: continue
            st = [(k, s)]; seen.add((k, s)); pts = []
            while st:
                kk, ss = st.pop(); pts.append(P[kk, ss])
                for dk in (-1, 0, 1):
                    for ds in (-1, 0, 1):
                        if ok(kk + dk, ss + ds) and (kk + dk, ss + ds) not in seen: seen.add((kk + dk, ss + ds)); st.append((kk + dk, ss + ds))
            pts = np.array(pts); L.append(max(np.linalg.norm(pts[:, None] - pts[None], axis=2).max(), 0.0))
    longs = [x for x in L if x >= 0.03]
    return len(inr), sl[inr].min() * 1000, sl[inr].max() * 1000, len(longs), len(L) - len(longs), [int(k) for k in inr if sl[k].min() <= -0.0008]
ALL = ('gather', 'diag1', 'diag2', 'cross_f', 'hem_fold')
for level in ('rough', 'film'):
    for side in ('left', 'right'):
        n, lo, hi, nl, ns, rk = read(side, level, ALL)
        print('%s %s, all terms (control): %d rings within 90 mm; what slants %+.2f to %+.2f mm; dents 30 mm or longer %d, shorter %d; rings with a place 0.8 mm under: %s' % (level, side, n, lo, hi, nl, ns, rk))
        for tm in (('gather',), ('hem_fold',), ('gather', 'hem_fold'), ('diag1',), ('diag2',), ('cross_f',), ('diag1', 'diag2', 'cross_f'), ()):
            n, lo, hi, nl, ns, rk = read(side, level, tm)
            print('   %-28s leaves %+.2f to %+.2f mm' % ((' + '.join(tm) if tm else 'no fold term (the oval alone)') + ':', lo, hi))
