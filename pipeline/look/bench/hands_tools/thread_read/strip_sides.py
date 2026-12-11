# strip_sides.py A.png B.png: strip_near.py's samples that differ, by the SIDE of the hand line (cuff's side negative), and inside the last 3 px itself
# as the kept lay places it in each column (from lay - 3 px to lay).
import sys, numpy as np
src = open('/tmp/wp/thr2/lay_steps.py').read().split('\nfor l in open')[0]; exec(src)
tier = 'film' if 'film' in sys.argv[1] else 'rough'
for l in open('/tmp/wp/thr2/lines400.txt'):
    if ', whole|' not in l: continue
    name, pts = l.strip().split('|'); sd = name.split(',')[0]; a = lay(sys.argv[1], pts, 225.0); b = lay(sys.argv[2], pts, 225.0); t = a['t']; ds = np.abs(a['S'] - b['S'])
    fit = np.load('/tmp/wp/thr2/fitd_%s/%s.npy' % (tier, sd)); inl = (t[:, None] >= fit[None, :] - 3) & (t[:, None] <= fit[None, :])
    cu = (t >= -6) & (t < 0); sl = (t >= 0) & (t <= 6)
    print('%s: samples that differ within 6 px on the cuff\'s side %d (nearest %.1f px), on the sleeve\'s side %d | inside the last 3 px as the kept lay places it: %d of %d samples, greatest step %.2f' % (
        sd, (ds[cu] > 0).sum(), -t[(ds > 0).any(1) & (t < 0)].max() if ((ds > 0).any(1) & (t < 0)).any() else float('nan'), (ds[sl] > 0).sum(), ((ds > 0) & inl).sum(), inl.sum(), ds[inl].max()))
