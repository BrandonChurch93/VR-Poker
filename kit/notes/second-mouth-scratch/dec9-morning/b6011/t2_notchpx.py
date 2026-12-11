#!/usr/bin/env python3
"""SCRATCH t2_notchpx.py <glbio dir> <base film glb> <mn1b film glb> <base film laugh record.json> <base still> <base still> film <piece npz> <mn1b_cols.out> [<threshold> ...]
B6011 (5c), NOT MET line 5 (the notch, film): words b6011/l5.words.txt, pushed first. By files and kept prints. No build, no make, no draw, no bar. Nothing is written.
1. THE RULE. The draw teeth_upper of the two files: the points that differ. The knob's rule (mn1b.tool.patch): on each of the two front teeth the edge's
   points within w of the meeting side rise to  level_k + (top - level_k) x (1 - dist / w), top = the higher level + d, and no point sinks. Here the
   edge's points are taken as the tooth's lowest ring (y within 1.0 mm of its level, |x| under 4.5 mm); level_k = the ring's least y; the meeting
   side = the ring's x nearest the middle. Check: the rule at d 2.05, w 2.0 against mn1b's own rises.
2. THE LAYING. t2_pit.py's eye as it lies (the record's camera, the head's place in the room); the teeth's two shapes taken at the face's weights.
   Per column c of the cut (still x = 642 + c, at the column's middle): the row's lower edge = the greatest y any triangle of teeth_upper reaches
   on that line, printed as cut y to 0.01 px. low(c) by a threshold t: the last row r with r + t at or over the edge... read as floor(edge - t).
   Check: against the kept lows of both files, for t = 0.5 (px middles) and for the t that agrees most.
3. THE STEPS. (d, w) by the rule on the base's points; the lows by the change against the laid base (kept base low less the laid fall in whole
   rows; the thresholds for this part are the command's last words, 0.5 if none); then mn1_bars.py's own (i), (ii), (iii) on those columns (the lips' rows as kept), and the columns whose low changes."""
