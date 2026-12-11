# SCRATCH q2ends.py (B6148 (2)): each end of bcbbbe7c's film and of the tip's film by the five colour rules and both means of q1bar.py, beside the copy's
# number by the same rule, like against like. From stills I hold; no draw, no make, no file written but the print.
# The stills: the cells of my own sheet s96 (m458), fetched as one file from sheets/mouth_builder_second at 3086f94e6 to /tmp/l99/s96.png (sha256 checked against
#   its record). Cells are 320 x 218 px at 1 time, the cut 642,443 to 962,661 of a 1600 x 900 still from the SEAT'S eye at 26.3 degrees; two cells a row,
#   6 px between cells and between rows. Row 1 the laugh's peak: left the tip's (film db9ba1f1), right bcbbbe7c's (film 1b847a62). Row 3 the hold: left
#   bcbbbe7c's, right the tip's. The cell of bcbbbe7c's is checked px for px against the still I hold (/tmp/l16/str/base_film_<pose>_seat26.3.png).
# The copy: /tmp/don/f3copy.png at the cut 1640,440 to 1960,658, as q1bar.py.
# The rules (q1bar.py's head): P the page's own colour rule; C60, C95; X reader x2's; Z reader z2's. On the copy C60, C95, X and Z are joined inside the
#   window x 60 to 259, y 45 to 89 round px 155,66, as q1bar.py. A built still's mouth stands elsewhere in its cut, so there the window is the same size,
#   set about rule P's piece as the copy's window stands about the copy's P piece (by the pieces' middles), and the piece taken is the joined piece that
#   holds the most px of P's piece. On the copy that choice is checked to give q1bar's own piece (printed: same or NOT).
# Read: a sixth of the row's columns at each end over its middle third, mean Lum 0.2126 R + 0.7152 G + 0.0722 B; "whole" over every px from a column's top
#   to its end, "tooth" over the rule's own px alone.
import hashlib, json, numpy as np
from PIL import Image
from scipy import ndimage
S = '/tmp/l99/s96.png'; rec = json.load(open('/tmp/l99/s96.record.json'))
sh = hashlib.sha256(open(S, 'rb').read()).hexdigest(); print('the sheet:', S, 'sha256', sh[:16], 'the record says', rec['sha256'][:16], 'SAME' if sh == rec['sha256'] else 'NOT THE SAME')
sheet = np.asarray(Image.open(S).convert('RGB')).astype(float)
def cell(row, colm): return sheet[(row - 1) * 224:(row - 1) * 224 + 218, colm * 326:colm * 326 + 320]
def still(p): return np.asarray(Image.open(p).convert('RGB').crop((642, 443, 962, 661))).astype(float)
copy = np.asarray(Image.open('/tmp/don/f3copy.png').convert('RGB').crop((1640, 440, 1960, 658))).astype(float)
def lum(im): return 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
def rule_px(im):
    R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = lum(im)
    mx = im.max(axis=2); mn = im.min(axis=2); d = np.maximum(mx - mn, 1e-9)
    hue = np.where(mx == R, (((G - B) / d) % 6 + 6) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    return dict(P=(mx > 0) & (hue >= 17) & (hue <= 45) & ((mx - mn) / np.maximum(mx, 1) < 0.47) & (0.299 * R + 0.587 * G + 0.114 * B >= 90),
                C60=(L > 60) & (G > 0.70 * R), C95=(L > 95) & (G > 0.70 * R), X=((R - G) / np.maximum(R, 1) < 0.235) & (L > 50), Z=(G / np.maximum(R, 1) >= 0.72) & (L >= 50))
def page_piece(t):
    H, W = t.shape; lab, n = ndimage.label(t); best, bn = 0, 0
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k)
        if xs.min() > 0 and ys.min() > 0 and xs.max() < W - 1 and ys.max() < H - 1 and ys.max() - ys.min() + 1 < 0.3 * H and len(xs) > bn: best, bn = k, len(xs)
    return lab == best if best else None
