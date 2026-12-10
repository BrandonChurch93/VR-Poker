#!/usr/bin/env python3
"""B5826: Raise upper half (y_laugh > -82.5 mm) of tapered cigar bite-end shaft
(cigar prim=0, x_laugh <= 41.5 mm) proportionally from centerline y_mid = -82.5 mm
to a flat ceiling y_laugh = -76.20 mm in-place in sal-head.{film,rough}.glb.
Band (x >= 41.99 mm), ember, ash, lower shaft half, head mesh, and rideM untouched.
"""
import json, os, struct
import numpy as np

CD_MM = np.array([6.90624, -0.40450, -7.49322], dtype=np.float64)
Y_MID = -82.50
Y_CEIL = -76.20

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

def patch_glb(path):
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
    cigar_ni = next(i for i, nd in enumerate(j['nodes']) if nd.get('name') == 'cigar')
    M = wm[cigar_ni]
    M_inv = np.linalg.inv(M)
    prim = j['meshes'][j['nodes'][cigar_ni]['mesh']]['primitives'][0]
    ai = prim['attributes']['POSITION']
    acc = j['accessors'][ai]
    bv = j['bufferViews'][acc['bufferView']]
    off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    cnt = acc['count']
    pts = np.frombuffer(bin_buf, dtype=np.float32, count=cnt*3, offset=off).reshape(cnt, 3).copy()

    # Transform to world mm at laugh peak
    pw = (np.hstack([pts.astype(np.float64), np.ones((cnt, 1))]) @ M.T)[:, :3] * 1000.0 + CD_MM

    # Compute local top Y in 2 mm X-bins across x <= 41.5 mm so each ring's upper half scales cleanly to Y_CEIL
    sh_mask = (pw[:, 0] <= 41.5) & (pw[:, 1] > Y_MID)
    # Bin max Y per 2 mm slice (fallback to nearest bin if sparse)
    bin_max = {}
    for x0 in range(16, 42, 2):
        sub = pw[sh_mask & (pw[:, 0] >= x0) & (pw[:, 0] < x0 + 2)]
        if len(sub):
            bin_max[x0] = float(sub[:, 1].max())

    edited = 0
    for i in range(cnt):
        if not sh_mask[i]:
            continue
        x, y, z = pw[i]
        b0 = int(np.floor(x / 2.0) * 2)
        rmax = bin_max.get(b0, y)
        denom = max(rmax - Y_MID, 0.5)
        y_new = Y_MID + (y - Y_MID) * (Y_CEIL - Y_MID) / denom
        y_new = min(y_new, Y_CEIL)
        if y_new > y:
            pw[i, 1] = y_new
            edited += 1

    # Transform back to cigar local space
    pw_rest_m = (pw - CD_MM) / 1000.0
    pts_new = (np.hstack([pw_rest_m, np.ones((cnt, 1))]) @ M_inv.T)[:, :3].astype(np.float32)

    bin_buf[off:off + cnt*12] = pts_new.tobytes()
    acc['min'] = [float(v) for v in pts_new.min(axis=0)]
    acc['max'] = [float(v) for v in pts_new.max(axis=0)]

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
    print(f'{os.path.basename(path)}: edited={edited} upper-shaft verts, size={len(out):,} B (was {len(raw):,} B)')

if __name__ == '__main__':
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    patch_glb(os.path.join(base, 'public/assets/men/sal-head.film.glb'))
    patch_glb(os.path.join(base, 'public/assets/men/sal-head.rough.glb'))
