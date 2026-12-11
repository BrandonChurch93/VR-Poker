# B6216 (2): a read in memory, no draw, no page, no file changed. How far the light file's skin grade for Donnie is let through at the
# rest place of the skin that stands in the lip's top band, the lip's box (rows 7 and 8, the peak's picture) and row 15's two corner
# boxes (the hold's picture). The formula is the light file's own, read and not changed (src/world/lights.ts at bcbbbe7c, lines 157 to
# 168 and 1445 to 1462): open = smoothstep(0.75, 1.15, |(rest - centre) / radii|); the whole mask = open x smoothstep(0.14, 0.26, Lum
# of the paint) x smoothstep(0.03, 0.09, red - blue of the paint). The paint is reckoned as pipeline/mouth/paint_tone.py reckons it.
#   python3 gradeopen.py <head.glb> <the film log>
# HOW A PX IS GIVEN ITS SKIN, a model said in the words: the head's triangles near the mouth are sampled finer than a px, posed by the
# test's own shapes, seen flat from the front (no perspective), and laid on the picture by the two lip corners the hold's own lines
# print (scale, roll and place); the nearest sample of a px bin and those within 0.6 mm behind it count as seen.
import io, re, sys
import numpy as np
from PIL import Image
sys.path.insert(0, '/tmp/l99/pm')
import glbio

CENTRE, RADII = np.array([0.0, -0.084, 0.010]), np.array([0.036, 0.012, 0.018])
PEAK = dict(jawOpen=0.6, mouthSmileLeft=1.0, mouthSmileRight=1.0, cheekSquintLeft=0.75, cheekSquintRight=0.75, mouthLowerDownLeft=1.0, mouthLowerDownRight=1.0, mouthUpperUpLeft=0.25, mouthUpperUpRight=0.25, browOuterUpLeft=0.34, browOuterUpRight=0.38, browInnerUp=0.36)
HOLD = dict(jawOpen=0.6, mouthSmileLeft=0.75, mouthSmileRight=0.75, cheekSquintLeft=0.5, cheekSquintRight=0.5, mouthLowerDownLeft=0.4, mouthLowerDownRight=0.4, mouthUpperUpLeft=0.22, mouthUpperUpRight=0.22, browOuterUpLeft=0.34, browOuterUpRight=0.38, browInnerUp=0.36)
WL = np.array([0.2126, 0.7152, 0.0722])


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


log = open(sys.argv[2]).read()
g, b = glbio.load(sys.argv[1]); D = glbio.read_draw(g, b, 'head'); A = D['attrs']
P = A['POSITION'].astype(np.float64); part = np.round(A['_PART'][:, 0]).astype(int); idx = D['idx']
mat = g['materials'][D['prim']['material']]; pbr = mat['pbrMetallicRoughness']
al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g['textures'][pbr['baseColorTexture']['index']]['source']))).convert('RGB')).astype(float) / 255
lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4); TH, TW = lin.shape[:2]
factor = np.array((pbr.get('baseColorFactor') or [1, 1, 1, 1])[:3], float)


def posed(shapes):
    Q = P.copy()
    for name, w in shapes.items():
        Q += w * D['targets'][D['names'].index(name)]
    return Q


# the lip loop's two end points, by the test's own rule (lines 1013 to 1022): skin points that share their place with a point of the piece
keys = [tuple(np.round(p * 1e5).astype(int)) for p in P]
pieceAt = {k for k, q in zip(keys, part) if q > 0}
loop = np.array([i for i in range(len(P)) if part[i] == 0 and keys[i] in pieceAt])
ia, ib = loop[np.argmin(P[loop, 0])], loop[np.argmax(P[loop, 0])]
m = re.findall(r"the corner at the picture's (right|left): loop point (\d+) at px ([\d.]+), ([\d.]+), box x (\d+) to (\d+), y (\d+) to (\d+); px by the parts' picture: ([^;]+);", log)
said = {s: (int(p), float(x), float(y), int(x0), int(x1), int(y0), int(y1), by) for s, p, x, y, x0, x1, y0, y1, by in m}
print('CHECK 1: the loop holds %d points; its ends by the test\'s rule are points %d (least x) and %d (most x); the log prints %d (left) and %d (right)' % (len(loop), ia, ib, said['left'][0], said['right'][0]))
if (ia, ib) != (said['left'][0], said['right'][0]):
    raise SystemExit('check 1 fails: nothing below is said')

