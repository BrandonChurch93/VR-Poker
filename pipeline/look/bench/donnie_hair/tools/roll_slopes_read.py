"""A reading (B1796 (5)), nothing is made: the bound normal picture's slopes on the roll of hair above the fringe against the normals of Brandon's rows at the same places,
for a named frame of the seat (at rest, turned to the player).

  python3 -B roll_slopes_read.py --head rough.glb --record still.png.record.json --box x0,y0,x1,y1 [--name rest] [--near 48] [--json out.json]

The texels read: those under the crown's and sides' hair rows (as hair_normal_bake.py takes them) whose place on the head, put into the room by the still's record (the
head's centre and forward; up is the room's up) and through the record's camera (place, aim, upright field of view; 1920 x 1080), falls in --box of the still and whose
row faces the eye. No hiding of one row by another is reckoned.
For each texel: his points within 3 sigma of the texel's foot on his surface (sigma half a texel; the --near nearest at most), each with his point normal turned by his
own normal picture, those turned away from the row left out (as the bake does).
  THE SLOPES: the angle of the bound picture's normal (as the game decodes it) from the row's own normal, his mean normal's angle from the row's normal, each single point
  of his from the row's normal, and the bound normal's angle from his mean normal (a flat picture's beside it).
  HIS SPREAD: the angle of his single points from their own mean in the texel: what one normal a texel cannot hold.
  THE LIGHT A SURFACE TAKES FROM A DIRECTION d, max(0, n . d), averaged over the texels (each texel weighted by how much it faces the eye): by his single points (what his
  rows take), by his mean normal (what a perfect picture of this size would take), by the bound picture's normal, by the row's own normal (a flat picture).
  Directions: toward the eye; the room's up; toward --lamp (a point of the room; default 0,1.8,0: over the table's middle, the height RECKONED, the lamp's own place is not read from the game).
This is a reading of directions only; the game's lights (lamp, wide, men's lights, the head material's own terms) are not reckoned."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hair_normal_bake import his_normals, row_frames, frame, cover, unit

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--record', required=True); ap.add_argument('--box', required=True); ap.add_argument('--name', default=''); ap.add_argument('--near', type=int, default=48); ap.add_argument('--json'); ap.add_argument('--lamp', default='0,1.8,0')
    ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0)
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--hisNormal', default='/tmp/tripo/donnie/image2.png'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
    a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; bx = [float(v) for v in a.box.split(',')]
    J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; UV = M['UV']; Nv = unit(M['N']); part = M['part'].ravel()
    mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; ni = J['textures'][mat['normalTexture']['index']]['source']; v = J['bufferViews'][J['images'][ni]['bufferView']]
    pic = np.asarray(Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]))).convert('RGB')); S = pic.shape[0]
    hair = (part[T] == 6).all(1); mid = P[T].mean(1) * 1000; fringe = hair & (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin); cs = hair & ~fringe
    whoC, W = cover(UV, T, np.where(cs)[0], S); whoO, _ = cover(UV, T, np.where(~cs)[0], S); sel = (whoC >= 0) & (whoO < 0); yy, xx = np.where(sel); r = whoC[yy, xx]; w = np.clip(W[yy, xx], 0, None); w /= w.sum(1, keepdims=True)
    p = (P[T[r]] * w[:, :, None]).sum(1); n0 = unit((Nv[T[r]] * w[:, :, None]).sum(1))
    R_ = json.load(open(a.record)); ad = R_['asDrawn']; f = unit(np.array(ad['headsForwardInTheRoom'], float)); cen = np.array(ad['centreInTheRoomM'], float); c0 = np.array(R_['centreInTheHeadFileM'], float); cam = R_['camera']; C = np.array(cam['placeM'], float); A_ = np.array(cam['aimM'], float)
    xa = unit(np.cross([0, 1, 0], f)); ya = np.cross(f, xa); Rm = np.stack([xa, ya, f], 1)      # head file (x, y, z) -> room; the head's forward is its +z
    pr = cen + (p - c0) @ Rm.T; nr = n0 @ Rm.T; fw = unit(A_ - C); rt = unit(np.cross(fw, [0, 1, 0])); up = np.cross(rt, fw); q = pr - C; zc = q @ fw; fl = 540 / np.tan(np.radians(cam['fovDeg']) / 2)
    px = 960 + fl * (q @ rt) / zc; py = 540 - fl * (q @ up) / zc; toEye = unit(C - pr); face = (nr * toEye).sum(1)
    inb = (px >= bx[0]) & (px <= bx[2]) & (py >= bx[1]) & (py <= bx[3]) & (face > 0.05); k = np.where(inb)[0]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/roll_slopes_read.py', 'frame': a.name, 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'record': os.path.basename(a.record), 'box': bx, 'headsForwardInTheRoom': f.round(4).tolist(), 'crownAndSidesTexels': int(len(r)), 'texelsRead': int(len(k)),
           'theHeadsCentreFallsAtPx': [round(float(960 + fl * ((cen - C) @ rt) / ((cen - C) @ fw)), 1), round(float(540 - fl * ((cen - C) @ up) / ((cen - C) @ fw)), 1)], 'thoseTexelsPx_x_y_least_most': [[round(float(px[k].min()), 1), round(float(px[k].max()), 1)], [round(float(py[k].min()), 1), round(float(py[k].max()), 1)]] if len(k) else None}
    assert len(k) > 50, 'too few texels in the box: %d' % len(k)
    p = p[k]; n0 = n0[k]; r = r[k]; wt_eye = face[k]; area = 0.5 * np.linalg.norm(np.cross(P[T[cs, 1]] - P[T[cs, 0]], P[T[cs, 2]] - P[T[cs, 0]]), axis=1).sum() * 1e6; mmT = float(np.sqrt(area / max(int(sel.sum()), 1))); sg = 0.5 * mmT / 1000
    Pu, Pv, d, ok = row_frames(P, UV, T); Tn, Bn = frame(Pu[r], Pv[r], d[r], n0); m = unit(pic[yy[k], xx[k]].astype(np.float64) / 127.5 - 1); bnd = unit(Tn * m[:, 0:1] - Bn * m[:, 1:2] + n0 * m[:, 2:3])
    HP, HS, HN, hinfo = his_normals(a); tree = cKDTree(HP); d0, i0 = tree.query(p, k=1, workers=-1); foot = p + ((HP[i0] - p) * n0).sum(1, keepdims=True) * n0
    dk, ik = tree.query(foot, k=a.near, distance_upper_bound=3 * sg, workers=-1); got = np.isfinite(dk); HSx = np.vstack([HS, [[0, 0, 0]]]); hn = HSx[ik]; fc = ((hn * n0[:, None, :]).sum(2) > 0.1) & got; cnt = fc.sum(1); has = cnt > 0
    mean = unit((hn * fc[:, :, None]).sum(1)); mean[~has] = n0[~has]; ang = lambda u, v_: np.degrees(np.arccos(np.clip((u * v_).sum(-1), -1, 1))); st = lambda x: [round(float(np.mean(x)), 2), round(float(np.percentile(x, 50)), 2), round(float(np.percentile(x, 95)), 2)]
    single_row = ang(hn, n0[:, None, :])[fc]; single_mean = ang(hn, mean[:, None, :])[fc]; Rlen = np.linalg.norm((hn * fc[:, :, None]).sum(1), axis=1) / np.maximum(cnt, 1)
    out.update({'mmATexel': round(mmT, 3), 'hisPointsWithinMm': round(3 * sg * 1000, 2), 'hisPointsATexel_least_middle_most': [int(cnt.min()), float(np.median(cnt)), int(cnt.max())], 'texelsWithNoPointOfHisFacingTheRow': int((~has).sum()),
                'slopes_deg_mean_middle_95th': {'boundPictureFromTheRowsNormal': st(ang(bnd, n0)), 'hisMeanFromTheRowsNormal': st(ang(mean, n0)[has]), 'hisSinglePointsFromTheRowsNormal': st(single_row), 'boundPictureFromHisMean': st(ang(bnd, mean)[has]), 'aFlatPictureFromHisMean': st(ang(n0, mean)[has])},
                'hisSpreadInATexel': {'hisSinglePointsFromTheirOwnMean_deg_mean_middle_95th': st(single_mean), 'lengthOfTheMeanOfHisUnitNormals_mean_middle_5th': [round(float(Rlen[has].mean()), 4), round(float(np.median(Rlen[has])), 4), round(float(np.percentile(Rlen[has], 5)), 4)]}})
    lamp = np.array([float(x) for x in a.lamp.split(',')]); dirs = {'towardTheEye': unit(C - cen), 'theRoomsUp': np.array([0, 1.0, 0]), 'towardTheLampsReckonedPlace': unit(lamp - cen)}; lt = {}
    for nm, D in dirs.items():
        Dh = D @ Rm          # the room's direction in the head file's frame
        hs = np.clip((hn * Dh).sum(2), 0, None); hsm = (hs * fc).sum(1) / np.maximum(cnt, 1); wgt = wt_eye * has; av = lambda x: round(float((x * wgt).sum() / wgt.sum()), 4)
        e = {'directionInTheRoom': D.round(4).tolist(), 'bySinglePointsOfHis': av(hsm), 'byHisMeanNormal': av(np.clip(mean @ Dh, 0, None)), 'byTheBoundPicture': av(np.clip(bnd @ Dh, 0, None)), 'byAFlatPicture': av(np.clip(n0 @ Dh, 0, None))}
        e['boundOverHisSinglePoints'] = round(e['byTheBoundPicture'] / max(e['bySinglePointsOfHis'], 1e-9), 3); e['hisMeanOverHisSinglePoints'] = round(e['byHisMeanNormal'] / max(e['bySinglePointsOfHis'], 1e-9), 3); e['flatOverHisSinglePoints'] = round(e['byAFlatPicture'] / max(e['bySinglePointsOfHis'], 1e-9), 3)
        e['hisPointsTakingNoLight_in100'] = round(100 * float(((hs <= 0) & fc).sum() / max(fc.sum(), 1)), 1); e['boundTexelsTakingNoLight_in100'] = round(100 * float(((bnd @ Dh) <= 0).mean()), 1); lt[nm] = e
    out['lightTakenFromADirection_max0_nDotD'] = lt
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out))

if __name__ == '__main__': main()
