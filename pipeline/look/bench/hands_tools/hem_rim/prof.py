# prof.py: the profile across the hem (the median luma across, over the cuff's own median) at steps of 0.005 W, from 0.070 W in from the edge
# (minus) to 0.035 W out past it (plus): the eleven cuffs of the /tmp copies, and ours at frames 400, 833, 1500 on both tiers, as it stands and
# with two lips. By hem_bars.py's own walk (hem_bars_prof.py is that file with its profile printed to 2 places and 0.5 px steps). W by hand on ours and H5.
import subprocess, sys, re
import numpy as np
T = '/tmp/wp/hem2/'; F = np.arange(-0.070, 0.0351, 0.005)
def rd(f, pts, W):
    o = subprocess.run([sys.executable, 'hem_bars_prof.py', '%s|x|%s|%s' % (f, pts, W), '--prof'], capture_output=True, text=True).stdout.split('\n')
    cuff = float(re.search(r'cuff lum ([\d.]+)', o[0]).group(1)); p = np.array([float(v) for v in o[1].split()]); t = -26 + 0.5 * np.arange(len(p))
    return np.interp(F * float(W), t, p) / cuff, cuff
rows = []
for l in open(T + 'hem_places.txt'):
    if l[:2] in ('H3', 'H4', 'H5'):
        name, box, W, pts = l.strip().split('|'); rows.append((name, '/tmp/appr/%s.png' % name[:2], pts, W.split()[1]))
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    Fp = '/tmp/appr/%s.png' % f; rows.append((name, Fp, subprocess.run([sys.executable, T + 'find.py', Fp, box], capture_output=True, text=True).stdout.strip(), '316'))
rows.append(('H5 left cuff', '/tmp/appr/H5.png', '288,1315;302,1325;320,1338;342,1360;365,1384;378,1403;392,1430;405,1459;414,1488;419,1509', '290'))
NC = len(rows)
L400 = {'left': '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5', 'right': '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'}
R1500 = '1585,1220.0;1612,1198.5;1638,1187.0;1665,1172.0;1692,1168.0;1719,1168.0;1745,1168.0;1772,1175.0'; R833 = '1502,1190;1685,1130'
for still in ('as_it_stands', 'u_06_28_18_18', 'u_08_30_18_18'):
    for tier, d4, d8, d15 in (('rough', 'o6_400', 'o7_833', 'o6_1500'), ('film', 'of3', 'of4_833', 'of4_1500')):
        if tier == 'film' and still == 'u_08_30_18_18': d8 = None      # that still of frame 833 on film was read at 10:42 and cleared; its bars' reads stand in tf2.txt
        rows.append(('ours %s 400 left, %s' % (tier, still), '%s/%s.png' % (d4, still), L400['left'], '225')); rows.append(('ours %s 400 right, %s' % (tier, still), '%s/%s.png' % (d4, still), L400['right'], '225'))
        if d8: rows.append(('ours %s 833 right, %s' % (tier, still), '%s/%s.png' % (d8, still), R833, '225'))
        rows.append(('ours %s 1500 right, %s' % (tier, still), '%s/%s.png' % (d15, still), R1500, '225'))
print('steps of W: ' + ' '.join('%+.3f' % v for v in F)); P = []
for i, (name, f, pts, W) in enumerate(rows):
    p, cuff = rd(f, pts, W); P.append(p); print('%-44s W %s cuff %5.1f | ' % (name, W, cuff) + ' '.join('%.2f' % v for v in p))
    if i == NC - 1:
        C = np.array(P); lo, hi = C.min(0), C.max(0)
        print('%-58s | ' % 'the copies\' least' + ' '.join('%.2f' % v for v in lo)); print('%-58s | ' % 'the copies\' most' + ' '.join('%.2f' % v for v in hi)); print()
print(); print('Ours outside the copies\' span (least to most of the eleven), step by step: minus = under the least, plus = over the most')
for (name, f, pts, W), p in list(zip(rows, P))[NC:]:
    out = ['%+.3f W: %+.2f' % (F[k], p[k] - lo[k] if p[k] < lo[k] else p[k] - hi[k]) for k in range(len(F)) if p[k] < lo[k] - 0.005 or p[k] > hi[k] + 0.005]
    print('%-44s | ' % name + ('; '.join(out) or 'inside at every step'))
