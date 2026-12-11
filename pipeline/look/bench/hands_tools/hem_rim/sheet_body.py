# sheet_body.py: the two tiers' colour pictures alone (no light, no draw; the pictures copied out of the standing .glb files): the median
# luma of all px (8 bit, Rec. 709) by the script's v, u all round but the placket, and the cuff's body band over the sleeve's band.
# Bands by the stills' scale at frame 400 (1 W = 0.4145 v; the hem's seen edge taken at the first row's v 0.1708 plus 0.091 W):
#   body 0.06 to 0.18 W in = v 0.1339 to 0.1836; sleeve 0.06 to 0.18 W out = v 0.2334 to 0.2831.
import numpy as np
from PIL import Image
lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]; G = '/tmp/wp/hemr/glb/'; E = 0.1708 + 0.091 * 0.4145; res = {}
for tier, f in (('rough', 'rough/01_rough_sheet_colour.png'), ('film', 'film/01_denim_color.png')):
    im = np.asarray(Image.open(G + f).convert('RGB')).astype(float)
    if tier == 'film': yof = lambda v: (1 - v) * 1024; sub = im
    else: yof = lambda v: (0.9798 - 0.67 * v) * 768; sub = im[:, 768:1280]
    w = sub.shape[1]; keep = np.r_[int(0.02 * w):int(0.40 * w), int(0.60 * w):int(0.98 * w)]
    take = lambda va, vb: lum(sub[int(round(yof(max(va, vb)))):int(round(yof(min(va, vb)))) + 1][:, keep]).ravel()
    body = take(E - 0.18 * 0.4145, E - 0.06 * 0.4145); sl = take(E + 0.06 * 0.4145, E + 0.18 * 0.4145)
    res[tier] = (np.median(body), np.mean(body), np.median(sl), np.mean(sl))
    print('%-5s body: median %.1f, mean %.2f (%d px) | sleeve: median %.1f, mean %.2f (%d px) | body over sleeve: by medians %.3f, by means %.3f' % (tier, np.median(body), body.mean(), len(body), np.median(sl), sl.mean(), len(sl), np.median(body) / np.median(sl), body.mean() / sl.mean()))
    print('      by v, the mean luma: ' + ' '.join('%.2f:%.1f' % (v, take(v - 0.005, v + 0.005).mean()) for v in np.arange(0.11, 0.3001, 0.01)))
print('film less rough, body over sleeve: by medians %+.3f, by means %+.3f' % (res['film'][0] / res['film'][2] - res['rough'][0] / res['rough'][2], res['film'][1] / res['film'][3] - res['rough'][1] / res['rough'][3]))
