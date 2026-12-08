#!/usr/bin/env python3
"""neck_paint.py: B1395 (6)(i)(ii): under the line where Brandon's file's paint ends, the neck's skin takes the file's paint on downward
instead of one flat fill (numpy, scipy, PIL). Only texels of the head's colour picture change; no point, no triangle, no normal.

  python3 neck_paint.py --glb IN.glb --out OUT.glb [--own N] [--clean 3,10] [--fade 3] [--shade 1.0,0] [--report r.json]
                        [--swatch U,V,SIDE:R,G,B] [--no-neck]

  --swatch      B1511 (4), the mouth's builder's ask: a square of one colour in a place of the head's colour picture that no
                triangle of the head's draw uses, for his fit to read the teeth's colour from. U,V = the square's top left in
                uv (v from the top, as glTF), SIDE = its side in uv. Refused when a triangle of the head's draw comes within 8
                texels of it, or when the normal picture there is not flat (128,128,255 within 1 level; it is not written).
                It goes into the same one encoding as the neck's paint.
  --no-neck     only the swatch; the neck's texels stay.

WHAT (measured on the head of 900b8e93: the picture's paint within 1 mm of its end is 198,128,122, the fill is 199,128,122, and
the paint 10 to 15 mm above its end is 207,140,132; so the step the seat sees at the line is mostly the light on the surface,
not the picture):
  the line      neck_read.py's: a texel of the head's own skin that lies on a triangle reaching under 120 mm below the eyes' line
                is PAINT when it differs from the fill 199,128,122 (by more than 3 levels on a jpeg), FILL otherwise; its distance
                to the line is the distance at rest to the nearest texel of the other kind.
  the carry     every FILL texel takes the middle colour of the file's CLEAN paint near it: the paint texels that lie --clean
                A,B mm above the line (so the last A mm, where the file's own edge darkens, are left out) and are not darker than
                0.6 of their neighbourhood's median; of these the 64 nearest at rest, weighed by exp(-(d - dmin)^2 / (2 * 4 mm^2)).
                So the tone turns around the neck as the file's own paint does.
  --shade G,D   the carried colour is multiplied by G at the line, rising to 1 at D mm under it (a smooth step); 1.0,0 = none.
  --fade F      the last F mm of the file's paint above the line cross-fade into the carry, and a paint texel within 2 F mm
                of the line that is darker than 0.6 of the carry's luminance takes the carry (the file's dark edge).
The picture is written back in its own format: a PNG as a PNG; a JPEG with the file's own quantisation tables and sampling, and
the report says how many texels outside the neck's own skin changed by the second encoding and by how much.
"""
import sys, os, io, json, hashlib, argparse
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, neck_read as nr
from PIL import Image

LW = nr.LW

