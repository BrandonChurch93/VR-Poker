"""mouth_map.py: what the seat meets first in every px of the open mouth, by triangle (numpy, scipy, PIL).

    python3 mouth_map.py DUMP_DIR STILL.png HEAD.glb --skin 0:7241,7271:7354 [--pose laugh] [--box 470,415,660,560] [--lit 30] [--out x.json] [--map x.png] [--rows-in x0,y0,x1,y1] [--skin-npz x.npz]

DUMP_DIR is neck_probe.mjs --dumps (where every point stands in the room in that pose); STILL is the page's still of the same pose. --skin: the
head draw's rows that are seen skin (own and laid); every other row of the head draw is lining or bag.
The opening is the hole in the seen skin at the mouth (px whose first met triangle is no seen skin, ringed by seen skin). Inside it, a px is
LIT LINING when its first met triangle is a row of the head draw that is no seen skin and the still's luminance there is over --lit. An ISLAND is
a patch of lit lining px that touch (8 ways). The record names each island: its px, how far it stands from the lips' ring, its still colour,
its rows (the head file's own triangle rows) and where its middle stands at rest, so the triangle that makes it can be found in the file.
--map writes the box at 6x: seen skin as the still has it, lit lining red, dark lining and bag black, the mouth's own draw (teeth, gums) blue,
anything else behind the opening green. No words in the picture.
"""
import sys, os, json
import numpy as np
from scipy import ndimage as ndi
from PIL import Image
import glbedit
from neck_read import camera, raster

LW = np.array([0.2126, 0.7152, 0.0722])


