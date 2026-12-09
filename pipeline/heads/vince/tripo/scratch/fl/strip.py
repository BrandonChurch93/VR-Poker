"""scratch: strip.py <work with lit/ and paint/>: the px of the skin before the line within 3 px of the opening, Lum 110 or more, by thirds of the opening."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
w = sys.argv[1]
for t in ('film', 'rough'):
    L = np.asarray(Image.open(f'{w}/lit/vince_{t}_cam_laugh.png').convert('RGB')).astype(float); M = np.asarray(Image.open(f'{w}/paint/vince_{t}_cam_laugh.png').convert('RGB')).astype(int)
    r, g, b = M[..., 0], M[..., 1], M[..., 2]; lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215)
    blue = (b - r > 16) & (b - g > 8); red = (r - g > 60) & (r - b > 60); green = (g - r > 40) & (g - b > 60); yellow = (r > 180) & (g > 160) & (b < 140); mag = (r - g > 60) & (b - g > 60); white = (r > 225) & (g > 205) & (b > 205); cyan = (g - r > 40) & (b - r > 40)
    inside = (blue | red | green | yellow | mag | white | cyan); box = np.zeros(inside.shape, bool); box[380:640, 470:810] = True; inside &= box
    lab, n = ndi.label(inside); sizes = ndi.sum(inside, lab, range(1, n + 1)); op = lab == (1 + int(np.argmax(sizes)))
    ys, xs = np.nonzero(op); x0, x1 = xs.min(), xs.max(); near = ndi.binary_dilation(op, iterations=3) & ~op & grey
    # the upper side of the opening: above the opening's middle line at its x
    mid = np.full(op.shape[1], -1.0)
    for x in range(x0, x1 + 1):
        yy = np.nonzero(op[:, x])[0]; mid[x] = (yy.min() + yy.max()) / 2
    Y, X = np.nonzero(near); upper = Y < mid[X]; lit = lum[Y, X] >= 110; third = np.clip(((X - x0) * 3) // (x1 - x0 + 1), 0, 2)
    print(t, 'opening px', int(op.sum()), 'x', int(x0), int(x1), '| skin within 3 px of it', len(Y), '| Lum 110 or more: upper side by thirds', [int((lit & upper & (third == k)).sum()) for k in range(3)], 'lower side by thirds', [int((lit & ~upper & (third == k)).sum()) for k in range(3)], '| of the upper side all', [int((upper & (third == k)).sum()) for k in range(3)])
