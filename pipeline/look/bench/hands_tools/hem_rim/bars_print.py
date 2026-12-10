# bars_print.py: (5) of B5943. The eleven cuffs of the /tmp copies of H3, H4, H5, each beside each of the hem's bars (H1n) to (H5n), by hem_bars.py:
# which lies outside which bar, and by how much (minus: under the bar's least; plus: over its most). No bar is moved by this print.
import subprocess, sys, re
T = '/tmp/wp/hem2/'
BARS = [('(H1n) rim', 1.279, 1.403), ('(H2n) width over W', 0.026, 0.034), ('(H3n) last 3 px', 0.936, 1.168), ('(H4n) shade', 0.360, 0.574), ('(H4n) shade\'s width over W', 0.019, 0.029), ('(H5n) teeth', 0.0, 0.273)]
rows = []
for l in open(T + 'hem_places.txt'):
    if l[:2] in ('H3', 'H4', 'H5'):
        name, box, W, pts = l.strip().split('|'); rows.append((name + ' [the bars were written from this one]', '/tmp/appr/%s.png' % name[:2], pts, W.split()[1]))
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    F = '/tmp/appr/%s.png' % f; rows.append((name, F, subprocess.run([sys.executable, T + 'find.py', F, box], capture_output=True, text=True).stdout.strip(), '316'))
rows.append(('H5 left cuff (line and W by hand)', '/tmp/appr/H5.png', '288,1315;302,1325;320,1338;342,1360;365,1384;378,1403;392,1430;405,1459;414,1488;419,1509', '290'))
print('cuff | W | ' + ' | '.join('%s %s to %s' % b for b in BARS) + ' | outside'); V = []
for name, f, pts, W in rows:
    o = subprocess.run([sys.executable, T + 'hem_bars.py', '%s|x|%s|%s' % (f, pts, W)], capture_output=True, text=True).stdout
    m = re.search(r'rim ([\d.]+) at.*?= ([\d.]+); last 3 px ([\d.]+); shade ([\d.]+) at.*?= ([\d.]+); teeth ([\d.]+)', o); v = [float(x) for x in m.groups()]; V.append(v)
    cells = []; out = []
    for (bn, lo, hi), x in zip(BARS, v):
        d = x - lo if x < lo else x - hi if x > hi else 0.0; cells.append('%.3f%s' % (x, '' if d == 0 else ' (%+.3f)' % d))
        if d: out.append('%s by %+.3f' % (bn, d))
    print('%s | %s | %s | %s' % (name, W, ' | '.join(cells), '; '.join(out) or 'none'))
print(); print('Each bar beside the eleven:')
for i, (bn, lo, hi) in enumerate(BARS):
    xs = [v[i] for v in V]; under = [x for x in xs if x < lo]; over = [x for x in xs if x > hi]
    print('%s %s to %s: the eleven read %.3f to %.3f; %d inside, %d under (by up to %.3f), %d over (by up to %.3f)' % (bn, lo, hi, min(xs), max(xs), 11 - len(under) - len(over), len(under), (lo - min(under)) if under else 0, len(over), (max(over) - hi) if over else 0))
