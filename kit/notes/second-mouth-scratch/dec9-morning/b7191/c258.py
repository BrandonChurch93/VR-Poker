# c258.py <print limit> <label> <mode: list | read> [name of the picture in references/approved]
# B7191 (4), no start: my check's own dark rule (Lum under 40, Lum = 0.2126 R + 0.7152 G + 0.0722 B) on a /tmp copy of the approved
# picture's laughing mouth, brought to my still's mouth width (150.0 px between the two corner points), both corner boxes of 10 by 6 px.
# The folder references/approved is opened for reading alone: names and sizes in list mode; ONE copy of ONE file to /tmp/a7191 in read mode.
# The copy is read by this tool and by no other. It prints counts and the darkest Lum, no px of the picture. It draws nothing, writes no picture.
import sys, os, hashlib, shutil
LIM = int(sys.argv[1]); LAB = sys.argv[2]; MODE = sys.argv[3]; NAME = sys.argv[4] if len(sys.argv) > 4 else ''
AP = '/home/user/workspace/vr-poker/references/approved'; TD = '/tmp/a7191'; D = '/tmp/l99'
out = []
def P(s): out.append(s)
def end(rc):
    full = D + '/c258py.%s.full.txt' % LAB
    open(full, 'w').write('\n'.join(out) + '\n')
    cut = [l[:420] for l in out]
    for l in cut[:LIM]: print(l)
    print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - LIM), len(cut), LIM))
    sys.exit(rc)
P('c258.py: label %s, mode %s. B7191 (4), no start. It is a read and calls nothing MET. The bar is the lead\'s to rule on; no limit is moved by it.' % (LAB, MODE))
names = sorted(os.listdir(AP))
if MODE == 'list':
    P('THE FOLDER references/approved: %d names (opened for reading alone; no file of it opened): %s' % (len(names), '; '.join('%s %d B' % (n, os.stat(AP + '/' + n).st_size) for n in names)))
    end(0)
if NAME not in names:
    P('NOT READ: the name %r is not in the folder.' % NAME); end(2)
try:
    from PIL import Image
except Exception as e:
    P('NOT READ: no PIL on this machine (%s). Nothing copied.' % e); end(3)
os.makedirs(TD, exist_ok=True)
dst = TD + '/' + NAME
if not os.path.exists(dst):
    shutil.copyfile(AP + '/' + NAME, dst)
    P('THE COPY: %s written, %d B.' % (dst, os.stat(dst).st_size))
else:
    P('THE COPY: %s stood already, %d B; not written again.' % (dst, os.stat(dst).st_size))
sha = hashlib.sha256(open(dst, 'rb').read()).hexdigest()
man = {}
for l in open(AP + '/MANIFEST.sha256').read().splitlines():
    p = l.split(None, 1)
    if len(p) == 2: man[p[1].strip().lstrip('*').lstrip('./')] = p[0]
P('THE COPY\'S sha256 %s; the MANIFEST\'s line for that name %s; the same: %s' % (sha[:12], (man.get(NAME) or 'NONE')[:12], man.get(NAME) == sha))
im = Image.open(dst).convert('RGB'); W, H = im.size
P('THE PICTURE: %d by %d px (the lead names 2400 by 1792).' % (W, H))
def lum(px): return 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]
def grid(img):
    w, h = img.size; d = list(img.getdata())
    return [[lum(d[y * w + x]) for x in range(w)] for y in range(h)], w, h
G, _, _ = grid(im)
def cnt(x0, x1, y0, y1):
    v = [G[y][x] for y in range(y0, y1) for x in range(x0, x1)]
    return len(v), sum(1 for a in v if a < 40), sum(1 for a in v if a < 25), sum(1 for a in v if a < 12), min(v)
a = cnt(1660, 1940, 440, 600); b = cnt(1700, 1740, 480, 540); c = cnt(1860, 1900, 470, 540)
P('THE LEAD\'S COUNT REPEATED on the copy at its own size (x from, to one short of; the lead\'s numbers in brackets):')
P('   the mouth box x 1660 to 1940, y 440 to 600: %d px [44,800]; under 40: %d [3,122]; under 25: %d [1,212]; under 12: %d [68]' % a[:4])
P('   the picture\'s left corner x 1700 to 1740, y 480 to 540: %d px [2,400]; under 40: %d [319]; under 25: %d [155]; darkest %.1f [10.6]' % (b[0], b[1], b[2], b[4]))
P('   the picture\'s right corner x 1860 to 1900, y 470 to 540: %d px [2,800]; under 40: %d [290]; under 25: %d [121]; darkest %.1f [8.2]' % (c[0], c[1], c[2], c[4]))
def tip(x0, x1, y0, y1, outer):
    cols = range(x0, x1) if outer < 0 else range(x1 - 1, x0 - 1, -1)
    for x in cols:
        ys = [y for y in range(y0, y1) if G[y][x] < 25]
        if len(ys) >= 2: return float(x), sum(ys) / float(len(ys)), len(ys)
    return None
