"""Bake the normal picture's texels under the crown's and sides' hair rows of a rough head anew from Brandon's file (B1571 (3)). A trial: the output is a
trial copy, not a bound file.

  python3 -B hair_normal_bake.py --head rough.glb [--times 1|2] [--nearest] [--sigma 0.5 | --lockMm 3 --near 400] [--out trial.glb] [--patch texels.npz] [--json out.json] [--rowsNpz rows.npz --rowsKey dense]

The head's draw has no TANGENT, so the game (three.js) makes the frame of each px from the row itself: with Pu, Pv the row's change of place for one step of
u, v, N the px' own normal and d the sign of (Pu x Pv) . (the row's face normal): T = d Pv x N, B = d N x Pu, both divided by the longer of the two, and the
normal drawn is T mx - B my + N mz made unit (GLTFLoader turns the picture's y when a draw has no TANGENT). This tool writes, for every texel under a crown
or side hair row and under no row that is not hair, the (mx, my, mz) that makes that the normal of Brandon's file there.
Brandon's normal there: each of his kept hair points carries his point normal turned by his own normal picture (the same frame rule, from his own rows;
his picture read at the point's uv); from the texel's place on the rough row a line runs along the row's normal; his points near that line (the 16 nearest
to the line's point level with his nearest point) are averaged with a weight falling with their distance from the line (--sigma texels wide); his points whose normal
is turned away from the row's own (an under side, an inner layer) are left out, and a texel with none left is laid flat.
A normal that stands under 3 degrees over the row's plane is lifted to 3 degrees. Texels within 1 texel of the baked ones, under no row, take the nearest
baked value (the game reads with a linear filter). --times 2: the whole picture is first made twice the size (bicubic; --nearest: each texel written four times, which a PNG packs smaller), then the same texels are baked.
The check `presentAgainstHis`: the picture as it stands, decoded by the same rule, against his normals (degrees), beside a flat picture and beside the
same decode with y not turned: if the rule is right the first is the smallest."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

def row_frames(P, UV, T):
    """per row: Pu, Pv (change of place for one step of u, v) and d = sign((Pu x Pv) . face normal)"""
    p0, p1, p2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; du1 = UV[T[:, 1]] - UV[T[:, 0]]; du2 = UV[T[:, 2]] - UV[T[:, 0]]
    det = du1[:, 0] * du2[:, 1] - du2[:, 0] * du1[:, 1]; ok = np.abs(det) > 1e-14; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)[:, None]
    Pu = (e1 * du2[:, 1:2] - e2 * du1[:, 1:2]) * inv; Pv = (e2 * du1[:, 0:1] - e1 * du2[:, 0:1]) * inv; fn = np.cross(e1, e2)
    d = np.sign((np.cross(Pu, Pv) * fn).sum(1)); d[d == 0] = 1; return Pu, Pv, d, ok

def frame(Pu, Pv, d, N):
    Tn = d[:, None] * np.cross(Pv, N); Bn = d[:, None] * np.cross(N, Pu); s = 1 / np.sqrt(np.maximum(np.maximum((Tn * Tn).sum(1), (Bn * Bn).sum(1)), 1e-30))[:, None]; return Tn * s, Bn * s

def his_normals(a):
    """his kept hair points in the head file's frame (m) and their normals as his own picture turns them"""
    F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); T = I[kept].astype(np.int64)
    P = np.load(a.his + '/P.npy').astype(np.float64); N = unit(np.load(a.his + '/N.npy').astype(np.float64)); UV = np.load(a.his + '/UV.npy').astype(np.float64); R = np.array(F['R'])
    Pu, Pv, d, ok = row_frames(P, UV, T); ids = np.unique(T); n = len(P); w = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) * ok
    aPu = np.zeros((n, 3)); aPv = np.zeros((n, 3)); aD = np.zeros(n)
    for k in range(3):
        for c in range(3): aPu[:, c] += np.bincount(T[:, k], unit(Pu)[:, c] * w, n); aPv[:, c] += np.bincount(T[:, k], unit(Pv)[:, c] * w, n)
        aD += np.bincount(T[:, k], d * w, n)
    Np = N[ids]; Tn, Bn = frame(aPu[ids], aPv[ids], np.where(aD[ids] >= 0, 1.0, -1.0), Np)
    pic = np.asarray(Image.open(a.hisNormal).convert('RGB')).astype(np.float64); S = pic.shape[0]; uv = UV[ids]; x = np.clip((uv[:, 0] * S).astype(int), 0, S - 1); y = np.clip((uv[:, 1] * S).astype(int), 0, S - 1)
    m = pic[y, x] / 127.5 - 1; sh = unit(Tn * m[:, 0:1] - Bn * m[:, 1:2] + Np * m[:, 2:3]); tilt = np.degrees(np.arccos(np.clip((sh * Np).sum(1), -1, 1)))
    return F['s'] * (P[ids] @ R.T) + np.array(F['t']), unit(sh @ R.T), unit(Np @ R.T), {'points': int(len(ids)), 'hisPictureTurnsHisPointNormalDeg_mean_p95': [round(float(tilt.mean()), 2), round(float(np.percentile(tilt, 95)), 2)]}

