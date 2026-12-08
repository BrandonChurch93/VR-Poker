#!/usr/bin/env python3
"""lid_band_colour_picture.py: a TRIAL on a COPY of a head file under /tmp (B3061 (3): the lower lid's skin reads lighter than the
copy of F3's; the readers' m104 put the colour picture as the part that carries some of it).
The head's colour picture is multiplied, channel by channel, in the band of skin UNDER each lower lid's rim: a skin point's weight is
1 from the rim (the lower rim points of fit.lids, the points skin and lining share, their height read across x) down to --full mm
under it, falling smoothly to 0 at --to mm under it, and falling to 0 over --side mm beyond the rim's two ends. The weights are drawn
into the picture through the skin rows' own TEXCOORD_0 (the larger weight where rows meet) and each texel becomes
texel * (1 - (1 - times) * weight). No point, row, shape, normal, UV or COLOR_0 is changed; the normal picture is not opened.
With --picture normal it is the head's NORMAL picture instead (the colour picture is not opened): each texel's vector keeps its
z and has its x and y (its lean off the row's own normal) multiplied by 1 - (1 - times) * weight, then is brought back to length
one. --start a,b lets the weight begin under the rim: 0 to a mm under it, rising smoothly to 1 at b mm (so the lid's own line is
left as it is).
With --blocks (B3083 (1): at rest the picture may change only inside the band) no texel outside the band is changed: the band is the
texels with weight; of a JPEG (4:4:4 only) only the 8 by 8 blocks that lie WHOLLY in the band are taken from the changed picture,
every other block keeps its own coefficients as they stand in the file (jpeglib reads and writes them; nothing is coded again
there); of a PNG every texel of the band is taken. The weight is feathered INSIDE the taken texels: times the smooth step of a
texel's distance to the nearest texel not taken over --feather texels (given for 2048 across; scaled to the picture's width).
The count of changed texels outside the band is read back from the written file and said.
(--blocks on a JPEG needs jpeglib 1.0.2, not in the repo's own list: pip install jpeglib; a PNG needs nothing more.)
IT CHANGES THE SKIN'S COLOUR AT REST (B970): for a readers' sheet by lot only, named to no one, not to be landed without the lead's word.

    python3 lid_band_colour_picture.py --glb film.glb --json donnie-head.film.json --times 0.82 --out /tmp/x/c.film.glb [--report r.json]

What it cannot say: what a px shows (lid_skin_against_the_white.py reads a still)."""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image, JpegImagePlugin
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--times', type=float, required=True)
ap.add_argument('--full', type=float, default=7.0); ap.add_argument('--to', type=float, default=12.0); ap.add_argument('--side', type=float, default=4.0)
ap.add_argument('--picture', default='colour', choices=['colour', 'normal']); ap.add_argument('--start', default='0,0')
ap.add_argument('--blocks', action='store_true'); ap.add_argument('--feather', type=float, default=12.0); ap.add_argument('--within', type=float, default=30.0); ap.add_argument('--under', type=float, default=3.5); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
j = json.load(open(a.json))['fit']; own = j['linings']['trianglesThatOwnTexels']; lids = j['lids']['theRimOnHisLidLine']
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P']).astype(np.float64) * 1000; T = np.asarray(m['T']).reshape(-1, 3); UV = np.asarray(m['UV']).astype(np.float64)
place = {}; rep = np.array([place.setdefault(tuple(np.round(p, 3)), i) for i, p in enumerate(P)]); skinT = T[:own]; skin = set(rep[np.unique(skinT)].tolist()); lin = set(rep[np.unique(T[own:])].tolist()); both = skin & lin
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
s0, s1 = [float(v) for v in a.start.split(',')]; w = np.zeros(len(P)); said = {}; isSkin = np.zeros(len(P), bool); isSkin[np.unique(skinT)] = True
for eye, e in lids.items():
    c = np.array(e['ballsMiddleMm']); rim = sorted(v for v in both if np.linalg.norm(P[v] - c) < a.within and P[v][1] < c[1] - a.under)
    rx = P[rim, 0]; ry = P[rim, 1]; o = np.argsort(rx); rx, ry = rx[o], ry[o]
    near = isSkin & (np.linalg.norm(P - c, axis=1) < a.within + a.to) & (P[:, 2] > c[2])
    rimY = np.interp(P[:, 0], rx, ry); under = rimY - P[:, 1]; beyond = np.maximum(rx[0] - P[:, 0], P[:, 0] - rx[-1])
    we = np.where(under <= a.full, 1.0, 1 - ease((under - a.full) / (a.to - a.full))) * (1 - ease(beyond / a.side)) * (ease((under - s0) / (s1 - s0)) if s1 > s0 else 1.0); we[~near | (under < -0.05)] = 0
    w = np.maximum(w, we); said[eye] = dict(rimPoints=len(rim), rimsXFromToMm=[round(float(rx[0]), 1), round(float(rx[-1]), 1)], rimUnderTheBallsMiddleMmFromTo=[round(float(c[1] - ry.max()), 1), round(float(c[1] - ry.min()), 1)], skinPointsWithWeight=int((we > 0).sum()), skinPointsAtFullWeight=int((we >= 0.999).sum()))
