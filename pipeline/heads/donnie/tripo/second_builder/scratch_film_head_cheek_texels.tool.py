#!/usr/bin/env python3
"""B7291 (1): a SCRATCH copy of the film head whose ONE colour picture has the cheeks' green and blue raised so
that the cheeks' red over green stands at <target> times the forehead's (the approved copy's ratio). Red is kept.
Nothing else in the file changes: the new picture (a PNG of the decoded jpeg, changed texels only) is appended to
the binary chunk and the image points at it. Never a head file of record; written where the command line says.

  python3 scratch_film_head_cheek_texels.tool.py <film head .glb> <out .glb> <out picture .png> <out report .json> <target>

Weights by rest place on the mesh "head" (m): full inside x 0.040..0.085 (each side), y -0.065..-0.020, normal z
>= 0.2 (item 279's boxes); falling in a straight line to 0 at x 0.030 and 0.105, y -0.075 and -0.010, normal z 0.
A texel's weight is its triangle's corners' weights, by place in the triangle. G and B in linear light are
multiplied by 1 + (f - 1) * weight, f = the side's measured ratio over the target.
"""
import sys, json, struct, io, hashlib
import numpy as np
from PIL import Image
import importlib.util, os
s = importlib.util.spec_from_file_location('t', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cheek_patch_cause_by_file.tool.py'))
t = importlib.util.module_from_spec(s); s.loader.exec_module(t)


def ramp(x, a, b):
    return np.clip((x - a) / (b - a), 0, 1)


def main():
    glb, outglb, outpng, outjson, target = sys.argv[1:6]
    target = float(target)
    b = open(glb, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    off = 20 + n + 8
    binlen = struct.unpack('<I', b[20 + n:24 + n])[0]
    bin0 = b[off:off + binlen]
    mesh = [m for m in j['meshes'] if m['name'] == 'head'][0]
    p = mesh['primitives'][0]
    mat = j['materials'][p['material']]
    P = t.acc(j, b, off, p['attributes']['POSITION'])
    N = t.acc(j, b, off, p['attributes']['NORMAL'])
    UV = t.acc(j, b, off, p['attributes']['TEXCOORD_0'])
    I = t.acc(j, b, off, p['indices']).astype(int).reshape(-1, 3)
    Nn = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    tex = j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    img = j['images'][tex['source']]
    bv = j['bufferViews'][img['bufferView']]
    jpg = b[off + bv.get('byteOffset', 0): off + bv.get('byteOffset', 0) + bv['byteLength']]
    pic = np.asarray(Image.open(io.BytesIO(jpg)).convert('RGB')).copy()
    H, W = pic.shape[:2]
    lin = t.to_lin(pic.astype(float))
    tl_pts = lin[np.clip(np.floor((UV[:, 1] % 1.0) * H).astype(int), 0, H - 1), np.clip(np.floor((UV[:, 0] % 1.0) * W).astype(int), 0, W - 1)]

    fore = (np.abs(P[:, 0]) <= 0.030) & (P[:, 1] >= 0.050) & (P[:, 1] <= 0.075) & (Nn[:, 2] >= 0.7)
    fr = tl_pts[fore].mean(0)
    sides = {}
    wpt = np.zeros(len(P))
    fpt = np.ones(len(P))
    for name, sg in (('cheekHisLeft', 1.0), ('cheekHisRight', -1.0)):
        x = P[:, 0] * sg
        box = (x >= 0.040) & (x <= 0.085) & (P[:, 1] >= -0.065) & (P[:, 1] <= -0.020) & (Nn[:, 2] >= 0.2)
        c = tl_pts[box].mean(0)
        ratio = (c[0] / c[1]) / (fr[0] / fr[1])
        f = ratio / target
        w = ramp(x, 0.030, 0.040) * ramp(-x, -0.105, -0.085) * ramp(P[:, 1], -0.075, -0.065) * ramp(-P[:, 1], 0.010, 0.020) * ramp(Nn[:, 2], 0.0, 0.2)
        w = np.where(x > 0, w, 0.0)
        wpt = np.maximum(wpt, w)
        fpt = np.where(w > 0, f, fpt)
        sides[name] = {'pointsInTheBox': int(box.sum()), 'pointsWithWeight': int((w > 0).sum()), 'redOverGreenTimesTheForeheadsBefore': round(float(ratio), 4), 'factorOnGreenAndBlue': round(float(f), 4)}

    # weights and factors into the picture, triangle by triangle
    wmap = np.zeros((H, W))
    fmap = np.ones((H, W))
    px = np.stack([(UV[:, 0] % 1.0) * W - 0.5, (UV[:, 1] % 1.0) * H - 0.5], 1)
    tris = I[(wpt[I] > 0).any(1)]
    for a, b_, c in tris:
        A, B, C = px[a], px[b_], px[c]
        x0, x1 = int(np.floor(min(A[0], B[0], C[0]))) - 1, int(np.ceil(max(A[0], B[0], C[0]))) + 1
        y0, y1 = int(np.floor(min(A[1], B[1], C[1]))) - 1, int(np.ceil(max(A[1], B[1], C[1]))) + 1
        if x1 - x0 > W // 2 or y1 - y0 > H // 2:
            continue
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W - 1), min(y1, H - 1)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1])
        if abs(d) < 1e-12:
            continue
        l1 = ((B[1] - C[1]) * (gx - C[0]) + (C[0] - B[0]) * (gy - C[1])) / d
        l2 = ((C[1] - A[1]) * (gx - C[0]) + (A[0] - C[0]) * (gy - C[1])) / d
        l3 = 1 - l1 - l2
        ins = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02)
        ww = np.clip(l1 * wpt[a] + l2 * wpt[b_] + l3 * wpt[c], 0, 1)
        sub = wmap[y0:y1 + 1, x0:x1 + 1]
        take = ins & (ww > sub)
        sub[take] = ww[take]
        fs = fmap[y0:y1 + 1, x0:x1 + 1]
        fs[take] = max(fpt[a], fpt[b_], fpt[c])
    mult = 1 + (fmap - 1) * wmap
    new = lin.copy()
    new[:, :, 1] *= mult
    new[:, :, 2] *= mult
    out = np.rint(t.to_srgb(new)).astype(np.uint8)
    out[wmap == 0] = pic[wmap == 0]
    changed = int((out != pic).any(2).sum())
    Image.fromarray(out).save(outpng, optimize=False, compress_level=6)
    png = open(outpng, 'rb').read()

    # the cheeks and the forehead on the new picture, the same boxes
    lin2 = t.to_lin(out.astype(float))
    tl2 = lin2[np.clip(np.floor((UV[:, 1] % 1.0) * H).astype(int), 0, H - 1), np.clip(np.floor((UV[:, 0] % 1.0) * W).astype(int), 0, W - 1)]
    fr2 = tl2[fore].mean(0)
    for name, sg in (('cheekHisLeft', 1.0), ('cheekHisRight', -1.0)):
        x = P[:, 0] * sg
        box = (x >= 0.040) & (x <= 0.085) & (P[:, 1] >= -0.065) & (P[:, 1] <= -0.020) & (Nn[:, 2] >= 0.2)
        c = tl2[box].mean(0)
        sides[name]['redOverGreenTimesTheForeheadsAfter'] = round(float((c[0] / c[1]) / (fr2[0] / fr2[1])), 4)
        sides[name]['meanAsLevelsAfter'] = [round(float(v), 1) for v in t.to_srgb(c)]

    # the scratch file: the new picture appended, the image pointed at it
    pad = (-len(bin0)) % 4
    newbin = bin0 + b'\0' * pad + png
    newbin += b'\0' * ((-len(newbin)) % 4)
    j2 = json.loads(json.dumps(j))
    j2['bufferViews'].append({'buffer': 0, 'byteOffset': len(bin0) + pad, 'byteLength': len(png)})
    j2['images'][tex['source']]['bufferView'] = len(j2['bufferViews']) - 1
    j2['images'][tex['source']]['mimeType'] = 'image/png'
    j2['buffers'][0]['byteLength'] = len(newbin)
    js = json.dumps(j2, separators=(',', ':')).encode()
    js += b' ' * ((-len(js)) % 4)
    total = 12 + 8 + len(js) + 8 + len(newbin)
    data = b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(newbin)) + b'BIN\0' + newbin
    open(outglb, 'wb').write(data)
    # read back: every accessor's bytes as before
    n2 = struct.unpack('<I', data[12:16])[0]
    off2 = 20 + n2 + 8
    same = data[off2:off2 + len(bin0)] == bin0
    rep = {'what': 'B7291 (1): a scratch film head; the cheeks\' green and blue raised in its one colour picture; red kept',
           'from': {'file': glb, 'sha256_8': hashlib.sha256(b).hexdigest()[:8], 'bytes': len(b)}, 'target': target, 'foreheadRedOverGreenLinear': round(float(fr[0] / fr[1]), 4),
           'sides': sides, 'picture': {'size': [W, H], 'texelsWithWeight': int((wmap > 0).sum()), 'texelsChanged': changed, 'trianglesWalked': int(len(tris)),
                                       'redChangedTexels': int((out[:, :, 0] != pic[:, :, 0]).sum()), 'greatestRiseInLevels': {'G': int((out[:, :, 1].astype(int) - pic[:, :, 1]).max()), 'B': int((out[:, :, 2].astype(int) - pic[:, :, 2]).max())},
                                       'png': {'file': outpng, 'bytes': len(png), 'sha256_8': hashlib.sha256(png).hexdigest()[:8]}},
           'scratchHead': {'file': outglb, 'bytes': len(data), 'sha256_8': hashlib.sha256(data).hexdigest()[:8], 'theOldBinaryChunkStandsUnchangedInIt': bool(same)}}
    json.dump(rep, open(outjson, 'w'), indent=1)
    print(json.dumps(rep))


if __name__ == '__main__':
    main()
