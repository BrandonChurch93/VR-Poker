"""laugh2_read.py: a read on held stills, no draw: the second make of the line dark trial (lead's B5504 (3)) at the laugh's peak, film, the 13.3 degree
camera, against the placed pair's and the first trial's lit stills, on the px of my still that show the first mouth's builder's three places (cut by
place as scratch skin_paint/line_dark_sum.py cuts them) and in the laugh's box x 380..860, y 330..650. His rule is R over 180 and R over G over 1.9."""
import sys, io, json, contextlib, numpy as np
from PIL import Image
SRC = open('/tmp/vh/linedark/line_dark_sum.py').read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index('import sys, io, json'):SRC.index("# the sum's own error")], ns)
d = ns['D']['film']; A = d['LS']; ld = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)
B = ld('/tmp/vh/linedark/trial/t/lit/vince_film_cam_laugh.png'); C = ld('/tmp/vh/linedark/trial2/t/lit/vince_film_cam_laugh.png')
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]; rg = lambda v: v[..., 0] / np.maximum(v[..., 1], 1)
def rule(v): return int(((v[..., 0] > 180) & (rg(v) > 1.9)).sum()), int(((v[..., 0] > 160) & (rg(v) > 1.7)).sum()), int((v[..., 0] > 180).sum())
for nm, X, Y in (('placed against the second make', A, C), ('the first trial against the second make', B, C)):
    dif = np.abs(X - Y).max(2); ys, xs = np.nonzero(dif); print(nm, ': px that differ on the whole still', len(xs), '| box x %d..%d y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()), '| greatest', int(dif.max()), '| by more than 8:', int((dif > 8).sum()), '| px made lighter in luma by more than 2:', int((lum(Y) - lum(X) > 2).sum()))
print('px by three rules (R over 180 and R/G over 1.9; R over 160 and R/G over 1.7; R over 180), placed | first trial | second make:')
for nm, pxs in d['hispx'].items():
    v = [np.array([S[y, x] for x, y in pxs]) for S in (A, B, C)]
    print('  ', nm, ':', len(pxs), 'px | luma mean %.1f | %.1f | %.1f' % tuple(lum(q).mean() for q in v), '| lit mean', ' | '.join('(%.0f,%.0f,%.0f)' % tuple(q.mean(0)) for q in v), '| rules', ' | '.join(str(rule(q)) for q in v), '| R over G mean %.2f | %.2f | %.2f' % tuple(rg(q).mean() for q in v), '| greatest R/G among px with R over 180: ' + ' | '.join('%.2f' % (rg(q)[q[:, 0] > 180].max() if (q[:, 0] > 180).any() else 0) for q in v), '| px the second make changes beside the first:', int((v[1] != v[2]).any(1).sum()))
print('   the laugh\'s box x 380..860 y 330..650:', ' | '.join(str(rule(S[330:651, 380:861])) for S in (A, B, C)))
# px by px: where R over G rises while R stays over 180 (the way a px can come under his rule by being darkened)
for nm, pxs in d['hispx'].items():
    a = np.array([A[y, x] for x, y in pxs]); c = np.array([C[y, x] for x, y in pxs]); ch = (a != c).any(1)
    up = ch & (rg(c) > rg(a) + 0.005); print('  ', nm, ': px changed placed to second make', int(ch.sum()), '| of them R over G rose', int(up.sum()), 'fell', int((ch & (rg(c) < rg(a) - 0.005)).sum()), '| mean R over G on the changed %.3f to %.3f' % (rg(a[ch]).mean(), rg(c[ch]).mean()) if ch.any() else '', '| px with R over 180 after and R over G risen:', int((up & (c[:, 0] > 180)).sum()), '| of those the greatest R over G after: %.2f' % (rg(c[up & (c[:, 0] > 180)]).max() if (up & (c[:, 0] > 180)).any() else 0))
