# band400.py DIR...: the sleeves' F1 to F4 and the band (B1) at frame 400 (both hands at rest) as it stands, by the bars' own tool
# (fold_way_b.py), the body taken two ways: by the cloth's colour on the arm's side of the hem's line, and by an outline by hand.
# Beside the bars: their words name frame 833. Prints way (F1), rms (F3), along (F2), narrow (F4), then the band.
import sys
sys.path.insert(0, '/tmp/wp/band'); import fold_way_b
A = (('right, the body by colour', '1500,1150,2050,1530|1700,1195,1850,1525|1603,1238,1793,1196'),
     ('right, the outline by hand', '1500,1150,2050,1530|1700,1195,1850,1525|poly:1606,1240;1796,1200;1857,1333;1941,1439;2000,1528;1640,1528;1614,1333'),
     ('left, the body by colour', '700,1150,1250,1530|1010,1195,880,1525|923,1198,1115,1239'),
     ('left, the outline by hand', '700,1150,1250,1530|1010,1195,880,1525|poly:925,1200;1113,1240;1050,1340;965,1440;1040,1528;720,1528;800,1420;870,1300'))
for d in sys.argv[1:]:
    for nm, a in A:
        try:
            r = fold_way_b.read('%s/as_it_stands.png|x|%s' % (d, a)); print('%s, %s: %.1f, %.1f, %.2f, %.2f; band %.1f; W %.0f' % (d, nm, r['way'], r['rms'], r['along'], r['narrow'], r['rmsband'], r['W']))
        except SystemExit as e: print('%s, %s: not read (%s)' % (d, nm, e))
