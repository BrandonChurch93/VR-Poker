#!/usr/bin/env python3
"""scratch print (lead's B4060 (b)): whose px the flat black patch at the mouth's right corner is, at the laugh's still.
   python3 corner_dark_parts.py <work of lip_crest_lit.sh (lit/, paint/)> [x0,x1,y0,y1 of the still, 640,720,400,500] [lumUnder 15]
Both readers of sheet m279 name a hole of flat black between the last upper tooth and the corner in every cell (in the
sheet's close cells x 253 to 308, y 84 to 164: the still's x 653 to 708, y 414 to 494). Each px of the box that is under
the Lum on the lit still is given to what the paint (lip_crest_paint.py: one flat colour a part, unlit) shows at the
same px: the head's skin before the line (grey), the skin behind the lips (blue), the lip loop (orange), skin seen from
behind (cyan), or a part of the mouth's piece by the file's own part numbers (1 upper teeth red, 2 lower teeth green,
3 tongue yellow, 4 gums magenta, 5 the mouth's inside white), or the room. Also: the dark px' own Lum (mean, greatest),
the Lum of the grey skin px in the 12 columns right of the patch at its rows, and the same count on all px of the
inside's part in the box (how dark the inside is where it is seen at all). Prints for film and rough. Writes nothing."""
import sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
work = sys.argv[1]; x0, x1, y0, y1 = [int(v) for v in (sys.argv[2] if len(sys.argv) > 2 else "640,720,400,500").split(",")]; lumU = float(sys.argv[3]) if len(sys.argv) > 3 else 15.0
PAL = (("the head's skin before the line (grey)", (128, 128, 128)), ("upper teeth (part 1, red)", (255, 0, 0)), ("lower teeth (part 2, green)", (0, 255, 0)), ("tongue (part 3, yellow)", (255, 255, 0)), ("gums (part 4, magenta)", (255, 0, 255)),
       ("the mouth's inside (part 5, white)", (255, 255, 255)), ("the lip loop (orange)", (255, 128, 0)), ("the skin behind the lips (blue)", (0, 0, 255)), ("skin seen from behind (cyan)", (0, 255, 255)), ("the room", (92, 61, 43)))
for tier in ("film", "rough"):
    lit = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float); pa = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)
    lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]; L = lum[y0:y1, x0:x1]; p = pa[y0:y1, x0:x1]; kind = np.full(L.shape, len(PAL))
    for k, (_, c) in enumerate(PAL): kind[(abs(p[..., 0] - c[0]) < 40) & (abs(p[..., 1] - c[1]) < 40) & (abs(p[..., 2] - c[2]) < 40) & (kind == len(PAL))] = k
    d = L < lumU; ys, xs = np.nonzero(d)
    print("%s, box x %d to %d, y %d to %d of the still: %d px under Lum %g; they stand in x %d to %d, y %d to %d; their Lum mean %.1f, greatest %.1f" % (tier, x0, x1, y0, y1, int(d.sum()), lumU, xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0, L[d].mean(), L[d].max()))
    for k in sorted(range(len(PAL) + 1), key=lambda k: -int((d & (kind == k)).sum())):
        n = int((d & (kind == k)).sum())
        if n: print("   %-42s %5d px (%.3f)" % (PAL[k][0] if k < len(PAL) else "a mix at an edge of two colours", n, n / d.sum()))
    ins = kind == 5; print("   all px of the mouth's inside in the box: %d; Lum mean %.1f, median %.1f; under Lum %g: %d (%.3f)" % (int(ins.sum()), L[ins].mean(), np.median(L[ins]), lumU, int((ins & d).sum()), (ins & d).sum() / max(ins.sum(), 1)))
    rows = np.unique(ys); right = lum[y0 + rows.min():y0 + rows.max() + 1, x0 + xs.max() + 1:x0 + xs.max() + 13]; gr = (kind[rows.min():rows.max() + 1, xs.max() + 1:xs.max() + 13] == 0) if xs.max() + 13 <= L.shape[1] else None
    if gr is not None and gr.any(): print("   the grey skin in the 12 columns right of the patch, at its rows: %d px, Lum mean %.1f; the dark px' mean over it %.3f" % (int(gr.sum()), right[gr].mean(), L[d].mean() / right[gr].mean()))
