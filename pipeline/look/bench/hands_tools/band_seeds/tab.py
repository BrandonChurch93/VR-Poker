# tab.py DIR: every still of DIR read as the bars read frame 833, with the rows missed (the bars: F1 51.9 to 63.8, F2 0.54 to 0.68, F3 9.0 to 12.2, F4 0.37 to 0.48, B1 2.3 at most)
import sys, os, glob
sys.path.insert(0, '/tmp/wp/band'); import fold_way_b
PR = '1380,1000,2000,1530|1590,1175,1680,1500|poly:1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'
PL = '700,690,1380,1530|1250,800,1050,1200|poly:1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'
BARS = dict(way=(51.9, 63.8), along=(0.54, 0.68), rms=(9.0, 12.2), narrow=(0.37, 0.48))
done = set(l.split(' | ')[0] for l in open(sys.argv[2])) if len(sys.argv) > 2 and os.path.exists(sys.argv[2]) else set()
out = open(sys.argv[2], 'a') if len(sys.argv) > 2 else sys.stdout
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    name = os.path.basename(f)[:-4]
    if name in done: continue
    cells, miss = [], []
    for side, arg in (('right', PR), ('left', PL)):
        r = fold_way_b.read('%s|%s|%s' % (f, side, arg)); cells.append('%s: %.1f, %.1f, %.2f, %.2f; band %.1f' % (side, r['way'], r['rms'], r['along'], r['narrow'], r['rmsband']))
        for nm, key in (('F1', 'way'), ('F2', 'along'), ('F3', 'rms'), ('F4', 'narrow')):
            lo, hi = BARS[key]
            if not (lo <= round(r[key], 2 if key in ('along', 'narrow') else 1) <= hi): miss.append('%s %s' % (nm, side))
        if round(r['rmsband'], 1) > 2.3: miss.append('B1 ' + side)
    out.write('%s | %s | missed: %s\n' % (name, ' | '.join(cells), ', '.join(miss) if miss else 'none')); out.flush()
