#!/usr/bin/env python3
"""ONE table by sums, no draw (ruling B5320 (1)): the colour picture's broad field made weaker (its gain g; 1 = as it
stands, 0 = out) with creases across the arm in the normal picture k times the probe's depth. Each cell: the rough
colour picture built outside Blender with that gain (tex.py on cand_build.py, the standing field's way 18,10,0,9,5,0),
put into the standing still of frame 833 by sim.py (SIM_G 1.45), then the probe's crease answer laid on as a share of
each px's light (forecast.py: rel = (probe - standing) / standing, linear light). Read with fold_way_b.py as a still
is, and the tile read as tests/hands.denim-weave.test.ts reads it (grid.py's sheet)."""
import sys, os, subprocess, numpy as np
from PIL import Image
os.environ.setdefault('SIM_G', '1.45')
sys.path.insert(0, '/tmp/wp/band'); import sim
sys.argv = [sys.argv[0], '/dev/null']
exec(open('/tmp/wp/band/grid.py').read().split("out = open(sys.argv[1], 'a')")[0])   # blur, sheet
B = '/tmp/wp/band/rough3/as_it_stands.png'; P = '/tmp/wp/probe/normal/whole_s1987_f0833_rough_2720x1530.png'
lb = sim.lin(np.asarray(Image.open(B).convert('RGB')).astype(float)); lp = sim.lin(np.asarray(Image.open(P).convert('RGB')).astype(float))
rel = np.where(lb > 1e-4, (lp - lb) / np.maximum(lb, 1e-4), 0.0)
BARS = dict(way=(51.9, 63.8), along=(0.54, 0.68), rms=(9.0, 12.2), narrow=(0.37, 0.48))
out = open('/tmp/wp/crease/table.txt', 'w')
def w(s): out.write(s + '\n'); out.flush()
w('gain g of the broad field | creases k | right: way, % rms, along, narrow; band | left: the same | tile: coarse, mottle, dark % | rows of the set missed')
for g in ('1.0', '0.8', '0.6', '0.5', '0.4', '0.3', '0.2', '0.1', '0.0'):
    d = '/tmp/wp/crease/tab/g' + g; env = dict(os.environ, HANDS_BROAD_WAY='18,10,0,9,5,0', HANDS_BROAD_GAIN=g, PYTHONDONTWRITEBYTECODE='1')
    if not os.path.exists(d + '/denim_color.png'): subprocess.run(['python3', '/tmp/wp/q/tex.py', '/tmp/wp/band/cand_build.py', 'rough', d], env=env, capture_output=True)
    tile = sheet(d + '/denim_color.png'); t = [float(x.split()[-1].rstrip('%')) if not x.strip().endswith('%') else float(x.split()[-2]) for x in tile.replace('sheet: ', '').split(',')]
    coarse, mottle, dark = t[1], t[2], t[3]
    f = sim.sim(np.asarray(Image.open(d + '/denim_color.png').convert('RGB')), d + '/still.png'); ls = sim.lin(np.asarray(Image.open(f).convert('RGB')).astype(float))
    for k in (0, 1, 2, 3, 4):
        fn = d + '/k%d.png' % k; Image.fromarray(np.clip(sim.srgb(ls * (1 + k * rel)) + 0.5, 0, 255).astype(np.uint8)).save(fn)
        miss = []; cells = []
        for side, r in sim.reads(fn):
            cells.append('%s: %.1f, %.1f, %.2f, %.2f; band %.1f' % (side, r['way'], r['rms'], r['along'], r['narrow'], r['rmsband']))
            for name, key in (('F1', 'way'), ('F2', 'along'), ('F3', 'rms'), ('F4', 'narrow')):
                lo, hi = BARS[key]
                if not (lo <= round(r[key], 2 if key in ('along', 'narrow') else 1) <= hi): miss.append('%s %s' % (name, side))
            if round(r['rmsband'], 1) > 2.3: miss.append('B1 ' + side)
        if not 0.034 <= coarse <= 0.044: miss.append('B4 coarse')
        if mottle > 0.027: miss.append('B4 mottle')
        if dark > 3: miss.append('B4 dark')
        w('%s | %d | %s | %.4f, %.4f, %.2f | %s' % (g, k, ' | '.join(cells), coarse, mottle, dark, ', '.join(miss) if miss else 'NONE: the full set'))
    os.remove(d + '/still.png')
w('done'); out.close()
