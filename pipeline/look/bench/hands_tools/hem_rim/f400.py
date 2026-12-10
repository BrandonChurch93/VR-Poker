# f400.py: the hem's reads at frame 400 (both hands at rest), both cuffs, three lines each (the middle of where two stills differ, and 4 px above and below it), W 225 by hand.
import subprocess, sys, re
T = '/tmp/wp/hem2/'
L = {'left': [(923,1188.0),(950,1173.5),(978,1167.0),(1005,1169.0),(1033,1179.5),(1060,1188.0),(1088,1204.0),(1115,1229.5)],
     'right': [(1603,1228.0),(1630,1207.0),(1657,1195.0),(1684,1181.0),(1712,1177.0),(1739,1178.0),(1766,1178.0),(1793,1186.5)]}
bars = {'rim': (1.279, 1.403), 'width': (0.026, 0.034), 'last3': (0.936, 1.168), 'shade': (0.360, 0.574), 'sw': (0.019, 0.029), 'teeth': (0, 0.273)}
for still in sys.argv[2:]:
    for cuff in ('left', 'right'):
        rows = {k: [] for k in bars}
        for dy in (-4, 0, 4):
            pts = ';'.join('%d,%.1f' % (x, y + dy) for x, y in L[cuff])
            o = subprocess.run([sys.executable, T + 'hem_bars.py', '%s/%s.png|x|%s|225' % (sys.argv[1], still, pts)], capture_output=True, text=True).stdout
            m = re.search(r'rim ([\d.]+) at.*?= ([\d.]+); last 3 px ([\d.]+); shade ([\d.]+) at.*?= ([\d.]+); teeth ([\d.]+)', o)
            for k, v in zip(bars, m.groups()): rows[k].append(float(v))
        miss = [k for k in bars if not all(bars[k][0] <= v <= bars[k][1] for v in rows[k])]
        print('%s, %s cuff | ' % (still, cuff) + '; '.join('%s %s' % (k, ', '.join('%.3f' % v for v in rows[k])) for k in bars) + ' | outside: ' + (', '.join(miss) or 'none'))
