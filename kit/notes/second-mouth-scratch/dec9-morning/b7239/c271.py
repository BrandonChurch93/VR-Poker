#!/usr/bin/env python3
# c271.py <print limit> <label>  -- B7239 (ASK 1): F3's two tips found with the search widened, at Lum 25, 40 and 60. No start.
#  It reads ONE file: the /tmp copy of the approved picture F3 that c258.py wrote (/tmp/a7191, sha 0fdc9fa0c9c6). The folder
#  references/approved is not opened at all. It prints counts and Lum, no px of the picture; it draws nothing, writes no picture.
#  THE SEARCH, not bound by the lead's corner boxes: it begins on each side at the column c270.py found at Lum 25 inside the lead's
#  box (left x 1725, right x 1869: the opening's dark band) and walks outward column by column. A column goes on with the band if it
#  holds 2 or more px under T in runs of rows that touch the last column's rows widened by 2 px up and down. The tip at T is the last
#  such column, at the mean row of its px. The walk may run to the picture's edge; where it ends is printed with how far it ran,
#  how many rows the band holds at the tip and at its tallest, so that a band that runs on into a shade of the face is seen as such.
#  THE BOX is the check's own (tests/world.donnie.mouthpage.test.ts line 1065): cx = round(x), cy = round(y); right x cx-6 to cx+3,
#  left x cx-3 to cx+6, both y cy-1 to cy+4; F3's mouth brought to 150.0 px between the two tips. Every px under Lum 40 in the box
#  is counted (no part by px on a picture: an upper count). It calls nothing MET; the limit is the lead's to rule on.
import sys, hashlib
from PIL import Image
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'
F = '/tmp/a7191/VR Poker - R4 F3 - 2400x1792.png'
out = []; P = out.append
def end(rc):
    open('%s/c271py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
    cut = [l[:600] for l in out]
    for l in cut[:lim]: print(l)
    print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim)); sys.exit(rc)
sha = hashlib.sha256(open(F, 'rb').read()).hexdigest()[:12]
P('c271.py: label %s. THE COPY %s: sha256 %s (as my print has it: %s). The folder references/approved not opened.' % (label, F, sha, sha == '0fdc9fa0c9c6'))
if sha != '0fdc9fa0c9c6': P('NOT READ: the copy is not as my print has it.'); end(2)
im = Image.open(F).convert('RGB'); W, H = im.size
def lum(px): return 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]
def grid(img):
    w, h = img.size; d = list(img.getdata())
    return [[lum(d[y * w + x]) for x in range(w)] for y in range(h)], w, h
G, _, _ = grid(im)
def rnd(v): return int(v + 0.5)
def runs(x, T, lo, hi):
    """rows of column x under T, in runs of rows, that touch rows lo-2 to hi+2"""
    lo2, hi2 = max(0, lo - 2), min(H - 1, hi + 2); got = []
    y = lo2
    while y <= hi2:
        if G[y][x] < T:
            a = y
            while a - 1 >= 0 and G[a - 1][x] < T: a -= 1
            b = y
            while b + 1 < H and G[b + 1][x] < T: b += 1
            got.extend(range(a, b + 1)); y = b + 1
        else: y += 1
    return sorted(set(got))
def walk(x0, step, T, seed_lo, seed_hi):
    rows = runs(x0, T, seed_lo, seed_hi)
    if len(rows) < 2: return None
    x = x0; tall = len(rows); n = 0
    while 0 <= x + step < W:
        nx = runs(x + step, T, rows[0], rows[-1])
        if len(nx) < 2: break
        x += step; rows = nx; n += 1; tall = max(tall, len(rows))
    return float(x), sum(rows) / float(len(rows)), len(rows), n, tall, (x == 0 or x == W - 1)
P('THE CHECK\'S BOX: cx = round(x), cy = round(y) of the landmark; right x cx-6 to cx+3, left x cx-3 to cx+6, both y cy-1 to cy+4: 10 by 6 px; dark is Lum under 40; 150.0 px between the landmarks at the seat. The seat\'s standing film reads 38 right and 27 left; the third and fourth copy 30 and 27.')
X0, Y0, X1, Y1 = 1360, 300, 2240, 760
for T in (25, 40, 60):
    tl = walk(1725, -1, T, 505, 506); tr = walk(1869, 1, T, 496, 497)
    if not tl or not tr: P('T %d: the walk has no start on one side: left %s right %s' % (T, tl, tr)); continue
    P('TIP AT LUM %d: left at x %.0f, y %.1f (%d px in its column; %d columns outward of x 1725; the band\'s tallest column %d px; on the picture\'s edge: %s). Right at x %.0f, y %.1f (%d px; %d columns outward of x 1869; tallest %d px; on the edge: %s).' % (
        T, tl[0], tl[1], tl[2], tl[3], tl[4], tl[5], tr[0], tr[1], tr[2], tr[3], tr[4], tr[5]))
    wd = tr[0] - tl[0]; s = 150.0 / wd
    if tl[0] < X0 + 30 or tr[0] > X1 - 30: P('   the tips lie outside my cut of the picture (x %d to %d): the band ran on; NOT COUNTED at this Lum.' % (X0, X1)); continue
    cr = im.crop((X0, Y0, X1, Y1)); nw, nh = int(round((X1 - X0) * s)), int(round((Y1 - Y0) * s))
    Gs, w2, h2 = grid(cr.resize((nw, nh), Image.BOX if s < 1 else Image.BILINEAR)); res = []
    for side, pt in (('right', tr), ('left', tl)):
        cx = rnd((pt[0] - X0) * s); cy = rnd((pt[1] - Y0) * s)
        def box(dx, dy):
            xs = range(cx + dx - 6, cx + dx + 4) if side == 'right' else range(cx + dx - 3, cx + dx + 7)
            v = [Gs[y][x] for y in range(cy + dy - 1, cy + dy + 5) for x in xs]
            return sum(1 for a_ in v if a_ < 40), min(v), len(v)
        n0, m0, k0 = box(0, 0); al = sorted(box(dx, dy)[0] for dx in range(-3, 4) for dy in range(-3, 4)); res.append(n0)
        P('   the %s box: under Lum 40 %d of %d, darkest %.1f; the landmark moved by up to 3 px each way (49 places): least %d, middle %d, most %d; places that read 0: %d.' % (side, n0, k0, m0, al[0], al[24], al[-1], sum(1 for q in al if q == 0)))
    P('   SO AT LUM %d: the tips %.1f px apart on F3, brought to 150.0 by the factor %.4f; F3 reads right %d, left %d in the check\'s own box.' % (T, wd, s, res[0], res[1]))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. The /tmp copy alone; no picture written, drawn, sent or attached. Nothing deleted. No test, no bar, no list changes. It calls nothing MET.')
end(0)