def main():
    a = sys.argv[1:]; opt = {}; pos = []
    i = 0
    while i < len(a):
        if a[i].startswith('--'): opt[a[i]] = a[i + 1]; i += 2
        else: pos.append(a[i]); i += 1
    dump, stillp, glb = pos; pose = opt.get('--pose', 'laugh'); box = [int(v) for v in opt.get('--box', '470,415,660,560').split(',')]; lit = float(opt.get('--lit', 30))
    J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); Tg = m['T']; Pg = m['P'] * 1000.0
    isskin = np.zeros(len(Tg), bool)
    for r in opt['--skin'].split(','):
        x0_, x1_ = r.split(':'); isskin[int(x0_):int(x1_)] = True
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); project, PW, PH = camera(meta)
    off = 0; tri = []; tdraw = []; trow = []; hd = None; names = []
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0]); names.append(s['name'])
        if s['head'] and s['name'] == 'head': hd = di
        off += len(s['pointRows'])
    tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); ids = np.arange(len(tri))
    side = np.array([s['side'] for s in meta['sel']])[tdraw]; headdraw = np.array([s['head'] for s in meta['sel']])
    x0, y0, x1, y1 = box; shp = (y1 - y0, x1 - x0)
    Pw = np.fromfile(os.path.join(dump, pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(Pw)
    A = px[tri]; area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
    front = area < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
    zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], box, zb, ib)
    still = np.array(Image.open(stillp).convert('RGB')).astype(float)[y0:y1, x0:x1]; lum = still @ LW
    met = ib >= 0; d_ = np.where(met, tdraw[ib], -1); r_ = np.where(met, trow[ib], -1)
    skin = met & (d_ == hd); skin[skin] = isskin[r_[skin]]
    lab, n = ndi.label(~skin); hole = None
    for k in range(1, n + 1):
        c = lab == k; yy, xx = np.nonzero(c)
        if yy.min() == 0 or yy.max() == shp[0] - 1 or xx.min() == 0 or xx.max() == shp[1] - 1: continue
        if hole is None or c.sum() > hole.sum(): hole = c
    lining = hole & (d_ == hd); litl = lining & (lum > lit); dist = ndi.distance_transform_edt(~skin)
    mouthd = hole & np.isin(d_, [i for i, nme in enumerate(names) if headdraw[i] and nme not in ('head',)]); other = hole & ~lining & ~mouthd
    il, ni = ndi.label(litl, structure=np.ones((3, 3))); isl = []
    for k in range(1, ni + 1):
        c = il == k; yy, xx = np.nonzero(c); rows, cnt = np.unique(r_[c], return_counts=True); o = np.argsort(-cnt)
        g = Tg[rows[o[0]]]; col = still[c].mean(0)
        isl.append(dict(px=int(c.sum()), atStill=[int(round(xx.mean())) + x0, int(round(yy.mean())) + y0], furthestFromTheRingPx=round(float(dist[c].max()), 1), meanRGB=[round(float(v), 1) for v in col],
                        rows=[[int(rows[j]), int(cnt[j])] for j in o[:6]], itsMostMetTrianglesMiddleAtRestMm=[round(float(v), 1) for v in Pg[g].mean(0)]))
    isl.sort(key=lambda e: -e['px'])
    rep = dict(tool='mouth_map.py', head=os.path.basename(glb), pose=pose, box=box, litOver=lit, openingPx=int(hole.sum()), liningOrBagPx=int(lining.sum()), litLiningPx=int(litl.sum()),
               litLiningPxOver2PxFromTheRing=int((litl & (dist > 2)).sum()), islands=len(isl), islandsOver2PxFromTheRing=sum(1 for e in isl if e['furthestFromTheRingPx'] > 2),
               pxOfIslandsOver2PxFromTheRing=sum(e['px'] for e in isl if e['furthestFromTheRingPx'] > 2), mouthsOwnDrawPx=int(mouthd.sum()), anythingElsePx=int(other.sum()),
               nothingMetPx=int((hole & ~met).sum()), darkLiningMeanRGB=[round(float(v), 1) for v in still[lining & ~litl].mean(0)], darkLiningMostLuminance=round(float(lum[lining & ~litl].max()), 1), theIslands=isl)
    print(json.dumps({k: v for k, v in rep.items() if k != 'theIslands'}))
    for e in isl[:12]: print('  ', e)
    if '--rows-in' in opt:                                       # the seen skin's rows in a box of the still: px, mean colour, where the triangle stands at rest
        bx = [int(v) for v in opt['--rows-in'].split(',')]; Y, X = np.mgrid[y0:y1, x0:x1]; sel = skin & (X >= bx[0]) & (X < bx[2]) & (Y >= bx[1]) & (Y < bx[3])
        rows, cnt = np.unique(r_[sel], return_counts=True); rep['seenSkinRowsIn'] = dict(box=bx, rows=[])
        for j in np.argsort(-cnt):
            c = sel & (r_ == rows[j]); g = Tg[rows[j]]; e = dict(row=int(rows[j]), px=int(cnt[j]), meanRGB=[round(float(v), 1) for v in still[c].mean(0)], points=[int(v) for v in g], middleAtRestMm=[round(float(v), 1) for v in Pg[g].mean(0)])
            rep['seenSkinRowsIn']['rows'].append(e); print('   row', e)
    if '--skin-npz' in opt:                                      # the seen skin's px in the box, as neck_read.py --trace names them
        ys_, xs_ = np.nonzero(skin); np.savez_compressed(opt['--skin-npz'], ys=ys_ + y0, xs=xs_ + x0, row=r_[ys_, xs_])
    if '--out' in opt: json.dump(rep, open(opt['--out'], 'w'), indent=1)
    if '--map' in opt:
        M = still.astype(np.uint8).copy(); M[lining & ~litl] = (0, 0, 0); M[litl] = (255, 40, 40); M[mouthd] = (60, 90, 230); M[other] = (40, 200, 60)
        Image.fromarray(np.hstack([still.astype(np.uint8), M])).resize((shp[1] * 12, shp[0] * 6), Image.NEAREST).save(opt['--map'])


if __name__ == '__main__':
    main()
