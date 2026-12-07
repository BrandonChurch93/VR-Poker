"""Whose px are the lump's (B1967 (6), Vince): for the between px of a box of a game still (row GD's rule: neither dark hair nor skin), which draw, which material,
which three-point row and which texels of the colour, normal and roughness pictures they belong to; and a COUNTING COPY with those rows' colour texels painted.
A reading and a trial copy; nothing is bound.

  python3 -B dent_px_whose.py --head head.glb --still still.png --box x0,y0,x1,y1 --json out.json [--body x0,y0,x1,y1] [--pxNpy marks.npy] [--paint out.glb] [--paintColour 0,255,0]
        [--mesh head] [--hair 6] [--skin 0] [--dark 40] [--skinLum 105] [--skinRed 150] [--least 2] [--kindOnly allHair]

The px are laid on the head's rows by tools/still_rows.py (`stand`, `raster`: the still's own record; the nearest front-facing row of the --mesh draw at each px).
--body: only the between px inside this box are asked (the lump's own body); without it all the box's between px.
Per row with --least px or more of them: its px, its points, its kind by _PART (all hair, all skin, hair and skin, other), its texel box in the colour picture
(TEXCOORD_0) and in the roughness picture (the material's own coordinate set), and under the px themselves (each px's own place in its row): the mean colour texel,
the mean and least roughness texel (green channel times the factor), the mean stored-normal texel. The draw and material are the file's own names.
`pxOnNoRowOfTheMesh`: lump px the reckoning lays on no row of that draw (their owner is then UNKNOWN to this tool; the counting copy's still answers by colour).
--flatNormal out.glb: ONE CAUSE, a second copy with the stored-normal texels under the same rows set to no tilt (128, 128, 255), nothing else.
--flatShare s (with --flatNormal; 1 when not given): the stored normals drawn only s of the way to no tilt (each texel's own normal mixed with 0, 0, 1 and made one long).
--paint: a copy of the head with the colour texels under those rows (each row's own three corners, filled, no margin) set to --paintColour; `texelsPainted` told.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand, raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--body'); ap.add_argument('--pxNpy'); ap.add_argument('--paint'); ap.add_argument('--paintColour', default='0,255,0'); ap.add_argument('--flatNormal'); ap.add_argument('--flatShare', type=float, default=1.0); ap.add_argument('--kindOnly')
    ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skin', type=int, default=0); ap.add_argument('--dark', type=float, default=40); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--least', type=int, default=2)
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel(); rec = json.load(open(a.still + '.record.json'))
    S = stand(M, rec); ids = raster(S, T, box); im = np.asarray(Image.open(a.still).convert('RGB')).astype(float)[y0:y1, x0:x1]; Y = im @ [0.299, 0.587, 0.114]; skin = (Y > a.skinLum) & (im[..., 0] > a.skinRed); btw = ~skin & (Y >= a.dark)
    if a.pxNpy: btw = np.load(a.pxNpy).astype(bool); assert btw.shape == Y.shape, 'the px picture is not the box'   # --pxNpy: the px asked are given (a row's own marks of this box, e.g. tools/skin_streak_row.py --maskOut), not the between px
    if a.body:
        bx = [int(v) for v in a.body.split(',')]; keep = np.zeros_like(btw); keep[max(0, bx[1] - y0):bx[3] - y0, max(0, bx[0] - x0):bx[2] - x0] = True; btw &= keep
    mat = J['materials'][pr['material']]; pbr = mat['pbrMetallicRoughness']; Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]
    def pic(tex): im_ = J['images'][J['textures'][tex['index']]['source']]; return im_, np.asarray(Image.open(io.BytesIO(raws[im_['bufferView']])).convert('RGB')).astype(float)
    ci, C = pic(pbr['baseColorTexture']); ni, Nn = pic(mat['normalTexture']); ri, R = pic(pbr['metallicRoughnessTexture']) if 'metallicRoughnessTexture' in pbr else ({'name': None}, np.full((1, 1, 3), 255.0)); rset = pbr.get('metallicRoughnessTexture', {}).get('texCoord', 0);   # a head with no roughness picture (Donnie's pair): the factor alone
    UV0 = M['UV'].astype(float); UVr = g.acc(J, B, pr['attributes']['TEXCOORD_%d' % rset]).astype(float); rf = pbr.get('roughnessFactor', 1.0)
    hp = part[T] == a.hair; sk = part[T] == a.skin; kind = np.where(hp.all(1), 0, np.where(sk.all(1), 1, np.where(hp.any(1) & sk.any(1), 2, 3))); names = ['allHair', 'allSkin', 'hairAndSkin', 'other']
    def tex(P_, uv): h, w = P_.shape[:2]; return P_[np.clip(np.floor(uv[:, 1] * h).astype(int), 0, h - 1), np.clip(np.floor(uv[:, 0] * w).astype(int), 0, w - 1)]
    yy, xx = np.where(btw); t_px = ids[yy, xx]; rows = []; byKind = {}
    for t in np.unique(t_px[t_px >= 0]):
        m = t_px == t; px = np.stack([xx[m] + x0 + 0.5, yy[m] + y0 + 0.5], 1); p = S[T[t]][:, :2]; d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
        w1 = ((px[:, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (px[:, 1] - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (px[:, 1] - p[0, 1]) - (px[:, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; W = np.stack([1 - w1 - w2, w1, w2], 1)
        u0 = W @ UV0[T[t]]; ur = W @ UVr[T[t]]; c = tex(C, u0); n = tex(Nn, u0); r = tex(R, ur)[:, 1] / 255.0 * rf; byKind[names[kind[t]]] = byKind.get(names[kind[t]], 0) + int(m.sum())
        if m.sum() < a.least: continue
        if a.kindOnly and names[kind[t]] != a.kindOnly: continue      # --kindOnly allHair: rows of one kind alone are told, painted and flattened (the px by kind are still all counted)
        def tb(uv, P_): h, w = P_.shape[:2]; q = uv[T[t]] * [w, h]; return [int(np.floor(q[:, 0].min())), int(np.floor(q[:, 1].min())), int(np.ceil(q[:, 0].max())), int(np.ceil(q[:, 1].max()))]
        rows.append({'row': int(t), 'px': int(m.sum()), 'points': [int(i) for i in T[t]], 'pointsPart': [int(part[i]) for i in T[t]], 'kind': names[kind[t]], 'colourTexelBox': tb(UV0, C), 'roughnessTexelBox': tb(UVr, R),
                     'stillMeanRgb': [round(float(v), 1) for v in im[yy[m], xx[m]].mean(0)], 'colourTexelMeanRgb': [round(float(v), 1) for v in c.mean(0)], 'roughnessMean': round(float(r.mean()), 3), 'roughnessLeast': round(float(r.min()), 3), 'normalTexelMeanRgb': [round(float(v), 1) for v in n.mean(0)]})
    rows.sort(key=lambda q: -q['px'])
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/dent_px_whose.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(),
           'box': box, 'body': a.body, 'draw': J['meshes'][mi]['name'], 'primitive': 0, 'material': mat['name'], 'pictures': {'colour': {'name': ci.get('name'), 'size': list(C.shape[1::-1]), 'coordinateSet': 0}, 'normal': {'name': ni.get('name'), 'size': list(Nn.shape[1::-1]), 'coordinateSet': 0}, 'roughness': {'name': ri.get('name'), 'size': list(R.shape[1::-1]), 'coordinateSet': rset, 'factor': rf}},
           'lumpPx': int(btw.sum()), 'pxOnNoRowOfTheMesh': int((t_px < 0).sum()), 'pxByKindOfRow': byKind, 'rowsHoldingThem': int(len(np.unique(t_px[t_px >= 0]))), 'rows': rows}
    if a.paint:
        col = tuple(int(v) for v in a.paintColour.split(',')); h, w = C.shape[:2]; mk = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mk)
        for q in rows: d.polygon([(float(UV0[i, 0] * w - 0.5), float(UV0[i, 1] * h - 0.5)) for i in q['points']], fill=255, outline=255)
        own = np.asarray(mk) > 0; C2 = C.astype(np.uint8).copy(); C2[own] = col; bio = io.BytesIO(); Image.fromarray(C2).save(bio, 'PNG'); raws[ci['bufferView']] = bio.getvalue(); ci['mimeType'] = 'image/png'; B2 = bytearray()
        for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.paint, J, B2); out['paint'] = {'out': os.path.basename(a.paint), 'outSha256': hashlib.sha256(open(a.paint, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.paint), 'colour': list(col), 'rowsPainted': len(rows), 'texelsPainted': int(own.sum()), 'theColourPictureIsNowPng': True, 'aTrialCopy_boundNowhere': True}
    if a.flatNormal:                                             # ONE CAUSE: the same rows' stored-normal texels set to no tilt (128, 128, 255); the colour picture left as it is
        J, B = g.load(a.head); Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]; ni2 = J['images'][J['textures'][J['materials'][pr['material']]['normalTexture']['index']]['source']]; h, w = Nn.shape[:2]; mk = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mk)
        for q in rows: d.polygon([(float(UV0[i, 0] * w - 0.5), float(UV0[i, 1] * h - 0.5)) for i in q['points']], fill=255, outline=255)
        own = np.asarray(mk) > 0; N2 = Nn.astype(np.uint8).copy()
        if a.flatShare >= 1.0: N2[own] = (128, 128, 255)
        else:                                                    # --flatShare s: each texel's stored normal drawn s of the way to no tilt (0, 0, 1) and made one long again
            v = Nn[own][:, :3].astype(float) / 255.0 * 2.0 - 1.0; v = v * (1.0 - a.flatShare) + np.array([0.0, 0.0, 1.0]) * a.flatShare; v /= np.linalg.norm(v, axis=1)[:, None]; N2[own, :3] = np.clip(np.round((v * 0.5 + 0.5) * 255.0), 0, 255).astype(np.uint8)
         bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG'); raws[ni2['bufferView']] = bio.getvalue(); ni2['mimeType'] = 'image/png'; B2 = bytearray()
        for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.flatNormal, J, B2); out['flatNormal'] = {'out': os.path.basename(a.flatNormal), 'outSha256': hashlib.sha256(open(a.flatNormal, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.flatNormal), 'rows': len(rows), 'texelsSet': int(own.sum()), 'theirMeanWas': [round(float(v), 1) for v in Nn[own].mean(0)], 'flatShare': a.flatShare, 'theirMeanIs': [round(float(v), 1) for v in N2[own].mean(0)], 'theirSpreadWas_is': [[round(float(v), 1) for v in Nn[own].std(0)], [round(float(v), 1) for v in N2[own].std(0)]], 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1); print(out.get('flatNormal')); print({q: out[q] for q in ('draw', 'material', 'lumpPx', 'pxOnNoRowOfTheMesh', 'pxByKindOfRow', 'rowsHoldingThem')}, out.get('paint'))
    for q in rows[:14]: print(q)

if __name__ == '__main__': main()
