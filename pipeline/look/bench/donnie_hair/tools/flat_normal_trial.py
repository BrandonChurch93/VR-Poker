#!/usr/bin/env python3
"""A cause look's TRIAL copy (Donnie, B2573 (3)): a head file with its NORMAL picture made flat, nothing else touched. Bound nowhere; made in /tmp only.

  python3 -B flat_normal_trial.py --head head.glb --out trial.glb --json out.json [--mesh head]

The normal picture of the material of --mesh (the mesh of that name, or the file's first mesh when no mesh bears the name) is written anew at its own size
with every texel 128, 128, 255 (the surface's own normal; no lean). Points, rows, stored normals, the other pictures, materials and samplers stay as they
are; the file's bytes are laid again in the same order of views. The light on such a copy is the SHAPE's alone (the rows and the stored normals).
TOLD: the picture's name and size, its sha256 before and after, the texels that changed, how far the picture's normals stood from flat (mean and most, degrees).
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); a = ap.parse_args()
    assert a.out.startswith('/tmp/'), 'a trial copy is made in /tmp only'; assert os.path.abspath(a.out) != os.path.abspath(a.head)
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head)
    ms = [m for m in J['meshes'] if m.get('name') == a.mesh] or [J['meshes'][0]]; pr = ms[0]['primitives'][0]; mat = J['materials'][pr['material']]
    Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]
    tx = mat['normalTexture']; ni = J['images'][J['textures'][tx['index']]['source']]; before = raws[ni['bufferView']]
    Nn = np.asarray(Image.open(io.BytesIO(before)).convert('RGB')); h, w = Nn.shape[:2]
    V = Nn.astype(float) / 255.0 * 2.0 - 1.0; V /= np.maximum(np.linalg.norm(V, axis=2, keepdims=True), 1e-9); off = np.degrees(np.arccos(np.clip(V[..., 2], -1, 1)))
    N2 = np.zeros_like(Nn); N2[..., 0] = 128; N2[..., 1] = 128; N2[..., 2] = 255
    bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG'); raws[ni['bufferView']] = bio.getvalue(); ni['mimeType'] = 'image/png'; B2 = bytearray()
    for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/flat_normal_trial.py', 'head': a.head, 'headSha256': sha(a.head), 'mesh': ms[0].get('name'), 'material': mat.get('name'),
           'theNormalPicture': ni.get('name'), 'size': [w, h], 'pictureSha256_before': hashlib.sha256(before).hexdigest(), 'pictureSha256_after': hashlib.sha256(raws[ni['bufferView']]).hexdigest(),
           'texelsChanged': int((N2 != Nn).any(2).sum()), 'thePicturesNormalsFromFlatDeg': {'mean': round(float(off.mean()), 2), 'most': round(float(off.max()), 2), 'shareOver10': round(float((off > 10).mean()), 4)},
           'trial': a.out, 'trialSha256': sha(a.out), 'trialBytes': os.path.getsize(a.out), 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1); print(out)

if __name__ == '__main__': main()
