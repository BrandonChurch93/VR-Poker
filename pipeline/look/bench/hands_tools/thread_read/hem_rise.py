# hem_rise.py: no picture opened. The hem's recorded lines (the copies' in hem2's hem_places.txt, ours' whole lines at frame 400 in
# lines400.txt): end to end length in px and in W, the greatest rise of the line off the straight way end to end, in px and as a share of
# that length, and the angle the line turns end to end.
import numpy as np
rows = []
for l in open('/tmp/wp/hem2/hem_places.txt'):
    p = l.strip().split('|')
    if l.startswith('#') or len(p) != 4 or p[0].startswith('ours'): continue
    rows.append((p[0], float(p[2].split()[1]), p[3]))
for l in open('/tmp/wp/thr2/lines400.txt'):
    n, p = l.strip().split('|')
    if n.endswith('whole'): rows.append(('ours %s at frame 400' % n.split(',')[0], 225.0, p))
for name, W, pts in rows:
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')]); d = P[-1] - P[0]; L = np.linalg.norm(d); rise = np.abs((P[:, 0] - P[0, 0]) * d[1] - (P[:, 1] - P[0, 1]) * d[0]) / L; s = np.diff(P, axis=0); ang = np.degrees(np.arctan2(s[:, 1], s[:, 0]))
    print('%-28s W %3d | %2d points, end to end %3.0f px = %.2f W | rises %4.1f px = %.3f of its length | turns %2.0f degrees end to end' % (name[:28], W, len(P), L, L / W, rise.max(), rise.max() / L, abs(ang[-1] - ang[0])))