# samples of the head's triangles near the mouth
near = (np.abs(P[:, 0]) < 0.07) & (P[:, 1] > -0.15) & (P[:, 1] < -0.03)
tris = idx[near[idx].any(axis=1)]
QH, QP = posed(HOLD), posed(PEAK)
w = lambda Q, i: complex(Q[i, 0], -Q[i, 1])
a = (complex(said['right'][1], said['right'][2]) - complex(said['left'][1], said['left'][2])) / (w(QH, ib) - w(QH, ia))
bH = complex(said['left'][1], said['left'][2]) - a * w(QH, ia)
S = abs(a)
print('THE LAYING, from the hold\'s two corners: %.1f px to a metre (%.3f px to a mm), roll %.2f degrees' % (S, S / 1000, np.degrees(np.angle(a))))

N = 1 + np.ceil(np.linalg.norm(P[tris[:, 1]] - P[tris[:, 0]], axis=1).clip(np.linalg.norm(P[tris[:, 2]] - P[tris[:, 0]], axis=1)) * S / 0.3).astype(int)
bary, tri_of = [], []
for t, n in enumerate(N):
    n = int(min(max(n, 2), 60))
    i, j = np.meshgrid(np.arange(n + 1), np.arange(n + 1)); ok = i + j <= n
    u, v = i[ok] / n, j[ok] / n
    bary.append(np.stack([1 - u - v, u, v], axis=1)); tri_of.append(np.full(len(u), t))
bary = np.concatenate(bary); tri_of = np.concatenate(tri_of); T3 = tris[tri_of]
mix = lambda X: (X[T3] * bary[:, :, None]).sum(axis=1)
rest, hold3, peak3, uv = mix(P), mix(QH), mix(QP), mix(A['TEXCOORD_0'].astype(np.float64))
skin = (part[T3] == 0).all(axis=1)
col = mix(A['COLOR_0'][:, :3].astype(np.float64))
paint = lin[np.clip((uv[:, 1] * TH).astype(int), 0, TH - 1), np.clip((uv[:, 0] * TW).astype(int), 0, TW - 1)] * col * factor
opn = ss(0.75, 1.15, np.linalg.norm((rest - CENTRE) / RADII, axis=1))
pm = ss(0.14, 0.26, paint @ WL) * ss(0.03, 0.09, paint[:, 0] - paint[:, 2])
print('samples: %d on %d triangles of the head near the mouth; skin %d' % (len(rest), len(tris), int(skin.sum())))


def seen(q3, bb):
    px = a * (q3[:, 0] - 1j * q3[:, 1]) + bb
    X, Y = np.floor(px.real).astype(int), np.floor(px.imag).astype(int)
    key = X * 4096 + Y
    order = np.argsort(key, kind='stable'); ks = key[order]; z = q3[order, 2]
    starts = np.r_[0, np.flatnonzero(np.diff(ks)) + 1]
    zmax = np.maximum.reduceat(z, starts); top = np.repeat(zmax, np.diff(np.r_[starts, len(ks)]))
    vis = np.zeros(len(key), bool); vis[order] = z >= top - 0.0006
    return X, Y, vis, px


def tell(name, sel):
    n = int(sel.sum())
    if not n:
        print('  %s: no skin sample seen' % name); return
    o = opn[sel]
    print('  %s: %d skin samples seen; shut (0) %d, part open %d, whole open (1) %d; mean open %.3f (least %.3f, most %.3f); the paint\'s share of the mask, mean %.3f; the whole mask, mean %.3f'
          % (name, n, int((o <= 0).sum()), int(((o > 0) & (o < 1)).sum()), int((o >= 1).sum()), o.mean(), o.min(), o.max(), pm[sel].mean(), (o * pm[sel]).mean()))


