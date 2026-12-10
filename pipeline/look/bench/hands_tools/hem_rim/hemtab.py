# hemtab.py DIR [OUT]: every still of DIR read by hem_bars.py on the four lines of the right cuff (W 225), one row a still:
# rim (H1n 1.279 to 1.403), rim's width over W (H2n 0.026 to 0.034), last 3 px (H3n 0.936 to 1.168), shade (H4n 0.360 to 0.574) and its width (0.019 to 0.029), teeth (H5n 0.273 at most)
import sys, os, glob, re, subprocess
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
BARS = [('rim', 1.279, 1.403), ('width', 0.026, 0.034), ('last3', 0.936, 1.168), ('shade', 0.360, 0.574), ('shadew', 0.019, 0.029), ('teeth', 0.0, 0.273)]
out = open(sys.argv[2], 'a') if len(sys.argv) > 2 else sys.stdout
done = set(l.split(' | ')[0] for l in open(sys.argv[2])) if len(sys.argv) > 2 and os.path.exists(sys.argv[2]) else set()
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    name = os.path.basename(f)[:-4]
    if name in done: continue
    r = subprocess.run(['python3', '/tmp/wp/hem2/hem_bars.py'] + ['%s|l%d|%s|225' % (f, i + 1, p) for i, p in enumerate(LINES)], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1')).stdout
    v = {k: [] for k, _, _ in BARS}; at = []
    for l in r.splitlines():
        m = re.search(r'rim ([\d.]+) at ([-+\d.]+) px; width [\d.]+ px = ([\d.]+); last 3 px ([\d.]+); shade ([\d.]+) at [-+\d.]+ px, [\d.]+ px = ([\d.]+); teeth ([\d.]+)', l)
        if not m: continue
        g = [float(x) for x in m.groups()]; at.append(g[1])
        for (k, _, _), x in zip(BARS, [g[0], g[2], g[3], g[4], g[5], g[6]]): v[k].append(x)
    cells, miss = [], []
    for k, lo, hi in BARS:
        cells.append('%s %s' % (k, ', '.join(('%.3f' % x) for x in v[k]))); n = sum(1 for x in v[k] if lo <= x <= hi)
        if n < len(v[k]): miss.append('%s %d of 4 inside' % (k, n))
    rl = subprocess.run(['python3', '/tmp/wp/hem2/hem_bars.py', '%s|left|1192,776;1207,768;1222,763.5;1237,762;1251,766;1266,773;1281,785|111' % f], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1')).stdout
    ml = re.search(r'rim ([\d.]+) at .*last 3 px ([\d.]+); shade ([\d.]+)', rl); left = 'left cuff (no bar): rim %s, last3 %s, shade %s' % ml.groups() if ml else 'left cuff: no read'
    out.write('%s | %s | rim at %s px | %s | missed: %s\n' % (name, '; '.join(cells), ', '.join('%.1f' % a for a in at), left, '; '.join(miss) if miss else 'none')); out.flush()