def cover(UV, T, rows, S, slack=0.02):
    """texel -> row and the three weights (the last row drawn wins)"""
    who = np.full((S, S), -1, np.int64); W = np.zeros((S, S, 3))
    for r in rows:
        uv = UV[T[r]] * S; x0 = int(max(np.floor(uv[:, 0].min()), 0)); x1 = int(min(np.ceil(uv[:, 0].max()), S - 1)); y0 = int(max(np.floor(uv[:, 1].min()), 0)); y1 = int(min(np.ceil(uv[:, 1].max()), S - 1))
        d = (uv[1, 1] - uv[2, 1]) * (uv[0, 0] - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (uv[0, 1] - uv[2, 1])
        if abs(d) < 1e-12 or x1 < x0 or y1 < y0: continue
        gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; gx = gx + 0.5; gy = gy + 0.5
        w0 = ((uv[1, 1] - uv[2, 1]) * (gx - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (gy - uv[2, 1])) / d; w1 = ((uv[2, 1] - uv[0, 1]) * (gx - uv[2, 0]) + (uv[0, 0] - uv[2, 0]) * (gy - uv[2, 1])) / d; w2 = 1 - w0 - w1
        m = (w0 >= -slack) & (w1 >= -slack) & (w2 >= -slack); sw = who[y0:y1 + 1, x0:x1 + 1]; sw[m] = r; sW = W[y0:y1 + 1, x0:x1 + 1]; sW[m] = np.stack([w0, w1, w2], -1)[m]
    return who, W

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--times', type=int, default=1); ap.add_argument('--sigma', type=float, default=0.5); ap.add_argument('--near', type=int, default=16); ap.add_argument('--nearest', action='store_true'); ap.add_argument('--lockMm', type=float, help='only his relief that is this far apart or more: his normals within 3 sigma of the line are averaged with a bell of sigma 0.187 x this (half the height of a wave of this length stays, 0.06 of one half as long, 0.84 of one twice as long); give --near large enough to hold them all')
    ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--out'); ap.add_argument('--patch'); ap.add_argument('--json'); ap.add_argument('--square', help='col,row,side: bake ONLY the hair rows whose three points lie in this square of the picture (a rim trial\'s chart, rim_chart.py), not the crown and sides')
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--hisNormal', default='/tmp/tripo/donnie/image2.png'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
    ap.add_argument('--rowsNpz', help='bake ONLY the rows listed in this npz under --rowsKey (tools/hair_seen_texels.py --rows; for a re-packed copy of tools/hair_repack_trial.py)'); ap.add_argument('--rowsKey', default='dense')
    a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]
    J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; UV = M['UV']; Nv = unit(M['N']); part = M['part'].ravel()
    mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; ni = J['textures'][mat['normalTexture']['index']]['source']; v = J['bufferViews'][J['images'][ni]['bufferView']]
    raw = bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]); im0 = Image.open(io.BytesIO(raw)).convert('RGB'); S0 = im0.size[0]; S = S0 * a.times
    im = im0 if a.times == 1 else im0.resize((S, S), Image.NEAREST if a.nearest else Image.BICUBIC); pic = np.asarray(im).copy()
    hair = (part[T] == 6).all(1); mid = P[T].mean(1) * 1000; fringe = hair & (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin); cs = hair & ~fringe
    if a.square: c0_, r0_, sd_ = [int(v_) for v_ in a.square.split(',')]; q_ = UV[T] * S0; cs = hair & ((q_[:, :, 0] >= c0_) & (q_[:, :, 0] <= c0_ + sd_) & (q_[:, :, 1] >= r0_) & (q_[:, :, 1] <= r0_ + sd_)).all(1)
    if a.rowsNpz: cs = np.zeros(len(T), bool); cs[np.load(a.rowsNpz)[a.rowsKey]] = True; assert hair[cs].all(), 'a listed row is not all hair'
    whoC, W = cover(UV, T, np.where(cs)[0], S); whoO, _ = cover(UV, T, np.where(~cs)[0], S); sel = (whoC >= 0) & (whoO < 0); yy, xx = np.where(sel); r = whoC[yy, xx]; w = W[yy, xx]
    w = np.clip(w, 0, None); w /= w.sum(1, keepdims=True); p = (P[T[r]] * w[:, :, None]).sum(1); n0 = unit((Nv[T[r]] * w[:, :, None]).sum(1))
    Pu, Pv, d, ok = row_frames(P, UV, T); Tn, Bn = frame(Pu[r], Pv[r], d[r], n0)
    area = 0.5 * np.linalg.norm(np.cross(P[T[cs, 1]] - P[T[cs, 0]], P[T[cs, 2]] - P[T[cs, 0]]), axis=1).sum() * 1e6; mmTexel = float(np.sqrt(area / max(len(r), 1)))
    HP, HS, HN, hinfo = his_normals(a); tree = cKDTree(HP); d0, i0 = tree.query(p, k=1, workers=-1); foot = p + ((HP[i0] - p) * n0).sum(1, keepdims=True) * n0
    sg = (a.sigma * mmTexel if not a.lockMm else 0.187 * a.lockMm) / 1000; reach = np.inf if not a.lockMm else 3 * sg; tgt = np.zeros_like(p); tgtPlain = np.zeros_like(p); none = np.zeros(len(p), bool); used = np.zeros(len(p)); HPx = np.vstack([HP, [[1e9, 1e9, 1e9]]]); HSx = np.vstack([HS, [[0, 0, 0]]]); HNx = np.vstack([HN, [[0, 0, 0]]])
    for c0 in range(0, len(p), 8000):
        sl = slice(c0, c0 + 8000); dk, ik = tree.query(foot[sl], k=a.near, distance_upper_bound=reach, workers=-1); got = np.isfinite(dk); q = HPx[ik] - p[sl][:, None, :]; lat = q - (q * n0[sl][:, None, :]).sum(2, keepdims=True) * n0[sl][:, None, :]
        facing = np.clip(((HSx[ik] * n0[sl][:, None, :]).sum(2) - 0.1) / 0.2, 0, 1) * got        # his points whose normal is turned away from the row's (an under side, an inner layer) are left out
        wt = (np.exp(-np.where(got, (lat * lat).sum(2), 0) / (2 * sg * sg)) + 1e-12) * facing; nn_ = wt.sum(1) < 1e-9; wt[nn_] = 1e-12; tg = unit((HSx[ik] * wt[:, :, None]).sum(1)); tp = unit((HNx[ik] * wt[:, :, None]).sum(1)); tg[nn_] = n0[sl][nn_]; tp[nn_] = n0[sl][nn_]
        tgt[sl] = tg; tgtPlain[sl] = tp; none[sl] = nn_; used[sl] = got.sum(1)
    ang = lambda u, w_: np.degrees(np.arccos(np.clip((u * w_).sum(1), -1, 1))); st = lambda x: [round(float(x.mean()), 2), round(float(np.percentile(x, 50)), 2), round(float(np.percentile(x, 95)), 2)]
    dec = lambda m, ysign: unit(Tn * m[:, 0:1] + ysign * Bn * m[:, 1:2] + n0 * m[:, 2:3]); now = unit(pic[yy, xx].astype(np.float64) / 127.5 - 1)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_normal_bake.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'pictureWas': S0, 'pictureNow': S, 'times': a.times, 'madeLargerBy': None if a.times == 1 else ('each texel four times' if a.nearest else 'bicubic'), 'sigmaTexels': a.sigma,
           'onlyTheRowsInSquare_col_row_side': a.square, 'onlyTheRowsListed': a.rowsNpz and [os.path.basename(a.rowsNpz), a.rowsKey], 'crownAndSidesRows': int(cs.sum()), 'lockMm': a.lockMm, 'bellSigmaMm': round(sg * 1000, 3), 'hisPointsAskedForATexel': a.near, 'hisPointsUsedForATexel_least_middle_most': [int(used.min()), float(np.median(used)), int(used.max())], 'texelsWhoseHisPointsFilledTheAsk': int((used >= a.near).sum()), 'texelsBaked': int(len(r)), 'mmATexel': round(mmTexel, 3), 'his': hinfo, 'hisNearestPointMm_mean_p95': [round(float(d0.mean() * 1000), 3), round(float(np.percentile(d0, 95) * 1000), 3)],
           'texelsWhereNoneOfHisPointsFacesTheRow_laidFlat': int(none.sum()), 'presentAgainstHis_deg_mean_mid_p95': {'asTheGameDecodes': st(ang(dec(now, -1.0), tgt)), 'yNotTurned': st(ang(dec(now, 1.0), tgt)), 'aFlatPicture': st(ang(n0, tgt))}}
    Minv = np.linalg.inv(np.stack([Tn, Bn, n0], -1)); c = (Minv @ tgt[:, :, None])[:, :, 0]; lo = np.sin(np.radians(3.0)); c = unit(c); low = c[:, 2] < lo
    c[low, 2] = lo; c[low, :2] = unit(c[low, :2]) * np.sqrt(1 - lo * lo); m = np.stack([c[:, 0], -c[:, 1], c[:, 2]], -1); px = np.clip(np.round((m + 1) * 127.5), 0, 255).astype(np.uint8)
    out['liftedTo3Deg'] = int(low.sum()); out['bakedAgainstHis_deg_mean_mid_p95'] = st(ang(dec(unit(px.astype(np.float64) / 127.5 - 1), -1.0), tgt)); out['hisPictureAgainstHisPointNormalsAtTheTexels_deg_mean_mid_p95'] = st(ang(tgt, tgtPlain))
    pic2 = pic.copy(); pic2[yy, xx] = px; free = (whoC < 0) & (whoO < 0); ring = nd.binary_dilation(sel, iterations=1) & free
    if ring.any(): idx = nd.distance_transform_edt(~sel, return_distances=False, return_indices=True); ry, rx = np.where(ring); pic2[ry, rx] = pic2[idx[0][ry, rx], idx[1][ry, rx]]
    out['texelsOfTheBorderFilled'] = int(ring.sum()); bio = io.BytesIO(); Image.fromarray(pic2).save(bio, 'PNG', optimize=True); png = bio.getvalue(); out['normalPngBytesWas'] = len(raw); out['normalPngBytesNow'] = len(png)
    if a.patch: ch = (pic2 != pic).any(2); cy, cx = np.where(ch); np.savez_compressed(a.patch, texel_row=cy.astype(np.int32), texel_col=cx.astype(np.int32), was=pic[ch], to=pic2[ch], size=np.int32(S), times=np.int32(a.times))
    if a.out:
        B2 = bytearray(B) + b'\x00' * ((-len(B)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(png)}); B2.extend(png); J['images'][ni]['bufferView'] = len(J['bufferViews']) - 1; g.save(a.out, J, B2)
        out['trial'] = os.path.basename(a.out); out['trialSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['trialBytes'] = os.path.getsize(a.out); out['headBytes'] = os.path.getsize(a.head)
        out['heavierIfTheOldPictureWereTakenOut'] = len(png) - len(raw); out['note'] = 'the trial copy still carries the old picture\'s bytes unused; the weight a bound file would gain is normalPngBytesNow - normalPngBytesWas'
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
