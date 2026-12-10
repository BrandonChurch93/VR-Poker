# band400.py STILL...: the sleeves' F1 to F4 and the band (B1) at frame 400 (both hands at rest), by the bars' own tool (fold_way_b.py),
# the body found by the cloth's colour on the arm's side of the hem's line (not a polygon by hand). Beside the bars: their words name frame 833.
import sys
sys.path.insert(0, '/tmp/wp/band'); import fold_way_b
A = {'left': '700,1150,1250,1530|1010,1195,880,1525|923,1198,1115,1239', 'right': '1500,1150,2050,1530|1700,1195,1850,1525|1603,1238,1793,1196'}
for f in sys.argv[1:]:
    cells = []
    for side in ('right', 'left'):
        r = fold_way_b.read('%s|%s|%s' % (f, side, A[side])); cells.append('%s: %.1f, %.1f, %.2f, %.2f; band %.1f' % (side, r['way'], r['rms'], r['along'], r['narrow'], r['rmsband']))
    print(f.split('/')[-2] + '/' + f.split('/')[-1][:-4] + ' | ' + ' | '.join(cells))
