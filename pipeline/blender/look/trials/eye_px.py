"""The eye of a rest still in pixels: the iris, the white under and over it, the upper lid's edge line, the inner corner.
   A work file (head_builder_twelve).
   python3 pipeline/blender/look/trials/eye_px.py <stills folder> <tag,tag,...> [view=front] [row=R]
   Stills: <stills folder>/<tag>/<row>_<view>.png made with --views=player,front --height=0.40 --size=860 (2.15 px a mm).
   His left eye (the picture's right), read in the box (440,200)-(560,290) round the pupil's middle. A pixel is called
     pupil  when its light (the mean of r, g, b; 0 to 255) is under 60,
     iris   when it is brown: r under 150, r over b by 25 or more, and not pupil,
     white  when r, g and b are all over 150 and r is no more than 40 over b.
   iris     : its width in px (the widest row) and that over the opening's width (the widest run of iris, pupil and white).
   under    : in the pupil's middle column, the white pixels between the iris's lowest pixel and the lower lid; over: the same above.
   edge     : in a column 22 px to the outer side of the pupil's middle (over the white), the 8 px up from the white's top:
              the darkest light, the skin's light 16 px up, and how many of the 8 px are under 90 (the upper lid's edge line, its thickness).
   corner   : the darkest light in the 14 x 14 px round the opening's nose-side end, and the px there under 90.
   It says nothing about how an eye looks."""
import sys
import numpy as np
from PIL import Image
st, tags = sys.argv[1], sys.argv[2].split(',')
view = sys.argv[3] if len(sys.argv) > 3 else 'front'; row = sys.argv[4] if len(sys.argv) > 4 else 'R'
print('view %s, row %s | iris px, share of the opening | opening w x h px | white under / over the iris px | edge: darkest, skin, px under 90 | corner: darkest, px under 90' % (view, row))
for t in tags:
    a = np.asarray(Image.open('%s/%s/%s_%s.png' % (st, t, row, view)).convert('RGB')).astype(float)[200:290, 440:560]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = a.mean(2)
    py, px = np.where(L < 45); cy, cx = int(round(np.median(py))), int(round(np.median(px)))      # the pupil's middle
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; near = (np.abs(yy - cy) < 24) & (np.abs(xx - cx) < 62)
    pupil = (L < 60) & (np.hypot(yy - cy, xx - cx) < 14)
    iris = (r < 150) & (r - b >= 25) & (g < 115) & ~pupil & (np.hypot(yy - cy, xx - cx) < 30)
    white = (r > 150) & (g > 150) & (b > 150) & (r - b <= 40) & near
    ball = iris | pupil | white
    def run(mask, i0, step):        # how far a run of true goes from i0
        i = i0
        while 0 <= i + step < len(mask) and mask[i + step]: i += step
        return i
    ip = iris | pupil
    iw = run(ip[cy], cx, 1) - run(ip[cy], cx, -1) + 1
    anyc = ball.sum(0) >= 2
    cols = [run(anyc, cx, -1), run(anyc, cx, 1)]
    top, bot = run(ball[:, cx], cy, -1), run(ball[:, cx], cy, 1)
    ow, oh = cols[1] - cols[0] + 1, bot - top + 1
    ib = [run(ip[:, cx], cy, -1), run(ip[:, cx], cy, 1)]
    under, over = bot - ib[1], ib[0] - top
    ex = cx + 22                                             # a column over the white, 22 px (10 mm) to the outer side of the pupil
    et = run(ball[:, ex], cy, -1)                            # the white's top there
    seg = L[et - 7:et + 1, ex]; skin = L[et - 16, ex]
    x0 = cols[0]; yc = int(np.where(ball[:, x0])[0].mean())
    box = L[max(yc - 7, 0):yc + 7, max(x0 - 7, 0):x0 + 7]
    print('  %-4s | %3d px, %.2f | %3d x %2d | %d / %d | %3.0f, %3.0f, %d px | %3.0f, %d px' % (t, iw, iw / ow, ow, oh, under, over, seg.min(), skin, int((seg < 90).sum()), box.min(), int((box < 90).sum())))
