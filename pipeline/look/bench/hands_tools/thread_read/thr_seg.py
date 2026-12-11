# thr_seg.py TIER_STILLS...: a read with no draw. Each hem line cut in three stretches (the first, the middle and the last of its points,
# overlapping by one point where the line has few), hem_rows.py --rows on each: do the twin rows keep their place in W along the cuff,
# and what is the least luma by the rows on a short stretch, where rows that run askew of the hem's seen edge are not smeared?
# The four copies' cuffs of hem_places.txt (the /tmp copies) and ours at frame 400 from the stills named: "name=FILE".
import subprocess, sys
src = {'H3': '/tmp/appr/H3.png', 'H4': '/tmp/appr/H4.png', 'H5': '/tmp/appr/H5.png'}; jobs = []
for l in open('/tmp/wp/hem2/hem_places.txt'):
    if l.startswith('#') or l.startswith('ours') or '|' not in l: continue
    name, _, w, pts = l.strip().split('|'); jobs.append((src[name[:2]], name, pts.split(';'), int(w.split()[1])))
R = '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'; Lh = '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5'
for a in sys.argv[1:]:
    n, f = a.split('='); jobs.append((f, 'ours %s left' % n, Lh.split(';'), 225)); jobs.append((f, 'ours %s right' % n, R.split(';'), 225))
args = []
for f, name, p, W in jobs:
    k = len(p); m = max(3, (k + 2) // 3)
    for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:])): args.append('%s|%s, %s|%s|%d' % (f, name, tag, ';'.join(seg), W))
sys.stdout.write(subprocess.run([sys.executable, '/tmp/wp/thr2/hem_rows.py'] + args + ['--rows'], capture_output=True, text=True).stdout)
