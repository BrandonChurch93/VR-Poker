#!/usr/bin/env python3
"""side_points.py: where three marks of chin_collar.py stand in a side still, read from the still's own dump (numpy), not set by hand.

    python3 side_points.py DUMP_DIR [--pose ahead] [--chin-band 440,500] [--collar-box 600,560] [--out R.json]

DUMP_DIR is neck_probe.mjs's dump of a still drawn from the side (camera at the man's side, the face looking left in the picture).
Every point of the head and of the body near it is put through the still's own camera (place, aim, upright angle, px from the dump's
record) and the tool says, in the still's px:
    crownY   the least y of the head's skin (the hair's top)
    chin     the head's skin's point of least x with y inside --chin-band (the chin's front below the lower lip; the band is given by eye)
    collar   the body's points with x under the box's first number and y under its second, parted into the near and the far side of the
             body's middle; of each side the highest point (the top of that end of the open collar); collar = the middle of the two.
    neck     the head's skin's frontmost px among its points that stand under the collar's y (the neck's skirt inside or in front of
             the collar): more than 0 forward of the collar = the skin's points stand in front of the collar's front in the picture.
What it does not say: the chin's lowest px (the outline's turn into the neck is no point of the file); that mark stays a hand's.
"""
import argparse, json, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('dump'); ap.add_argument('--pose', default='ahead'); ap.add_argument('--chin-band', default='440,500'); ap.add_argument('--collar-box', default='600,560'); ap.add_argument('--out'); a = ap.parse_args()
m = json.load(open(a.dump + '/dump.meta.json')); P = np.fromfile('%s/%s.f32' % (a.dump, a.pose), dtype=np.float32).reshape(-1, 3) / 1000.0
cam = m['camera']; c = np.array(cam['placeM'], float); f = np.array(cam['aimM'], float) - c; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
W, H = m['px']; t = np.tan(np.radians(cam['fovDeg']) / 2); q = P - c; z = q @ f; X = W / 2 + (q @ r) / z / t * H / 2; Y = H / 2 - (q @ u) / z / t * H / 2; depth = z
o = 0; sel = {}
for s in m['sel']: n = len(s['pointRows']); sel[s['name']] = slice(o, o + n); o += n
assert o == len(P); h = sel['head']; b = sel['donnie_body']; y0, y1 = [float(v) for v in a.chin_band.split(',')]; bx, by = [float(v) for v in a.collar_box.split(',')]
k = np.where((Y[h] > y0) & (Y[h] < y1))[0]; i = k[np.argmin(X[h][k])]; chin = [round(float(X[h][i]), 1), round(float(Y[h][i]), 1)]
kb = np.where((X[b] < bx) & (Y[b] < by) & (Y[b] > Y[h].min() + 0.8 * (Y[h].max() - Y[h].min())))[0]; mid = np.median(depth[b]); ends = {}
for name, side in (('near', depth[b][kb] < mid), ('far', depth[b][kb] >= mid)):
    kk = kb[side]
    if len(kk): j = kk[np.argmin(Y[b][kk])]; ends[name] = [round(float(X[b][j]), 1), round(float(Y[b][j]), 1)]
col = [round(float(np.mean([e[0] for e in ends.values()])), 1), round(float(np.mean([e[1] for e in ends.values()])), 1)]
kn = np.where(Y[h] > col[1])[0]; neck = round(float(X[h][kn].min()), 1) if len(kn) else None   # the head's skin under the collar's top: its frontmost px
out = dict(tool='pipeline/heads/donnie/tripo/side_points.py', dump=a.dump, pose=a.pose, tier=m['tier'], head=m['head'], body=m['body'], checkout=m['checkout'], camera=cam, px=m['px'], crownY=round(float(Y[h].min()), 1), chin=chin, chinBandPx=[y0, y1],
           collarEnds=ends, collar=col, neckSkinFrontUnderTheCollarsTopX=neck, neckSkinForwardOfTheCollarPx=(round(col[0] - neck, 1) if neck is not None else None), collarBoxPx=[bx, by], mmPerPxAtTheMansMiddle=round(float(2 * np.median(depth[h]) * t / H * 1000), 3))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('tier', 'crownY', 'chin', 'collarEnds', 'collar', 'neckSkinFrontUnderTheCollarsTopX', 'neckSkinForwardOfTheCollarPx', 'mmPerPxAtTheMansMiddle')}))
