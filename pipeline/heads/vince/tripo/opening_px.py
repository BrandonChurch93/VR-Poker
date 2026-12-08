"""opening_px.py <work folder of lip_crest_lit.sh> [<out json>]
The mouth's opening on the laugh's still, in px of the 1280 by 720 still at 13.3 degrees (lead's B2969 (2)(a): no share may
deepen it). By the painted still alone: a px of the opening is one that is not the skin before the lips' line (not the
paint's grey). Depth: the greatest count of such px in one column, rows 410 to 640, over the columns 560 to 690 (the strip
over the upper row; the stick stands right of it). Width: from the leftmost to the rightmost px of the box 430-790 by
410-640 that shows the skin behind the line, a tooth of the upper row or one of the lower."""
import sys, json, numpy as np
from PIL import Image
work = sys.argv[1]; out = {}
for t in ('film', 'rough'):
    M = np.asarray(Image.open('%s/paint/vince_%s_cam_laugh.png' % (work, t)).convert('RGB')).astype(int); r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); green = (g - r > 40) & (g - b > 60); red = (r - g > 110) & (r - b > 110); grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215)
    col = (~grey[410:640, 560:690]).sum(0); m = (tint | green | red)[410:640, 430:790]; xs = np.nonzero(m.any(0))[0]
    out[t] = {'depthPx': int(col.max()), 'atColumn': int(560 + col.argmax()), 'widthPx': int(xs.max() - xs.min() + 1) if len(xs) else 0, 'depthOnWidth': round(float(col.max()) / max(1, int(xs.max() - xs.min() + 1)), 4) if len(xs) else None}
    print('opening_px', t, out[t])
if len(sys.argv) > 2: json.dump({'what': __doc__.split('\n', 1)[1].strip().replace('\n', ' '), 'rows': out}, open(sys.argv[2], 'w'), indent=1)
