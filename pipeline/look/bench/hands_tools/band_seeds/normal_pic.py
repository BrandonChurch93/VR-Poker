# normal_pic.py: by file read, no draw. What the sleeve's normal picture carries on each tier, from the pictures built outside Blender
# from the builder's source as it stands (tex.py; whether they are the page's own to the px was not checked for the normal pictures).
# Each px's normal = 2 rgb / 255 - 1; its tilt = the angle off straight out. Smoothed (Gaussian, wrapped) at a share of the sleeve's
# way round, the tilt's rms says how much lies in forms that wide or wider. The sleeve's square: rough u 0.575 to 0.975, v 0.3125 to
# 0.9792 of the sheet (cell_seen.py's control); film the whole tile.
import numpy as np
from PIL import Image
from scipy import ndimage
for tier, f in (('rough', '/tmp/wp/thr2/pic_g1.0/rough_sheet_normal.png'), ('film', '/tmp/wp/thr2/picf_g1.0/denim_normal.png')):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); H, Wd = a.shape[:2]
    if tier == 'rough': a = a[int(round((1 - 0.9791667) * H)):int(round((1 - 0.3125) * H)), int(round(0.575 * Wd)):int(round(0.975 * Wd))]
    n = a / 127.5 - 1.0; n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6); w = a.shape[1]
    out = []
    for share in (0, 0.005, 0.01, 0.02, 0.05):
        if share: m = np.dstack([ndimage.gaussian_filter(n[..., i], share * w, mode='wrap') for i in range(3)])
        else: m = n
        tx = np.degrees(np.arctan2(m[..., 0], m[..., 2])); ty = np.degrees(np.arctan2(m[..., 1], m[..., 2]))
        out.append('%s: %.2f round, %.2f along' % ('as it lies' if not share else 'smoothed at %.3f of the way round' % share, tx.std(), ty.std()))
    print('%s: the sleeve\'s normal picture %d by %d px | tilt in degrees rms | %s' % (tier, a.shape[1], a.shape[0], ' | '.join(out)))
