# rd.py PNG...: each still read as the bars read frame 833 (fold_way_b.py with the outlines of args833.sh)
import sys
sys.path.insert(0, '/tmp/wp/band'); import fold_way_b
PR = '1380,1000,2000,1530|1590,1175,1680,1500|poly:1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330'
PL = '700,690,1380,1530|1250,800,1050,1200|poly:1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'
for f in sys.argv[1:]:
    cells = []
    for side, arg in (('right', PR), ('left', PL)):
        r = fold_way_b.read('%s|%s|%s' % (f, side, arg)); cells.append('%s: %.1f, %.1f, %.2f, %.2f; band %.1f' % (side, r['way'], r['rms'], r['along'], r['narrow'], r['rmsband']))
    print(f.split('/')[-1][:-4], '|', ' | '.join(cells))
