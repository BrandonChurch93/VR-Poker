#!/usr/bin/env python3
# c171.py <print limit> <c160.out> <c166.out> <page_c165b.film.log> <page_c165t.film.log>  -- B6839 (1) and (2).
# By file and by sum: my own prints and my own two logs. No draw, no make, no read of the tree. Writes nothing. Meets nothing.
# (1) ONE TABLE from c166.out: base and trial, both ends, as it stands, the control, at nought, the step, the forecast.
# (2) At the 7 px of the +x end, px by px: the page's Lum (first still, nought still; row 1's block, screen x 774..905,
#     y 518..558; a px's box x = screen x - 642; Lum = 0.2126 R + 0.7152 G + 0.0722 B) beside the sum's terms as c160.out
#     prints them (share, hfFelt, hfDownCap, the sum alone). Lum to light by the 2.2 power as c156's own line "pred".
#     K = pi * 0.140 * 0.8221, the felt's most in the sum's unit as c156 took it. No number named anew for the game.
#     felt:else of the page = (first / nought)^2.2 - 1.  felt:else of the sum = K * share / the sum alone.
import sys, re, math
lim = int(sys.argv[1]); s160 = open(sys.argv[2]).read().split('\n'); s166 = open(sys.argv[3]).read().split('\n'); L = []
def blocks(path):
    pr = [s.split('] film probe ', 1)[1].rstrip() for s in open(path, errors='replace') if '] film probe ' in s]; o = {}
    for nm in ('p3 block first', 'p4 block control', 'p4 block nought'):
        m = [s[len(nm) + 2:] for s in pr if s.startswith(nm + ': ') and len(s) == len(nm) + 2 + 132 * 41 * 6]
        o[nm] = m[0] if len(m) == 1 else None
    return o
def lum(h, bx, sy):
    k = ((sy - 518) * 132 + (bx + 642 - 774)) * 6; r, g, b = int(h[k:k + 2], 16), int(h[k + 2:k + 4], 16), int(h[k + 4:k + 6], 16)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
B = blocks(sys.argv[4]); T = blocks(sys.argv[5])
# (1) the table
L.append('TABLE (c166.out), mean Lum: cell | as it stands (forecast) | the control | at nought (forecast) | step')
for s in s166:
    m = re.match(r'^CELL (BASE|TRIAL) film, (\+x END|LOW END), mean Lum of (\d+) px: as it stands ([0-9.]+) \(forecast (\d+) to (\d+): (IN|OUT)\); the control ([0-9.]+); at nought ([0-9.]+) \(forecast (\d+) to (\d+): (IN|OUT)\); first > nought ([-+0-9.]+)', s)
    if m: g = m.groups(); L.append(' %s, %s, %s px | %s (%s to %s: %s) | %s | %s (%s to %s: %s) | %s' % (g[0].lower(), g[1].lower(), g[2], g[3], g[4], g[5], g[6], g[7], g[8], g[9], g[10], g[11], g[12]))
# (2) px by px
px = []
for s in s160:
    m = re.match(r'^\+x END px (\d+),(\d+): the page, base (\d+) > trial (\d+)', s)
    if not m: continue
    f = re.search(r'hfFelt ([0-9.]+) > ([0-9.]+), hfDownCap ([0-9.]+) > ([0-9.]+), share ([0-9.]+) > ([0-9.]+)\. Sum alone ([0-9.]+) > ([0-9.]+)', s)
    if f: px.append((int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4))) + tuple(float(v) for v in f.groups()))
