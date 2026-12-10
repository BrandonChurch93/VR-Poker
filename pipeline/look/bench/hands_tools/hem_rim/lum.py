# lum.py DIR STILL...: on the four lines of the right cuff at frame 833 (hemtab.py's own), the cuff's own median luma, the sleeve's, the rim's
# own luma (rim over cuff times the cuff's), and the last 3 px's own luma, of 255. A read.
import sys, re, subprocess, os
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
d = sys.argv[1]
for n in sys.argv[2:]:
    args = ['%s/%s.png|%s|%s|225' % (d, n, n, l) for l in LINES]
    r = subprocess.run([sys.executable, '/tmp/wp/hemr/hem_bars_prof.py'] + args, capture_output=True, text=True).stdout
    c, s, rim, l3 = [], [], [], []
    for line in r.splitlines():
        m = re.search(r'cuff lum ([0-9.]+), sleeve ([0-9.]+); rim ([0-9.]+) .*last 3 px ([0-9.]+)', line)
        if m: c.append(float(m.group(1))); s.append(float(m.group(2))); rim.append(float(m.group(3)) * c[-1]); l3.append(float(m.group(4)) * c[-1])
    f = lambda v: ', '.join('%.1f' % x for x in v)
    print('%s | cuff %s | sleeve %s | rim, its own luma %s | last 3 px, own luma %s' % (n, f(c), f(s), f(rim), f(l3)))
