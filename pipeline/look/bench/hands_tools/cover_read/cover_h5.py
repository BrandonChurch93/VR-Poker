# cover_h5.py: the cover's measure on a /tmp copy of H5 (made again, never pushed), by the test's words: the cards' pixels of the fan the
# left hand holds up, their convex hull (THE OUTLINE), the skin inside it (THE COVER); then WHERE in the outline's box the skin lies, by
# quarters and by thirds, to set beside the model's print (t_cover_parts.txt). The control is the whole: the test's words say 0.104.
# The cards' pixels: pale and unsaturated (the most of r, g, b at V_CARD or more, saturation S_CARD or less), the one piece joined to a
# point on the front card, after thin bridges are cut (eroded by BRIDGE px, the piece taken, grown back inside the pale mask).
# The skin: hue HUE_LO to HUE_HI degrees, saturation S_LO to S_HI, the most of r, g, b at V_SKIN or more, the one piece joined to a point
# on the thumb. Each limit is tried at three values to say how far the whole moves with it.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import ConvexHull
from matplotlib.path import Path
X0, Y0, X1, Y1 = 480, 820, 1120, 1460
im = np.asarray(Image.open('/tmp/appr/H5.png').convert('RGB'), dtype=float)[Y0:Y1, X0:X1]
mx, mn = im.max(2), im.min(2); sat = (mx - mn) / np.maximum(mx, 1)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
CARD_SEED, THUMB_SEED = (380, 450), (360, 220)        # row, column in the crop: the front card's blank; the thumb's middle
def measure(V_CARD=170, S_CARD=0.18, BRIDGE=3, HUE=(8, 34), S=(0.18, 0.70), V_SKIN=70, out=None):
    pale = (mx >= V_CARD) & (sat <= S_CARD)
    core = ndi.binary_erosion(pale, iterations=BRIDGE); lab, _ = ndi.label(core, structure=np.ones((3, 3)))
    if lab[CARD_SEED] == 0: return None
    piece = ndi.binary_dilation(lab == lab[CARD_SEED], iterations=BRIDGE + 1) & pale
    ys, xs = np.nonzero(piece); pts = np.stack([xs, ys], 1); hull = ConvexHull(pts); poly = pts[hull.vertices]
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]
    inside = Path(poly).contains_points(np.stack([xx.ravel() + 0.0, yy.ravel() + 0.0], 1), radius=0.5).reshape(mx.shape) | piece
    skin = (hue >= HUE[0]) & (hue <= HUE[1]) & (sat >= S[0]) & (sat <= S[1]) & (mx >= V_SKIN) & ~piece
    lab2, _ = ndi.label(skin, structure=np.ones((3, 3)))
    if lab2[THUMB_SEED] == 0: return None
    hand = (lab2 == lab2[THUMB_SEED]); cov = hand & inside
    x_lo, x_hi, y_lo, y_hi = xs.min(), xs.max(), ys.min(), ys.max()
    res = dict(share=cov.sum() / inside.sum(), inHull=int(inside.sum()), hand=int(cov.sum()), white=int(piece.sum()), box=(x_lo, x_hi, y_lo, y_hi), other_skin=int((skin & inside & ~hand).sum()))
    cy, cx = np.nonzero(cov); u = (cx - x_lo) / (x_hi - x_lo); v = (cy - y_lo) / (y_hi - y_lo); res['at'] = (u.mean(), v.mean())
    res['quarters'] = [[float(((u < 0.5) == (i == 0))[(v < 0.5) == (j == 0)].sum()) / inside.sum() for i in (0, 1)] for j in (0, 1)]   # [upper, lower][left, right], share of the outline
    res['thirds_x'] = [float(((u >= a) & (u < a + 1 / 3 + 1e-9)).sum()) / inside.sum() for a in (0, 1 / 3, 2 / 3)]
    res['thirds_y'] = [float(((v >= a) & (v < a + 1 / 3 + 1e-9)).sum()) / inside.sum() for a in (0, 1 / 3, 2 / 3)]
    if out:
        o = im.copy() * 0.45; o[piece] = [255, 255, 255]; o[inside & ~piece & ~cov] = o[inside & ~piece & ~cov] + [0, 60, 90]; o[cov] = [255, 60, 60]; o[hand & ~inside] = [120, 40, 40]
        Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(out)
    return res
base = measure(out='/tmp/wp/thr2/h5c/h5_cover_mask.png')
print('H5, the fan in the left hand, crop x %d to %d, y %d to %d of the copy' % (X0, X1, Y0, Y1))
print('as set: the cover %.3f (%d of %d px; the cards\' px %d; skin-coloured px inside the outline not joined to the hand: %d); the outline\'s box %d by %d px' % (base['share'], base['hand'], base['inHull'], base['white'], base['other_skin'], base['box'][1] - base['box'][0], base['box'][3] - base['box'][2]))
print('   where the skin lies in the outline\'s box (0 left and top, 1 right and bottom): its middle at %.2f across, %.2f down' % base['at'])
print('   by quarters, share of the outline: upper left %.4f, upper right %.4f, lower left %.4f, lower right %.4f' % (base['quarters'][0][0], base['quarters'][0][1], base['quarters'][1][0], base['quarters'][1][1]))
print('   by thirds across (left to right): %.4f %.4f %.4f; by thirds down (top to bottom): %.4f %.4f %.4f' % (*base['thirds_x'], *base['thirds_y']))
print('how far the whole moves with each limit:')
for name, kws in (('the cards\' least light 150, 170, 190', [dict(V_CARD=v) for v in (150, 170, 190)]), ('the cards\' most saturation 0.12, 0.18, 0.25', [dict(S_CARD=v) for v in (0.12, 0.18, 0.25)]),
                  ('the bridge cut 2, 3, 5 px', [dict(BRIDGE=v) for v in (2, 3, 5)]), ('the skin\'s hue 5 to 30, 8 to 34, 10 to 40', [dict(HUE=v) for v in ((5, 30), (8, 34), (10, 40))]),
                  ('the skin\'s saturation from 0.12, 0.18, 0.25', [dict(S=(v, 0.70)) for v in (0.12, 0.18, 0.25)]), ('the skin\'s least light 50, 70, 100', [dict(V_SKIN=v) for v in (50, 70, 100)])):
    rs = [measure(**k) for k in kws]
    print('   %s: ' % name + '; '.join('none' if x is None else '%.3f (outline %d px)' % (x['share'], x['inHull']) for x in rs))