tl = tip(1700, 1740, 480, 540, -1); tr = tip(1860, 1900, 470, 540, 1)
P('THE CORNERS, two ways. Way A, my rule: in each of the lead\'s corner boxes the outermost column that holds 2 or more px under 25, at the mean row of those px: left %s, right %s. Way B: the middles of the lead\'s two corner boxes: left 1720.0, 510.0; right 1880.0, 505.0.' % (tl and '%.1f, %.1f (%d px)' % tl, tr and '%.1f, %.1f (%d px)' % tr))
ways = []
if tl and tr: ways.append(('A', (tl[0], tl[1]), (tr[0], tr[1])))
ways.append(('B', (1720.0, 510.0), (1880.0, 505.0)))
P('MY STILL: corner points at px 762.1, 545.9 and 912.1, 540.5, 150.0 px apart. The check\'s boxes: right x 906 to 915, y 540 to 545; left x 759 to 768, y 545 to 550: 10 by 6 px, 3 columns outward of the corner\'s column and 6 inward, the corner\'s row and 5 below. On my still the check counts the dark px of the mouth\'s piece alone: 38 right, 27 left. On the approved picture there is no part by px, so every px of the box is counted: an upper count.')
for nm_, L, R in ways:
    wd = R[0] - L[0]; s = 150.0 / wd
    X0, Y0, X1, Y1 = 1560, 380, 2040, 660
    cr = im.crop((X0, Y0, X1, Y1)); nw, nh = int(round((X1 - X0) * s)), int(round((Y1 - Y0) * s))
    flt = Image.BOX if s < 1 else Image.BILINEAR
    Gs, w2, h2 = grid(cr.resize((nw, nh), flt))
    P('WAY %s: mouth width on the approved picture %.1f px; brought to 150.0 by the factor %.4f (%s); the cut x %d to %d, y %d to %d becomes %d by %d px.' % (nm_, wd, s, 'area mean' if s < 1 else 'bilinear', X0, X1, Y0, Y1, nw, nh))
    for side, pt in (('right', R), ('left', L)):
        cx = (pt[0] - X0) * s; cy = (pt[1] - Y0) * s
        def box(dx, dy):
            xc = int(round(cx)) + dx; yc = int(cy) + dy
            xs = range(xc - 6, xc + 4) if side == 'right' else range(xc - 3, xc + 7)
            v = [Gs[y][x] for y in range(yc, yc + 6) for x in xs]
            return sum(1 for a_ in v if a_ < 40), min(v), len(v)
        n0, m0, k0 = box(0, 0)
        al = sorted(box(dx, dy)[0] for dx in range(-3, 4) for dy in range(-3, 4))
        P('   the %s corner at %.1f, %.1f of the brought cut: dark px in the box %d of %d (darkest %.1f); with the corner moved by up to 3 px each way (49 places): least %d, middle %d, most %d; places that read 0: %d of 49. Beside my still\'s %d.' % (side, cx, cy, n0, k0, m0, al[0], al[24], al[-1], sum(1 for q in al if q == 0), 38 if side == 'right' else 27))
        bx = 10.0 / s; by = 6.0 / s
        x0 = int(round(pt[0] - 6 / s)) if side == 'right' else int(round(pt[0] - 3 / s)); y0 = int(pt[1])
        v = [G[y][x] for y in range(y0, y0 + int(round(by))) for x in range(x0, x0 + int(round(bx)))]
        P('      the same box at the picture\'s own size (%d by %d px from x %d, y %d): under 40 %d of %d, that is %.1f of 60.' % (int(round(bx)), int(round(by)), x0, y0, sum(1 for a_ in v if a_ < 40), len(v), 60.0 * sum(1 for a_ in v if a_ < 40) / len(v)))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. One copy under /tmp/a7191; the folder references/approved opened for reading alone; no picture written, drawn, sent or attached. Nothing deleted. No test, no bar, no list changes. It calls nothing MET.')
end(0)
