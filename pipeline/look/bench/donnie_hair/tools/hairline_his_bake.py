"""A trial on a COPY of a head (B1718 (4), B1762 (5), Vince): the colour texels under the head's hairline rows taken from Brandon's file at the same place on the head.
No point, row or unwrapping changes; only texels of the colour picture (with --normal also of the normal picture, see below). The output glb is a trial copy, not a bound file.

  python3 -B hairline_his_bake.py --head head.glb --rows 1682,1704,... --out trial.glb [--json out.json] [--fit] [--pad 2] [--his /tmp/tripo/vince] [--hisGlb his.inframe.glb] [--key vince.rough]

Each texel whose middle lies under one of --rows (numbered among the head draw's triangles from 0) gets its place on the head (mm, by the row's three points) and from it
the nearest point of Brandon's file (his arrays in --his put into the head's frame by --frames/--key; only his points within --near mm of the rows are looked at). The
texel takes his colour picture's value (the picture inside --hisGlb, read between its four nearest texels) at that point's place in his unwrapping.
--fit: his values are first put into the head picture's own scale: on the rows that touch --rows and are not among them (all hair or all skin), the same reading of his
  file is set against the head picture's texels as they stand, and one gain and one offset a channel are found by least squares; the json says them and what is left over.
--pad n: texels under NO row of the head that lie within n texels of a written texel take the nearest written texel's value (so the card's reading between texels at a
  chart's border does not mix in what stood there).
--kept npz: only his points that his kept hair rows use are looked at. --square col,row,side: the rows are those whose three points lie in that square of the pictures.
--far mm: a texel whose nearest point of his lies farther than this keeps its value (counted in the json).
--hairOnly / --skinOnly are not offered: what his file holds there is taken as it is.
--seamMm m (default 0): texels within m mm (on the head) of the border between --rows and the other rows are mixed with what stands there, wholly the old value at the
  border, wholly his from m on (so no step shows where his picture and the head's differ).
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
from scipy.spatial import cKDTree
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows'); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--fit', action='store_true'); ap.add_argument('--pad', type=int, default=2)
    ap.add_argument('--his', default='/tmp/tripo/vince'); ap.add_argument('--hisGlb', default='/tmp/vh/his.inframe.glb'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='vince.rough')
    ap.add_argument('--near', type=float, default=25.0); ap.add_argument('--far', type=float, default=6.0); ap.add_argument('--seamMm', type=float, default=0.0); ap.add_argument('--kept', help='only his points that his kept hair rows use (the npz of kept rows)'); ap.add_argument('--square', help='col,row,side: instead of --rows, the rows whose three points lie in this square of the pictures')
    a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel(); V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; im0 = Image.open(io.BytesIO(raws[J['images'][ci]['bufferView']])); col = np.asarray(im0.convert('RGB')).copy(); S = col.shape[0]; was = col.copy()
    jpg = J['images'][ci]['mimeType'] == 'image/jpeg'
    if a.square: c0, r0, sd = [int(x) for x in a.square.split(',')]; q = UV[T] * S; rows = np.where(((q[:, :, 0] >= c0) & (q[:, :, 0] <= c0 + sd) & (q[:, :, 1] >= r0) & (q[:, :, 1] <= r0 + sd)).all(1))[0]
    else: rows = np.array([int(x) for x in a.rows.split(',')])
    kind = np.where((part[T] == 6).all(1), 2, np.where((part[T] == 6).any(1), 1, 0))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_his_bake.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rows': rows.tolist(), 'rowsOfHairAndSkinPointsAmongThem': int((kind[rows] == 1).sum()), 'rowsOfHairAndSkinPointsInTheHead': int((kind == 1).sum()), 'picture': S}
    # every row's texels (owner: the row a texel's middle lies under; -1 none)
    own = np.full((S, S), -1, np.int64); place = np.zeros((S, S, 3))
    for r in range(len(T)):
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S)
        if ok.any(): own[ys[ok], xs[ok]] = r; place[ys[ok], xs[ok]] = w[ok] @ P[T[r]]
    inrows = np.isin(own, rows); p0 = np.unique(T[rows]); same = cKDTree(P).query_ball_point(P[p0], 0.01); pts = np.zeros(len(P), bool); pts[np.unique(np.concatenate([np.array(x, np.int64) for x in same]))] = True   # the rows' points and every point at the same place (the rows have chart points of their own)
    tm = pts[T].any(1); tm[rows] = False; touch = np.where(tm)[0]; intouch = np.isin(own, touch)
    out['texelsUnderTheRows'] = int(inrows.sum()); out['rowsThatTouchThem'] = {'rows': int(len(touch)), 'allHair': int((kind[touch] == 2).sum()), 'allSkin': int((kind[touch] == 0).sum()), 'hairAndSkin': int((kind[touch] == 1).sum()), 'texels': int(intouch.sum())}
    # his file in the head's frame, near the rows
    F = json.load(open(a.frames))[a.key]; R = np.array(F['R']); HP = (F['s'] * (np.load(a.his + '/P.npy').astype(np.float64) @ R.T) + np.array(F['t'])) * 1000; HUV = np.load(a.his + '/UV.npy').astype(np.float64)
    lo = place[inrows | intouch].min(0) - a.near; hi = place[inrows | intouch].max(0) + a.near; nearm = ((HP >= lo) & (HP <= hi)).all(1)
    if a.kept: I_ = np.load(a.his + '/I.npy'); kb = np.unpackbits(np.load(a.kept)['kept'])[:len(I_)].astype(bool); hk = np.zeros(len(HP), bool); hk[np.unique(I_[kb])] = True; nearm &= hk
    hp = HP[nearm]; huv = HUV[nearm]; tree = cKDTree(hp)
    Jh, Bh = g.load(a.hisGlb); mh = Jh['materials'][0]; hi_ = Jh['textures'][mh['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; bv = Jh['bufferViews'][Jh['images'][hi_]['bufferView']]; o = bv.get('byteOffset', 0); hcol = np.asarray(Image.open(io.BytesIO(bytes(Bh[o:o + bv['byteLength']]))).convert('RGB')).astype(np.float64); HS = hcol.shape[0]
    def his_at(pl):
        d, nn = tree.query(pl); x = huv[nn, 0] * HS - 0.5; y = huv[nn, 1] * HS - 0.5; x0 = np.clip(np.floor(x).astype(int), 0, HS - 2); y0 = np.clip(np.floor(y).astype(int), 0, HS - 2); fx = np.clip(x - x0, 0, 1)[:, None]; fy = np.clip(y - y0, 0, 1)[:, None]
        return hcol[y0, x0] * (1 - fx) * (1 - fy) + hcol[y0, x0 + 1] * fx * (1 - fy) + hcol[y0 + 1, x0] * (1 - fx) * fy + hcol[y0 + 1, x0 + 1] * fx * fy, d
    out['his'] = {'onlyPointsOfHisKeptHairRows': bool(a.kept), 'points': int(len(HP)), 'pointsNearTheRows': int(len(hp)), 'colourPicture': int(HS), 'glb': os.path.basename(a.hisGlb), 'glbSha256': hashlib.sha256(open(a.hisGlb, 'rb').read()).hexdigest(), 'frame': a.key}
    new, d = his_at(place[inrows]); out['nearestPointOfHisMm_middle_90th_most'] = [round(float(v), 2) for v in np.percentile(d, [50, 90, 100])]
    gain = np.ones(3); off = np.zeros(3)
    ref, dr = his_at(place[intouch]); okr = dr < a.far; refwas = was[intouch].astype(np.float64)
    fit = {}
    for c in range(3):
        A = np.stack([ref[okr, c], np.ones(int(okr.sum()))], 1); sol, *_ = np.linalg.lstsq(A, refwas[okr, c], rcond=None); res = refwas[okr, c] - A @ sol
        fit['rgb'[c]] = {'gain': round(float(sol[0]), 4), 'offset': round(float(sol[1]), 2), 'leftOver_rootMeanSquare': round(float(np.sqrt((res ** 2).mean())), 2), 'withoutFit_rootMeanSquare': round(float(np.sqrt(((refwas[okr, c] - ref[okr, c]) ** 2).mean())), 2)}
        if a.fit: gain[c] = sol[0]; off[c] = sol[1]
    out['fitOnTheRowsThatTouch'] = {'used': bool(a.fit), 'texels': int(okr.sum()), **fit, 'hisMeanThere_rgb': [round(float(v), 1) for v in ref[okr].mean(0)], 'headsMeanThere_rgb': [round(float(v), 1) for v in refwas[okr].mean(0)]}
    val = np.clip(new * gain + off, 0, 255); keep = d >= a.far; ys, xs = np.where(inrows)
    if a.seamMm > 0:   # distance on the head from each texel of the rows to the nearest texel of the rows that touch
        t2 = cKDTree(place[intouch]); ds, _ = t2.query(place[inrows]); w = np.clip(ds / a.seamMm, 0, 1)[:, None]; val = was[ys, xs] * (1 - w) + val * w
    val[keep] = was[ys[keep], xs[keep]]; col[ys, xs] = np.round(val).astype(np.uint8); out['texelsKept_hisFartherThanMm'] = {'mm': a.far, 'texels': int(keep.sum())}
    out['theRowsTexels_meanRgb_was_now'] = [[round(float(v), 1) for v in was[inrows].mean(0)], [round(float(v), 1) for v in col[inrows].mean(0)]]
    dark = lambda x: int((x.astype(float).mean(-1) < 70).sum()); out['theRowsTexels_dark_meanUnder70_was_now'] = [dark(was[inrows]), dark(col[inrows])]
    padded = 0
    if a.pad > 0:
        free = own < 0; ring = nd.binary_dilation(inrows, iterations=a.pad) & free; ix = nd.distance_transform_edt(~inrows, return_distances=False, return_indices=True); col[ring] = col[ix[0][ring], ix[1][ring]]; padded = int(ring.sum())
    out['paddingTexelsWritten'] = padded; ch = (col != was).any(-1); out['texelsChanged'] = int(ch.sum()); out['texelsChangedUnderOtherRows'] = int((ch & (own >= 0) & ~inrows).sum())
    bio = io.BytesIO()
    if jpg: Image.fromarray(col).save(bio, 'JPEG', qtables=im0.quantization, subsampling=JpegImagePlugin.get_sampling(im0), optimize=True)   # the picture's own tables, as hairline_strands.py
    else: Image.fromarray(col).save(bio, 'PNG', optimize=True)
    back = np.asarray(Image.open(io.BytesIO(bio.getvalue())).convert('RGB')).astype(float); out['colourPicture'] = {'format': 'JPEG, the picture\'s own tables' if jpg else 'PNG', 'theRowsTexels_readBack_offWhatWasWritten_rootMeanSquare': round(float(np.sqrt(((back[inrows] - col[inrows]) ** 2).mean())), 2), 'name': J['images'][ci].get('name'), 'bytesWas': len(raws[J['images'][ci]['bufferView']]), 'bytesNow': len(bio.getvalue())}; raws[J['images'][ci]['bufferView']] = bio.getvalue()
    if a.out:
        B2 = bytearray()
        for v, raw in zip(V, raws):
            B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
        J2, B2_ = g.load(a.out); M2 = g.read_mesh(J2, B2_, 'head'); out['everyPointRowAndUnwrappingAsBefore'] = bool(np.array_equal(M2['P'], M['P']) and np.array_equal(M2['T'], M['T']) and np.array_equal(M2['UV'], M['UV'])); out['pointsAndRows'] = [int(len(M2['P'])), int(len(M2['T']))]
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'})[:1800])

if __name__ == '__main__': main()
