#!/usr/bin/env python3
"""mouth_corners.py: where the open mouth's two corners stand against the middle of the upper lip's lower edge, in shares of the eye
distance, read the same way on a head file and on a picture of a face seen from the front (numpy, scipy, PIL; no render).

    python3 mouth_corners.py head FILE.glb --face '{"jawOpen":0.5,...}' [--mark OUT.png] [--report R.json]
    python3 mouth_corners.py picture COPY.png --box x0,y0,x1,y1 [--dark 22] [--mark OUT.png] [--report R.json]

WHAT IS READ, both ways, on the face seen from straight in front and upright:
  the opening: the part of the mouth where one sees into it.
  the middle of the upper lip's lower edge: the opening's top in the columns within 0.03 of the eye distance of the face's middle column
      (the median of those columns).
  a corner, each side: the opening's outermost end; its height is the mean height of the opening in its outermost 0.012 of the eye distance.
  under = (the edge's height - the corner's height) / the eye distance, heights counted upward on the face. Over 0: the corner stands LOWER
      on the face (nearer the chin) than the middle of the upper lip's lower edge. 0: level. Under 0: higher.
head: the face is the head file in its own frame (x across, y up, z forward: no turn of the head or of the page's camera enters), every
  shape of --face added at its weight on the draw "head" and on the draw "mouth". Looking along -z, 0.25 mm a place: the opening is every
  place where the draw "mouth" (teeth, tongue, the mouth's inside) stands nearer than the head's skin (_PART 0) by over --gap-mm (0.5).
  The eye distance is the distance of the two eyeballs' nodes; the middle column is their mean x.
picture: the face is the box of the picture (it is never written to; hand it a copy). The opening's dark is the largest connected patch
  darker than --dark (Lab L) that is at least twice as wide as tall, does not touch the box's edge and lies in the box's lower 0.6. In each
  columns within 0.06 of the eye distance of the eyes' middle the opening's top is carried up from the dark through the upper teeth to the
  first place that is lip (Lab a 20 or over with L under 66) or darker than --dark; in the other columns the opening is the dark alone (on
  F3 the teeth do not reach past the dark at either end). The eyes are the largest patch darker than --dark on each side of the opening's middle whose middle stands 0.5 to 1.6 opening
  widths above the opening's top, inside 0.9 opening widths of its middle column, and no wider than 0.3 opening widths (a brow is wider);
  the eye distance is the distance of their boxes'
  middles, and heights are counted at right angles to the line through them.
--mark writes a picture of what was read: the opening, the edge's place and the two corners' places (dots only, no words).
"""
import hashlib, json, os, sys
import numpy as np
args = sys.argv[1:]
def opt(k, d=None):
    if k in args: i = args.index(k); v = args[i + 1]; del args[i:i + 2]; return v
    return d
mode, path = args[0], args[1]; mark = opt('--mark'); rep = opt('--report'); sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()

def read(op, xs, yup, D, mid):
    """op: places of the opening (rows, columns); xs: each column's x; yup: each row's height counted upward; D, mid in the same unit."""
    cols = np.nonzero(op.any(0))[0]; top = np.array([yup[np.nonzero(op[:, c])[0]].max() for c in cols]); near = np.abs(xs[cols] - mid) <= 0.03 * D
    edge = float(np.median(top[near])); out = dict(edgeAt=[round(float(mid), 3), round(edge, 3)])
    for name, sel in (('lowX', cols[xs[cols] <= xs[cols].min() + 0.012 * D]), ('highX', cols[xs[cols] >= xs[cols].max() - 0.012 * D])):
        ys = np.concatenate([yup[np.nonzero(op[:, c])[0]] for c in sel]); cx = float(xs[sel].min() if name == 'lowX' else xs[sel].max())
        out[name] = dict(cornerAt=[round(cx, 3), round(float(ys.mean()), 3)], underShareOfEyeDistance=round((edge - float(ys.mean())) / D, 4))
    out['openingWidthShareOfEyeDistance'] = round(float(xs[cols].max() - xs[cols].min()) / D, 4)
    out['openingHeightAtTheMiddleShareOfEyeDistance'] = round(float(np.median([np.ptp(yup[np.nonzero(op[:, c])[0]]) for c in cols[near]])) / D, 4)
    return out

