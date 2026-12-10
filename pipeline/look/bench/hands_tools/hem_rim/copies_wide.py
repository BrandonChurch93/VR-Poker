# copies_wide.py: the eleven cuffs of the /tmp copies of H3, H4, H5 (never the approved files), by hem_bars.py's own walk with its profile
# printed wide (hem_bars_wide.py): the median profile across the hem from 0.20 W in to the edge, in bands of 0.01 W, each over the cuff
# as the bar's tool takes it (the median 0.06 to 0.18 W in). Luma alone: which bands are thread is NOT said by this tool (the thread is found
# by red less blue, in thr_place.py and rows_weight.py). A read: the bars' own numbers are not measured again here.
import subprocess, sys, re, numpy as np
T = '/tmp/wp/hem2/'; rows = []
for l in open(T + 'hem_places.txt'):
    if l[:2] in ('H3', 'H4', 'H5'):
        name, box, W, pts = l.strip().split('|'); rows.append((name + ' *', '/tmp/appr/%s.png' % name[:2], pts, W.split()[1]))
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    F = '/tmp/appr/%s.png' % f; rows.append((name, F, subprocess.run([sys.executable, T + 'find.py', F, box], capture_output=True, text=True).stdout.strip(), '316'))
rows.append(('H5 left cuff (line and W by hand)', '/tmp/appr/H5.png', '288,1315;302,1325;320,1338;342,1360;365,1384;378,1403;392,1430;405,1459;414,1488;419,1509', '290'))
for a in sys.argv[1:]:   # ours: "name|file|points|W"
    rows.append(tuple(a.split('|')))
edges = np.arange(-0.20, 0.0001, 0.01)
print('bands of 0.01 W from 0.20 W in to the edge, each over the cuff; * the four the bars were written from')
for name, f, pts, W in rows:
    W = float(W); o = subprocess.run([sys.executable, '/tmp/wp/hemr/hem_bars_wide.py', '--wide', '%s|x|%s|%.0f' % (f, pts, W)], capture_output=True, text=True).stdout.splitlines()
    cuff = float(re.search(r'cuff lum ([0-9.]+)', o[0]).group(1)); p = np.array([float(x) for x in o[1].split()[1:]]); t = (-0.20 * W + np.arange(len(p))) / W
    band = [p[(t >= a) & (t < a + 0.01)].mean() / cuff for a in edges[:-1]]
    print('%s | W %.0f | cuff %.1f | %s' % (name, W, cuff, ' '.join('%.2f' % v for v in band)))
