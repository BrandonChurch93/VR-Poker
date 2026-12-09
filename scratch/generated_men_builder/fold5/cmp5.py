#!/usr/bin/env python3
# Compares two dumps of zz_folddump (before, after) for the fold's mend bars 2 to 8. Usage: cmp.py before after man
import sys, math, collections, gzip
bf, af, man = sys.argv[1], sys.argv[2], sys.argv[3]
def load(p):
    D = {}; S = {}; M = {}; stamp = None; last = None
    for l in (gzip.open(p, 'rt') if p.endswith('.gz') else open(p)):
        if l.startswith('# stamp'):
            w = l.split(); stamp = int(w[2]); last = int(w[5]); continue
        if l[0] == '#': continue
        w = l.split()
        if w[0] in 'DAW': D[(w[0], int(w[1]), ' '.join(w[2:-7]))] = tuple(float(x) for x in w[-7:])
        elif w[0] == 'S': S[(int(w[1]), w[2])] = ' '.join(w[3:])
        elif w[0] == 'M': M[int(w[1])] = ' '.join(w[2:])
    return D, S, M, stamp, last
B, SB, MB, sb, lb = load(bf); A, SA, MA, sa, la = load(af)
print(f"{man}: stamp before {sb} after {sa}; last tick before {lb} after {la}; rows before {len(B)} after {len(A)}")
def dist(a, b): return math.dist(a[:3], b[:3])
def qd(a, b): return max(abs(x - y) for x, y in zip(a[3:], b[3:])) if sum(x * y for x, y in zip(a[3:], b[3:])) >= 0 else max(abs(x + y) for x, y in zip(a[3:], b[3:]))
only = [k for k in B if k not in A] + [k for k in A if k not in B]
print(f"rows in one dump alone: {len(only)}" + (f" first {sorted(only)[:3]}" if only else ""))
EPS = 1e-6; QEPS = 1e-6
groups = collections.defaultdict(lambda: [0, 0, 0.0, None, set()])
foldcards = sorted({k[1] for k in SB})
for k in B:
    if k not in A: continue
    kind, t, id_ = k
    if kind == 'W':
        who, bone = id_.split('.')
        g = f"W {who}.{bone}"
    elif id_ in foldcards: g = "D the fold's cards"
    elif kind == 'D': g = "D other cards and stacks"
    else: g = "A other things alone"
    d = dist(B[k], A[k]); q = qd(B[k], A[k])
    r = groups[g]; r[0] += 1
    if d > EPS or q > QEPS:
        r[1] += 1; r[4].add(t)
        if d > r[2]: r[2] = d; r[3] = (t, id_, q)
for g in sorted(groups):
    n, off, most, at, ticks = groups[g]
    tk = sorted(ticks)
    print(f"  {g}: {n} rows, {off} differ (> 0.001 mm or 1e-6 of a turn)" + (f"; most {most*1000:.3f} mm at tick {at[0]} {at[1]}; ticks {tk[0]} to {tk[-1]} ({len(tk)} ticks: {tk[:12]})" if off else ""))
# stamps
sd = [k for k in SB if SA.get(k) != SB[k]] + [k for k in SA if k not in SB]
print(f"  S the fold's cards' stamps, parts and world places: {len(SB)} rows before, {len(SA)} after, {len(sd)} differ" + (f" first {sorted(sd)[:2]}" if sd else ""))
md = [t for t in MB if MA.get(t) != MB[t]]
print(f"  M his action and its first tick: {len(MB)} ticks, {len(md)} differ")
# parts' ticks of each fold card (before): stands to, goes from, landed
for c in foldcards:
    def parts(S):
        first = {}; lastp = {}
        for (t, id_), s in sorted(S.items()):
            if id_ != c: continue
            p = s.split(' part ')[1].split()[0]
            first.setdefault(p, t); lastp[p] = t
        return first, lastp
    fb, lbp = parts(SB); fa, lap = parts(SA)
    print(f"  {c}: parts' first ticks before {fb} after {fa}; same {fb == fa and lbp == lap}")
# the wrist: steps and the offset
kL = f"{man}.hand_L"
ticks = sorted(t for (kind, t, id_) in B if kind == 'W' and id_ == kL)
print(f"  {man} L wrist around the stamp {sb} (tick: step before mm | step after mm | after minus before mm (flat, up)):")
to = None
for (t, id_), s in sorted(SA.items()):
    if t > sa and ' nth 0 ' in s:
        w = s.split(' to ')[1].split(); to = (float(w[0]), float(w[1])); break
for t in range(sb - 2, sb + 24):
    if ('W', t, kL) not in B or ('W', t - 1, kL) not in B: continue
    b0, b1, a0, a1 = B[('W', t - 1, kL)], B[('W', t, kL)], A[('W', t - 1, kL)], A[('W', t, kL)]
    dx, dy, dz = a1[0] - b1[0], a1[1] - b1[1], a1[2] - b1[2]
    flat = math.hypot(dx, dz); ang = ''
    if flat > 1e-6 and to:
        tx, tz = to[0] - b1[0], to[1] - b1[2]; n = math.hypot(tx, tz)
        off = math.hypot(b1[0] + tx / n * flat - a1[0], b1[2] + tz / n * flat - a1[2])
        ang = f" | from the asked place (the card's way, same length) {off*1000:.3f} mm"
    print(f"    {t}: {dist(b0, b1)*1000:6.2f} | {dist(a0, a1)*1000:6.2f} | {flat*1000:6.2f}, {dy*1000:6.3f}{ang} | {MB.get(t, '')}")
# window travel (5 ticks from stamp+1)
for name, X in (("before", B), ("after", A)):
    st = [dist(X[('W', t - 1, kL)], X[('W', t, kL)]) * 1000 for t in range(sb + 1, sb + 6)]
    print(f"  {name}: L wrist's steps onto ticks {sb+1} to {sb+5}: {', '.join(f'{x:.1f}' for x in st)} mm; travel {sum(st):.1f} mm; largest {max(st):.1f} mm")
# over 60 mm steps of the L wrist in the take
for name, X in (("before", B), ("after", A)):
    ov = [(t, dist(X[('W', t - 1, kL)], X[('W', t, kL)]) * 1000) for t in ticks[1:] if ('W', t - 1, kL) in X]
    big = [(t, round(d, 1)) for t, d in ov if d > 60]
    print(f"  {name}: L wrist's steps over 60 mm in the take: {len(big)} {big[:6]}; the largest {max(d for _, d in ov):.1f} mm")
# steps between whole steps after the stamp (ticks not a multiple of 4), after
bad = [(t, round(dist(A[('W', t - 1, kL)], A[('W', t, kL)]) * 1000, 3)) for t in range(sb + 1, sb + 24) if t % 4 and dist(A[('W', t - 1, kL)], A[('W', t, kL)]) > EPS]
print(f"  after: ticks {sb+1} to {sb+23} that are no whole multiple of 4 with an L wrist's step over 0.001 mm: {len(bad)} {bad[:6]}")