if mode == 'head':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import glbedit, eye_rows as er
    face = json.loads(opt('--face', '{}')); gap = float(opt('--gap-mm', 0.5)) / 1000; J, B = glbedit.load(path); h = glbedit.read(J, B, 'head'); mo = glbedit.read(J, B, 'mouth')
    tr = lambda name: np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == name).get('translation') or [0, 0, 0], float)
    def pose(m, name):
        P = np.asarray(m['P'], np.float64) + tr(name); S = np.asarray(m['S'], np.float64); names = list(m['names']); took = []
        for k, v in face.items():
            if v and k in names: P = P + S[names.index(k)] * v; took.append(k)
        return P, took
    eL, eR = tr('eyeball_L'), tr('eyeball_R'); D = float(np.linalg.norm(eL - eR)); mid = float((eL[0] + eR[0]) / 2)
    part = np.asarray(h['part']).reshape(-1).round().astype(int); T = np.asarray(h['T']).reshape(-1, 3).astype(int); Ts = T[(part[T] == 0).all(1)]
    Ph, tookH = pose(h, 'head'); Pm, tookM = pose(mo, 'mouth'); step = 0.00025; x0, x1 = mid - 0.7 * D, mid + 0.7 * D; y1 = float(min(eL[1], eR[1])) - 0.3 * D; y0 = y1 - 1.4 * D
    zs = er.zbuffer(Ph, Ts, x0, x1, y0, y1, step); zm = er.zbuffer(Pm, np.asarray(mo['T']).reshape(-1, 3).astype(int), x0, x1, y0, y1, step); op = zm > zs + gap
    from scipy import ndimage as ndi
    lab, n = ndi.label(op); assert n, 'no opening: the mouth is shut in this face'
    op = lab == 1 + int(np.argmax(ndi.sum(op, lab, range(1, n + 1))))
    xs = x0 + (np.arange(op.shape[1]) + 0.5) * step; yup = y0 + (np.arange(op.shape[0]) + 0.5) * step
    out = dict(tool='pipeline/heads/donnie/tripo/mouth_corners.py', way='head', file=os.path.basename(path), sha256=sha, face=face, shapesTheHeadTook=tookH, shapesTheMouthTook=tookM, shapesNeitherHas=[k for k, v in face.items() if v and k not in tookH and k not in tookM],
               eyeDistanceMm=round(D * 1000, 2), unit='m, the head\'s frame', gapMm=gap * 1000, placesOfTheOpening=int(op.sum()), patchesFound=int(n), **read(op, xs, yup, D, mid))
    for side, key in (('left', 'highX'), ('right', 'lowX')): out[side + 'Corner'] = out.pop(key)   # the man's left is +x
    if mark:
        from PIL import Image
        pic = np.where(zs[::-1] > -1e8, 150, 40).astype(np.uint8); pic = np.stack([pic] * 3, -1); pic[op[::-1]] = (20, 20, 20); ny = op.shape[0]
        def dot(x, y, c):
            cx = int((x - x0) / step); cy = ny - 1 - int((y - y0) / step); pic[max(0, cy - 3):cy + 4, max(0, cx - 3):cx + 4] = c
        dot(*out['edgeAt'], (255, 255, 0)); dot(*out['leftCorner']['cornerAt'], (0, 255, 255)); dot(*out['rightCorner']['cornerAt'], (0, 255, 255)); Image.fromarray(pic).save(mark)
