#!/usr/bin/env python3
"""rest_slit_px.py <out json> <work of pair n> <work of the trial, or -> [--tier film] [--size 1280x720] [--views seat1,seat6,cam]
                   [--cam fromX,fromY,fromZ,aimX,aimY,aimZ,fov] [--middle x,y,z] [--world 16 numbers] [--paints P,Q]

The reader of rest_lips_close.bars.txt A3 (L1: the inside alone, a part of the mouth or nothing, between the lips at
rest). It reads <work>/paintP/vince_<tier>_<view>_rest.png (lip_crest_paint.py's paint) and
<work>/paintQ/vince_<tier>_<view>_rest.png (rest_inside_paint.py's paint), a view, and writes nothing but its first word.
  the flat grey: the most common colour of the whole still. The head's skin: the largest 4-joined piece of px within 3
  a channel of it. The head's own px: that piece stands in the px's row to its left and right and in its column above
  and below (outline_px.py's own() at a048b5cd, copied here word for word: outline_px.py runs its own main on import).
  the colours of the parts and of the blue: outline_px.py's masks() tests, copied word for word.
  THE LIPS' BOX: the lips' middle (a point of the room, metres) laid into the view by the camera's own numbers, 55 mm
  to each side, 15 mm above and below, in whole px (rounded outward). Not typed after a look at a still.
  STRICT: an own px in the box of a part's colour with the flat grey (within 3 a channel) above it AND below it in its
  column within N px, N = the px that hold 3 mm in the view (ceil). Read on P and on Q. Beside it on P: the same with
  the blue counted too, and the blue alone.
  SHARE: on Q, an own px in the box that stands off the flat grey by more than 3 on at least one channel, with the flat
  grey above it and below it in its column within N px. By which way it stands off: the palette colour (upper row red,
  lower row green, tongue yellow, gums magenta, lining white, blue, darker = black) whose line from the grey lies
  nearest the px's own (cosine at least 0.8), else other.
  Beside, with no bar: all own px in the box off the grey and of a part's colour without the above-and-below test; the
  px that differ between pair n's still and the trial's (whole still and box: count, box, greatest channel
  difference).
  THE LAYING: the blue's own px on P inside and outside the box (if blue stands on own px within three boxes' reach
  and none of it inside the box, the laying is wrong and nothing is read), and, with --world, the two eyeballs' middles
  laid by the same camera: a still whose px there are the flat grey is not laid as the tool thinks.
  --paints P reads paint P alone (stills another builder drew with lip_crest_paint.py alone): SHARE is then not read."""
import sys, os, json, math, numpy as np
from PIL import Image
from scipy.ndimage import label
GREY_WITHIN = 3; HALF_W_MM = 55.0; HALF_H_MM = 15.0; SLIT_MM = 3.0; SEAT_EYE = [0, 1.25, 0.898]; MOUTH = [-0.859, 1.23, 0]; SEAT_FOV = 70.0
EYES = {'eyeball_L': [0.04781, -0.00133, 0.00427], 'eyeball_R': [-0.05284, -0.00272, 0.00131]}   # the file's nodes' translations under `head`, both tiers
PAL = {'upper row': (255, 0, 0), 'lower row': (0, 255, 0), 'tongue': (255, 255, 0), 'gums': (255, 0, 255), 'lining': (255, 255, 255), 'blue': (0, 0, 255), 'darker': (0, 0, 0)}
a = sys.argv[1:]
def flag(n, d=None):
    if '--' + n in a: i = a.index('--' + n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
TIER = flag('tier', 'film'); W, H = (int(v) for v in flag('size', '1280x720').split('x')); VIEWS = flag('views', 'seat1,seat6,cam').split(',')
PAINTS = flag('paints', 'P,Q').split(','); CAM = flag('cam'); MID = [float(v) for v in flag('middle', '-0.736934,1.219256,0.126761').split(',')]; WORLD = flag('world')
outp, workN, workT = a[:3]
zoom = lambda t: 2 * math.degrees(math.atan(math.tan(math.radians(SEAT_FOV) / 2) / t))
CAMS = {'seat1': (SEAT_EYE, MOUTH, zoom(1)), 'seat6': (SEAT_EYE, MOUTH, zoom(6))}
if CAM: c = [float(v) for v in CAM.split(',')]; CAMS['cam'] = (c[:3], c[3:6], c[6])


def lay(cam, p):
    """a point of the room into the view: px x, px y, mm a px at the point"""
    eye, aim, fov = (np.array(cam[0], float), np.array(cam[1], float), cam[2]); f = aim - eye; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); v = np.array(p, float) - eye; d = v @ f; t = math.tan(math.radians(fov) / 2)
    return (v @ r / d / (t * W / H) + 1) / 2 * W, (1 - v @ u / d / t) / 2 * H, 2 * d * t / H * 1000


