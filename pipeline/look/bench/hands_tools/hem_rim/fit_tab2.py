# fit_tab2.py STILL...: fit_tab.py with the stills' folder named by FITDIR (default oc_), the tiers by TIERS (default rough,film): the stills of FITDIR+TIER read by hem_bars_fit.py on the four lines of the right cuff, the edge found on the frame as
# it stands and kept for the other stills of that tier. Per still and tier: rim over cuff, last 3 px over cuff, the cuff's own luma, the rim's
# own luma; then film less rough. First the check: as it stands by this road against hem_bars.py's own numbers. A read.
import subprocess, sys, os, re
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
H = '/tmp/wp/hemr/'; out = {}; TIERS = os.environ.get('TIERS', 'rough,film').split(',')
def run(tier, still, sw):
    o = subprocess.run([sys.executable, H + 'hem_bars_fit.py', sw + '=' + H + 'fit_' + tier] + ['%s%s%s/%s.png|line %d|%s|225' % (H, os.environ.get('FITDIR', 'oc_'), tier, still, i + 1, l) for i, l in enumerate(LINES)], capture_output=True, text=True)
    R = []
    for l in o.stdout.splitlines():
        m = re.search(r'cuff lum ([0-9.]+), sleeve ([0-9.]+); rim ([0-9.]+) at ([+-][0-9.]+) px; .*last 3 px ([0-9.]+); shade ([0-9.]+)', l)
        if m: R.append([float(x) for x in m.groups()])
    if len(R) != 4: print('FAILED', tier, still, o.stderr[-300:])
    return R
for tier in TIERS:
    out[(tier, 'as_it_stands')] = run(tier, 'as_it_stands', '--savefit')
    for s in sys.argv[1:]: out[(tier, s)] = run(tier, s, '--usefit')
f = lambda v, p='%.3f': ', '.join(p % x for x in v)
print('still | tier | rim over cuff | rim at, px | last 3 px over cuff | cuff, own luma | rim, own luma | sleeve, own luma | shade over sleeve')
for s in ['as_it_stands'] + sys.argv[1:]:
    for tier in TIERS:
        R = out[(tier, s)]; print('%s | %s | %s | %s | %s | %s | %s | %s | %s' % (s, tier, f([r[2] for r in R]), f([r[3] for r in R], '%+.1f'), f([r[4] for r in R]), f([r[0] for r in R], '%.1f'), f([r[0] * r[2] for r in R], '%.1f'), f([r[1] for r in R], '%.1f'), f([r[5] for r in R])))
    if len(TIERS) < 2: continue
    A, B = out[('rough', s)], out[('film', s)]
    print('%s | rough less film (the gap) for the ratios; film less rough for own luma | %s | - | %s | %s | %s | %s | -' % (s, f([a[2] - b[2] for a, b in zip(A, B)], '%+.3f'), f([a[4] - b[4] for a, b in zip(A, B)], '%+.3f'), f([b[0] - a[0] for a, b in zip(A, B)], '%+.1f'), f([b[0] * b[2] - a[0] * a[2] for a, b in zip(A, B)], '%+.1f'), f([b[1] - a[1] for a, b in zip(A, B)], '%+.1f')))
