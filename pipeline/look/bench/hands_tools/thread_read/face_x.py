# face_x.py TIER: no picture opened. From proj.mjs's corners.json at frame 400: along each cuff's seen line, how far the hem's ring (v 0.1920)
# faces the eye (1 = square on, 0 = side on) on each recorded stretch of lines400.txt (by the still's x, facing interpolated between corners),
# beside the recorded numbers of the same stretch (t_hsp_TIER_tab.txt: last 3 px and rim as it stands; nothing read again).
import json, sys, re, numpy as np
tier = sys.argv[1]; J = json.load(open('/tmp/wp/thr2/op_%s/corners.json' % tier))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
rec = {}
for l in open('/tmp/wp/thr2/t_hsp_%s_tab.txt' % tier):
    m = re.match(r'(left|right), (\w+)\s+cuff.*last 3 px: stands ([\d.]+).*rim: stands ([\d.]+)', l)
    if m: rec[(m.group(1), m.group(2))] = (float(m.group(3)), float(m.group(4)))
for key in sorted(J):
    side = 'left' if 'left' in key else 'right'
    R = np.array(J[key]['rows']); m = D[key]; s = np.ones(len(R), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    vs = (1 - R[:, 2]) if tier == 'film' else (0.9798 - R[:, 2]) / 0.67
    q = np.where(s & (np.abs(vs.round(4) - 0.1920) < 0.00015))[0]; q = q[np.argsort(R[q, 1])]; q = q[np.concatenate(([True], np.diff(R[q, 1]) > 1e-4))]
    q = q[R[q, 6] > 0]; q = q[np.argsort(R[q, 3])]; x, f = R[q, 3], R[q, 6]
    over = np.where(f >= 0.60)[0]; a, b = over[0], over[-1]
    xa = x[a] if a == 0 else np.interp(0.60, [f[a - 1], f[a]], [x[a - 1], x[a]]); xb = x[b] if b == len(x) - 1 else np.interp(0.60, [f[b + 1], f[b]], [x[b + 1], x[b]])
    print('%s %s: the ring is seen from x %.0f to %.0f; it faces the eye by 0.60 or more from x %.0f to %.0f (most %.2f at x %.0f)' % (tier, side, x.min(), x.max(), xa, xb, f.max(), x[np.argmax(f)]))
    for l in open('/tmp/wp/thr2/lines400.txt'):
        name, pts = l.strip().split('|'); sd, st = name.split(', ')
        if sd != side: continue
        P = np.array([[float(v) for v in p.split(',')] for p in pts.split(';')]); xs = np.arange(P[0, 0], P[-1, 0] + 0.5, 1.0); fs = np.interp(xs, x, f)
        r = rec.get((sd, st)); print('   %-6s x %4.0f to %4.0f: facing %.2f to %.2f (median %.2f); %3d of %3d px face by 0.60 or more | recorded: last 3 px %s, rim %s' % (st, xs[0], xs[-1], fs.min(), fs.max(), np.median(fs), int((fs >= 0.60).sum()), len(xs), '%.3f' % r[0] if r else '-', '%.3f' % r[1] if r else '-'))