def mid(m): ys, xs = np.nonzero(m); return (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
cP = page_piece(rule_px(copy)['P']); cmx, cmy = mid(cP); OFF = (60 - cmx, 45 - cmy)   # the copy's window about its P piece's middle
def pieces(im, is_copy):
    r = rule_px(im); P = page_piece(r['P']); out = {'P': P}
    if P is None: return out
    mx, my = mid(P); x0, y0 = (60, 45) if is_copy else (mx + OFF[0], my + OFF[1])
    for nm in ('C60', 'C95', 'X', 'Z'):
        m = np.zeros_like(P); m[max(0, y0):y0 + 45, max(0, x0):x0 + 200] = True; lab, n = ndimage.label(r[nm] & m)
        if not n: out[nm] = None; continue
        best = 1 + int(np.argmax([(P & (lab == k)).sum() for k in range(1, n + 1)])); out[nm] = lab == best
        if is_copy: print('   the copy, rule %s: the piece that holds the most of P is the piece round px 155,66: %s' % (nm, 'same' if lab[66, 155] == best else 'NOT'))
    return out
def read(name, im, is_copy=False):
    L = lum(im); res = {}
    for nm, t in pieces(im, is_copy).items():
        if t is None: res[nm] = None; continue
        cols = []
        for x in range(t.shape[1]):
            ys = np.nonzero(t[:, x])[0]
            if len(ys): cols.append((x, ys[0], ys[-1]))
        n = len(cols); sixth = round(n / 6); third = round(n / 3)
        def band(a, b, whole):
            s = 0.0; c = 0
            for x, y0, y1 in cols[a:b]:
                v = L[y0:y1 + 1, x] if whole else L[y0:y1 + 1, x][t[y0:y1 + 1, x]]
                s += v.sum(); c += len(v)
            return s / max(1, c)
        o = []
        for whole in (True, False):
            l, r, m = band(0, sixth, whole), band(n - sixth, n, whole), band(third, n - third, whole); o += [l / m, r / m, l, r, m]
        res[nm] = (n, cols[0][0], cols[-1][0], o)
    return res
print('THE COPY'); C = read('the copy', copy, True)
for pose, row, cb, ct, path in (("THE LAUGH'S PEAK", 1, 1, 0, '/tmp/l16/str/base_film_laugh_seat26.3.png'), ('THE HOLD', 3, 0, 1, '/tmp/l16/str/base_film_hold_seat26.3.png')):
    b, t, own = cell(row, cb), cell(row, ct), still(path)
    print("%s, close from the seat's eye (sheet row %d). bcbbbe7c's cell against the still I hold: %d px of 69760 differ." % (pose, row, int((np.abs(b - own).max(axis=2) > 0).sum())))
    B, T = read("bcbbbe7c's", b), read("the tip's", t)
    for end, i in (("THE PICTURE'S RIGHT END", 1), ("THE PICTURE'S LEFT END", 0)):
        print('   %s, the end band over the middle third (whole | tooth): the copy; bcbbbe7c\'s film; the tip\'s film' % end)
        for nm in ('P', 'C60', 'C95', 'X', 'Z'):
            f = lambda R: 'no piece' if R[nm] is None else '%.3f | %.3f' % (R[nm][3][i], R[nm][3][5 + i])
            print('      %-4s %s;   %s;   %s' % (nm, f(C), f(B), f(T)))
    for lab, R in (('the copy', C), ("bcbbbe7c's", B), ("the tip's", T)):
        print('   %s: %s' % (lab, '; '.join('%s %d columns, x %d to %d, Lum left %.1f right %.1f middle %.1f' % (nm, v[0], v[1], v[2], v[3][2], v[3][3], v[3][4]) for nm, v in R.items() if v is not None)))
print("the page's own outline, from his face's front (the page's logs, not these stills): bcbbbe7c's 0.827 left and 0.701 right; the tip's 0.908 and 0.869. The old bars 0.84 and 0.72.")
