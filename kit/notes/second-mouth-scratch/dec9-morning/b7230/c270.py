#!/usr/bin/env python3
# c270.py <print limit> <label>  -- B7230 (ASK 2): F3's two boxes put by the check's own rule, counted again. No start.
#  It reads ONE file: the /tmp copy of the approved picture F3 that c258.py wrote (/tmp/a7191, sha 0fdc9fa0c9c6). The folder
#  references/approved is not opened at all. It prints counts and Lum, no px of the picture; it draws nothing, writes no picture.
#  THE CHECK'S RULE (tests/world.donnie.mouthpage.test.ts, lines 1015 to 1022, 1029 to 1040, 1065, 1069): the landmark is the point of
#  the lip loop (where the lips' skin ends at the mouth's opening) that lies furthest out to each side, set to the seat's px (x, y).
#  cx = round(x), cy = round(y). The picture's right: x cx-6 to cx+3; the picture's left: x cx-3 to cx+6; both y cy-1 to cy+4.
#  10 by 6 px, not scaled; at the seat the two points stand 150.0 px apart in x. Dark is Lum under 40.
#  ON F3 there is no point to set to px, so the landmark is found from px: the tip of the mouth's opening on each side = within the
#  lead's corner box, the outermost column that holds 2 or more px under a Lum T, at the mean row of those px. T is not the check's;
#  it is my way to find the opening, so the tool gives the count for T = 25, 40 and 60 side by side. F3's mouth is brought to 150.0 px
#  between the two tips. Every px under 40 in the box is counted (no part by px on a picture: an upper count).
#  It calls nothing MET; the limit is the lead's to rule on.
import sys, os, hashlib
from PIL import Image
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'
F = '/tmp/a7191/VR Poker - R4 F3 - 2400x1792.png'
out = []; P = out.append
def end(rc):
    open('%s/c270py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
    cut = [l[:560] for l in out]
    for l in cut[:lim]: print(l)
    print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim)); sys.exit(rc)
sha = hashlib.sha256(open(F, 'rb').read()).hexdigest()[:12]
P('c270.py: label %s. THE COPY %s: sha256 %s (as c258.py wrote it and the MANIFEST then said: %s). The folder references/approved not opened.' % (label, F, sha, sha == '0fdc9fa0c9c6'))
if sha != '0fdc9fa0c9c6': P('NOT READ: the copy is not as my print has it.'); end(2)
im = Image.open(F).convert('RGB'); W, H = im.size
def lum(px): return 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]
def grid(img):
    w, h = img.size; d = list(img.getdata())
    return [[lum(d[y * w + x]) for x in range(w)] for y in range(h)], w, h
G, _, _ = grid(im)
def tip(x0, x1, y0, y1, outer, T):
    cols = range(x0, x1) if outer < 0 else range(x1 - 1, x0 - 1, -1)
    for x in cols:
        ys = [y for y in range(y0, y1) if G[y][x] < T]
        if len(ys) >= 2: return float(x), sum(ys) / float(len(ys)), len(ys)
    return None
def rnd(v): return int(v + 0.5) if v >= 0 else -int(-v + 0.5)
P('THE CHECK\'S RULE: cx = round(x), cy = round(y) of the landmark\'s px; right box x cx-6 to cx+3, left box x cx-3 to cx+6, both y cy-1 to cy+4: 10 by 6 px; dark is Lum under 40. At the seat the landmarks stand 150.0 px apart.')
ways = []
for T in (25, 40, 60):
    tl = tip(1700, 1740, 480, 540, -1, T); tr = tip(1860, 1900, 470, 540, 1, T)
    if tl and tr: ways.append(('the opening\'s tip by px under Lum %d' % T, (tl[0], tl[1]), (tr[0], tr[1]), '%d and %d px in the tip\'s column' % (tl[2], tr[2])))
    else: P('T %d: no tip found in one of the lead\'s corner boxes: %s %s' % (T, tl, tr))
ways.append(('the middles of the lead\'s corner boxes (no landmark of the mouth)', (1720.0, 510.0), (1880.0, 505.0), 'none'))
X0, Y0, X1, Y1 = 1560, 380, 2040, 660
for nm_, L, R, said in ways:
    wd = R[0] - L[0]; s = 150.0 / wd
    cr = im.crop((X0, Y0, X1, Y1)); nw, nh = int(round((X1 - X0) * s)), int(round((Y1 - Y0) * s))
    Gs, w2, h2 = grid(cr.resize((nw, nh), Image.BOX if s < 1 else Image.BILINEAR))
    P('LANDMARK BY %s: on F3 at its own size left %.1f, %.1f, right %.1f, %.1f (%s); %.1f px apart; brought to 150.0 by the factor %.4f.' % (nm_, L[0], L[1], R[0], R[1], said, wd, s))
    res = []
    for side, pt in (('right', R), ('left', L)):
        cx = rnd((pt[0] - X0) * s); cy = rnd((pt[1] - Y0) * s)
        def box(dx, dy):
            xs = range(cx + dx - 6, cx + dx + 4) if side == 'right' else range(cx + dx - 3, cx + dx + 7)
            v = [Gs[y][x] for y in range(cy + dy - 1, cy + dy + 5) for x in xs]
            return sum(1 for a_ in v if a_ < 40), min(v), len(v)
        n0, m0, k0 = box(0, 0); al = sorted(box(dx, dy)[0] for dx in range(-3, 4) for dy in range(-3, 4))
        res.append(n0)
        P('   the %s box (landmark at px %d, %d of the brought cut): under Lum 40 %d of %d, darkest %.1f; the landmark moved by up to 3 px each way (49 places): least %d, middle %d, most %d; places that read 0: %d.' % (side, cx, cy, n0, k0, m0, al[0], al[24], al[-1], sum(1 for q in al if q == 0)))
    P('   SO BY THIS LANDMARK F3 reads right %d, left %d by the check\'s own box and dark rule. The seat\'s standing film reads 38 and 27; limit 0.' % (res[0], res[1]))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. The /tmp copy alone; no picture written, drawn, sent or attached. Nothing deleted. No test, no bar, no list changes. It calls nothing MET.')
end(0)
