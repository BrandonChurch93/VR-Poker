#!/usr/bin/env python3
# c114r.py <c114 log> <c113 log> <c114.lowest> <c114.prog> <fit json> [limit of print lines, default 44] [turn A, default 30] [turn B, default 20]
# The reader of draw c114 (B6434 (3)) and the sum for the paper. At rest: it reads two kept logs, two small files and
# my fit json; it runs no test, draws nothing, writes no file, moves no number. The two turns are places on the sum's
# table for a FORECAST of row 7; they name no value for placing.
#  Part 1: E1 to E6 against b6434/c114.words.txt.
#  Part 2: the carry. Each px's stored normal (file's frame) is turned about the across axis from the key's own turn
#    (normalsUp.film."1", read from the fit json) to another, put through the head line's normal matrix, made of
#    length 1; its sky share is (up part + 1) / 2. The px's Lum is carried three ways and all three are printed:
#    L  the straight line of lit over paint on share (least squares over the teeth_upper px);
#    C  the curve of ten equal lots of px by share (mean lit over paint of each lot, straight between lots, level
#       beyond the end lots);
#    G  the straight line in light before the screen's curve: (lit/255)^2.2 over (paint/255)^2.2 on share.
#    px on the head's draw keep their Lum. Row 7 = the outline's mean over the lip's top band (the band from the
#    row's own 1.058). Rows 3 and 6 by stand-ins (readers' weights, the outline's columns). The row as lit by a
#    stand-in: outline px whose Lum by the page's weights (readers' Lum x the two means' ratio) stands at 100 or
#    under, in all and in the right tenth of the columns (the test also asks green over 0.7 of red and a join).
# The print stops at the limit and says how many lines it left out (B6413 (3)).
import sys, re, math, json
import numpy as np
L14, L13, LOW, PROG, FIT = sys.argv[1:6]
LIM = int(sys.argv[6]) if len(sys.argv) > 6 else 44
TA = float(sys.argv[7]) if len(sys.argv) > 7 else 30.0
TB = float(sys.argv[8]) if len(sys.argv) > 8 else 20.0
lines = []
def out(s): lines.append(s)
def done():
    for s in lines[:LIM]: print(s[:1100] + (' ...[%d letters left out]' % (len(s) - 1100) if len(s) > 1100 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
def rd(p): return open(p, errors='replace').read().split('\n')
a14, a13 = rd(L14), rd(L13)
def rows(a):
    r = []
    for s in a:
        m = re.match(r'\s*([✓×])\s+browser\s+(.*)$', s)
        if m: r.append((m.group(1), re.sub(r'\s+\d+(\.\d+)?\s*m?s\s*$', '', m.group(2))))
    return r
def tests(a):
    t = [s.strip() for s in a if re.match(r'\s*Tests\s', s)]
    return t[-1] if t else 'no Tests line'
r14, r13 = rows(a14), rows(a13)
red14 = [i + 1 for i, (m, _) in enumerate(r14) if m == '×']
same = len(r14) == len(r13) and all(x == y for x, y in zip(r14, r13))
out('E1 (forecast: 8 failed, 8 passed; every row keeps its state; red by place 1, 5, 7, 8, 9, 12, 13, 15): c114 "%s"; rows read %d; red by place %s; marks and titles as c113 row by row: %s -> %s' % (tests(a14), len(r14), red14, 'yes' if same else 'NO', 'HELD' if same and red14 == [1, 5, 7, 8, 9, 12, 13, 15] and '8 failed | 8 passed' in tests(a14) else 'MISSED'))
def scr(a): return [s for s in a if '[mouthpage SCRATCH' in s]
s14, s13 = scr(a14), scr(a13)
new = [s for s in s14 if ': c114 ' in s]; old14 = [s for s in s14 if ': c114 ' not in s]
back13 = sum(1 for s in s13 if s in set(old14))
out('E2 (forecast: c113\'s 31 scratch print lines come back to the letter; 12 new lines, each beginning c114): c113 holds %d, c114 %d of which new %d; of c113\'s %d, %d stand in c114 to the letter; c114\'s old lines not in c113: %d -> %s' % (len(s13), len(s14), len(new), len(s13), back13, sum(1 for s in old14 if s not in set(s13)), 'HELD' if back13 == len(s13) == 31 and len(old14) == len(s13) and len(new) == 12 else 'MISSED'))
fail = [s for s in s14 if 'the print failed' in s]
if fail: out('A PRINT FAILED: ' + fail[0][-300:])
head = [s for s in new if "c114 the teeth's px, head line" in s]
h13 = [s for s in old14 if "c113 the teeth's px, head line" in s]
draws = {int(m.group(1)): m.group(2) for m in re.finditer(r'(\d+) (\S+) \(shape steps of its normals', h13[0])} if h13 else {}
tu = [k for k, v in draws.items() if v.startswith('teeth_upper')]
M = {}
if head:
    for m in re.finditer(r'(\d+) (\S+): ((?:-?[\d.]+ ){8}-?[\d.]+)', head[0]):
        e = [float(q) for q in m.group(3).split(' ')]; M[int(m.group(1))] = np.array([[e[0], e[3], e[6]], [e[1], e[4], e[7]], [e[2], e[5], e[8]]])
p13 = {}
for s in old14:
    if 'c113 px: ' not in s: continue
    for tok in s.split('c113 px: ')[1].split(' '):
        m = re.match(r'^(-?\d+),(\d+):([\d.]+),([\d.]+),(-|(\d+),(\d+),([\d.?]+)(o?))$', tok)
        if m: p13[(int(m.group(1)), int(m.group(2)))] = (float(m.group(3)), float(m.group(4)), None if m.group(5) == '-' else int(m.group(6)), None if m.group(5) == '-' or m.group(8) == '?' else float(m.group(8)))
p14 = {}
for s in new:
    if 'c114 px: ' not in s: continue
    for tok in s.split('c114 px: ')[1].split(' '):
        m = re.match(r'^(-?\d+),(\d+):(-?[\d.]+),(-?[\d.]+),(-?[\d.]+),(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)$', tok)
        if m: p14[(int(m.group(1)), int(m.group(2)))] = [float(m.group(k)) for k in range(3, 9)]
hit13 = [k for k, v in p13.items() if v[2] is not None]
out('E3 (forecast: 2379 px carry both normals, every px c113 laid on a triangle): c113\'s px in this log %d, on a triangle %d; px with both normals %d; of those on a triangle, %d have them -> %s' % (len(p13), len(hit13), len(p14), sum(1 for k in hit13 if k in p14), 'HELD' if len(p14) == 2379 and all(k in p14 for k in hit13) else 'MISSED'))
if not p14 or not M: out('no px or no matrix of c114 in the log; the sum is not made'); done()
keys = sorted(k for k in hit13 if k in p14)
S = np.array([p14[k][0:3] for k in keys]); W = np.array([p14[k][3:6] for k in keys])
lit = np.array([p13[k][0] for k in keys]); paint = np.array([p13[k][1] for k in keys]); ci13 = np.array([p13[k][2] for k in keys])
angs = np.array([p13[k][3] if p13[k][3] is not None else np.nan for k in keys])
d4 = np.abs(np.degrees(np.arccos(np.clip(W[:, 1], -1, 1))) - angs)
out('E4 (forecast: the up part of the page\'s normal gives c113\'s printed angle within 0.1 degree on every px): apart %.3f degrees in the mean, %.3f at the most; within 0.1 on %.4f of %d px -> %s' % (np.nanmean(d4), np.nanmax(d4), float(np.nanmean(d4 <= 0.1)), len(keys), 'HELD' if np.nanmax(d4) <= 0.1 else 'MISSED'))
def through(Sx, ci):
    Wx = np.zeros_like(Sx)
    for k in set(ci.tolist()):
        sel = ci == k; Wx[sel] = Sx[sel] @ M[k].T
    return Wx / np.maximum(1e-12, np.linalg.norm(Wx, axis=1))[:, None]
d5 = np.abs(through(S, ci13) - W)
out('E5 (forecast: the stored normal through the head line\'s normal matrix gives the page\'s normal within 0.001 a part on every px): apart %.5f in the mean, %.5f at the most; within 0.001 on %.4f of the px -> %s' % (d5.mean(), d5.max(), float((d5.max(1) <= 0.001).mean()), 'HELD' if d5.max() <= 0.001 else 'MISSED'))
low = open(LOW).read().strip(); prog = open(PROG).read()
mems = [int(m) for m in re.findall(r'memory (\d+)', prog)]; cap = re.search(r'CAP ended after (\d+) s', prog)
lowN = int(re.match(r'(\d+)', low).group(1)) if re.match(r'(\d+)', low) else -1
clocks = re.findall(r'(\d+:\d\d:\d\d [AP]M) memory', prog)
out('E6 (forecast: 12 minutes or less; lowest disk 3,150 MB or more; memory over 6,000 MB): the chain\'s clock reads %s to %s; the page\'s own run %s s; lowest disk %s; memory at the chain\'s reads %s -> %s' % (clocks[0] if clocks else '?', clocks[-1] if clocks else '?', cap.group(1) if cap else '?', low, mems, 'HELD' if cap and int(cap.group(1)) <= 720 and lowN >= 3150 and mems and min(mems) > 6000 else 'MISSED'))
# Part 2
fit = json.load(open(FIT)); nu = fit.get('normalsUp', {}); nu = nu.get('film', nu) if isinstance(nu.get('film'), dict) else nu; deg = float(nu.get('1', 0.0))
onT = np.isin(ci13, tu) & (paint > 0)
def turned(dd):
    t = math.radians(-dd); c, s = math.cos(t), math.sin(t); N = S.copy(); N[:, 1] = S[:, 1] * c + S[:, 2] * s; N[:, 2] = -S[:, 1] * s + S[:, 2] * c; return N
def share_at(t): return (through(turned(deg - t), ci13)[:, 1] + 1) / 2
s0 = share_at(deg); shW = (W[:, 1] + 1) / 2
out('THE CARRY. The key normalsUp.film."1" reads %.1f degrees. px in the sum %d, on teeth_upper %d. Check: at the key\'s own turn the carry gives each px its own share, apart %.4f at the most (rounding of four places). Mean share over the teeth_upper px: %.3f at the key\'s turn; %.3f with no turn; %.3f at %.0f; %.3f at %.0f.' % (deg, len(keys), int(onT.sum()), float(np.abs(s0 - shW).max()), s0[onT].mean(), share_at(0.0)[onT].mean(), share_at(TA)[onT].mean(), TA, share_at(TB)[onT].mean(), TB))
y = lit / np.maximum(paint, 1e-9); x = s0
b, a = np.polyfit(x[onT], y[onT], 1); rL = float(np.corrcoef(x[onT], y[onT])[0, 1])
yg = (lit / 255.0) ** 2.2 / np.maximum((paint / 255.0) ** 2.2, 1e-9); bg, ag = np.polyfit(x[onT], yg[onT], 1); rG = float(np.corrcoef(x[onT], yg[onT])[0, 1])
order = np.argsort(x[onT]); xs, ys = x[onT][order], y[onT][order]; lots = np.array_split(np.arange(len(xs)), 10)
cx_ = np.array([xs[l].mean() for l in lots]); cy_ = np.array([ys[l].mean() for l in lots])
def fC(v): return np.interp(v, cx_, cy_)
offC = float(np.sqrt(((y[onT] - fC(x[onT])) ** 2).mean())); offL = float(np.sqrt(((y[onT] - a - b * x[onT]) ** 2).mean()))
out('   L, the line: lit over paint = %.3f + %.3f x share, r %.2f, px off it by %.3f. G, the line before the screen\'s curve: %.3f + %.3f x share, r %.2f. C, the curve of ten lots (share: lit over paint): %s; px off it by %.3f.' % (a, b, rL, offL, ag, bg, rG, ' | '.join('%.2f: %.3f' % (p, q) for p, q in zip(cx_, cy_)), offC))
bxs = np.array([k[0] for k in keys]); cols = sorted(set(bxs.tolist())); nc = len(cols); ci = np.searchsorted(np.array(cols), bxs)
sixth, third, tenth = round(nc / 6), round(nc / 3), max(1, round(nc / 10))
ROW7 = 1.058; band = lit.mean() / ROW7; PW = 168.34 / 169.97
def carry(t, how):
    st = share_at(t); L = lit.copy()
    if how == 'L': L[onT] = lit[onT] + paint[onT] * b * (st[onT] - s0[onT])
    elif how == 'C': L[onT] = lit[onT] + paint[onT] * (fC(st[onT]) - fC(s0[onT]))
    else: L[onT] = 255.0 * np.maximum(0.0, (lit[onT] / 255.0) ** 2.2 + (paint[onT] / 255.0) ** 2.2 * bg * (st[onT] - s0[onT])) ** (1 / 2.2)
    return np.clip(L, 0, 255)
def reads(L):
    m = lambda sel: float(L[sel].mean()) if sel.any() else float('nan')
    mid = m((ci >= third) & (ci < nc - third)); u = L * PW <= 100
    return (L.mean(), L.mean() / band, m(ci < sixth) / mid, m(ci >= nc - sixth) / mid, m(ci < 5) / m((ci >= 20) & (ci < 25)), m(ci >= nc - 5) / m((ci >= nc - 25) & (ci < nc - 20)), int(u.sum()), int((u & (ci >= nc - tenth)).sum()), int((u & (ci < tenth)).sum()))
out('   the lip\'s top band %.1f; row 7\'s bar 0.936 to 1.036; row 3\'s bars 0.84 left, 0.72 right (no more than); row 6\'s bars 0.78 left, 0.75 right; %d columns, a sixth %d, a third %d, a tenth %d.' % (band, nc, sixth, third, tenth))
out('   turn, way: the outline\'s mean Lum; row 7; row 3 stand-in left, right; row 6 stand-in left, right; outline px at Lum 100 or under by the page\'s weights in all, in the right tenth, in the left tenth')
grid = [deg] + [t for t in (35.0, 30.0, 25.0, 20.0, 15.0, 10.0) if t != deg]
for t in sorted(set(grid + [TA, TB]), reverse=True):
    for how in (('L',) if t == deg else ('L', 'C', 'G')):
        v = reads(carry(t, how))
        out('   %4.1f %s%s: %.1f; %.3f %s; %.3f, %.3f; %.3f, %.3f; %d, %d, %d' % (t, how, ' (the key now, as drawn)' if t == deg else '', v[0], v[1], 'inside' if 0.936 <= v[1] <= 1.036 else 'outside', v[2], v[3], v[4], v[5], v[6], v[7], v[8]))
for t in (TA, TB):
    v = [reads(carry(t, h))[1] for h in ('L', 'C', 'G')]
    out('   ROW 7 AT A TURN OF %.0f, the sum three ways: L %.3f, C %.3f, G %.3f; least %.3f, most %.3f; %s its bar of 0.936 to 1.036' % (t, v[0], v[1], v[2], min(v), max(v), 'all three inside' if all(0.936 <= q <= 1.036 for q in v) else ('all three outside' if all(not (0.936 <= q <= 1.036) for q in v) else 'the three do not agree about')))
out('   WHAT THE SUM IS NOT: all three ways are laid across px at ONE turn; that a px moves along them when its normal turns is not measured. The weights in the triangle are the picture\'s flat ones. Rows 3 and 6 are stand-ins by the readers\' weights; the row as lit is a stand-in by Lum alone.')
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
done()
