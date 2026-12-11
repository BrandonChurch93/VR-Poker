# thread_sheet.py: the cuff's colour picture alone (no light, no draw), read by the bars' measure on the bands of thread_band.py.
# Pictures: copied out of the .glb files of the standing commit (glb_pics.py), never pushed.
#   film : 01_denim_color.png, 1024 x 1024, the script's v = 1 - y / 1024
#   rough: 01_rough_sheet_colour.png, the denim's part x 768..1279; y = (0.9798 - 0.67 v) * 768 (by the rings' v in the mesh, as lip_mm.py)
# The script's rows (build_hands.py): the twin rows at v 0.1708 (the hem's side, "first") and 0.1451 ("second"); the hem's crown at v 0.188.
# From the stills at frame 400 the right cuff's rows lie 0.062 W apart, so 1 W = 0.4145 v there. Bands in v:
#   box   : 0.031 W on the hem's side of the first row to 0.070 W past the second
#   tight : 0.020 W either side of the two rows
# u: all round but the placket (u 0.40 to 0.60 left out).
# Printed: T1 by the picture alone for each band; the tight band's cloth over the box's; and the cloth's luma by v in steps (the median of
# the px that are not thread: red less blue under the band's 90 in 100), over the cloth's at v 0.120 to 0.130.
import numpy as np, colorsys
from PIL import Image
lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
R1, R2, VW = 0.1708, 0.1451, (0.1708 - 0.1451) / 0.062
G = '/tmp/wp/hemr/glb/'
for tier, f in (('rough', 'rough/01_rough_sheet_colour.png'), ('film', 'film/01_denim_color.png')):
    im = np.asarray(Image.open(G + f).convert('RGB')).astype(float)
    if tier == 'film': yof = lambda v: (1 - v) * 1024; sub = im
    else: yof = lambda v: (0.9798 - 0.67 * v) * 768; sub = im[:, 768:1280]
    w = sub.shape[1]; keep = np.r_[int(0.02 * w):int(0.40 * w), int(0.60 * w):int(0.98 * w)]
    def take(v_hem, v_wrist):   # the px between two v (v_hem the greater)
        return sub[int(round(yof(v_hem))):int(round(yof(v_wrist))) + 1][:, keep].reshape(-1, 3)
    def t1(p):
        q = p[:, 0] - p[:, 2]; t = np.median(p[q >= np.quantile(q, 0.97)], 0); c = np.median(p, 0); return lum(t) / lum(c), lum(t), lum(c)
    box = take(R1 + 0.031 * VW, R2 - 0.070 * VW); tight = take(R1 + 0.020 * VW, R2 - 0.020 * VW); tb, tt = t1(box), t1(tight)
    print(f"{tier}: rows at y {yof(R1):.1f} and {yof(R2):.1f}; box v {R2 - 0.070 * VW:.4f} to {R1 + 0.031 * VW:.4f} ({len(box)} px): T1 {tb[0]:.3f}, thread {tb[1]:.1f}, cloth {tb[2]:.1f}; "
          f"tight v {R2 - 0.020 * VW:.4f} to {R1 + 0.020 * VW:.4f}: T1 {tt[0]:.3f}, thread {tt[1]:.1f}, cloth {tt[2]:.1f}; the tight band's cloth over the box's {tt[2] / tb[2]:.3f}, its thread over the box's {tt[1] / tb[1]:.3f}")
    ref = take(0.130, 0.120); q = ref[:, 0] - ref[:, 2]; cref = lum(np.median(ref[q < np.quantile(q, 0.90)], 0)); out = []
    for v in np.arange(0.112, 0.1901, 0.004):
        p = take(v + 0.002, v - 0.002); q = p[:, 0] - p[:, 2]; c = lum(np.median(p[q < np.quantile(q, 0.90)], 0)); out.append('%.3f:%.3f' % (v, c / cref))
    print('   the cloth by v over the cloth at v 0.120 to 0.130 (luma %.1f): %s' % (cref, ' '.join(out)))
