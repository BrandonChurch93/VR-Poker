#!/usr/bin/env python3
"""B5817: Dampen mouthSmileLeft +Y lift on upper-lip right-corner skin (_PART==0)
over the cigar shaft span (rest x >= 20 mm, rest y in [-81.5, -55.0] mm, rest z >= 25 mm)
in-place in the existing sparse bufferView of sal-head.{film,rough}.glb.
"""
import json, os, struct
import numpy as np

PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)

def node_mat(node):
    if 'matrix' in node:
        return np.array(node['matrix'], dtype=np.float64).reshape(4, 4).T
    M = np.eye(4)
    if 'scale' in node:
        M = np.diag([*node['scale'], 1.0]) @ M
    if 'rotation' in node:
        x, y, z, w = node['rotation']
        R = np.array([
            [1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 0],
            [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 0],
            [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y), 0],
            [0, 0, 0, 1],
        ], dtype=np.float64)
        M = R @ M
    if 'translation' in node:
        T = np.eye(4); T[:3, 3] = node['translation']; M = T @ M
    return M

def world_mats(j):
    n = len(j['nodes']); parents = [-1] * n
    for pi, nd in enumerate(j['nodes']):
        for ci in nd.get('children', []):
            parents[ci] = pi
    cache = {}
    def get(i):
        if i in cache: return cache[i]
        m = node_mat(j['nodes'][i])
        if parents[i] >= 0: m = get(parents[i]) @ m
        cache[i] = m
        return m
    return [get(i) for i in range(n)]

def read_acc(j, b, ai):
    acc = j['accessors'][ai]; cnt = acc['count']
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[acc['type']]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[acc['componentType']]
    bv = j['bufferViews'][acc['bufferView']]
    off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    return np.frombuffer(b, dtype=dt, count=cnt*nc, offset=off).reshape(cnt, nc).copy()

def patch_glb(path, is_rough):
    raw = open(path, 'rb').read()
    magic, ver, length = struct.unpack_from('<III', raw, 0)
    assert magic == 0x46546C67 and ver == 2
    jlen, jtype = struct.unpack_from('<II', raw, 12)
    assert jtype == 0x4E4F534A
    j = json.loads(raw[20:20+jlen].decode('utf-8'))
    blen, btype = struct.unpack_from('<II', raw, 20+jlen)
    assert btype == 0x004E4942
    bin_buf = bytearray(raw[28+jlen:28+jlen+blen])

    wm = world_mats(j)
    head_ni = next(i for i, nd in enumerate(j['nodes']) if 'mesh' in nd and 'targets' in j['meshes'][nd['mesh']]['primitives'][0])
    hm = j['meshes'][j['nodes'][head_ni]['mesh']]; hp = hm['primitives'][0]
    hpos = read_acc(j, bin_buf, hp['attributes']['POSITION']).astype(np.float64)
    hpart = read_acc(j, bin_buf, hp['attributes']['_PART']).reshape(-1)
    M = wm[head_ni]
    M_inv = np.linalg.inv(M[:3, :3])
    hw_mm = (np.hstack([hpos, np.ones((len(hpos), 1))]) @ M.T)[:, :3] * 1000.0

    tnames = hm['extras']['targetNames']
    ai = hp['targets'][tnames.index('mouthSmileLeft')]['POSITION']
    acc = j['accessors'][ai]
    sp = acc['sparse']; sc = sp['count']
    ibv = j['bufferViews'][sp['indices']['bufferView']]
    ioff = ibv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)
    idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp['indices']['componentType']]
    idxs = np.frombuffer(bin_buf, dtype=idt, count=sc, offset=ioff)

    vbv = j['bufferViews'][sp['values']['bufferView']]
    voff = vbv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
    vals = np.frombuffer(bin_buf, dtype=np.float32, count=sc*3, offset=voff).reshape(sc, 3).copy()

    # Transform sparse deltas to world mm
    dw_mm = (vals.astype(np.float64) @ M[:3, :3].T) * 1000.0
    edited = 0
    for k in range(sc):
        vi = int(idxs[k])
        if hpart[vi] != 0:
            continue
        if is_rough and vi in PROTECTED_ROUGH:
            continue
        x, y, z = hw_mm[vi]
        if x >= 20.0 and -81.5 <= y <= -55.0 and z >= 25.0 and dw_mm[k, 1] > 0.0:
            wx = float(smoothstep(20.0, 29.0, x))
            wy = float(smoothstep(-55.0, -72.0, y))
            hold = 0.90 * wx * wy
            if hold > 0.0:
                dw_mm[k, 1] *= (1.0 - hold)
                vals[k] = ((dw_mm[k] / 1000.0) @ M_inv.T).astype(np.float32)
                edited += 1

    # Write modified sparse values back in-place
    bin_buf[voff:voff + sc*12] = vals.tobytes()

    # Recompute exact min/max of full accessor (sparse values + 0s)
    full = np.zeros((acc['count'], 3), dtype=np.float32)
    full[idxs] = vals
    acc['min'] = [float(v) for v in full.min(axis=0)]
    acc['max'] = [float(v) for v in full.max(axis=0)]

    j_bytes = json.dumps(j, separators=(',', ':')).encode('utf-8')
    while len(j_bytes) % 4:
        j_bytes += b' '
    b_bytes = bytes(bin_buf)
    while len(b_bytes) % 4:
        b_bytes += b'\x00'
    total_len = 12 + 8 + len(j_bytes) + 8 + len(b_bytes)
    out = struct.pack('<III', 0x46546C67, 2, total_len)
    out += struct.pack('<II', len(j_bytes), 0x4E4F534A) + j_bytes
    out += struct.pack('<II', len(b_bytes), 0x004E4942) + b_bytes
    with open(path, 'wb') as f:
        f.write(out)
    print(f'{os.path.basename(path)}: edited={edited} sparse verts, size={len(out):,} B (was {len(raw):,} B)')

if __name__ == '__main__':
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    patch_glb(os.path.join(base, 'public/assets/men/sal-head.film.glb'), is_rough=False)
    patch_glb(os.path.join(base, 'public/assets/men/sal-head.rough.glb'), is_rough=True)