import sys, re, math, numpy as np
argv = sys.argv[:]; colsf = argv[9]; TS = [float(v) for v in argv[10:]] or [0.5]; sys.argv = argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('class File:'); ns = {'__name__': 'notchpx'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
px, Wm, R, glbio = (ns[k] for k in ('px', 'Wm', 'R', 'glbio'))
def draw(path):
    g, b = glbio.load(path); D = glbio.read_draw(g, b, 'teeth_upper'); return D, D['attrs']['POSITION'].astype(float), D['idx'].reshape(-1, 3).astype(int)
D, P0, T = draw(argv[2]); D2, P2, T2 = draw(argv[3]); u = 1000.0; mv = np.flatnonzero(np.abs(P2 - P0).max(1) > 1e-9)
ring = {}
for nm, sel in (('his right', P0[:, 0] < 0), ('his left', P0[:, 0] > 0)):
    near = np.flatnonzero(sel & (np.abs(P0[:, 0]) * u < 4.5)); lv = P0[near, 1].min(); e = near[(P0[near, 1] - lv) * u < 1.0]; meet = P0[e, 0][np.abs(P0[e, 0]).argmin()]; ring[nm] = (e, lv, meet)
top0 = max(v[1] for v in ring.values())
def rule(d, w):
    P = P0.copy()
    for nm, (e, lv, meet) in ring.items():
        dist = np.abs(P0[e, 0] - meet) * u; wt = np.clip(1 - dist / w, 0, 1); P[e, 1] = np.where(wt > 0, np.maximum(P0[e, 1], lv + (top0 + d / u - lv) * wt), P0[e, 1])
    return P
chk = rule(2.05, 2.0); print('1. THE RULE: points of teeth_upper that differ between the files: %d (%s); the rings: %s; the rule at d 2.05, w 2.0 against mn1b\'s file: at most %.4f mm apart over all %d points; points the rule moves %d' % (len(mv), ' '.join(map(str, mv)), '; '.join('%s %d points, level y %.2f, meeting side x %.2f' % (nm, len(e), lv * u, meet * u) for nm, (e, lv, meet) in ring.items()), np.abs(chk - P2).max() * u, len(P0), int((np.abs(chk - P0).max(1) > 1e-9).sum())))
def lay(P):
    Q = P.copy()
    for n, v in R['face']['shapes'].items():
        if n in D['names'] and v: Q = Q + v * D['targets'][D['names'].index(n)].reshape(-1, 3)
    return px((np.c_[Q, np.ones(len(Q))] @ Wm.T)[:, :3])
X0, Y0 = 642, 443; COLS = list(range(171, 218))
def edge(P):
    S = lay(P); out = {}
    for c in COLS:
        x = X0 + c + 0.5; best = -1e9
        for i, j in ((0, 1), (1, 2), (2, 0)):
            a, b = S[T[:, i]], S[T[:, j]]; ok = (np.minimum(a[:, 0], b[:, 0]) <= x) & (np.maximum(a[:, 0], b[:, 0]) >= x) & (np.abs(b[:, 0] - a[:, 0]) > 1e-12)
            if ok.any():
                t = (x - a[ok, 0]) / (b[ok, 0] - a[ok, 0]); best = max(best, float((a[ok, 1] + t * (b[ok, 1] - a[ok, 1])).max()))
        out[c] = best - Y0
    return out
kept = {}
for l in open(colsf):
    m = re.match(r'\s*(\d+)\s+([+-][\d.]+)\s+(\d+)\s+(\d+)\s+(\d+)\s+\|\s+(\d+)\s+(\d+)\s+(\d+)', l)
    if m: kept[int(m.group(1))] = tuple(int(m.group(k)) for k in (3, 4, 6, 7))
    if l.startswith('SPOKEN') or (kept and not l.strip()): break
COLS = [c for c in COLS if c in kept]; eb = edge(P0); et = edge(P2)
print('2. THE LAYING: %s at %s; shapes of the face that teeth_upper holds: %s' % (R['face'].get('name'), R['camera']['fovDeg'], {n: R['face']['shapes'].get(n) for n in D['names']}))
for t in (0.5,) + tuple(np.round(np.arange(0.0, 1.01, 0.05), 2)):
    ab = sum(1 for c in COLS if math.floor(eb[c] - t) == kept[c][1]); at = sum(1 for c in COLS if math.floor(et[c] - t) == kept[c][3]); print('   threshold %.2f: my lows agree with the kept lows at %d of %d columns on the base, %d of %d on mn1b' % (t, ab, len(COLS), at, len(COLS)))
print('   columns 188 to 200: the edge on the base (kept low): %s' % ' '.join('%d:%.2f(%d)' % (c, eb[c], kept[c][1]) for c in range(188, 201)))
print('   columns 188 to 200: the edge on mn1b (kept low):     %s' % ' '.join('%d:%.2f(%d)' % (c, et[c], kept[c][3]) for c in range(188, 201)))
print('   the fall of the edge, base to mn1b, in px, beside the kept lows\' fall: %s' % ' '.join('%d:%.2f(%d)' % (c, eb[c] - et[c], kept[c][1] - kept[c][3]) for c in range(188, 201)))
S = lay(P0); e = ring['his left'][0]; print('   px a mm at the front edge: %.2f across, %.2f up and down' % (np.ptp(S[e, 0]) / (np.ptp(P0[e, 0]) * u), abs(lay(P0 + np.array([0, 0.001, 0]))[e[0], 1] - S[e[0], 1])))
W, mid = 167, 194
def bars(low):
    lip = {c: kept[c][0] for c in COLS}; show = lambda c: low[c] - lip[c] + 1; med = lambda v: sorted(v)[len(v) // 2]; s3 = lambda c: med([show(c + k) for k in (-1, 0, 1)])
    cs = range(mid - int(0.10 * W), mid + int(0.10 * W) + 1); lows = [low[c] for c in cs]; level = max(set(lows), key=lows.count); near = range(mid - int(0.03 * W), mid + int(0.03 * W) + 1)
    c0 = min(near, key=lambda c: (low[c], abs(c - mid))); depth = level - low[c0]; a = b = c0
    while low.get(a - 1, level) < level: a -= 1
    while low.get(b + 1, level) < level: b += 1
    ks = [int(math.floor(mid + k * W + 0.5)) for k in (-0.08, -0.04, 0.04, 0.08)]; return depth, b - a + 1, a, b, s3(mid), [show(mid + k) for k in (-1, 0, 1)], [s3(c) for c in ks], level
kb = {c: kept[c][1] for c in COLS}; d0 = bars(kb); print('3. THE STEPS. mn1_bars.py\'s rule on the kept base columns: (i) depth %d, width %d; (ii) %d %s; (iii) %s. On the kept mn1b columns: %s' % (d0[0], d0[1], d0[4], d0[5], d0[6], bars({c: kept[c][3] for c in COLS})[:7]))
def step(d, w, t):
    en = edge(rule(d, w)); low = {c: kb[c] - (math.floor(eb[c] - t) - math.floor(en[c] - t)) for c in COLS}; r = bars(low); ch = [c for c in COLS if low[c] != kb[c]]; box = (r[2] - 3, r[3] + 3)
    outb = [c for c in ch if c < box[0] or c > box[1]]; ok = 3 <= r[0] <= 4 and r[1] <= 9 and r[4] <= 18 and all(abs(x - y) <= 1 for x, y in zip(r[6], d0[6])) and not outb
    return ok, 'd %.2f, w %.2f: (i) depth %d px, width %d (x %d to %d); (ii) %d px %s; (iii) %s; columns whose low changes %s to %s, outside the notch\'s box %d%s' % (d, w, r[0], r[1], r[2], r[3], r[4], r[5], r[6], min(ch) if ch else '-', max(ch) if ch else '-', len(outb), '   ALL OF (i), (ii), (iii) MET, none outside the box' if ok else '')
for t in TS:
    print('   by threshold %.2f:' % t); print('   check, the rule at mn1b\'s own numbers: ' + step(2.05, 2.0, t)[1]); met = []
    for d, w in [(d, 2.0) for d in (2.2, 2.4, 2.6, 2.8, 3.0, 3.2, 3.4)] + [(2.05, w) for w in (2.25, 2.5, 2.75, 3.0, 3.25)] + [(d, w) for d in (2.2, 2.4, 2.6, 2.8) for w in (2.25, 2.5, 2.75, 3.0)]:
        ok, s = step(d, w, t); print('   ' + s)
        if ok: met.append((d, w))
    print('   STEPS THAT READ (i), (ii), (iii) MET WITH NO CHANGED COLUMN OUTSIDE THE BOX: %s' % (', '.join('d %.2f w %.2f' % m for m in met) or 'none'))
