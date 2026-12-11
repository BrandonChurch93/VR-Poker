#!/usr/bin/env python3
# c113s.py <film glb> <the page's test file> <c112 log> <lights file copy> <c112g.py> <c112w.py> <fit json> <c113 log> [limit, default 40]
# B6413 (2), the sum for the paper, at rest: no draw, no make, no file written, no number moved. c112w.py is run as it
# stands with its print kept back (for the teeth's stored normals of the film file and the head's turn in the room).
# From c113's print (each px of the teeth_upper outline: Lum as lit, with the paint alone, the nearest triangle's
# least point, the stored normal's angle with straight up) it:
#  (1) checks that the file's stored normal at the px's least point stands at the angle the page printed;
#  (2) lays the teeth's own line: lit over paint = a + b x sky share, over the px on the teeth_upper draw;
#  (3) carries each such px to another turn of the stored normals about the across axis (the fit file's key
#      normalsUp.film."1", read from the fit json): new Lum = Lum + paint x b x (share at the turn - share now);
#      px not on the teeth_upper draw keep their Lum; and sums, turn by turn on a grid, what the rows read:
#      row 7 (teeth's mean over the lip's top band, the band taken from the row's own 1.058),
#      row 3 by a stand-in (a sixth of the columns at each end over the middle third, by the readers' weights),
#      row 6 by a stand-in (the outermost 5 columns over the 5 that stand 20 px in, of the outline's columns),
#      rows 12 right and 13 by a stand-in (how many outline px would fall under Lum 127, in all and in the outermost
#      tenth of the columns at each end; the test cuts on R, the print holds Lum).
# The grid is a table for the paper; it names no value for the key. The print stops at the limit and says how many
# lines it left out (B6413 (3)).
import io, contextlib, json, math, re, sys
import numpy as np
glb, test, logp, lightp, gpy, wpy, fitp, l13 = sys.argv[1:9]
LIM = int(sys.argv[9]) if len(sys.argv) > 9 else 40
G = {'__name__': 'c112w_kept_back'}; old = sys.argv; sys.argv = [wpy, glb, test, logp, lightp, gpy]
try:
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(open(wpy).read(), wpy, 'exec'), G)
finally: sys.argv = old
np.seterr(all='ignore')
teeth, R = G['teeth'], G['R']
lines = []
def out(s): lines.append(s)
fit = json.load(open(fitp)); nu = fit.get('normalsUp', {}); nu = nu.get('film', nu) if isinstance(nu.get('film'), dict) else nu; deg = float(nu.get('1', 0.0))
NRr = np.array(teeth['nr'], dtype=float); NRr = NRr / np.maximum(1e-12, np.linalg.norm(NRr, axis=1))[:, None]; NRh = NRr @ R
a13 = open(l13, errors='replace').read().split('\n')
new = [s for s in a13 if '[mouthpage SCRATCH' in s and ': c113 ' in s]
head = [s for s in new if "c113 the teeth's px, head line" in s]
draws = {int(m.group(1)): m.group(2) for m in re.finditer(r'(\d+) (\S+) \(shape steps of its normals', head[0])} if head else {}
tu = [k for k, v in draws.items() if v.startswith('teeth_upper')]
px = {}
for s in new:
    if 'c113 px: ' not in s: continue
    for tok in s.split('c113 px: ')[1].split(' '):
        m = re.match(r'^(-?\d+),(\d+):([\d.]+),([\d.]+),(-|(\d+),(\d+),([\d.?]+)(o?))$', tok)
        if m: px[(int(m.group(1)), int(m.group(2)))] = (float(m.group(3)), float(m.group(4)), None if m.group(5) == '-' else int(m.group(6)), None if m.group(5) == '-' else int(m.group(7)), None if m.group(5) == '-' or m.group(8) == '?' else float(m.group(8)))
keys = sorted(px); n = len(keys)
if not n: print('no px of c113 in the log; nothing summed'); print('(0 lines left out of 1; limit %d)' % LIM); sys.exit(0)
lit = np.array([px[k][0] for k in keys]); paint = np.array([px[k][1] for k in keys]); bx = np.array([k[0] for k in keys])
onT = np.array([px[k][2] in tu and px[k][4] is not None and px[k][1] > 0 and px[k][3] < len(NRr) for k in keys])
pt = np.array([px[k][3] if o else 0 for k, o in zip(keys, onT)]); ang = np.array([px[k][4] if o else 0.0 for k, o in zip(keys, onT)])
out('c112w.py run as it stands, its print kept back. The fit file\'s key normalsUp.film."1" reads %.1f degrees. c113\'s px: %d in the outline, %d on the teeth_upper draw with a stored normal; the file\'s teeth_upper holds %d points.' % (deg, n, int(onT.sum()), len(NRr)))
# (1)
av = np.degrees(np.arccos(np.clip(NRr[pt][:, 1], -1, 1))); d = np.abs(av - ang)[onT]
out('(1) the file\'s stored normal at the px\'s least point against the angle the page printed at the px: apart %.1f degrees in the mean, %.1f at the most; within 2 degrees on %.3f of the px, within 5 on %.3f' % (d.mean(), d.max(), (d <= 2).mean(), (d <= 5).mean()))
# (2)
shP = (1 + np.cos(np.radians(ang))) / 2; shV = (NRr[pt][:, 1] + 1) / 2; y = lit / np.maximum(paint, 1e-9)
b, a = np.polyfit(shP[onT], y[onT], 1); r = float(np.corrcoef(shP[onT], y[onT])[0, 1]); off = float(np.sqrt(((y[onT] - a - b * shP[onT]) ** 2).mean()))
bV, aV = np.polyfit(shV[onT], y[onT], 1); rV = float(np.corrcoef(shV[onT], y[onT])[0, 1])
out('(2) the teeth\'s own line: lit over paint = %.3f + %.3f x sky share, r %.2f, the px off the line by %.3f (root of the mean square); by the least point\'s normal instead of the px\'s: %.3f + %.3f x share, r %.2f. Mean share %.3f; mean lit over paint %.3f.' % (a, b, r, off, aV, bV, rV, shP[onT].mean(), y[onT].mean()))
# (3)
def back(N, dd):
    t = math.radians(-dd); c, s = math.cos(t), math.sin(t); M = N.copy(); M[:, 1] = N[:, 1] * c + N[:, 2] * s; M[:, 2] = -N[:, 1] * s + N[:, 2] * c; return M
