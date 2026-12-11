"""The print of fold_width.py as one table a row a sleeve (for the words; no measure of its own)."""
import re
names = []; rows = {}; wave = {}; ctl = {}
for ln in open('/tmp/wp/thr2/t_fold_width.txt'):
    m = re.match(r'(.+?): W (\d+) px \| control, the tool itself: ([\d.]+) deg, ([\d.]+) % rms, share along ([\d.]+) \|.*: ([\d.]+)$', ln.strip())
    if m: cur = m.group(1); names.append(cur); rows[cur] = []; ctl[cur] = m.groups()[1:]; continue
    m = re.search(r'keeps most at ([\d.]+) W \| +([\d.]+) % rms .*bands +([\d.]+) deg off the axis, one-wayed ([\d.]+), share along ([\d.]+)', ln)
    if m: rows[cur].append([float(x) for x in m.groups()]); continue
    m = re.search(r'across its bands (\d+) px = ([\d.]+) W; along its bands (\d+) px = ([\d.]+) W', ln)
    if m: wave[cur] = m.groups()
print('| sleeve | W px | tool: way, rms %, one-wayed | 0.07 W* | 0.12 W | 0.19 W | 0.31 W | 0.51 W | 0.83 W* | one wave across its bands; along them |')
print('|---|---|---|---|---|---|---|---|---|---|')
for n in names:
    c = ctl[n]; print('| %s | %s | %s, %s, %s | %s | %s W; %s W |' % (n, c[0], c[1], c[2], c[4], ' | '.join('%.1f %%, %.1f, %.2f' % (r[1], r[2], r[3]) for r in rows[n]), wave[n][1], wave[n][3]))
cp = names[:4]; ou = names[4:]
print()
for i, pk in enumerate(['0.07*', '0.12', '0.19', '0.31', '0.51', '0.83*']):
    a = [rows[n][i][1] for n in cp]; b = [rows[n][i][1] for n in ou]; ca = [rows[n][i][3] for n in cp]; cb = [rows[n][i][3] for n in ou]
    print('%s W: rms copies %.1f to %.1f, ours %.1f to %.1f (ours over the copies\' least %.2f to %.2f) | one-wayed copies %.2f to %.2f, ours right %.2f and %.2f, ours left %.2f and %.2f' % (pk, min(a), max(a), min(b), max(b), min(b) / min(a), max(b) / min(a), min(ca), max(ca), cb[0], cb[2], cb[1], cb[3]))
print('one wave across the bands: copies %s to %s W, ours %s to %s W; along: copies %s to %s, ours %s to %s' % (min(wave[n][1] for n in cp), max(wave[n][1] for n in cp), min(wave[n][1] for n in ou), max(wave[n][1] for n in ou), min(wave[n][3] for n in cp), max(wave[n][3] for n in cp), min(wave[n][3] for n in ou), max(wave[n][3] for n in ou)))
print('tool one-wayed: copies %s to %s; ours %s' % (min(ctl[n][4] for n in cp), max(ctl[n][4] for n in cp), ', '.join(ctl[n][4] for n in ou)))
