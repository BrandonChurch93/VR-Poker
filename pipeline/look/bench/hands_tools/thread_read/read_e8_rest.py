# read_e8_rest.py: the eighth way from the seat at rest (frame 400, the eyes' view), before (the standing tree's kept still) against
# after (6d2c341f's kept still), both tiers. Arithmetic on held stills and held corners; nothing drawn, nothing written but the print.
import json
import numpy as np
from PIL import Image
T = '/tmp/wp/thr2'
def img(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
for tier, mesh in (('rough', '_hand'), ('film', '_denim_cuff')):
    print('==', tier)
    a = img(f'{T}/of_{tier}/as_it_stands.png'); a2 = img(f'{T}/ofr8_{tier}/as_it_stands.png'); b = img(f'{T}/ofr9a2_{tier}/as_it_stands.png')
    print('(E1) the standing tree, two kept draws: px that differ', int((np.abs(a - a2).max(axis=2) > 0).sum()))
    d = np.abs(a - b).max(axis=2); ys, xs = np.nonzero(d > 0)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    print('(E2) differ at all %d; over 8: %d; box x %d to %d, y %d to %d; in 100 of the still %.2f' % (len(xs), int((d > 8).sum()), x0, x1, y0, y1, 100 * len(xs) / d.size))
    dd = d[d > 0]; la = (a * [0.299, 0.587, 0.114]).sum(axis=2); lb = (b * [0.299, 0.587, 0.114]).sum(axis=2)
    print('(E3) greatest step %d; median step %.1f; over 16: %d; over 32: %d; over 64: %d; mean light over the px that differ %.2f to %.2f (%+.2f)' % (d.max(), np.median(dd), int((d > 16).sum()), int((d > 32).sum()), int((d > 64).sum()), la[d > 0].mean(), lb[d > 0].mean(), lb[d > 0].mean() - la[d > 0].mean()))
    ca = json.load(open(f'{T}/op_{tier}/corners.json'))['meshes']; cb = json.load(open(f'{T}/op9a2_{tier}/corners.json'))['meshes']
    for side in ('left', 'right'):
        ra = np.array(ca[side + mesh]['rows']); rb = np.array(cb[side + mesh]['rows'])
        assert (ra[:, 0] == rb[:, 0]).all()
        mv = np.hypot(rb[:, 3] - ra[:, 3], rb[:, 4] - ra[:, 4]); room = 1000 * np.linalg.norm(rb[:, 7:10] - ra[:, 7:10], axis=1)
        moved = mv > 0.005; seen = (ra[:, 6] > 0) & (ra[:, 3] >= 0) & (ra[:, 3] < 2720) & (ra[:, 4] >= 0) & (ra[:, 4] < 1530)
        ms = moved & seen
        line = '(E4) %s: corners %d, moved at all %d (%.3f), moved and seen %d; greatest move as seen %.2f px (of the seen %.2f); in the room %.2f mm' % (side, len(ra), int(moved.sum()), moved.mean(), int(ms.sum()), mv.max() if len(mv) else 0, mv[seen].max() if seen.any() else 0, room.max())
        if ms.any():
            k = np.argmax(np.where(seen, mv, -1)); inb = (ra[ms, 3] >= x0 - 4) & (ra[ms, 3] <= x1 + 4) & (ra[ms, 4] >= y0 - 4) & (ra[ms, 4] <= y1 + 4)
            line += '; median of the seen moved %.2f px; the greatest at x %.0f y %.0f; seen moved corners inside the box (4 px allowed) %d of %d' % (np.median(mv[ms]), ra[k, 3], ra[k, 4], int(inb.sum()), int(ms.sum()))
            om = moved & ~seen; line += '; moved but not seen %d (turned from the eye or off the picture)' % int(om.sum())
        print(line)
    ma = (a[:, :, 2] - a[:, :, 0]) > 0; mb = (b[:, :, 2] - b[:, :, 0]) > 0; fl = ma ^ mb
    fy, fx = np.nonzero(fl)
    print('(E5) px cloth in one still and not in the other: %d (%.2f in 100 of the px that differ); cloth to not %d, not to cloth %d; outside the box %d' % (int(fl.sum()), 100 * fl.sum() / len(xs), int((ma & ~mb).sum()), int((~ma & mb).sum()), int(((fx < x0) | (fx > x1) | (fy < y0) | (fy > y1)).sum())))
    box = (slice(y0, y1 + 1), slice(x0, x1 + 1)); cl = ma[box] | mb[box]
    print('(E6) cloth px in the box (either still) %d; of them differ at all %d = %.3f; over 8: %.3f; px that differ and are cloth in neither: %d' % (int(cl.sum()), int((d[box] > 0)[cl].sum()), (d[box] > 0)[cl].mean(), (d[box] > 8)[cl].mean(), int(((d[box] > 0) & ~cl).sum())))
    out = d.copy(); out[box] = 0
    print('(E7) px that differ outside the box %d; at x 1360 and over %d' % (int((out > 0).sum()), int((d[:, 1360:] > 0).sum())))
    # where in the box the change lies: rows of the box in fifths, share of the px that differ and the mean step
    for name, ax, lo, hi in (('y', 0, y0, y1), ('x', 1, x0, x1)):
        e = np.linspace(lo, hi + 1, 6).astype(int); parts = []
        for i in range(5):
            s = d[e[i]:e[i + 1], x0:x1 + 1] if ax == 0 else d[y0:y1 + 1, e[i]:e[i + 1]]
            parts.append('%d to %d: %d px, mean step %.1f' % (e[i], e[i + 1] - 1, int((s > 0).sum()), s[s > 0].mean() if (s > 0).any() else 0))
        print('    by ' + name + ' | ' + ' | '.join(parts))
