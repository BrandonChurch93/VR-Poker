#!/usr/bin/env python3
"""
Deterministic post-fit mend recipe for Sal's head pair (film + rough),
replaying the six mends landed after the first mouth's fit a523cca8b:
  1. 173fd3f9a + 3. 5f2a92a9c (rough): _PART==0 jawOpen (37 verts) and
     sal_laughUpperLip (19 verts) morph targets keyed by (rest position, UV).
  2. aabb19bd0 (film): sal_normal_film inner-corner 30-texel patch u=693..697, v=102..107.
  4. 3596bfb5e (film): _PART==0 mouthSmileLeft (107 verts) and mouthSmileRight (109 verts)
     in-place sparse lid-split lift keyed by (rest position, UV).
  5. 023fffa22 (film): sal_mended_albedo_film 60 dark texels in u=500..518, v=396..412.
  6. a09de3770 (rough): sal_mended_albedo_rough 5 dark texels at (118..119,136), (118..120,137).
  7. b3ae87467 (film + rough): under-collar lower-neck skirt albedo paint (+0 B, 0 verts moved; see step7_under_collar_paint.py).

All vertex edits touch _PART == 0 only and match by (rest position, UV),
so refitting _PART 1..5 never breaks them.
"""
import argparse, io, json, os, struct
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(HERE, 'post_fit_mends_data.json')


def load_glb(path):
    raw = open(path, 'rb').read()
    jlen = struct.unpack_from('<I', raw, 12)[0]
    g = json.loads(raw[20:20 + jlen].decode('utf-8'))
    blen = struct.unpack_from('<I', raw, 20 + jlen)[0]
    b = bytearray(raw[28 + jlen:28 + jlen + blen])
    return g, b


def save_glb(path, g, b):
    while len(b) % 4:
        b.append(0)
    g['buffers'][0]['byteLength'] = len(b)
    jb = json.dumps(g, separators=(',', ':')).encode('utf-8')
    while len(jb) % 4:
        jb += b' '
    total = 12 + 8 + len(jb) + 8 + len(b)
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(jb), 0x4E4F534A) + jb
    out += struct.pack('<II', len(b), 0x004E4942) + b
    with open(path, 'wb') as f:
        f.write(out)
    return len(out)


