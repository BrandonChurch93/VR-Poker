"""right_corner_read.py: a read, px by px, of why the right corner gains px by the first mouth's builder's rule (R over 180 and R over G over 1.9)
on HIS two close stills (lead's B5504 (3)). Read from his pushed picture stills/mouth1/b5490_linedark.png (commit 11d5e53a), whose left cuts are
his still's cell x 50..669, y 90..419 at natural size, BEFORE above and AFTER below (his words on the picture). Not my stills, not my file."""
import numpy as np, collections
from PIL import Image
im = np.asarray(Image.open('/tmp/vh/corner/his/b5490_linedark.png').convert('RGB')).astype(float)
# the cuts' corners in the picture: his cyan box (cell x 150..329, y 150..299) stands at picture x 110..290, y 78..228 (before) and y 700..850 (after), read from the picture; so the cut's corner is x 10, y 18 and x 10, y 640
b = (18, 0, 10); a = (640, 0, 10); print('the cuts\' corners in the picture (x, y): before (10, 18), after (10, 640), by his cyan box')
Bc = im[b[0]:b[0] + 330, b[2]:b[2] + 620]; Ac = im[a[0]:a[0] + 330, a[2]:a[2] + 620]
rg = lambda v: v[..., 0] / np.maximum(v[..., 1], 1); rule = lambda v: (v[..., 0] > 180) & (rg(v) > 1.9)
def cell(v, x0, x1, y0, y1): return v[y0 - 90:y1 - 90 + 1, x0 - 50:x1 - 50 + 1]
for nm, bx in (('all the cut', (50, 669, 90, 419)), ('the left corner, cell x under 320', (50, 319, 90, 419)), ('the right corner, cell x 440 and over', (440, 669, 90, 419)), ('the line, cell x 336..399, y 268..278', (336, 399, 268, 278))):
    print('  check against his counts,', nm, ': before', int(rule(cell(Bc, *bx)).sum()), 'after', int(rule(cell(Ac, *bx)).sum()))
bx = (440, 669, 90, 419); p = cell(Bc, *bx); q = cell(Ac, *bx); rb = rule(p); ra = rule(q); new = ra & ~rb; ys, xs = np.nonzero(new)
print('THE RIGHT CORNER, px by px: new px by the rule', int(new.sum()), '| cell x %d..%d, y %d..%d' % (xs.min() + 440, xs.max() + 440, ys.min() + 90, ys.max() + 90))
P = p[new]; Q = q[new]
print('  before, on the new px: R over 180 on', int((P[:, 0] > 180).sum()), '| R over G over 1.9 on', int((rg(P) > 1.9).sum()), '| R middle %.0f, least %.0f, greatest %.0f | R over G middle %.2f, least %.2f, greatest %.2f | colour middle (%.0f,%.0f,%.0f)' % ((np.median(P[:, 0]), P[:, 0].min(), P[:, 0].max(), np.median(rg(P)), rg(P).min(), rg(P).max()) + tuple(np.median(P, 0))))
print('  after,  on the new px: R middle %.0f, least %.0f, greatest %.0f | R over G middle %.2f, least %.2f, greatest %.2f | colour middle (%.0f,%.0f,%.0f)' % ((np.median(Q[:, 0]), Q[:, 0].min(), Q[:, 0].max(), np.median(rg(Q)), rg(Q).min(), rg(Q).max()) + tuple(np.median(Q, 0))))
dR = Q[:, 0] - P[:, 0]; dG = Q[:, 1] - P[:, 1]; dB = Q[:, 2] - P[:, 2]
print('  the move on the new px: R middle %+.0f (least %+.0f, greatest %+.0f) | G middle %+.0f (least %+.0f, greatest %+.0f) | B middle %+.0f | px whose R fell %d, stayed %d, rose %d | px whose G fell %d | px darker in all three %d' % (np.median(dR), dR.min(), dR.max(), np.median(dG), dG.min(), dG.max(), np.median(dB), int((dR < 0).sum()), int((dR == 0).sum()), int((dR > 0).sum()), int((dG < 0).sum()), int(((dR <= 0) & (dG < 0) & (dB <= 0)).sum())))
print('  so, of the', int(new.sum()), 'new px: R was over 180 before and R over G at 1.9 or under on', int(((P[:, 0] > 180) & (rg(P) <= 1.9)).sum()), '(they come under the rule because G falls by more than R in share: R over G rises while R stays over 180); R was at 180 or under before on', int((P[:, 0] <= 180).sum()))
ch = (np.abs(p - q).max(2) > 1); print('  all px of the right corner part that move by more than one level:', int(ch.sum()), '| of them darker (luma) %d, lighter %d | R over G rose on %d, fell on %d | R over 180 before %d, after %d' % (int(((q - p)[ch] @ [0.2126, 0.7152, 0.0722] < 0).sum()), int(((q - p)[ch] @ [0.2126, 0.7152, 0.0722] > 0).sum()), int((rg(q)[ch] > rg(p)[ch]).sum()), int((rg(q)[ch] < rg(p)[ch]).sum()), int((p[ch][:, 0] > 180).sum()), int((q[ch][:, 0] > 180).sum())))
print('  the share by which each colour falls on the px that move there (after over before, middle): R %.3f, G %.3f, B %.3f' % tuple(np.median(q[ch] / np.maximum(p[ch], 1), 0)))
