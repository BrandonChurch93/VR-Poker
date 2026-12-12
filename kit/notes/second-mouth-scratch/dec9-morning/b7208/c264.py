#!/usr/bin/env python3
# c264.py <print limit> <label>  -- B7208 (4): ONE unmarked cut, the mouth's two corners at 8 times, the standing film beside the
#  third copy beside the fourth copy. No start. It reads my kept answers alone (c218p.film.json, c236p.second.json, <label>.second.json),
#  each the page as it stands at the hold on the film tier. The answers keep Lum by px and no colour, so the cut is GREY: each px is
#  drawn as its Lum (0 to 255), 8 by 8, nothing smoothed. No marks, no words, no lines, no gaps in the picture.
#  Lay: three columns left to right, the standing film, the third copy, the fourth copy; top row the picture's left corner
#  (point 1705), bottom row the picture's right corner (point 2342). Each field is 40 by 30 px of the still about the corner's px.
#  It writes /tmp/l99/c264.<label>.cut.png and its print. Donnie's head as it stands today and two throwaway copies of it; no older head.
import sys, json, hashlib
from PIL import Image
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; S = 8; WX, WY = 40, 30
fs = [('the standing film', D + '/c218p.film.json'), ('the third copy', D + '/c236p.second.json'), ('the fourth copy', '%s/%s.second.json' % (D, label))]
out = []; P = out.append
J = [json.load(open(f))['hold']['c218']['patches'] for _, f in fs]
small = Image.new('L', (3 * WX, 2 * WY)); ok = True; said = []
for row, n in ((0, 1), (1, 0)):
    geo = set((p[n]['X0'], p[n]['X1'], p[n]['Y0'], p[n]['Y1'], p[n]['cx'], p[n]['cy']) for p in J)
    if len(geo) != 1: ok = False; P('the three answers do not share the patch %d: NOT DRAWN. %s' % (n, sorted(geo))); continue
    X0, X1, Y0, Y1, cx, cy = list(geo)[0]; w = X1 - X0 + 1; ax, ay = cx - WX // 2, cy - WY // 2
    if ax < X0 or ax + WX - 1 > X1 or ay < Y0 or ay + WY - 1 > Y1: ok = False; P('the field leaves the patch %d: NOT DRAWN.' % n); continue
    said.append('%s row: x %d to %d, y %d to %d of the still (the corner\'s px at %d, %d)' % ('top' if row == 0 else 'bottom', ax, ax + WX - 1, ay, ay + WY - 1, cx, cy))
    for col in range(3):
        L = J[col][n]['L']
        for y in range(WY):
            for x in range(WX):
                v = L[(ay + y - Y0) * w + (ax + x - X0)] / 10.0
                small.putpixel((col * WX + x, row * WY + y), max(0, min(255, int(round(v)))))
if ok:
    big = small.resize((3 * WX * S, 2 * WY * S), Image.NEAREST); f = '%s/c264.%s.cut.png' % (D, label); big.save(f)
    P('c264.py: THE CUT %s: %d by %d px, grey, %d times, sha256 %s. No marks, no words.' % (f, big.size[0], big.size[1], S, hashlib.sha256(open(f, 'rb').read()).hexdigest()[:12]))
    P('THE LAY: three columns of %d px left to right: the standing film, the third copy, the fourth copy. %s. Top row the picture\'s left corner, bottom row the picture\'s right corner.' % (WX * S, '; '.join(said)))
    P('GREY because my answers keep Lum by px and no colour; each px of the still is one block of %d by %d, its grey the px\'s Lum.' % (S, S))
P('It is a picture of Donnie\'s head as it stands today and of two throwaway copies of it. It says nothing of a look and calls nothing MET.')
open('%s/c264py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
cut = [l[:520] for l in out]
for l in cut[:lim]: print(l)
print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim))