def read_acc(g, b, idx):
    acc = g['accessors'][idx]
    cnt = acc['count']
    comps = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[acc['type']]
    dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[acc['componentType']]
    if 'bufferView' in acc:
        bv = g['bufferViews'][acc['bufferView']]
        off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
        arr = np.frombuffer(b, dtype=dt, count=cnt * comps, offset=off).reshape(cnt, comps).copy()
    else:
        arr = np.zeros((cnt, comps), dtype=dt)
    if 'sparse' in acc:
        sp = acc['sparse']
        scnt = sp['count']
        ibv = g['bufferViews'][sp['indices']['bufferView']]
        ioff = ibv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)
        idt = {5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[sp['indices']['componentType']]
        idxs = np.frombuffer(b, dtype=idt, count=scnt, offset=ioff).copy()
        vbv = g['bufferViews'][sp['values']['bufferView']]
        voff = vbv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
        vals = np.frombuffer(b, dtype=dt, count=scnt * comps, offset=voff).reshape(scnt, comps).copy()
        arr[idxs] = vals
    return arr


def write_morph_target(g, b, acc_idx, full_arr):
    acc = g['accessors'][acc_idx]
    arr = full_arr.astype(np.float32)
    acc['min'] = [float(x) for x in arr.min(axis=0)]
    acc['max'] = [float(x) for x in arr.max(axis=0)]

    if 'sparse' in acc and 'bufferView' not in acc:
        sp = acc['sparse']
        scnt = sp['count']
        ibv = g['bufferViews'][sp['indices']['bufferView']]
        ioff = ibv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)
        idt = {5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[sp['indices']['componentType']]
        cur_idxs = np.frombuffer(b, dtype=idt, count=scnt, offset=ioff).copy()
        nz = np.where(np.linalg.norm(arr, axis=1) > 1e-8)[0]
        if set(nz.tolist()).issubset(set(cur_idxs.tolist())):
            vbv = g['bufferViews'][sp['values']['bufferView']]
            voff = vbv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
            vals = arr[cur_idxs].astype(np.float32).tobytes()
            b[voff:voff + len(vals)] = vals
            return 'in-place-sparse'
        new_idxs = np.array(sorted(set(cur_idxs.tolist()) | set(nz.tolist())), dtype=idt)
        new_vals = arr[new_idxs].astype(np.float32)
        while len(b) % 4:
            b.append(0)
        i_off = len(b)
        b.extend(new_idxs.tobytes())
        i_bv = len(g['bufferViews'])
        g['bufferViews'].append({'buffer': 0, 'byteOffset': i_off, 'byteLength': len(new_idxs.tobytes())})
        while len(b) % 4:
            b.append(0)
        v_off = len(b)
        b.extend(new_vals.tobytes())
        v_bv = len(g['bufferViews'])
        g['bufferViews'].append({'buffer': 0, 'byteOffset': v_off, 'byteLength': len(new_vals.tobytes())})
        sp['count'] = int(len(new_idxs))
        sp['indices'] = {'bufferView': i_bv, 'componentType': sp['indices']['componentType']}
        sp['values'] = {'bufferView': v_bv}
        return 'append-sparse'
    elif 'bufferView' in acc:
        bv = g['bufferViews'][acc['bufferView']]
        off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
        raw = arr.tobytes()
        b[off:off + len(raw)] = raw
        return 'in-place-dense'
    raise RuntimeError(f'Unsupported accessor layout at {acc_idx}')


def replace_image_bytes(g, b, img_idx, new_bytes, prefer_in_place=True):
    bv_idx = g['images'][img_idx]['bufferView']
    bv = g['bufferViews'][bv_idx]
    off = bv.get('byteOffset', 0)
    orig_len = bv['byteLength']
    if prefer_in_place and len(new_bytes) <= orig_len:
        b[off:off + len(new_bytes)] = new_bytes
        b[off + len(new_bytes):off + orig_len] = b'\x00' * (orig_len - len(new_bytes))
        bv['byteLength'] = len(new_bytes)
        return 'in-place'
    while len(b) % 4:
        b.append(0)
    new_off = len(b)
    b.extend(new_bytes)
    bv['byteOffset'] = new_off
    bv['byteLength'] = len(new_bytes)
    return 'appended'


def match_part0_vertex(pos_arr, uv_arr, part_arr, xyz, uv, tol=1e-5):
    p0_idx = np.where(part_arr == 0)[0]
    p_d = np.linalg.norm(pos_arr[p0_idx] - np.array(xyz, dtype=np.float32), axis=1)
    u_d = np.linalg.norm(uv_arr[p0_idx] - np.array(uv, dtype=np.float32), axis=1)
    score = p_d + 0.01 * u_d
    best = int(np.argmin(score))
    if p_d[best] > tol:
        raise RuntimeError(f'No _PART==0 vertex within {tol} m of {xyz} (min={p_d[best]:.6f})')
    return int(p0_idx[best])


def apply_film(in_path, out_path, data):
    g, b = load_glb(in_path)
    hm = next(m for m in g['meshes'] if 'jawOpen' in m.get('extras', {}).get('targetNames', []))
    pr = hm['primitives'][0]
    pos = read_acc(g, b, pr['attributes']['POSITION'])
    uv = read_acc(g, b, pr['attributes']['TEXCOORD_0'])
    part = read_acc(g, b, pr['attributes']['_PART']).reshape(-1)
    tnames = hm['extras']['targetNames']
    mat = g['materials'][pr['material']]

    # Step 2 (aabb19bd0): sal_normal_film 30-texel patch (u=693..697, v=102..107)
    n_img_idx = g['textures'][mat['normalTexture']['index']]['source']
    nbv = g['bufferViews'][g['images'][n_img_idx]['bufferView']]
    n_orig = bytes(b[nbv.get('byteOffset', 0):nbv.get('byteOffset', 0) + nbv['byteLength']])
    n_arr = np.array(Image.open(io.BytesIO(n_orig)).convert('RGB'), dtype=np.uint8)
    for u, v, r, gr, bl in data['film_normal_aabb19bd0_uv_rgb']:
        n_arr[v, u] = [r, gr, bl]
    buf = io.BytesIO()
    Image.fromarray(n_arr, 'RGB').save(buf, format='JPEG', quality=95, subsampling=2)
    n_mode = replace_image_bytes(g, b, n_img_idx, buf.getvalue(), prefer_in_place=True)

    # Step 4 (3596bfb5e): _PART==0 mouthSmileLeft / mouthSmileRight lid-split lift
    for nm, rows in data['film_morphs_3596bfb5e_pos_uv_target'].items():
        ti = tnames.index(nm)
        acc_idx = pr['targets'][ti]['POSITION']
        arr = read_acc(g, b, acc_idx)
        for x, y, z, tu, tv, dx, dy, dz in rows:
            vi = match_part0_vertex(pos, uv, part, (x, y, z), (tu, tv))
            arr[vi] = [dx, dy, dz]
        write_morph_target(g, b, acc_idx, arr)

    # Step 5 (023fffa22): sal_mended_albedo_film 60 dark texels in u=500..518, v=396..412
    a_img_idx = g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
    abv = g['bufferViews'][g['images'][a_img_idx]['bufferView']]
    a_orig_len = abv['byteLength']
    a_orig = bytes(b[abv.get('byteOffset', 0):abv.get('byteOffset', 0) + a_orig_len])
    alb = np.array(Image.open(io.BytesIO(a_orig)).convert('RGB'), dtype=np.uint8)
    lum = 0.2126 * alb[:, :, 0] + 0.7152 * alb[:, :, 1] + 0.0722 * alb[:, :, 2]
    rule = data['film_albedo_023fffa22_rule']
    u0, u1 = rule['u_range']
    v0, v1 = rule['v_range']
    rh = rule['ring_half']
    patched = 0
    for v in range(v0, v1):
        for u in range(u0, u1):
            if lum[v, u] < rule['lum_lt']:
                nb = alb[v - rh:v + rh + 1, u - rh:u + rh + 1].reshape(-1, 3)
                nb_lum = 0.2126 * nb[:, 0] + 0.7152 * nb[:, 1] + 0.0722 * nb[:, 2]
                good = nb[nb_lum >= rule['good_lum_ge']]
                if len(good) > 0:
                    alb[v, u] = np.median(good, axis=0).astype(np.uint8)
                    patched += 1
    chosen = None
    for q in range(96, 85, -1):
        for sub in (0, 1, 2):
            buf = io.BytesIO()
            Image.fromarray(alb, 'RGB').save(buf, format='JPEG', quality=q, subsampling=sub, optimize=True)
            if len(buf.getvalue()) <= a_orig_len:
                chosen = buf.getvalue()
                break
        if chosen is not None:
            break
    if chosen is None:
        raise RuntimeError('Could not fit film albedo JPEG inside original slice')
    a_mode = replace_image_bytes(g, b, a_img_idx, chosen, prefer_in_place=True)

    sz = save_glb(out_path, g, b)
    return {'bytes': sz, 'normal_mode': n_mode, 'albedo_mode': a_mode, 'browL_patched': patched}


def apply_rough(in_path, out_path, data):
    g, b = load_glb(in_path)
    hm = next(m for m in g['meshes'] if 'jawOpen' in m.get('extras', {}).get('targetNames', []))
    pr = hm['primitives'][0]
    pos = read_acc(g, b, pr['attributes']['POSITION'])
    uv = read_acc(g, b, pr['attributes']['TEXCOORD_0'])
    part = read_acc(g, b, pr['attributes']['_PART']).reshape(-1)
    tnames = hm['extras']['targetNames']
    mat = g['materials'][pr['material']]

    # Steps 1 & 3 (173fd3f9a + 5f2a92a9c): _PART==0 jawOpen + sal_laughUpperLip
    for nm, rows in data['rough_morphs_173fd3f9a_5f2a92a9c_pos_uv_target'].items():
        ti = tnames.index(nm)
        acc_idx = pr['targets'][ti]['POSITION']
        arr = read_acc(g, b, acc_idx)
        for x, y, z, tu, tv, dx, dy, dz in rows:
            vi = match_part0_vertex(pos, uv, part, (x, y, z), (tu, tv))
            arr[vi] = [dx, dy, dz]
        write_morph_target(g, b, acc_idx, arr)

    # Step 6 (a09de3770): sal_mended_albedo_rough 5 dark texels
    a_img_idx = g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
    abv = g['bufferViews'][g['images'][a_img_idx]['bufferView']]
    a_orig = bytes(b[abv.get('byteOffset', 0):abv.get('byteOffset', 0) + abv['byteLength']])
    alb = np.array(Image.open(io.BytesIO(a_orig)).convert('RGB'), dtype=np.uint8)
    for u, v, r, gr, bl in data['rough_albedo_a09de3770_uv_rgb']:
        alb[v, u] = [r, gr, bl]
    buf = io.BytesIO()
    Image.fromarray(alb, 'RGB').save(buf, format='PNG', optimize=True, compress_level=9)
    a_mode = replace_image_bytes(g, b, a_img_idx, buf.getvalue(), prefer_in_place=True)

    sz = save_glb(out_path, g, b)
    return {'bytes': sz, 'albedo_mode': a_mode}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--in-film', default='public/assets/men/sal-head.film.glb')
    ap.add_argument('--in-rough', default='public/assets/men/sal-head.rough.glb')
    ap.add_argument('--out-film', default='public/assets/men/sal-head.film.glb')
    ap.add_argument('--out-rough', default='public/assets/men/sal-head.rough.glb')
    args = ap.parse_args()
    data = json.load(open(DATA_PATH, 'r'))
    rf = apply_film(args.in_film, args.out_film, data)
    rr = apply_rough(args.in_rough, args.out_rough, data)
    print('FILM:', rf)
    print('ROUGH:', rr)


if __name__ == '__main__':
    main()
