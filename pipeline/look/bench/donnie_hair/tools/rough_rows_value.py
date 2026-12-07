"""ONE CAUSE, a trial copy: the roughness picture's texels under a named list of rows set to one value (B2173 (5), Donnie: the sideburn's sheen with the beads gone).
Nothing is bound; no point, row, colour texel, normal texel or unwrapping changes.

  python3 -B rough_rows_value.py --head head.glb (--rowsJson made.json | --allHair) --value 0.72 --out trial.glb --json out.json [--mesh head] [--hair 6]

--allHair (in place of --rowsJson): the rows are every row of the mesh whose three corners are all _PART --hair.

--rowsJson: a json of tools/dent_px_whose.py (its `rows`, each with its three `points`). The roughness picture is the material's metallicRoughnessTexture, read on its
own coordinate set; a texel's roughness is its green channel / 255 times the material's roughnessFactor. Every texel whose middle lies under one of the rows (the row's
three corners, filled, outline and all) takes green = round(255 x value / factor); red and blue stay. TOLD: the picture's size, the texels set, their roughness before
(least, mean, most), the roughness of the texels that touch them (8 neighbours) and are not set, by value (what the page's reading between texels mixes in), the bytes.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rowsJson'); ap.add_argument('--allHair', action='store_true'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--value', type=float, required=True); ap.add_argument('--out', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); a = ap.parse_args()
    J, B = g.load(a.head); mi = [i for i, m in enumerate(J['meshes']) if m['name'] == a.mesh][0]; pr = J['meshes'][mi]['primitives'][0]; mat = J['materials'][pr['material']]; pbr = mat['pbrMetallicRoughness']
    assert 'metallicRoughnessTexture' in pbr, 'the material has no roughness picture'; rt = pbr['metallicRoughnessTexture']; rset = rt.get('texCoord', 0); rf = pbr.get('roughnessFactor', 1.0)
    Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]; ri = J['images'][J['textures'][rt['index']]['source']]
    R = np.asarray(Image.open(io.BytesIO(raws[ri['bufferView']])).convert('RGB')).copy(); h, w = R.shape[:2]; UV = g.acc(J, B, pr['attributes']['TEXCOORD_%d' % rset]).astype(float)
    assert bool(a.rowsJson) != bool(a.allHair), 'give --rowsJson or --allHair, one of them'
    if a.allHair: M = g.read_mesh(J, B, a.mesh); T_ = M['T']; part = M['part'].ravel(); rows = [{'points': [int(i) for i in t]} for t in T_[(part[T_] == a.hair).all(1)]]
    else: rows = json.load(open(a.rowsJson))['rows']
    mk = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mk)
    for q in rows: d.polygon([(float(UV[i, 0] * w - 0.5), float(UV[i, 1] * h - 0.5)) for i in q['points']], fill=255, outline=255)
    own = np.asarray(mk) > 0; was = R[..., 1][own].astype(float) / 255.0 * rf; ring = nd.binary_dilation(own, structure=np.ones((3, 3), bool)) & ~own; rv = np.round(R[..., 1][ring].astype(float) / 255.0 * rf, 2); vals, cnt = np.unique(rv, return_counts=True)
    gnew = int(round(255 * a.value / rf)); assert 0 <= gnew <= 255, 'the value cannot be written under this factor'; R[..., 1][own] = gnew; bio = io.BytesIO(); Image.fromarray(R).save(bio, 'PNG', optimize=True); raws[ri['bufferView']] = bio.getvalue(); ri['mimeType'] = 'image/png'; B2 = bytearray()
    for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rough_rows_value.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rowsJson': os.path.basename(a.rowsJson) if a.rowsJson else None, 'allHair': bool(a.allHair), 'rows': len(rows),
           'roughnessPicture': {'name': ri.get('name'), 'size': [w, h], 'coordinateSet': rset, 'factor': rf}, 'valueAsked': a.value, 'greenWritten': gnew, 'valueWritten': round(gnew / 255.0 * rf, 4), 'texelsSet': int(own.sum()),
           'theirRoughnessBefore_least_mean_most': [round(float(was.min()), 4), round(float(was.mean()), 4), round(float(was.max()), 4)] if own.any() else None, 'texelsThatTouchThemAndAreNotSet': int(ring.sum()), 'thoseByRoughness': {str(float(v)): int(c) for v, c in zip(vals, cnt)},
           'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
