#!/usr/bin/env python3
"""forehead_read.py: B1431 (3): the dark and pale marks on the forehead's own skin that the hair's draws leave uncovered, read from the seat
against Brandon's file drawn by the same camera (numpy, scipy, PIL; reads only).

    python3 forehead_read.py DUMP_DIR TIER_STILL.png HIS_STILL.png --hair-rows A:B | --hair-draw NAME --skin-rows A:B[,..] [--box x0,y0,x1,y1]
                             [--pose rest] [--report r.json] [--map m.png]

DUMP_DIR is neck_probe.mjs --dumps of the same run as TIER_STILL (where every point stands in the room; the camera is read from its
dump.meta.json). HIS_STILL is seat_pair.mjs --his at that camera: his file as it came, standing where the tiers stand.
Each px of the box is given its foremost triangle (neck_read.py's raster): SKIN when that is one of --skin-rows of the draw `head`, HAIR when it
is of the hair (--hair-rows of the draw `head` on rough, or the draw named by --hair-draw on film).
  dark    a SKIN px whose luminance is under half the middle luminance of the box's SKIN px.
  pale    a SKIN px whose luminance is over 1.12 of the middle of the SKIN px within 12 px of it and that lies within 6 px of a HAIR px or of a dark px.
For each: px, pieces (8-joined), each piece's box, its width (twice its deepest px's distance to its own edge) in px and mm, and its luminance
over the skin's middle. Against his file, at the same px: how many are hair-dark there (luminance under half HIS skin's middle), how many are skin.
mm a px is read from the dump: the middle distance between the box's SKIN px's places in the room over their distance in px.
"""
import argparse, json, os, sys
import numpy as np
from scipy import ndimage as ni
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_read import camera, raster
ap = argparse.ArgumentParser(); ap.add_argument('dump'); ap.add_argument('still'); ap.add_argument('his'); ap.add_argument('--hair-rows'); ap.add_argument('--hair-draw'); ap.add_argument('--skin-rows', required=True)
ap.add_argument('--box', default='0,0,1280,720'); ap.add_argument('--pose', default='rest'); ap.add_argument('--report'); ap.add_argument('--map'); a = ap.parse_args()
meta = json.load(open(os.path.join(a.dump, 'dump.meta.json'))); project, PW, PH = camera(meta)
off = 0; tri = []; tdraw = []; trow = []; names = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0]); names.append(s['name']); off += len(s['pointRows'])
tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); ids = np.arange(len(tri)); side = np.array([s['side'] for s in meta['sel']])[tdraw]
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; shp = (y1 - y0, x1 - x0)
Pw = np.fromfile(os.path.join(a.dump, a.pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(Pw)
A = px[tri]; ar = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0]); front = ar < 0
drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front); zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], (x0, y0, x1, y1), zb, ib)
hd = names.index('head'); got = ib >= 0; d_ = np.where(got, tdraw[ib], -1); r_ = np.where(got, trow[ib], -1)
inr = lambda r, spans: np.any([(r >= s) & (r < e) for s, e in spans], axis=0)
skin = (d_ == hd) & inr(r_, [tuple(int(v) for v in s.split(':')) for s in a.skin_rows.split(',')])
hair = ((d_ == hd) & inr(r_, [tuple(int(v) for v in a.hair_rows.split(':'))])) if a.hair_rows else (d_ == names.index(a.hair_draw))
LW = np.array([0.2126, 0.7152, 0.0722]); S = np.asarray(Image.open(a.still).convert('RGB')).astype(float)[y0:y1, x0:x1]; H = np.asarray(Image.open(a.his).convert('RGB')).astype(float)[y0:y1, x0:x1]
ls, lh = S @ LW, H @ LW; mid = float(np.median(ls[skin])); hisSkin = (H[..., 0] > H[..., 1] + 20) & (lh > 60); midH = float(np.median(lh[hisSkin]))
# mm a px, from the dump: the depth of the skin's px and the camera's angle
c = meta['camera']; mmpx = float(np.median(zb[skin]) * 2 * np.tan(np.radians(c['fovDeg']) / 2) / PH)
dark = skin & (ls < 0.5 * mid)
loc = ni.median_filter(np.where(skin, ls, mid), size=25); near = ni.binary_dilation(hair | dark, iterations=6); pale = skin & ~dark & (ls > 1.12 * loc) & near
def pieces(m, least=4):
    lab, n = ni.label(m, structure=np.ones((3, 3))); out = []
    for i in range(1, n + 1):
        p = lab == i; k = int(p.sum())
        if k < least: continue
        ys, xs = np.nonzero(p); w = 2 * float(ni.distance_transform_edt(p).max())
        out.append(dict(px=k, box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0], widthPx=round(w, 1), widthMm=round(w * mmpx, 2), luminanceOverTheSkins=round(float(ls[p].mean() / mid), 2),
                        inHisFile=dict(hairDark=int((lh[p] < 0.5 * midH).sum()), skin=int((lh[p] >= 0.5 * midH).sum()), luminanceOverHisSkins=round(float(lh[p].mean() / midH), 2))))
    return n, sorted(out, key=lambda e: -e['px'])
def block(m):
    n, ps = pieces(m); return dict(px=int(m.sum()), pieces=n, piecesOf4PxOrMore=len(ps), widestPx=max((e['widthPx'] for e in ps), default=0), widestMm=max((e['widthMm'] for e in ps), default=0),
                                   luminanceOverTheSkins=round(float(ls[m].mean() / mid), 2) if m.any() else None,
                                   inHisFile=dict(hairDark=int((lh[m] < 0.5 * midH).sum()), skin=int((lh[m] >= 0.5 * midH).sum()), paleThere=int((lh[m] > 1.12 * midH).sum())), thePieces=ps[:12])
rep = dict(tool='pipeline/heads/donnie/tripo/forehead_read.py', still=os.path.basename(a.still), his=os.path.basename(a.his), box=[x0, y0, x1, y1], camera=c, mmAPx=round(mmpx, 3),
           px=dict(skin=int(skin.sum()), hair=int(hair.sum())), skinsMiddleLuminance=round(mid, 1), hisSkinsMiddleLuminance=round(midH, 1), dark=block(dark), pale=block(pale))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
if a.map:
    M = S.astype(np.uint8).copy(); M[hair] = (M[hair] * 0.4).astype(np.uint8); M[dark] = (255, 0, 0); M[pale] = (0, 255, 255)
    Image.fromarray(np.vstack([H.astype(np.uint8), S.astype(np.uint8), M])).save(a.map)
print(json.dumps(rep)[:3000])