def own(F):
    """the head's own px of the whole still F: the largest joined piece of the flat skin grey stands on all four sides"""
    q = F[..., 0] * 65536 + F[..., 1] * 256 + F[..., 2]; v, n = np.unique(q, return_counts=True); m = int(v[n.argmax()]); grey = np.array([m >> 16, (m >> 8) & 255, m & 255])
    L, k = label((abs(F - grey) <= GREY_WITHIN).all(2)); S = L == (np.bincount(L.ravel())[1:].argmax() + 1)
    acc = np.logical_or.accumulate; return acc(S, 1) & acc(S[:, ::-1], 1)[:, ::-1] & acc(S, 0) & acc(S[::-1], 0)[::-1], [int(c) for c in grey], int(S.sum())


def colours(M):
    r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); red = (r - g > 110) & (r - b > 110) & ~((r > 150) & (b > 150)); green = (g - r > 40) & (g - b > 60); mag = (r > 150) & (b > 150) & (g < 110) & ~tint
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    return {'upper row': red, 'lower row': green, 'gums': mag, 'tongue': yel, 'lining': white}, tint


def between(m, G, N):
    """the px of m that have a px of G above them and below them in their column within N px"""
    up = np.zeros(m.shape, bool); dn = np.zeros(m.shape, bool)
    for k in range(1, N + 1): up[k:] |= G[:-k]; dn[:-k] |= G[k:]
    return m & up & dn


def said(m, x0, y0):
    ys, xs = np.nonzero(m)
    if not len(ys): return {'px': 0, 'columns': 0}
    return {'px': int(m.sum()), 'columns': int(m.any(0).sum()), 'boxPx': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0], 'mostPxInAColumn': int(m.sum(0).max())}


def read(work, paint, view):
    p = '%s/paint%s/vince_%s_%s_rest.png' % (work, paint, TIER, view); F = np.asarray(Image.open(p).convert('RGB')).astype(int)
    assert F.shape[:2] == (H, W), '%s is %s by %s, not %s by %s' % (p, F.shape[1], F.shape[0], W, H)
    return F, p


def one(work, view):
    cam = CAMS[view]; cx, cy, mm = lay(cam, MID); N = math.ceil(SLIT_MM / mm)
    x0, x1 = math.floor(cx - HALF_W_MM / mm), math.ceil(cx + HALF_W_MM / mm) + 1; y0, y1 = math.floor(cy - HALF_H_MM / mm), math.ceil(cy + HALF_H_MM / mm) + 1
    rec = {'camera': {'from': list(cam[0]), 'aim': list(cam[1]), 'fovDegrees': round(cam[2], 4)}, 'lipsMiddlePx': [round(cx, 2), round(cy, 2)], 'mmAPxAtTheLips': round(mm, 4), 'pxThatHold3mm': N, 'boxPx': [x0, y0, x1 - 1, y1 - 1]}
    stills = {}
    for paint in PAINTS:
        F, p = read(work, paint, view); stills[paint] = F; O, grey, npx = own(F); G = (abs(F - np.array(grey)) <= GREY_WITHIN).all(2)
        box = np.zeros(F.shape[:2], bool); box[y0:y1, x0:x1] = True; parts, tint = colours(F); op = np.logical_or.reduce(list(parts.values())); inb = O & box
        r = {'still': os.path.basename(p), 'flatGrey': grey, 'pxOfTheSkinsLargestPiece': npx, 'ownPxInTheBox': int(inb.sum()), 'greyOwnPxInTheBox': int((inb & G).sum())}
        s = between(op & inb, G, N); r['STRICT partsAlone'] = {**said(s, 0, 0), 'byColour': {k: int((v & s).sum()) for k, v in parts.items() if (v & s).any()}}
        r['noBar partsColourOnOwnPxInTheBoxWithoutTheAboveAndBelowTest'] = {**said(op & inb, 0, 0), 'byColour': {k: int((v & inb).sum()) for k, v in parts.items() if (v & inb).any()}}
        if paint == 'P':
            r['STRICT partsAndBlue'] = said(between((op | tint) & inb, G, N), 0, 0); r['STRICT blueAlone'] = said(between(tint & inb, G, N), 0, 0)
            far = np.zeros(F.shape[:2], bool); far[max(y0 - 3 * (y1 - y0), 0):y1 + 3 * (y1 - y0), max(x0 - (x1 - x0), 0):x1 + (x1 - x0)] = True
            bi, bo = int((tint & inb).sum()), int((tint & O & far & ~box).sum()); r['laying byTheBlue'] = {'bluePxOnOwnPxInTheBox': bi, 'withinThreeBoxesReachOutsideIt': said(tint & O & far & ~box, 0, 0), 'onOwnPxAnywhere': said(tint & O, 0, 0),
                                                                                                         'reads': 'no blue px near: the blue cannot say' if bi + bo == 0 else ('WRONG: blue near and none in the box, nothing is read' if bi == 0 else ('in the box' if bo == 0 else 'in the box and %d px outside it' % bo))}
        else:
            D = F - np.array(grey); off = (abs(D).max(2) > GREY_WITHIN) & inb; sh = between(off, G, N); mx = abs(D).max(2)
            way = {}; ys, xs = np.nonzero(sh)
            for y, x in zip(ys, xs):
                d = D[y, x].astype(float); best, bc = 'other', 0.8
                for k, c in PAL.items():
                    v = np.array(c, float) - np.array(grey); cs = d @ v / (np.linalg.norm(d) * np.linalg.norm(v))
                    if cs >= bc: best, bc = k, cs
                way[best] = way.get(best, 0) + 1
            r['SHARE'] = {**said(sh, 0, 0), 'greatestChannelDifference': int(mx[sh].max()) if sh.any() else 0, 'sumOfGreatestChannelDifferences': int(mx[sh].sum()), 'byWay': way,
                          'thePx': [[int(x), int(y), [int(c) for c in F[y, x]]] for y, x in zip(ys, xs)][:60]}
            r['noBar ownPxInTheBoxOffTheGreyWithoutTheAboveAndBelowTest'] = {**said(off, 0, 0), 'greatestChannelDifference': int(mx[off].max()) if off.any() else 0}
        if WORLD:
            Wm = np.array([float(v) for v in WORLD.split(',')]).reshape(4, 4).T; e = {}
            for k, v in EYES.items():
                ex, ey, _ = lay(cam, (Wm @ np.array(v + [1.0]))[:3]); xi, yi = int(round(ex)), int(round(ey)); ins = 0 <= xi < W and 0 <= yi < H
                e[k] = {'px': [xi, yi], 'colour': [int(c) for c in F[yi, xi]] if ins else None, 'offTheGrey': bool(abs(F[yi, xi] - np.array(grey)).max() > GREY_WITHIN) if ins else None, 'ownPx': bool(O[yi, xi]) if ins else None}
            r['laying byTheEyes'] = e
        rec[paint] = r
    return rec, stills, (x0, y0, x1, y1)


