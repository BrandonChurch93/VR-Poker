"""A trial on a COPY of a head (B2067 (4), Vince): a soft band along the hair's line inside the head's hairline rows, made of the rows' OWN colour texels.
No point, row, unwrapping or normal texel changes; only texels of the colour picture under --rows (and the --pad ring beside them). The output glb is a trial copy.

  python3 -B hairline_band_soften.py --head head.glb --rows 4982,4983,... --out trial.glb [--sigma 1.0] [--reach 2] [--darkMean 70] [--pad 2] [--json out.json]

Under --rows, a texel is hair when the mean of its r, g, b is under --darkMean, else skin. The band is every texel under the rows within --reach texels of a texel of
the other kind. Each band texel takes the mean of the rows' texels about it, weighted by a bell of --sigma texels (only texels under the rows are weighed, so
nothing from outside the island comes in). Texels outside the band keep their values.
--toSkinMm m [--half 0.5]: another band instead of the bell: the rows' texels within m mm (on the head) of a texel of an all-skin row are mixed with that skin texel's
colour, --half of it at the line falling to none at m mm. Still only texels under --rows are written.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--sigma', type=float, default=1.0); ap.add_argument('--reach', type=int, default=2); ap.add_argument('--darkMean', type=float, default=70); ap.add_argument('--pad', type=int, default=2); ap.add_argument('--toSkinMm', type=float, default=0.0); ap.add_argument('--half', type=float, default=0.5); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; UV = M['UV']; V = J['bufferViews']; Pm = M['P'] * 1000; part = M['part'].ravel()
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; im0 = Image.open(io.BytesIO(raws[J['images'][ci]['bufferView']])); col = np.asarray(im0.convert('RGB')).copy(); S = col.shape[0]; was = col.copy(); jpg = J['images'][ci]['mimeType'] == 'image/jpeg'
    rows = np.array([int(x) for x in a.rows.split(',')]); own = np.full((S, S), -1, np.int64); place = np.zeros((S, S, 3))
    for r in range(len(T)):
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S)
        if ok.any(): own[ys[ok], xs[ok]] = r; place[ys[ok], xs[ok]] = w[ok] @ Pm[T[r]]
    inrows = np.isin(own, rows); hair = inrows & (was.astype(float).mean(-1) < a.darkMean); skin = inrows & ~hair
    st = np.ones((2 * a.reach + 1, 2 * a.reach + 1), bool); band = inrows & ((hair & nd.binary_dilation(skin, st)) | (skin & nd.binary_dilation(hair, st)))
    wgt = nd.gaussian_filter(inrows.astype(float), a.sigma); new = np.stack([nd.gaussian_filter(was[..., c].astype(float) * inrows, a.sigma) / np.maximum(wgt, 1e-9) for c in range(3)], -1)
    if a.toSkinMm > 0:   # --toSkinMm m: instead of the bell, the rows' texels within m mm (on the head) of a texel of an all-skin row are mixed with that texel's colour: --half of it at the line, none of it from m on
        from scipy.spatial import cKDTree
        sk = (own >= 0) & ~inrows; sk[sk] = (part[T[own[sk]]] != 6).all(1); tr = cKDTree(place[sk]); d, nn = tr.query(place[inrows]); wm = np.clip(1 - d / a.toSkinMm, 0, 1)[:, None] * a.half
        ys_, xs_ = np.where(inrows); col[ys_, xs_] = np.round(np.clip(was[ys_, xs_] * (1 - wm) + was[sk][nn] * wm, 0, 255)).astype(np.uint8); band = np.zeros_like(inrows); band[ys_, xs_] = wm[:, 0] > 0
    else: col[band] = np.round(np.clip(new[band], 0, 255)).astype(np.uint8)
    padded = 0
    if a.pad > 0:
        free = own < 0; ring = nd.binary_dilation(inrows, iterations=a.pad) & free; ix = nd.distance_transform_edt(~inrows, return_distances=False, return_indices=True); col[ring] = col[ix[0][ring], ix[1][ring]]; padded = int(ring.sum())
    ch = (col != was).any(-1); mid = lambda x: int(((x.astype(float).mean(-1) >= a.darkMean) & (x.astype(float).mean(-1) < 130)).sum())
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_band_soften.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rows': rows.tolist(), 'picture': S, 'toSkinMm': a.toSkinMm, 'halfAtTheLine': a.half, 'sigmaTexels': a.sigma, 'reachTexels': a.reach, 'hairMeanUnder': a.darkMean,
           'texelsUnderTheRows': int(inrows.sum()), 'hairTexels': int(hair.sum()), 'skinTexels': int(skin.sum()), 'bandTexels': int(band.sum()), 'texelsBetween_mean70to130_was_now': [mid(was[inrows]), mid(col[inrows])], 'paddingTexelsWritten': padded, 'texelsChanged': int(ch.sum()), 'texelsChangedUnderOtherRows': int((ch & (own >= 0) & ~inrows).sum())}
    bio = io.BytesIO()
    if jpg: Image.fromarray(col).save(bio, 'JPEG', qtables=im0.quantization, subsampling=JpegImagePlugin.get_sampling(im0), optimize=True)
    else: Image.fromarray(col).save(bio, 'PNG', optimize=True)
    raws[J['images'][ci]['bufferView']] = bio.getvalue(); out['colourPicture'] = {'format': 'JPEG, the picture\'s own tables' if jpg else 'PNG', 'name': J['images'][ci].get('name')}
    if a.out:
        B2 = bytearray()
        for v, raw in zip(V, raws):
            B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
        J2, B2_ = g.load(a.out); M2 = g.read_mesh(J2, B2_, 'head'); out['everyPointRowAndUnwrappingAsBefore'] = bool(np.array_equal(M2['P'], M['P']) and np.array_equal(M2['T'], M['T']) and np.array_equal(M2['UV'], M['UV'])); out['pointsAndRows'] = [int(len(M2['P'])), int(len(M2['T']))]
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))

if __name__ == '__main__': main()
