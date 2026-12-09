"""A read on held stills, no draw: the line dark trial's lit laugh stills against the placed pair's, on the px of my still that show
the first mouth's builder's three places (cut by place as scratch skin_paint/line_dark_sum.py cuts them), and in the laugh's box
x 380..860, y 330..650. Also the sum's forecast at the trial's k against the trial's draw at rest."""
import sys, io, json, contextlib, numpy as np
from PIL import Image
SRC = open('/tmp/vh/linedark/line_dark_sum.py').read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index('import sys, io, json'):SRC.index("# the sum's own error")], ns)
T = '/tmp/vh/linedark/trial'; SET = json.load(open(T + '/line_dark_set.json')); pic = {}
def rule(v): return int(((v[:, 0] > 180) & (v[:, 0] / np.maximum(v[:, 1], 1) > 1.9)).sum()), int(((v[:, 0] > 160) & (v[:, 0] / np.maximum(v[:, 1], 1) > 1.7)).sum()), int((v[:, 0] > 180).sum())
for t in ('film', 'rough'):
    d = ns['D'][t]; A = d['LS']; B = np.asarray(Image.open('%s/t/lit/vince_%s_cam_laugh.png' % (T, t)).convert('RGB')).astype(float)
    dif = np.abs(A - B).max(2); ys, xs = np.nonzero(dif); print('==', t, '| k', SET[t]['k'], '| laugh: px that differ on the whole still', len(xs), 'box x %d..%d y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()), '| greatest difference', int(dif.max()))
    for nm, pxs in d['hispx'].items():
        a = np.array([A[y, x] for x, y in pxs]); b = np.array([B[y, x] for x, y in pxs]); lum = lambda v: 0.2126 * v[:, 0] + 0.7152 * v[:, 1] + 0.0722 * v[:, 2]
        print('  ', nm, ':', len(pxs), 'px | lit mean (%.0f,%.0f,%.0f) to (%.0f,%.0f,%.0f)' % (tuple(a.mean(0)) + tuple(b.mean(0))), '| luma mean %.1f to %.1f' % (lum(a).mean(), lum(b).mean()), '| px (R over 180 and R/G over 1.9; R over 160 and R/G over 1.7; R over 180):', rule(a), 'to', rule(b), '| px made lighter in luma by more than 2:', int((lum(b) - lum(a) > 2).sum()), '| px that changed', int((a != b).any(1).sum()))
    a = A[330:651, 380:861].reshape(-1, 3); b = B[330:651, 380:861].reshape(-1, 3); print('   the laugh\'s box x 380..860 y 330..650: px by the three rules', rule(a), 'to', rule(b))
    C2 = d['Cb'].copy(); C2[d['allset']] = np.round(C2[d['allset']] * SET[t]['k']); pic[t] = ns['carry'](d['W'], d['R'], ns['RBOX'], d['Cb'], C2)
    D_ = np.asarray(Image.open('%s/rest/%s/vince_%s_cam_rest.png' % (T, t, t)).convert('RGB')).astype(int); W = d['W'].astype(int); m = (D_ != W).any(2); e = np.abs(pic[t].astype(int) - D_)[m]
    print('   rest: px the trial\'s draw differs from the placed pair\'s in', int(m.sum()), '| the sum\'s forecast against the draw on them: greatest', int(e.max()), 'mean %.2f' % e.mean(), '| px the draw changes outside the sum\'s box', int((m & ~np.pad(np.ones((ns['RBOX'][3] - ns['RBOX'][1] + 1, ns['RBOX'][2] - ns['RBOX'][0] + 1), bool), ((ns['RBOX'][1], 720 - ns['RBOX'][3] - 1), (ns['RBOX'][0], 1280 - ns['RBOX'][2] - 1)))).sum()))
print('the lines (row y, first, second) by the sum at the trial\'s k:', ns['lines'](pic['film'], pic['rough']))
