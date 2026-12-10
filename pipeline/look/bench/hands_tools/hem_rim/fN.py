# fN.py FRAME DIR STILL...: the hem's reads at another frame, both cuffs, three lines each (the middle of where two stills differ, and 4 px above and below it), W by hand.
import subprocess, sys, re
T = '/tmp/wp/hem2/'
LS = {'400': ({'left': [(923,1188.0),(950,1173.5),(978,1167.0),(1005,1169.0),(1033,1179.5),(1060,1188.0),(1088,1204.0),(1115,1229.5)],
               'right': [(1603,1228.0),(1630,1207.0),(1657,1195.0),(1684,1181.0),(1712,1177.0),(1739,1178.0),(1766,1178.0),(1793,1186.5)]}, {'left': 225, 'right': 225}),
      '1500': ({'left': [(1272,785.0),(1289,777.0),(1305,773.0),(1322,772.0),(1338,778.0),(1355,787.0),(1371,801.0)],
                'right': [(1585,1220.0),(1612,1198.5),(1638,1187.0),(1665,1172.0),(1692,1168.0),(1719,1168.0),(1745,1168.0),(1772,1175.0)]}, {'left': 125, 'right': 225})}
L, WS = LS[sys.argv[1]]; sys.argv.pop(1)
bars = {'rim': (1.279, 1.403), 'width': (0.026, 0.034), 'last3': (0.936, 1.168), 'shade': (0.360, 0.574), 'sw': (0.019, 0.029), 'teeth': (0, 0.273)}
for still in sys.argv[2:]:
    for cuff in ('left', 'right'):
        rows = {k: [] for k in bars}
        for dy in (-4, 0, 4):
            pts = ';'.join('%d,%.1f' % (x, y + dy) for x, y in L[cuff])
            o = subprocess.run([sys.executable, T + 'hem_bars.py', '%s/%s.png|x|%s|%d' % (sys.argv[1], still, pts, WS[cuff])], capture_output=True, text=True).stdout
            m = re.search(r'rim ([\d.]+) at.*?= ([\d.]+); last 3 px ([\d.]+); shade ([\d.]+) at.*?= ([\d.]+); teeth ([\d.]+)', o)
            for k, v in zip(bars, m.groups()): rows[k].append(float(v))
        miss = [k for k in bars if not all(bars[k][0] <= v <= bars[k][1] for v in rows[k])]
        print('%s, %s cuff | ' % (still, cuff) + '; '.join('%s %s' % (k, ', '.join('%.3f' % v for v in rows[k])) for k in bars) + ' | outside: ' + (', '.join(miss) or 'none'))
