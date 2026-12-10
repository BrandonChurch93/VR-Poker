# place.py: where the rim lies in from the hem's edge, in px and over W, by hem_bars.py: the eleven cuffs of the /tmp copies and ours at three frames.
import subprocess, sys, re
T = '/tmp/wp/hem2/'
def rd(f, pts, W):
    o = subprocess.run([sys.executable, T + 'hem_bars.py', '%s|x|%s|%s' % (f, pts, W)], capture_output=True, text=True).stdout
    m = re.search(r'rim ([\d.]+) at -?([\d.]+) px.*?shade ([\d.]+) at \+?([\d.]+) px', o); return float(m.group(1)), float(m.group(2)), float(m.group(3)), float(m.group(4))
rows = []
for l in open(T + 'hem_places.txt'):
    if l[:2] in ('H3', 'H4', 'H5'):
        name, box, W, pts = l.strip().split('|'); rows.append((name, '/tmp/appr/%s.png' % name[:2], pts, W.split()[1]))
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    F = '/tmp/appr/%s.png' % f; rows.append((name, F, subprocess.run([sys.executable, T + 'find.py', F, box], capture_output=True, text=True).stdout.strip(), '316'))
rows.append(('H5 left cuff', '/tmp/appr/H5.png', '288,1315;302,1325;320,1338;342,1360;365,1384;378,1403;392,1430;405,1459;414,1488;419,1509', '290'))
L400 = {'left': '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5', 'right': '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'}
R1500 = '1585,1220.0;1612,1198.5;1638,1187.0;1665,1172.0;1692,1168.0;1719,1168.0;1745,1168.0;1772,1175.0'
for still in ('as_it_stands', 'u_06_28_18_18', 'u_08_30_18_18'):
    rows.append(('ours rough 400 left, ' + still, 'o6_400/%s.png' % still, L400['left'], '225')); rows.append(('ours rough 400 right, ' + still, 'o6_400/%s.png' % still, L400['right'], '225'))
    rows.append(('ours rough 1500 right, ' + still, 'o6_1500/%s.png' % still, R1500, '225'))
    rows.append(('ours film 400 left, ' + still, 'of3/%s.png' % still, L400['left'], '225')); rows.append(('ours film 400 right, ' + still, 'of3/%s.png' % still, L400['right'], '225'))
for name, f, pts, W in rows:
    rim, at, sh, sat = rd(f, pts, W); print('%s | W %s | rim %.3f at %.1f px in = %.3f of W | shade %.3f at %.1f px out = %.3f of W' % (name, W, rim, at, at / float(W), sh, sat, sat / float(W)))