out = {'what': 'rest_slit_px.py, rest_lips_close.bars.txt A3', 'tier': TIER, 'sizePx': [W, H], 'lipsMiddleRoomM': MID, 'boxHalfMm': [HALF_W_MM, HALF_H_MM], 'greyWithin': GREY_WITHIN, 'views': {}}
for view in VIEWS:
    n, sn, bx = one(workN, view); row = {'pairN': n}
    if workT != '-':
        t, st, _ = one(workT, view); row['trial'] = t; x0, y0, x1, y1 = bx; row['pxThatDiffer pairN against trial'] = {}
        for paint in PAINTS:
            d = abs(sn[paint] - st[paint]).max(2); m = d > 0; b = np.zeros(m.shape, bool); b[y0:y1, x0:x1] = True
            row['pxThatDiffer pairN against trial'][paint] = {'wholeStill': {**said(m, 0, 0), 'greatestChannelDifference': int(d.max())}, 'inTheBox': {**said(m & b, 0, 0), 'greatestChannelDifference': int(d[b].max())}}
    out['views'][view] = row
json.dump(out, open(outp, 'w'), indent=1)
for view, row in out['views'].items():
    for who in ('pairN', 'trial'):
        if who not in row: continue
        r = row[who]; head = '%s %s %sx%s %s: box %s, %.3f mm a px, N %d' % (TIER, view, W, H, who, r['boxPx'], r['mmAPxAtTheLips'], r['pxThatHold3mm'])
        if 'P' in r:
            P = r['P']; print(head, '| P grey %s own px in box %d STRICT parts %d col %d px %s, +blue %d col, blue alone %d col %d px; no test: parts %d px; laying: %s' % (P['flatGrey'], P['ownPxInTheBox'], P['STRICT partsAlone']['columns'], P['STRICT partsAlone']['px'], P['STRICT partsAlone']['byColour'],
                  P['STRICT partsAndBlue']['columns'], P['STRICT blueAlone']['columns'], P['STRICT blueAlone']['px'], P['noBar partsColourOnOwnPxInTheBoxWithoutTheAboveAndBelowTest']['px'], P['laying byTheBlue']['reads']), '| eyes %s' % {k: (v['px'], v['offTheGrey']) for k, v in P.get('laying byTheEyes', {}).items()})
        if 'Q' in r:
            Q = r['Q']; print(head, '| Q grey %s own px in box %d STRICT parts %d col %d px, SHARE %d px %d col greatest %d sum %d %s; no test: off the grey %d px' % (Q['flatGrey'], Q['ownPxInTheBox'], Q['STRICT partsAlone']['columns'], Q['STRICT partsAlone']['px'], Q['SHARE']['px'], Q['SHARE']['columns'],
                  Q['SHARE']['greatestChannelDifference'], Q['SHARE']['sumOfGreatestChannelDifferences'], Q['SHARE']['byWay'], Q['noBar ownPxInTheBoxOffTheGreyWithoutTheAboveAndBelowTest']['px']), '| eyes %s' % {k: (v['px'], v['offTheGrey']) for k, v in Q.get('laying byTheEyes', {}).items()})
    if 'pxThatDiffer pairN against trial' in row: print('%s %s px that differ, pair n against the trial:' % (TIER, view), json.dumps(row['pxThatDiffer pairN against trial']))