def top_class(X, Y, vis, x0, x1, y0, y1):
    sk = hol = none = 0
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            s = vis & (X == x) & (Y == y)
            if not s.any():
                none += 1
            elif skin[s].mean() >= 0.5:
                sk += 1
            else:
                hol += 1
    return sk, hol, none


# the hold's picture: row 15's corner boxes
X, Y, vis, _ = seen(hold3, bH)
print('THE HOLD (row 15), the picture of the seat\'s eye:')
for side in ('right', 'left'):
    _, _, _, x0, x1, y0, y1, by = said[side]
    sk, hol, none = top_class(X, Y, vis, x0, x1, y0, y1)
    print('  CHECK 2, the %s box x %d to %d, y %d to %d: my laying gives skin on top at %d px, the piece at %d, nothing of the head at %d; the log\'s parts\' picture: %s' % (side, x0, x1, y0, y1, sk, hol, none, by))
    tell('the %s corner box' % side, vis & skin & (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1))

# the peak's picture: the band and the box
o0, o1 = [int(v) for v in re.search(r"\(the opening x (\d+) to (\d+), ", log).groups()]
ltop = int(re.search(r"the lip's top at y (\d+)", log).group(1))
bx = [int(v) for v in re.search(r"film lip's fall on [^:]+: the top band x (\d+) to (\d+), y (\d+) to (\d+) at a mean Lum of [\d.]+ over the box x (\d+) to (\d+), y (\d+) to (\d+)", log).groups()]
X0, Y0 = 642, 443
midx = X0 + (o0 + o1) / 2 + 0.5
wide = abs(a * (w(QP, ib) - w(QP, ia)))
print('THE PEAK (rows 7 and 8), the picture of his face\'s front:')
print('  CHECK 3: the lip corners at the peak stand %.1f px apart by my laying; the log\'s opening is %d px wide' % (wide, o1 - o0 + 1))
yline = np.median(P[loop[np.abs(P[loop, 0]) < 0.006], 1])
lower = skin & (rest[:, 1] < yline)
bP = complex(midx - (a * (w(QP, ia) + w(QP, ib)) / 2).real, 0)
X, Y, vis, px = seen(peak3, bP)
midc = vis & lower & (np.abs(px.real - midx) <= 3.5)
crest = px.imag[midc].min()
bP = complex(bP.real, Y0 + ltop - crest)
X, Y, vis, px = seen(peak3, bP)
print('  laid by: the middle of the two corners at x %.1f; the lower lip\'s highest seen skin in the 7 middle columns at y %d (the log\'s lip\'s top, y %d of the box)' % (midx, Y0 + ltop, ltop))
sk, hol, none = top_class(X, Y, vis, int(midx) - 3, int(midx) + 3, Y0 + ltop, Y0 + ltop + 57)
print('  CHECK 4, the 7 middle columns from the lip\'s top down 58 rows (406 px): my laying gives skin on top at %d px, the piece at %d, nothing at %d; the log\'s parts\' picture: all 406 skin' % (sk, hol, none))
inb = lambda x0, x1, y0, y1: vis & skin & (X >= X0 + x0) & (X <= X0 + x1) & (Y >= Y0 + y0) & (Y <= Y0 + y1)
tell('the lip\'s top band (x %d to %d, y %d to %d of the box)' % tuple(bx[:4]), inb(*bx[:4]))
tell('the lip\'s box (x %d to %d, y %d to %d of the box)' % tuple(bx[4:]), inb(*bx[4:]))
print('  row by row in the band\'s columns (y of the box: skin samples seen, mean open, mean whole mask, mean rest y in mm, mean rest z in mm):')
for y in range(ltop - 2, ltop + 28):
    s = inb(bx[0], bx[1], y, y)
    if s.any():
        print('   y %d: %d, %.3f, %.3f, %.1f, %.1f' % (y, int(s.sum()), opn[s].mean(), (opn[s] * pm[s]).mean(), 1000 * rest[s, 1].mean(), 1000 * rest[s, 2].mean()))
    else:
        print('   y %d: no skin sample seen' % y)
