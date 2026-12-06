"""Trial copies of a head file for the cause by parts (B1823 (5)): each copy differs from the head by ONE thing, so that one still tells one cause. Bound nowhere.

  python3 -B hairline_cause_copies.py --head head.glb --kind flatColour|flatNormal|dropRows [--rows 5044,5818 | --dropKind hairAndSkin --box x0,y0,z0,x1,y1,z1 (mm)] --out copy.glb --json out.json

flatColour: every texel of the colour picture under a row that is all hair (_PART --hair on its three points; the row's own three-cornered place in TEXCOORD_0, edge included)
            is given the one mean colour of those texels. If the stripes of a still are colour texels drawn long, they are gone in this copy's still.
flatNormal: the same texels of the normal picture are set to 128, 128, 255 (no tilt). What stays is the rows' own facing.
dropRows:   the named rows (or all rows of a kind whose middle lies in --box) are made to draw nothing (their three numbers set to one point; no point, picture or count changes).
            What they drew is gone from this copy's still.
A colour picture held as JPEG is written back as PNG (so that no other texel moves); the copy's bytes therefore say nothing about cost.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--kind', required=True, choices=['flatColour', 'flatNormal', 'dropRows']); ap.add_argument('--rows'); ap.add_argument('--dropKind'); ap.add_argument('--box')
    ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skin', type=int, default=0); ap.add_argument('--out', required=True); ap.add_argument('--json')
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel(); UV = M['UV'].astype(float); V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]; mat = J['materials'][pr['material']]
    hp = part[T] == a.hair; sk = part[T] == a.skin; kind = np.where(hp.all(1), 0, np.where(sk.all(1), 1, np.where(hp.any(1) & sk.any(1), 2, 3))); names = ['allHair', 'allSkin', 'hairAndSkin', 'other']
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_cause_copies.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'kind': a.kind, 'aTrialCopy_boundNowhere': True}
    if a.kind in ('flatColour', 'flatNormal'):
        tex = mat['pbrMetallicRoughness']['baseColorTexture']['index'] if a.kind == 'flatColour' else mat['normalTexture']['index']; ii = J['textures'][tex]['source']; img = J['images'][ii]; bi = img['bufferView']
        pic = np.asarray(Image.open(io.BytesIO(raws[bi])).convert('RGB')).copy(); h, w = pic.shape[:2]; mk = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mk); other = Image.new('L', (w, h), 0); d2 = ImageDraw.Draw(other)
        for t in range(len(T)):
            p = [(float(UV[i, 0] * w - 0.5), float(UV[i, 1] * h - 0.5)) for i in T[t]]
            (d if kind[t] == 0 else d2).polygon(p, fill=255, outline=255)
        m = np.asarray(mk) > 0; o = np.asarray(other) > 0; own = m & ~o; was = pic.copy(); mean = [int(round(v)) for v in pic[own].mean(0)]
        pic[own] = mean if a.kind == 'flatColour' else [128, 128, 255]; bio = io.BytesIO(); Image.fromarray(pic).save(bio, 'PNG', optimize=True); raws[bi] = bio.getvalue(); img['mimeType'] = 'image/png'
        out.update({'picture': [img.get('name'), [w, h]], 'texelsUnderAllHairRows': int(m.sum()), 'ofThemAlsoUnderAnotherKindOfRow_leftAlone': int((m & o).sum()), 'texelsSet': int(own.sum()), 'setTo': pic[own][0].tolist(), 'meanOfThemBefore': mean, 'texelsChanged': int((pic != was).any(-1).sum()), 'texelsChangedOutsideThem': int(((pic != was).any(-1) & ~own).sum())})
    else:
        if a.rows: rows = np.array([int(v) for v in a.rows.split(',')])
        else:
            b = [float(v) for v in a.box.split(',')]; mid = (M['P'].astype(float) * 1000)[T].mean(1); rows = np.where((kind == names.index(a.dropKind)) & (mid >= b[:3]).all(1) & (mid <= b[3:]).all(1))[0]
        ia = pr['indices']; idx = g.acc(J, B, ia).reshape(-1, 3).copy(); assert (idx == T).all(); idx[rows] = idx[rows][:, :1]; ac = J['accessors'][ia]; v = V[ac['bufferView']]; dt = np.dtype(g.CT[ac['componentType']]); raw = bytearray(raws[ac['bufferView']]); off = ac.get('byteOffset', 0)
        raw[off:off + idx.size * dt.itemsize] = idx.astype(dt).tobytes(); raws[ac['bufferView']] = bytes(raw)
        out.update({'rowsOfTheHead': int(len(T)), 'rowsMadeToDrawNothing': int(len(rows)), 'theirKinds': {names[k]: int((kind[rows] == k).sum()) for k in range(4)}, 'rows': [int(r) for r in rows], 'box': a.box, 'dropKind': a.dropKind})
    B2 = bytearray()
    for v, raw in zip(V, raws):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); out.update({'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out)})
    print(json.dumps(out)[:900])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
