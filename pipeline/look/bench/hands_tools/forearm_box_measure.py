import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/look/bench/hands_tools')
import weave_measure as Wm
# python3 forearm_box_measure.py REF "FILE|name" ... : from the seat, film or rough at 2720x1530: in a box on each forearm clear of the seam and the outline,
# the clumps (sd of luma between blurs of 2 and 6 px over the wider), the mottle (sd of luma between blurs of 2.5 and 15 px over the wider) and dark spots (joined px 0.05 under, 20 to 700 px), and the
# weave's fine and coarse numbers in weave_measure.py's two boxes
ref = np.asarray(Image.open(sys.argv[1]).convert('RGB'), dtype=float); H, W = ref.shape[:2]
r, g, b = ref[..., 0], ref[..., 1], ref[..., 2]; cloth = (b > r * 1.12) & (b > g) & (b > 25); y0 = int(0.80 * H)
B = {'L': (0.24, 0.46, (170, 330, 245, 304), (0.331, 0.941, 0.382, 0.997)), 'R': (0.54, 0.76, (290, 460, 250, 304), (0.625, 0.948, 0.676, 0.997))}
for a in sys.argv[2:]:
    f, name = a.split('|'); im = np.asarray(Image.open(f).convert('RGB')); L = im.astype(float) @ [0.2126, 0.7152, 0.0722]; o = []
    for s, (fx0, fx1, (bx0, bx1, by0, by1), wb) in B.items():
        x0, x1 = int(fx0 * W), int(fx1 * W); m0 = ndi.binary_opening(cloth[y0:H, x0:x1], iterations=2); lab, n = ndi.label(m0)
        if n > 1: m0 = lab == (1 + int(np.argmax(ndi.sum(m0, lab, range(1, n + 1)))))
        m0 = ndi.binary_fill_holes(m0); m = ndi.binary_erosion(m0, iterations=10); c = L[y0:H, x0:x1]; w = m0.astype(float)
        bl = lambda sg: ndi.gaussian_filter(c * w, sg) / np.maximum(ndi.gaussian_filter(w, sg), 1e-6)
        hi = bl(15.0); band = (bl(2.5) - hi) / np.maximum(hi, 1.0); mid = bl(6.0); clump = (bl(2.0) - mid) / np.maximum(mid, 1.0); box = np.zeros_like(m); box[by0:by1, bx0:bx1] = True; mb = m & box
        lab, n = ndi.label((band < -0.05) & mb); sz = ndi.sum(lab > 0, lab, range(1, n + 1)) if n else []
        bx = im[int(wb[1] * H):int(wb[3] * H), int(wb[0] * W):int(wb[2] * W)]; wv = Wm.weave(bx, 230)
        o.append('%s clump %.4f mottle %.3f spots %d lum %.1f | weave fine %.3f coarse %.3f' % (s, clump[mb].std(), band[mb].std(), sum(1 for z in sz if 20 <= z <= 700), np.median(c[mb]), wv['fine'], wv['coarse']))
    print('%-8s' % name, ' ; '.join(o))