else:
    from PIL import Image
    from scipy import ndimage as ndi
    bx = [int(v) for v in opt('--box').split(',')]; dark = float(opt('--dark', 22)); im = np.asarray(Image.open(path).convert('RGB'))[bx[1]:bx[3], bx[0]:bx[2]]
    c = im.astype(np.float64) / 255.0; c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]).T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116); L = 116 * f[..., 1] - 16; A = 500 * (f[..., 0] - f[..., 1]); H, W = L.shape
    lab, n = ndi.label(L < dark); sl = ndi.find_objects(lab); size = ndi.sum(np.ones_like(L), lab, range(1, n + 1)); best = None
    for i, s in enumerate(sl):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
        if s[0].start > 0.4 * H and s[0].stop < H and s[1].start > 0 and s[1].stop < W and w >= 2 * h and (best is None or size[i] > size[best]): best = i
    assert best is not None, 'no opening found'
    op = lab == best + 1; s = sl[best]
    ow = s[1].stop - s[1].start; ox = (s[1].start + s[1].stop) / 2; otop = s[0].start; eyes = {}
    for i, e in enumerate(sl):
        ex, ey = (e[1].start + e[1].stop) / 2, (e[0].start + e[0].stop) / 2
        if i == best or not (0.5 * ow <= otop - ey <= 1.6 * ow) or abs(ex - ox) > 0.9 * ow or e[1].stop - e[1].start > 0.3 * ow: continue
        k = 'lowX' if ex < ox else 'highX'
        if k not in eyes or size[i] > eyes[k][2]: eyes[k] = (ex, ey, size[i])
    assert len(eyes) == 2, 'two eyes not found'
    e0 = np.array(eyes['lowX'][:2]); e1 = np.array(eyes['highX'][:2]); D = float(np.linalg.norm(e1 - e0)); u = (e1 - e0) / D; up = np.array([u[1], -u[0]])   # up on the face, picture's y runs down
    for cx in range(int((e0[0] + e1[0]) / 2 - 0.06 * D), int((e0[0] + e1[0]) / 2 + 0.06 * D) + 1):
        if not op[:, cx].any(): continue
        r = int(np.nonzero(op[:, cx])[0].min()) - 1
        while r >= 0 and not (A[r, cx] >= 20 and L[r, cx] < 66) and L[r, cx] >= dark: op[r, cx] = True; r -= 1
    rows, colsI = np.nonzero(op); pts = np.stack([colsI, rows], 1).astype(float) - e0; ax = np.round(pts @ u).astype(int); ay = pts @ up
    a0 = ax.min(); op2 = np.zeros((int(np.ceil(ay.max() - ay.min())) + 2, ax.max() - a0 + 1), bool); y0 = float(np.floor(ay.min())); op2[np.round(ay - y0).astype(int), ax - a0] = True
    out = dict(tool='pipeline/heads/donnie/tripo/mouth_corners.py', way='picture', file=os.path.basename(path), sha256=sha, box=bx, darkerThanL=dark, eyesAtInTheBox=[[round(float(v), 1) for v in e0], [round(float(v), 1) for v in e1]], eyeDistancePx=round(D, 2),
               eyeLinesTiltDegrees=round(float(np.degrees(np.arctan2(u[1], u[0]))), 2), unit='px along and at right angles to the eye line, from the eye of lower x', placesOfTheOpening=int(op.sum()),
               **read(op2, a0 + np.arange(op2.shape[1]).astype(float), y0 + np.arange(op2.shape[0]).astype(float), D, D / 2))
    for side, key in (('left', 'highX'), ('right', 'lowX')): out[side + 'Corner'] = out.pop(key)   # the man's left stands at higher x in a picture from the front
    if mark:
        pic = im.copy(); pic[op] = (pic[op] * 0.5 + np.array([0, 60, 120])).astype(np.uint8)
        def dot(p, col):
            q = e0 + p[0] * u + p[1] * up; cx, cy = int(round(q[0])), int(round(q[1])); pic[max(0, cy - 3):cy + 4, max(0, cx - 3):cx + 4] = col
        dot(out['edgeAt'], (255, 255, 0)); dot(out['leftCorner']['cornerAt'], (0, 255, 255)); dot(out['rightCorner']['cornerAt'], (0, 255, 255))
        for e in (e0, e1): pic[int(e[1]) - 2:int(e[1]) + 3, int(e[0]) - 2:int(e[0]) + 3] = (0, 255, 0)
        Image.fromarray(pic).save(mark)
if rep: json.dump(out, open(rep, 'w'), indent=1)
print(json.dumps(out))
