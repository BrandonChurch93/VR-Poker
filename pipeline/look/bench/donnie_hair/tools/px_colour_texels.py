"""Which colour texels a still's px take (row C, B2213 (4)): for every px of a box of a game still, the three-point row under it (tools/still_rows.py `stand`, `raster`:
the still's own record; the nearest front-facing row of the --mesh draw), the row's kind by _PART (all hair, all skin, hair and skin, other), the px's own place in
the colour picture (TEXCOORD_0; the texel it falls in and the colour read between the four texels round it), and the still's own colour there.
Told beside: the px on ALL-SKIN rows whose colour texel is DARK (luma under --darkTexel): paint of the hair's on a skin row that the still shows; their texels, row by row.
A reading; nothing is written but the json. A head without _PART (Brandon's file, --mesh his) is read with every row's kind told as other.

  python3 -B px_colour_texels.py --head head.glb --still still.png --box x0,y0,x1,y1 --json out.json [--mesh head] [--hair 6] [--skin 0] [--darkTexel 100] [--tell]
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand, raster

def read(head, still, box, mesh='head', hair=6, skin=0):
    x0, y0, x1, y1 = box; J, B = g.load(head); mi, pr = g.mesh(J, B, mesh); M = g.read_mesh(J, B, mesh); T = M['T']; part = M['part'].ravel() if 'part' in M else np.full(len(M['P']), -1.0); rec = json.load(open(still + '.record.json'))
    if 'cameraOfThisStill' not in rec: rec['cameraOfThisStill'] = {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']}      # a still of Brandon's file: its record holds the camera as asked
    S = stand(M, rec); ids = raster(S, T, box); im = np.asarray(Image.open(still).convert('RGB')).astype(float)[y0:y1, x0:x1]
    pbr = J['materials'][pr['material']]['pbrMetallicRoughness']; ci = J['images'][J['textures'][pbr['baseColorTexture']['index']]['source']]; v = J['bufferViews'][ci['bufferView']]
    C = np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')).astype(float); h, w = C.shape[:2]; UV = M['UV'].astype(float)
    hp = part[T] == hair; sk = part[T] == skin; kind = np.where(hp.all(1), 0, np.where(sk.all(1), 1, np.where(hp.any(1) & sk.any(1), 2, 3))); names = ['allHair', 'allSkin', 'hairAndSkin', 'other']; px = []
    for yy in range(y1 - y0):
        for xx in range(x1 - x0):
            t = int(ids[yy, xx]); q = {'x': xx + x0, 'y': yy + y0, 'stillRgb': [int(c) for c in im[yy, xx]], 'stillLuma': round(float(im[yy, xx] @ [0.299, 0.587, 0.114]), 1), 'row': t}
            if t >= 0:
                p = S[T[t]][:, :2]; c = np.array([xx + x0 + 0.5, yy + y0 + 0.5]); d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
                w1 = ((c[0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (c[1] - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (c[1] - p[0, 1]) - (c[0] - p[0, 0]) * (p[1, 1] - p[0, 1])) / d
                u = np.array([1 - w1 - w2, w1, w2]) @ UV[T[t]]; fx = u[0] * w - 0.5; fy = u[1] * h - 0.5; ix = int(np.floor(fx)); iy = int(np.floor(fy)); ax = fx - ix; ay = fy - iy
                cl = lambda yy_, xx_: C[min(max(yy_, 0), h - 1), min(max(xx_, 0), w - 1)]
                between = (cl(iy, ix) * (1 - ax) + cl(iy, ix + 1) * ax) * (1 - ay) + (cl(iy + 1, ix) * (1 - ax) + cl(iy + 1, ix + 1) * ax) * ay
                tx = int(min(max(np.floor(u[0] * w), 0), w - 1)); ty = int(min(max(np.floor(u[1] * h), 0), h - 1))
                q.update({'kind': names[kind[t]], 'points': [int(i) for i in T[t]], 'texel': [tx, ty], 'texelRgb': [int(c_) for c_ in C[ty, tx]], 'texelLuma': round(float(C[ty, tx] @ [0.299, 0.587, 0.114]), 1),
                          'colourBetweenTexels_luma': round(float(between @ [0.299, 0.587, 0.114]), 1)})
            px.append(q)
    return J, pr, ci, C, px

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skin', type=int, default=0); ap.add_argument('--darkTexel', type=float, default=100); ap.add_argument('--tell', action='store_true')
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; J, pr, ci, C, px = read(a.head, a.still, box, a.mesh, a.hair, a.skin)
    dark = [q for q in px if q.get('kind') == 'allSkin' and q['colourBetweenTexels_luma'] < a.darkTexel]; byRow = {}
    for q in dark: byRow.setdefault(q['row'], {'px': 0, 'texels': set()}); byRow[q['row']]['px'] += 1; byRow[q['row']]['texels'].add(tuple(q['texel']))
    kinds = {}
    for q in px: kinds[q.get('kind', 'noRow')] = kinds.get(q.get('kind', 'noRow'), 0) + 1
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/px_colour_texels.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head),
           'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(), 'box': box, 'colourPicture': {'name': ci.get('name'), 'size': list(C.shape[1::-1])}, 'darkTexelLumaUnder': a.darkTexel,
           'pxByKindOfRow': kinds, 'pxOnSkinRowsWithDarkColour': len(dark), 'thoseByRow': {str(k): {'px': v['px'], 'texels': sorted(list(t) for t in v['texels'])} for k, v in byRow.items()}, 'px': px}
    json.dump(out, open(a.json, 'w'), indent=1); print({k: out[k] for k in ('headSha256', 'stillSha256', 'box', 'pxByKindOfRow', 'pxOnSkinRowsWithDarkColour')}); print({k: (v['px'], len(v['texels'])) for k, v in out['thoseByRow'].items()})
    if a.tell:
        for q in px: print(q['x'], q['y'], 'still', q['stillLuma'], q.get('kind'), q['row'], q.get('texel'), 'texel', q.get('texelLuma'), 'between', q.get('colourBetweenTexels_luma'))

if __name__ == '__main__': main()