mat = J['materials'][m['material']] if isinstance(m.get('material'), int) else [M for M in J['materials'] if 'baseColorTexture' in M['pbrMetallicRoughness'] and 'face' in M['name']][0]
ii = J['textures'][(mat['pbrMetallicRoughness']['baseColorTexture'] if a.picture == 'colour' else mat['normalTexture'])['index']]['source']; blobs = glbedit._views(J, B); bvi = J['images'][ii]['bufferView']; im = Image.open(io.BytesIO(blobs[bvi])); fmt = im.format
pic = np.array(im.convert('RGB')); H, W = pic.shape[:2]; mask = np.zeros((H, W)); rows = 0
for t in skinT:
    if not (w[t] > 0).any(): continue
    rows += 1; q = UV[t] * [W, H] - 0.5; x0, y0 = np.floor(q.min(0)).astype(int) - 1; x1, y1 = np.ceil(q.max(0)).astype(int) + 1
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W - 1), min(y1, H - 1)
    if x1 < x0 or y1 < y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
    if abs(d) < 1e-12: continue
    l0 = ((q[1, 1] - q[2, 1]) * (X - q[2, 0]) + (q[2, 0] - q[1, 0]) * (Y - q[2, 1])) / d; l1 = ((q[2, 1] - q[0, 1]) * (X - q[2, 0]) + (q[0, 0] - q[2, 0]) * (Y - q[2, 1])) / d; l2 = 1 - l0 - l1
    s = 1.5 / max(np.sqrt(abs(d)), 1e-6); inside = (l0 >= -s) & (l1 >= -s) & (l2 >= -s)          # a px and a half past each side, so no seam is left unpainted
    val = np.clip(l0, 0, 1) * w[t[0]] + np.clip(l1, 0, 1) * w[t[1]] + np.clip(l2, 0, 1) * w[t[2]]; val = val / np.maximum(np.clip(l0, 0, 1) + np.clip(l1, 0, 1) + np.clip(l2, 0, 1), 1e-9)
    sub = mask[y0:y1 + 1, x0:x1 + 1]; sub[inside] = np.maximum(sub[inside], val[inside])
band = mask > 0; taken = band; K = None
if a.blocks:
    from scipy import ndimage
    if fmt == 'JPEG':
        if JpegImagePlugin.get_sampling(im) != 0 or H % 8 or W % 8: sys.exit('--blocks: the JPEG is not 4:4:4 with whole blocks')
        K = band.reshape(H // 8, 8, W // 8, 8).all(axis=(1, 3)); taken = np.repeat(np.repeat(K, 8, 0), 8, 1)
    f = a.feather * W / 2048.0; mask = mask * (ease(ndimage.distance_transform_edt(taken) / f) if f > 0 else taken)
if a.picture == 'colour': out8 = np.clip(np.round(pic * (1 - (1 - a.times) * mask[..., None])), 0, 255).astype(np.uint8)
else:
    v = pic / 255.0 * 2 - 1; v[..., :2] *= (1 - (1 - a.times) * mask[..., None]); v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-9)
    out8 = np.where(mask[..., None] > 0, np.clip(np.round((v + 1) / 2 * 255), 0, 255), pic).astype(np.uint8)
