"""A reckoning on two stills, nothing drawn: of the px over --off off his file on the rough's hair outside the fringe (the crown and the sides), how many stay
over --off when the rough's hair there is brought to his mean colour by one gain; and the texels those rows would need at --mm a texel.

  python3 -B hair_gain_reckon.py --dir DIR --name bound --head rough.glb [--views rest,toPlayer] [--off 30] [--mm 0.8] --json out.json

DIR holds NAME.rough.VIEW.png with its record and his.rough.VIEW.png. Crown and sides = px where a hair row (three points of _PART 6) with its middle outside the
fringe window is the nearest row to the camera (tip_rows.cam). Gains, each reckoned on those px alone and laid on those px alone:
  one   = one number for the three channels: his mean of r+g+b over the rough's;
  three = one number a channel: his mean over the rough's, channel by channel (this one makes the mean colour his);
each on the picture's values as stored, and again on the values taken back to linear light (sRGB) and stored again. Values clipped at 255.
"smoothed" = both stills averaged over a square of --smooth mm a side (two of his grooves' 1.6 mm), within the crown and sides' px alone, then counted the same way,
as drawn and after the three gains on the stored values: what stays is broader than the grooves (the hair's large light and dark), what goes is finer.
"hisToo" = the same on the px of the crown and sides where a hair point of his file (the kept list, in the head file's frame) also falls within 1 px."""
import sys, os, json, argparse
import numpy as np
from PIL import Image
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from tip_rows import cam, raster
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--name', default='bound'); ap.add_argument('--head', required=True); ap.add_argument('--views', default='rest,toPlayer'); ap.add_argument('--off', type=int, default=30); ap.add_argument('--mm', type=float, default=0.8); ap.add_argument('--smooth', type=float, default=3.2)
ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--json')
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]
lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4); enc = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)
M = g.read_mesh(*g.load(a.head), 'head'); P = M['P'].astype(float); T = M['T']; part = M['part'].ravel(); hair = (part[T] == 6).all(1); mid = P[T].mean(1) * 1000
fr = hair & (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin); cs = hair & ~fr
ar = 0.5 * np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) * 1e6
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); q = np.unique(I[kept]); HP = F['s'] * (np.load(a.his + '/P.npy')[q].astype(float) @ np.array(F['R']).T) + np.array(F['t'])
out = {'head': os.path.basename(a.head), 'name': a.name, 'off': a.off, 'window': a.win, 'rows': {'hair': int(hair.sum()), 'fringe': int(fr.sum()), 'crownAndSides': int(cs.sum())},
       'crownAndSidesAreaMm2': round(float(ar[cs].sum()), 1), 'mmATexel': a.mm, 'texelsTheyWouldNeed': int(round(ar[cs].sum() / a.mm ** 2)), 'views': {}}
for v in a.views.split(','):
    st = f'{a.dir}/{a.name}.rough.{v}.png'; im = np.asarray(Image.open(st).convert('RGB')).astype(float); his = np.asarray(Image.open(f'{a.dir}/his.rough.{v}.png').convert('RGB')).astype(float); rec = json.load(open(st + '.record.json')); W, H, proj = cam(rec)
    who = raster(proj(P), T, W, H); on = who >= 0; m = on & cs[np.clip(who, 0, None)]; S = proj(HP); ok = (S[:, 2] > 0) & (S[:, 0] >= 0) & (S[:, 0] < W) & (S[:, 1] >= 0) & (S[:, 1] < H)
    mh = np.zeros((H, W), bool); mh[S[ok, 1].astype(int), S[ok, 0].astype(int)] = True; mh = nd.binary_dilation(mh, iterations=1)
    o = {'fovDeg': rec['camera']['fovDeg'], 'headSha256': rec['head']['sha256'][:8]}
    for tag, mm in (('crownAndSides', m), ('hisToo', m & mh)):
        r = im[mm]; h = his[mm]; over = lambda x: int((np.abs(x - h).max(1) > a.off).sum()); rl = lin(r / 255); hl = lin(h / 255)
        g1 = h.sum() / r.sum(); g3 = h.mean(0) / r.mean(0); l1 = hl.sum() / rl.sum(); l3 = hl.mean(0) / rl.mean(0); back = lambda x: np.clip(enc(x), 0, 1) * 255
        o[tag] = {'px': int(mm.sum()), 'roughMeanRgb': [round(float(x), 1) for x in r.mean(0)], 'hisMeanRgb': [round(float(x), 1) for x in h.mean(0)], 'over_asDrawn': over(r),
                  'stored': {'oneGain': round(float(g1), 3), 'over_oneGain': over(np.clip(r * g1, 0, 255)), 'threeGains': [round(float(x), 3) for x in g3], 'over_threeGains': over(np.clip(r * g3, 0, 255))},
                  'linear': {'oneGain': round(float(l1), 3), 'over_oneGain': over(back(rl * l1)), 'threeGains': [round(float(x), 3) for x in l3], 'over_threeGains': over(back(rl * l3))}}
    c = np.array(rec['centreInTheHeadFileM'], float); sc = proj(np.array([c, c + [0.001, 0, 0], c + [0, 0.001, 0]])); pxmm = float(max(np.linalg.norm(sc[1, :2] - sc[0, :2]), np.linalg.norm(sc[2, :2] - sc[0, :2]))); k = max(int(round(a.smooth * pxmm)), 1)
    wgt = nd.uniform_filter(m.astype(float), k); sm = lambda x: nd.uniform_filter(x * m[..., None], (k, k, 1)) / np.maximum(wgt, 1e-9)[..., None]; rs = sm(im)[m]; hs = sm(his)[m]; g3 = his[m].mean(0) / im[m].mean(0)
    o['pxAMm'] = round(pxmm, 3); o['smoothed'] = {'squarePx': k, 'over_asDrawn': int((np.abs(rs - hs).max(1) > a.off).sum()), 'over_threeGainsStored': int((np.abs(np.clip(rs * g3, 0, 255) - hs).max(1) > a.off).sum())}
    out['views'][v] = o
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
