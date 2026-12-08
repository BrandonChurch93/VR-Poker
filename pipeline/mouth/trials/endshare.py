#!/usr/bin/env python3
"""endshare.py: B3145 (6): what fills the picture-right end of the opening (the last 20 % of its width), the copy of F2 against our stills on b29's view (inside the box x 420 to 800, y 400 to 620):
the end's px as a share of the opening, and in it teeth, tongue and red, dark; the upper row's last column against the opening's corner as a share of the width."""
import sys, numpy as np
from PIL import Image, ImageDraw
w = np.array([.299, .587, .114])
exec(open('/tmp/mi/f2open.py').read().split("def row")[0].split("import sys, numpy as np\nfrom PIL import Image, ImageDraw\n")[1])
def say(n, op, teeth, red, dark, L, A):
    xs = np.nonzero(op.any(0))[0]; x0, x1 = xs[0], xs[-1]; W = x1 - x0 + 1; cut = x1 - 0.2 * W; X = np.arange(op.shape[1])[None, :] > cut; e = op & X
    tx = np.nonzero(teeth.any(0))[0]; d = e & dark
    print(f"END {n}: opening {int(op.sum())} px, width {W}; its last fifth {int(e.sum())} px ({100*e.sum()/op.sum():.0f} % of the opening): teeth {100*(e&teeth).sum()/max(e.sum(),1):.0f} %, red {100*(e&red).sum()/max(e.sum(),1):.0f} %, dark {100*d.sum()/max(e.sum(),1):.0f} %"
          + (f" (median {', '.join(str(int(v)) for v in np.median(A[d],0))}, Lum {np.median(L[d]):.0f})" if d.any() else "") + f"; teeth end {100*(x1-tx[-1])/W:.0f} % of the width short of the corner")
    if n != 'copy F2' and d.any():  # B3214 (3)'s row: the end's red share no more than 8 % (the copy 3 %) and its dark's median Lum within 10 of the copy's 26; the widths are this builder's own
        r_, l_ = 100 * (e & red).sum() / max(e.sum(), 1), float(np.median(L[d])); print(f"ENDROW {n}: red {r_:.0f} % (copy 3 %, at most 8), dark Lum {l_:.0f} (copy 26, within 10): {'GREEN' if r_ <= 8 and abs(l_ - 26) <= 10 else 'RED'}")
say('copy F2', op & ~pick, teeth, tongue, dark, L, A)
import os
KN = os.environ.get('ENDKINDS', 'base85,VT28,VT33,VT34').split(',')
for n, mk in [(k, 'base85mask' if k == 'base85' else os.environ.get('ENDMASK', 'VT28mask')) for k in KN]:  # ENDMASK: the mask's folder for kinds of another shape; a kind's folder may be a link to vl4.sh's stills
    for t in ('rough', 'film'):
        A2 = np.asarray(Image.open(f'/tmp/mouth-proof/vb29/{n}/vince_{t}_cam_laugh.png').convert('RGB'), float); M = np.asarray(Image.open(f'/tmp/mouth-proof/vb29/{mk}/vince_{t}_cam_laugh.png').convert('RGB'), int)
        def is_(c): return np.abs(M - np.array(c)).sum(-1) < 40
        up, lo, to, gu, ho = is_((255, 15, 19)), is_((156, 221, 86)), is_((242, 219, 102)), is_((246, 31, 228)), is_((239, 219, 219))
        op2 = up | lo | to | gu | ho; bx = np.zeros(op2.shape, bool); bx[400:620, 420:800] = True; op2 &= bx; up &= bx; lo &= bx; L2 = A2 @ w; ins = op2 & ~up & ~lo; red = ins & (A2[..., 0] > 90); dk = ins & ~red
        say(f'{n} {t}', op2, up | lo, red, dk, L2, A2)
