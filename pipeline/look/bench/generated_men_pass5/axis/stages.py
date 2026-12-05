"""Where the y-up and the Blender-turned z-up builds part, step by step (Pass 5, the axis try).
bind_body.py with stage_dump.patch applied writes the film points after each step (GEN_STG=<npz>); this reads the two
dumps and compares the points that sit at the very same place in both thinned meshes.
  python3 stages.py stg_y.npz stg_z.npz built_y.glb"""
import sys, numpy as np
sys.path.insert(0, 'pipeline/generated')
from glbio import Glb
y = np.load(sys.argv[1]); z = np.load(sys.argv[2]); g = Glb(sys.argv[3]); names = [g.j['nodes'][j].get('name') for j in g.j['skins'][0]['joints']]; nb = len(names)
ky = {tuple(r): i for i, r in enumerate(np.round(y['v'], 6))}; pr = [(ky[tuple(r)], i) for i, r in enumerate(np.round(z['v'], 6)) if tuple(r) in ky]
a = np.array([p[0] for p in pr]); b = np.array([p[1] for p in pr])
print('film points in the thinned mesh: y-up %d, z-up %d; at the very same place in both: %d' % (len(y['v']), len(z['v']), len(a)))
for k, what in (('rest0', 'unposed with the first weights'), ('eased', 'after the easing'), ('ball', 'after the shoulder caps'), ('moved', 'after the fit to our shape'), ('final', 'as written')):
    d = np.linalg.norm(y[k][a] - z[k][b], axis=1) * 1000
    print('  %-32s apart: median %.4f mm, p99 %.3f, worst %.2f; over 1 mm %d, over 5 mm %d' % (what, np.median(d), np.percentile(d, 99), d.max(), (d > 1).sum(), (d > 5).sum()))
def dense(J, W):
    o = np.zeros((len(J), nb)); np.add.at(o, (np.repeat(np.arange(len(J)), J.shape[1]), J.ravel()), W.ravel()); return o
for k, what in (('0', 'first weights'), ('1', 'weights as written')):
    dw = np.abs(dense(y['top' + k][a], y['tw' + k][a]) - dense(z['top' + k][b], z['tw' + k][b])).sum(1) / 2
    print('  %-32s differ (half the sum): median %.5f, p99 %.4f, worst %.3f; over 0.01: %d' % (what, np.median(dw), np.percentile(dw, 99), dw.max(), (dw > 0.01).sum()))
D = dense(y['top0'], y['tw0']); grp = lambda pre: D[:, [i for i, n in enumerate(names) if n.startswith(pre)]].sum(1)
sp = grp('spine') + grp('chest') + grp('neck'); leg = grp('shin') + grp('foot'); m = (sp > 0.1) & (leg > 0.1); v = y['v'][m]
print('y-up build, first weights: %d of %d points carry over 0.1 on the spine, chest or neck AND over 0.1 on a shin or foot; they stand at height %.3f to %.3f m, up to %.3f m from the middle' % (m.sum(), len(D), v[:, 1].min(), v[:, 1].max(), np.abs(v[:, 0]).max()))
