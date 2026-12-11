# page_move.py: arithmetic on HELD dumps, nothing run. The seam build's move of each cloth corner, by file (glb_dump.py: d_build less d_stand) and on the
# page (dump.mjs: dp_build less hemr's dump of the standing tree), film tier (same count and order of corners in both), and the page's own draw
# forward of the lip (the page's corner less the file's, along the arm) on the standing tree and on the build.
import json, numpy as np
g = lambda p: np.array(p['v'] if isinstance(p, dict) else p).reshape(-1, 3) * 1000
for key in ('right_denim_cuff', 'left_denim_cuff'):
    fa = g(json.load(open('/tmp/wp/seam/d_stand/dump_film.json'))[key]['position']); fb = g(json.load(open('/tmp/wp/seam/d_build/dump_film.json'))[key]['position'])
    pa = g(json.load(open('/tmp/wp/hemr/dump_film.json'))[key]['position']); pb = g(json.load(open('/tmp/wp/seam/dp_build/dump_film.json'))[key]['position'])
    df = np.linalg.norm(fb - fa, axis=1); dp = np.linalg.norm(pb - pa, axis=1); m = (df > 0.01) | (dp > 0.01)
    ax = int(np.abs(fb - fa)[m].sum(0).argmax()); sg = [np.corrcoef((fb - fa)[m, ax], (pb - pa)[m, 2])[0, 1]]
    print('%s: corners moved by file %d, on the page %d, both %d; farthest by file %.2f mm, on the page %.2f mm; the page\'s move less the file\'s, in size: %.2f to %.2f mm (median %.2f); the two moves run alike (r %.3f)' % (
        key, (df > 0.01).sum(), (dp > 0.01).sum(), ((df > 0.01) & (dp > 0.01)).sum(), df.max(), dp.max(), (dp - df)[m].min(), (dp - df)[m].max(), np.median((dp - df)[m]), sg[0]))
    k = np.round((np.arctan2(pa[:, 0], pa[:, 1]) / (2 * np.pi)) * 24 + 24).astype(int) % 24
    la = np.array([pa[k == b, 2].min() if (k == b).any() else np.nan for b in range(24)]); lb = np.array([pb[k == b, 2].min() if (k == b).any() else np.nan for b in range(24)])
    print('   the lip\'s place by the page\'s 24 bins round the arm (the least z of the page\'s corners in a bin, after its draw), mm: standing %.2f to %.2f, build %.2f to %.2f; a bin moves by %.2f to %.2f' % (np.nanmin(la), np.nanmax(la), np.nanmin(lb), np.nanmax(lb), np.nanmin(lb - la), np.nanmax(lb - la)))