def share_at(t): return ((back(NRh[pt], deg - t) @ R.T)[:, 1] + 1) / 2
s0 = share_at(deg)
out('(3) the carry. Check of the sum: the share at the key\'s own turn by the carry against the least point\'s own share: apart %.4f at the most. Mean share over the teeth_upper px: %.3f at the key\'s turn, %.3f with no turn (c112x.py read 0.72 and 0.44 over its seen triangles).' % (float(np.abs(s0 - shV)[onT].max()), s0[onT].mean(), share_at(0.0)[onT].mean()))
cx = sorted(set(bx.tolist())); nc = len(cx); ci = np.array([cx.index(v) for v in bx.tolist()])
sixth, third, tenth = round(nc / 6), round(nc / 3), max(1, round(nc / 10))
ROW7 = 1.058; bandLum = lit.mean() / ROW7
def reads(t):
    L = lit.copy(); L[onT] = np.clip(lit[onT] + paint[onT] * b * (share_at(t)[onT] - s0[onT]), 0, 255)
    m = lambda sel: float(L[sel].mean()) if sel.any() else float('nan')
    r7 = L.mean() / bandLum
    mid = m((ci >= third) & (ci < nc - third)); l3 = m(ci < sixth) / mid; r3 = m(ci >= nc - sixth) / mid
    l6 = m(ci < 5) / m((ci >= 20) & (ci < 25)); r6 = m(ci >= nc - 5) / m((ci >= nc - 25) & (ci < nc - 20))
    u = L < 127
    return L.mean(), r7, l3, r3, l6, r6, int(u.sum()), int((u & (ci < tenth)).sum()), int((u & (ci >= nc - tenth)).sum()), float(L.min())
base = reads(deg)
out('   the lip\'s top band stands at %.1f (the outline\'s mean %.2f over the row\'s own %.3f; c112w read 160.7). Row 7\'s bar: 0.936 to 1.036. Row 3\'s bars: no more than 0.84 left, 0.72 right. Row 6\'s bars: 0.78 left, 0.75 right. Columns %d; a sixth %d, a third %d, a tenth %d.' % (bandLum, lit.mean(), ROW7, nc, sixth, third, tenth))
out('   turn in degrees: the outline\'s mean Lum; row 7; row 3 stand-in left, right; row 6 stand-in left, right; outline px under Lum 127 in all, in the left tenth, in the right tenth; the least Lum')
for t in [deg + 10, deg + 5, deg] + [deg - 5 * k for k in range(1, int(deg // 5) + 1)]:
    v = reads(t)
    out('   %5.1f%s: %.1f; %.3f%s; %.3f, %.3f; %.3f, %.3f; %d, %d, %d; %.1f' % (t, ' (the key now)' if t == deg else '', v[0], v[1], ' inside' if 0.936 <= v[1] <= 1.036 else ' outside', v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9]))
grid = [deg + 20 - 0.5 * k for k in range(int((deg + 20) / 0.5) + 1)]; ins = [t for t in grid if 0.936 <= reads(t)[1] <= 1.036]
slope = (reads(deg - 1)[1] - reads(deg + 1)[1]) / 2
out('   row 7 by the sum moves %.4f for each degree of turn taken off at the key\'s turn (%.2f Lum of the outline\'s mean). On a grid of half degrees from %.1f down to 0 the sum stands inside row 7\'s bar %s.' % (slope, slope * bandLum, deg + 20, ('from %.1f to %.1f degrees' % (max(ins), min(ins))) if ins else 'at no turn'))
out('   WHAT THE SUM IS NOT: the line is laid across px at ONE turn; that a px moves along it when its normal turns is not measured (each lamp\'s own cosine, the gloss and the grade move with the normal too). Rows 3 and 6 are stand-ins by the readers\' weights on the outline\'s columns; the test reads the page\'s weights. Rows 12 right and 13 cut on R over 127 in the test; the print holds Lum, so only the count of px under Lum 127 is given.')
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
for s in lines[:LIM]: print(s[:1000] + (' ...[%d letters left out]' % (len(s) - 1000) if len(s) > 1000 else ''))
print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM))
