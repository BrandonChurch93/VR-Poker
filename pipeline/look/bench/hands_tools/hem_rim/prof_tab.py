# prof_tab.py: the luma across the hem px by px, both tiers, the stills of oy_TIER read by hem_bars_fit.py --prof on the four lines of the right cuff
# with the edge found on each tier's frame as it stands and kept for its other stills; the four lines averaged. 0 is the edge (the steepest fall as it
# stands); minus is in the cuff. Printed every px from 16 px in to 4 px past, luma of 255, and each still over its own cuff (the median 0.06 to 0.18 W in).
# Then, per still and tier: where the most lies within 0.045 W (10 px) of the edge and what it reads over the cuff. A read.
import subprocess, sys, os, re, numpy as np
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
H = '/tmp/wp/hemr/'; t = np.arange(-26, 14.25, 0.5); P = {}; STILLS = ['as_it_stands', 'unlit', 'matte', 'plain']
for tier in ('rough', 'film'):
    for s in STILLS:
        o = subprocess.run([sys.executable, H + 'hem_bars_fit.py', '--prof', ('--savefit=' if s == 'as_it_stands' else '--usefit=') + H + 'fit_' + tier] + ['%soy_%s/%s.png|line %d|%s|225' % (H, tier, s, i + 1, l) for i, l in enumerate(LINES)], capture_output=True, text=True).stdout.splitlines()
        cuffs = [float(re.search(r'cuff lum ([0-9.]+)', l).group(1)) for l in o if 'cuff lum' in l]; rows = [np.array([float(v) for v in l.split()]) for l in o if l.startswith('   ') and 'wide' not in l]
        if len(rows) != 4 or len(cuffs) != 4: print('FAILED', tier, s, len(rows), len(cuffs)); continue
        n = min(len(r) for r in rows); P[(tier, s)] = (np.mean([r[:n] for r in rows], axis=0), float(np.mean(cuffs)))
px = np.arange(-16, 4.01, 1.0)
print('px from the edge | ' + ' | '.join('%+d' % v for v in px))
for s in STILLS:
    for tier in ('rough', 'film'):
        p, c = P[(tier, s)]; tt = t[:len(p)]; print('%s, %s, own luma (cuff %.1f) | %s' % (s, tier, c, ' | '.join('%.1f' % np.interp(v, tt, p) for v in px)))
    for tier in ('rough', 'film'):
        p, c = P[(tier, s)]; tt = t[:len(p)]; print('%s, %s, over its cuff | %s' % (s, tier, ' | '.join('%.3f' % (np.interp(v, tt, p) / c) for v in px)))
print()
for s in STILLS:
    for tier in ('rough', 'film'):
        p, c = P[(tier, s)]; tt = t[:len(p)]; i = np.where((tt >= -10) & (tt <= 0))[0]; k = i[np.argmax(p[i])]
        print('%s, %s: the most within 10 px of the edge %.3f of the cuff at %+.1f px; at -9 px %.3f, at -6 px %.3f, at -3 px %.3f, at -1 px %.3f' % (s, tier, p[k] / c, tt[k], *[np.interp(v, tt, p) / c for v in (-9, -6, -3, -1)]))
# the lamps' shade across the hem, from the plain still, laid on the unlit picture: unlit times plain (each over its cuff), beside matte
print()
for tier in ('rough', 'film'):
    u, cu = P[(tier, 'unlit')]; q, cq = P[(tier, 'plain')]; m, cm = P[(tier, 'matte')]; n = min(len(u), len(q), len(m)); tt = t[:n]; prod = (u[:n] / cu) * (q[:n] / cq); i = np.where((tt >= -10) & (tt <= 0))[0]; k = i[np.argmax(prod[i])]; km = i[np.argmax(m[i])]
    print('%s: unlit times plain, each over its cuff: the most within 10 px %.3f at %+.1f px; matte reads %.3f at %+.1f px' % (tier, prod[k], tt[k], m[km] / cm, tt[km]))