buf = io.BytesIO()
if fmt == 'PNG': Image.fromarray(out8).save(buf, 'PNG', optimize=True)
else: Image.fromarray(out8).save(buf, 'JPEG', qtables=im.quantization, subsampling=JpegImagePlugin.get_sampling(im), optimize=True)
if K is not None:
    import jpeglib, shutil, tempfile
    d_ = tempfile.mkdtemp(dir='/tmp'); open(d_ + '/a.jpg', 'wb').write(blobs[bvi]); open(d_ + '/b.jpg', 'wb').write(buf.getvalue()); A_ = jpeglib.read_dct(d_ + '/a.jpg'); N_ = jpeglib.read_dct(d_ + '/b.jpg')
    if not np.array_equal(A_.qt, N_.qt) or A_.Y.shape != K.shape + (8, 8) or N_.Y.shape != A_.Y.shape: sys.exit('--blocks: the two pictures are not coded alike')
    for c_ in ('Y', 'Cb', 'Cr'): getattr(A_, c_)[K] = getattr(N_, c_)[K]
    A_.write_dct(d_ + '/c.jpg'); buf = io.BytesIO(open(d_ + '/c.jpg', 'rb').read()); shutil.rmtree(d_)
back = np.array(Image.open(io.BytesIO(buf.getvalue())).convert('RGB')).astype(int); diff = np.abs(back - pic.astype(int)).max(2); far = mask == 0
was = len(blobs[bvi]); blobs[bvi] = buf.getvalue(); B2 = glbedit._pack(J, blobs); glbedit.save(a.out, J, B2)
full = mask >= 0.999; lum = lambda c: round(float(0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]), 1)
rep_ = dict(tool='pipeline/heads/donnie/tripo/lid_band_colour_picture.py', read=dict(sha256=sha(a.glb)), whichPicture=a.picture, weightStartsMmUnderTheRim=[s0, s1], times=a.times, fullToMmUnderTheRim=a.full, noneFromMmUnderTheRim=a.to, sideMm=a.side, eyes=said,
            picture=dict(image=J['images'][ii].get('name'), form=fmt, px=[W, H], skinRowsDrawn=rows, texelsWithWeight=int((mask > 0).sum()), texelsAtFullWeight=int(full.sum()),
                         atFullWeightBefore=dict(rgb=[round(float(v), 1) for v in pic[full].mean(0)], lum=lum(pic[full].mean(0))), atFullWeightAfterReadBack=dict(rgb=[round(float(v), 1) for v in back[full].mean(0)], lum=lum(back[full].mean(0))),
                         texelsOfTheBand=int(band.sum()), texelsOfTheBandTaken=int(taken.sum()) if a.blocks else None, blocksTaken=int(K.sum()) if K is not None else None, featherTexels=round(a.feather * W / 2048.0, 1) if a.blocks else None, texelsOutsideTheBandThatChanged=int((diff[~band] > 0).sum()), texelsOfTheBandThatChanged=int((diff[band] > 0).sum()), texelsWithNoWeightThatChanged=int((diff[far] > 0).sum()), mostChangeWhereNoWeight=int(diff[far].max()) if far.any() else 0, bytesBefore=was, bytesAfter=len(buf.getvalue())),
            changesTheSkinsColourAtRest=a.picture == 'colour', changesTheSkinsNormalPictureAtRest=a.picture == 'normal', wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep_, open(a.report, 'w'), indent=1)
print(json.dumps(rep_))
