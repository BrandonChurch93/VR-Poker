# rows_copies.py: the eleven copies' cuffs as bars_print.py lays them (hem_places.txt; find.py; H5's left by hand), as hem_zero_two.py's arguments.
import subprocess, sys
T = '/tmp/wp/hem2/'; rows = []
for l in open(T + 'hem_places.txt'):
    if l[:2] in ('H3', 'H4', 'H5'):
        name, box, W, pts = l.strip().split('|'); rows.append((name, '/tmp/appr/%s.png' % name[:2], pts, W.split()[1]))
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    F = '/tmp/appr/%s.png' % f; rows.append((name, F, subprocess.run([sys.executable, T + 'find.py', F, box], capture_output=True, text=True).stdout.strip(), '316'))
rows.append(('H5 left cuff (line and W by hand)', '/tmp/appr/H5.png', '288,1315;302,1325;320,1338;342,1360;365,1384;378,1403;392,1430;405,1459;414,1488;419,1509', '290'))
for name, f, pts, W in rows: print('%s|%s|%s|%s' % (f, name, pts, W))