def sstep(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--own', type=int, default=None)
    ap.add_argument('--clean', default='3,10'); ap.add_argument('--fade', type=float, default=3.0); ap.add_argument('--shade', default='1.0,0'); ap.add_argument('--report'); ap.add_argument('--swatch'); ap.add_argument('--no-neck', action='store_true')
    a = ap.parse_args(); c0, c1 = [float(v) for v in a.clean.split(',')]; G, D = [float(v) for v in a.shade.split(',')]
    J, B = glbedit.load(a.glb); sha0 = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()
    im, ii = nr.colour_picture(J, B); fmt = im.format; pic = np.array(im.convert('RGB')).astype(float); W = pic.shape[0]
    own = a.own if a.own is not None else (18675 if W > 1024 else 7241)
    new = pic.copy(); changed = np.zeros(pic.shape[:2], bool); border = changed.copy(); fill = near = dark = changed; cp = np.zeros((0, 3)); cf = np.zeros((1, 3)); df = np.zeros(1)
    if not a.no_neck:
        L = nr.the_line(a.glb, own); sd = L['sd']; pos = L['pos']; fill = L['fill']; paint = L['paint']; lum = pic @ LW
        # the file's clean paint
        cand = paint & (sd >= c0) & (sd <= c1); cp = pos[cand]; cc = pic[cand]; cl = lum[cand]
        t = cKDTree(cp); _, nb = t.query(cp, k=min(48, len(cp))); med = np.median(cl[nb], 1); keep = cl >= 0.6 * med
        cp, cc = cp[keep], cc[keep]; t = cKDTree(cp)
        def carry(q):
            d, i = t.query(q, k=min(64, len(cp))); w = np.exp(-(d - d[:, :1]) ** 2 / (2 * 4.0 ** 2)); return (cc[i] * w[..., None]).sum(1) / w.sum(1)[:, None], d[:, 0]
        cf, df = carry(pos[fill]); g = np.ones(len(cf)) if D <= 0 else G + (1 - G) * sstep(-sd[fill] / D); new[fill] = cf * g[:, None]
        near = paint & (sd < 2 * a.fade)
        cn, _ = carry(pos[near]); gn = 1.0 if D <= 0 else G; w = sstep(sd[near] / a.fade); dark = lum[near] < 0.6 * (cn @ LW)
        mixed = pic[near] * w[:, None] + cn * gn * (1 - w)[:, None]; mixed[dark] = cn[dark] * gn; new[near] = mixed
        # the picture's border beside the neck's skin: texels no triangle covers, within 3 texels of a changed one, take the nearest changed colour
        changed = fill | near; from scipy import ndimage as ndi
        dist, (iy, ix) = ndi.distance_transform_edt(~changed, return_indices=True); border = (~L['got']) & (dist <= 3) & (np.abs(pic - nr.FILL).max(2) <= (0 if fmt == 'PNG' else 3))
        new[border] = new[iy[border], ix[border]]
    sw = None
    if a.swatch:
        from PIL import ImageDraw
        from scipy import ndimage as ndi2
        place, col = a.swatch.split(':'); u, v, side = [float(x) for x in place.split(',')]; col = [int(x) for x in col.split(',')]
        x0, y0, n = int(round(u * W)), int(round(v * W)), int(round(side * W)); m = glbedit.read(J, B, 'head'); UV = np.array(m['UV']); T = np.array(m['T']).reshape(-1, 3)
        mask = Image.new('L', (W, W), 0); dr = ImageDraw.Draw(mask)
        for tri in T: dr.polygon([(float(UV[i, 0] * W), float(UV[i, 1] * W)) for i in tri], fill=255, outline=255)
        free = ndi2.distance_transform_cdt(np.asarray(mask) == 0, metric='chessboard')[y0:y0 + n, x0:x0 + n].min()
        if free < 8: sys.exit(f'neck_paint: a triangle of the head\'s draw comes within {int(free)} texels of the swatch')
        ni = [i for i, im2 in enumerate(J['images']) if im2.get('name', '').startswith(J['images'][ii]['name'].split('-colour')[0] + '-normal')][0]
        nim = Image.open(io.BytesIO(glbedit._views(J, B)[J['images'][ni]['bufferView']])).convert('RGB'); k = nim.size[0] / W
        nb = np.asarray(nim)[int(y0 * k):int((y0 + n) * k), int(x0 * k):int((x0 + n) * k)].reshape(-1, 3).astype(int)
        if np.abs(nb - [128, 128, 255]).max() > 1: sys.exit('neck_paint: the normal picture is not flat under the swatch')
        was_sw = pic[y0:y0 + n, x0:x0 + n].reshape(-1, 3); new[y0:y0 + n, x0:x0 + n] = col; sq = np.zeros(pic.shape[:2], bool); sq[y0:y0 + n, x0:x0 + n] = True
        sw = dict(uvTopLeft=[u, v], uvSide=side, texels=[x0, y0, n, n], colour=col, colourBefore=[[int(x) for x in was_sw.min(0)], [int(x) for x in was_sw.max(0)]], texelsToTheNearestTriangleOfTheHeadsDraw=int(free),
                  normalPictureThere=dict(image=J['images'][ni]['name'], min=[int(x) for x in nb.min(0)], max=[int(x) for x in nb.max(0)], written=False))
    out8 = np.clip(np.rint(new), 0, 255).astype(np.uint8); buf = io.BytesIO()
    if fmt == 'PNG': Image.fromarray(out8).save(buf, 'PNG', optimize=True)
    else: Image.fromarray(out8).save(buf, 'JPEG', qtables=im.quantization, subsampling=0, optimize=True)
    back = np.array(Image.open(io.BytesIO(buf.getvalue())).convert('RGB')).astype(int); untouched = ~(changed | border | (sq if sw else False)); diff = np.abs(back - pic.astype(int)).max(2)
    if sw: rb = back[y0:y0 + n, x0:x0 + n].reshape(-1, 3); sw['readBack'] = dict(min=[int(x) for x in rb.min(0)], max=[int(x) for x in rb.max(0)])
    blobs = glbedit._views(J, B); bvi = J['images'][ii]['bufferView']; was = len(blobs[bvi]); blobs[bvi] = buf.getvalue(); B2 = glbedit._pack(J, blobs); glbedit.save(a.out, J, B2)
    rep = dict(tool='pipeline/heads/donnie/tripo/neck_paint.py', glb=os.path.basename(a.glb), sha256Before=sha0, sha256After=hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), bytesAfter=os.path.getsize(a.out),
               picture=dict(format=fmt, px=[W, W], bytesBefore=was, bytesAfter=len(buf.getvalue())), own=own, neck=not a.no_neck, swatch=sw, clean=[c0, c1], fadeMm=a.fade, shade=[G, D],
               texels=dict(fillTakingTheCarry=int(fill.sum()), paintNearTheLineFaded=int(near.sum()), ofThemDarkTakingTheCarry=int(np.sum(dark)), border=int(border.sum()), cleanPaintRead=int(len(cp))),
               carry=dict(nearestCleanPaintMmMedian=round(float(np.median(df)), 2), most=round(float(df.max()), 2), meanRGB=[round(float(v), 1) for v in cf.mean(0)],
                          rgbQuantiles10_50_90=[[round(float(v), 1) for v in np.quantile(cf, q, 0)] for q in (0.1, 0.5, 0.9)]),
               texelsOutsideTheChangeThatDifferAfterEncoding=dict(count=int((diff[untouched] > 0).sum()), most=int(diff[untouched].max()), over2=int((diff[untouched] > 2).sum())))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
    print(json.dumps(rep))

if __name__ == '__main__':
    main()
