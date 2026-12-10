# explore_mesh.py: per ring of the right cuff's mesh (one v of its map), where it lies along the arm (mm), how wide it is, and what the
# colour picture reads on that ring (median luma of 255 at the ring's own corners, v read down and v read up). A read by file, no draw.
import json, sys, numpy as np
from PIL import Image
def ring(tier, key, pic):
    d = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); m = d[key]
    P = np.array(m['position']['v']).reshape(-1, 3); U = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    im = np.asarray(Image.open(pic).convert('RGB')).astype(float); H, W = im.shape[:2]
    lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
    ax = int(np.argmax(P[s].max(0) - P[s].min(0))); o = [i for i in range(3) if i != ax]
    print(tier, key, 'corners', int(s.sum()), 'picture', W, 'x', H, 'axis', ax, 'u', U[s][:, 0].min().round(4), U[s][:, 0].max().round(4), 'v', U[s][:, 1].min().round(4), U[s][:, 1].max().round(4))
    for v in np.unique(U[s][:, 1].round(4)):
        q = s & (np.abs(U[:, 1] - v) < 0.00006)
        if q.sum() < 20: continue
        xs = np.clip((U[q][:, 0] * W).astype(int), 0, W - 1)
        dn = np.median(lum[np.clip(int(v * H), 0, H - 1), xs]); up = np.median(lum[np.clip(int((1 - v) * H), 0, H - 1), xs])
        w = [P[q][:, i].max() - P[q][:, i].min() for i in o]
        print('  v %.4f n %3d along %7.1f..%7.1f mm; across %.1f x %.1f mm; row down %4d luma %.0f; row up %4d luma %.0f' % (v, q.sum(), 1000 * P[q][:, ax].min(), 1000 * P[q][:, ax].max(), 1000 * w[0], 1000 * w[1], int(v * H), dn, int((1 - v) * H), up))
ring('rough', 'right_hand', '/tmp/wp/hemr/c/null/rough_sheet_colour.png')
ring('film', 'right_denim_cuff', '/tmp/wp/hemr/c/null/denim_color.png')
