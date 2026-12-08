#!/usr/bin/env python3
"""undereye_read.py <head.glb>...: the read of tests/head.sal-b2960c-laugh-undereye-patches.test.ts (its own lines, copied) on any file, fitted or not,
so that a red row there can be laid to the head tip or to the fit. No draw."""
import io, json, struct, sys, hashlib
import numpy as np
from PIL import Image
for src in sys.argv[1:]:
    data = open(src, 'rb').read(); jlen = struct.unpack_from('<I', data, 12)[0]; gltf = json.loads(data[20:20+jlen].decode('utf-8')); blen = struct.unpack_from('<I', data, 20+jlen)[0]; blob = data[20+jlen+8 : 20+jlen+8+blen]
    def read_acc(idx):
        acc = gltf['accessors'][idx]; cnt = acc['count']; c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
        dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]; bv = gltf['bufferViews'][acc['bufferView']]
        arr = np.frombuffer(blob, dtype=dt, count=cnt*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0)); return arr.reshape(cnt, c) if c > 1 else arr
    mesh = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames')); prim = mesh['primitives'][0]
    pos = read_acc(prim['attributes']['POSITION']); nrm = read_acc(prim['attributes']['NORMAL']); uv = read_acc(prim['attributes']['TEXCOORD_0']); part = read_acc(prim['attributes']['_PART'])
    alb_i = next(i for i, im in enumerate(gltf['images']) if 'albedo' in im.get('name','')); nrm_i = next(i for i, im in enumerate(gltf['images']) if 'normal' in im.get('name',''))
    def raw_img(ii):
        bv = gltf['bufferViews'][gltf['images'][ii]['bufferView']]; return blob[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    alb = np.array(Image.open(io.BytesIO(raw_img(alb_i))).convert('RGB')); nmp = np.array(Image.open(io.BytesIO(raw_img(nrm_i))).convert('RGB')); H, W, _ = alb.shape; H2, W2, _ = nmp.shape
    m = (part == 0) & (np.abs(pos[:,0]) >= 0.018) & (np.abs(pos[:,0]) <= 0.058) & (pos[:,1] >= -0.022) & (pos[:,1] <= -0.004) & (pos[:,2] > 0.015)
    us = np.clip((uv[m,0] * W).astype(int), 0, W-1); vs = np.clip((uv[m,1] * H).astype(int), 0, H-1); a = alb[vs, us]; al = 0.2126*a[:,0] + 0.7152*a[:,1] + 0.0722*a[:,2]
    us2 = np.clip((uv[m,0] * W2).astype(int), 0, W2-1); vs2 = np.clip((uv[m,1] * H2).astype(int), 0, H2-1); nm = nmp[vs2, us2]; d = al < 115.0; q = pos[m][d] * 1000
    print(f"{src}: band points {int(m.sum())}; steepDown {int((nrm[m,1] < -0.35).sum())} minNy {nrm[m,1].min():.2f} | darkAlb {int(d.sum())} minAlbLum {al.min():.1f} | harshNrm {int((nm[:,1] < 110).sum())} minNrmG {int(nm[:,1].min())} | albedo image sha256 {hashlib.sha256(raw_img(alb_i)).hexdigest()[:8]} {W}x{H}, normal image {hashlib.sha256(raw_img(nrm_i)).hexdigest()[:8]}" + (f" | the dark points stand in x {q[:,0].min():.1f} to {q[:,0].max():.1f}, y {q[:,1].min():.1f} to {q[:,1].max():.1f}, z {q[:,2].min():.1f} to {q[:,2].max():.1f} mm; their uv u {uv[m][d][:,0].min():.4f} to {uv[m][d][:,0].max():.4f}, v {uv[m][d][:,1].min():.4f} to {uv[m][d][:,1].max():.4f}" if d.any() else ''))