ok = all(v is not None for v in (B['p3 block first'], B['p4 block nought'], T['p3 block first'], T['p4 block nought'])) and len(px) > 0
if not ok: L.append('(2) not read: px lines %d; a block is missing' % len(px))
else:
    K = math.pi * 0.140 * 0.8221; n = len(px); rows = []
    for x, y, pb, pt, fb, ft, db, dt, sb, st, eb, et in px:
        b0, b1, t0, t1 = lum(B['p3 block first'], x, y), lum(B['p4 block nought'], x, y), lum(T['p3 block first'], x, y), lum(T['p4 block nought'], x, y)
        rows.append(dict(x=x, y=y, b0=b0, b1=b1, t0=t0, t1=t1, same=(round(b0) == pb and round(t0) == pt), fe=(b0 / b1) ** 2.2 - 1 if b1 > 0 else float('nan'), fs=K * sb / eb, fm=K / eb,
                         ft=(t0 / t1) ** 2.2 - 1 if t1 > 0 else float('nan'), cb=b1 ** 2.2 / eb, ct=t1 ** 2.2 / et, sb=sb, st=st, fb=fb, ftr=ft, eb=eb, et=et))
    mean = lambda k: sum(r[k] for r in rows) / n; med = lambda v: sorted(v)[len(v) // 2]
    L.append('CHECK: my px map against c160.out\'s page Lum (first stills, base and trial, to the whole Lum): %d of %d px agree. Means first > nought: base %.1f > %.1f, trial %.1f > %.1f' % (sum(1 for r in rows if r['same']), n, mean('b0'), mean('b1'), mean('t0'), mean('t1')))
    for r in rows:
        L.append('px %d,%d: base %.1f > %.1f, trial %.1f > %.1f. Felt:else on the base: the page %.2f, the sum %.2f (%.1f times short), the sum with share at 1: %.2f. Share %.3f > %.3f; hfFelt %.3f > %.3f. Trial\'s felt:else by the page %.3f' % (
            r['x'], r['y'], r['b0'], r['b1'], r['t0'], r['t1'], r['fe'], r['fs'], r['fe'] / r['fs'], r['fm'], r['sb'], r['st'], r['fb'], r['ftr'], r['ft']))
    q = [r['fe'] / r['fs'] for r in rows]
    L.append('(2a) THE FELT AGAINST ALL ELSE, base, 7 px: the page holds it %.1f to %.1f times what the sum does (middle %.1f). At %d of %d px the page\'s is over what the sum could give with every felt factor at 1' % (min(q), max(q), med(q), sum(1 for r in rows if r['fe'] > r['fm']), n))
    cb = [r['cb'] for r in rows]; ct = [r['ct'] for r in rows]; mb, mt = med(cb), med(ct)
    L.append('(2b) ALL ELSE, the page at nought against the sum alone (Lum^2.2 over the sum, each set over its own middle): base %.2f to %.2f, trial %.2f to %.2f. The trial\'s middle is %.2f times the base\'s' % (min(cb) / mb, max(cb) / mb, min(ct) / mt, max(ct) / mt, mt / mb))
    fpg = [(r['b0'] ** 2.2 - r['b1'] ** 2.2) / mt for r in rows]
    L.append('(2c) IF the trial\'s 7 px set the scale (their felt is next to nought): the base\'s all else is %.2f of what the sum has (mean), and the base\'s felt is %.2f times the sum\'s K * share (mean %.4f against %.4f)' % (
        sum(r['b1'] ** 2.2 / mt for r in rows) / sum(r['eb'] for r in rows), sum(fpg) / sum(K * r['sb'] for r in rows), sum(fpg) / n, sum(K * r['sb'] for r in rows) / n))
    L.append('(2d) THE DARK PX at the +x end: as it stands the trial is under the base at %d of %d px (mean %+.1f Lum); at nought the trial is OVER the base at %d of %d px (mean %+.1f). The felt lamp\'s step: base %+.1f, trial %+.1f' % (
        sum(1 for r in rows if r['t0'] < r['b0']), n, mean('t0') - mean('b0'), sum(1 for r in rows if r['t1'] > r['b1']), n, mean('t1') - mean('b1'), mean('b1') - mean('b0'), mean('t1') - mean('t0')))
    L.append('(2e) the sum\'s hfFelt at these px: base mean %.3f, trial mean %.3f; trial px with hfFelt at 0.000: %d of %d' % (mean('fb'), mean('ftr'), sum(1 for r in rows if r['ftr'] == 0), n))
L.append('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for s in L[:lim]: print(s[:300])
print('(%d lines left out of %d)' % (max(0, len(L) - lim), len(L)))
