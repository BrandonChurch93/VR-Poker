# thr_place.py: where the stitch rows lie from the hem's edge, in W, on the copies' eleven cuffs and on ours at frame 400 (both tiers, both cuffs).
# By hem_rows.py: hem_bars.py's own walk and slides, with red less blue read across (its upper quarter along the edge), 0.20 W in. A read.
import subprocess, sys
T = '/tmp/wp/hem2/'; rows = []
for l in open(T + 'hem_places.txt'):
    if l[:2] in ('H3', 'H4', 'H5'):
        name, box, W, pts = l.strip().split('|'); rows.append((name, '/tmp/appr/%s.png' % name[:2], pts, W.split()[1]))
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    Fp = '/tmp/appr/%s.png' % f; rows.append((name, Fp, subprocess.run([sys.executable, T + 'find.py', Fp, box], capture_output=True, text=True).stdout.strip(), '316'))
rows.append(('H5 left cuff', '/tmp/appr/H5.png', '288,1315;302,1325;320,1338;342,1360;365,1384;378,1403;392,1430;405,1459;414,1488;419,1509', '290'))
L400 = {'left': '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5', 'right': '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'}
for tier in ('rough', 'film'):
    for side in ('left', 'right'): rows.append(('ours %s 400 %s' % (tier, side), '/tmp/wp/thr/st400e/whole_s1987_f0400_%s_2720x1530.png' % tier, L400[side], '225'))
for name, f, pts, W in rows:
    print(subprocess.run([sys.executable, '/tmp/wp/thr2/hem_rows.py', '%s|%s|%s|%s' % (f, name, pts, W), '--rows'], capture_output=True, text=True).stdout.rstrip())
