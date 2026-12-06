#!/usr/bin/env python3
"""
B1329 (2)(a)+(b):
1. Smoothly color-match nape skin texels on BOTH sal-head.film.glb (clay_head)
   and sal-head.rough.glb (clay_head.002) to beside-ear skin using a continuous
   3D-feathered weight over the entire nape strip from the hair's lower edge down
   to the collar (no hard boundary).
2. On sal-head.film.glb, tuck back-facing folded head-hair triangles at L-B and
   R-A (non-welded head-only vertices, never touching ear-piece or welded ear-seam
   vertices).
"""
import io, json, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path

REPO = Path('/home/user/workspace/VR-Poker')
FILM_PATH = REPO / 'public/models/sal/sal-head.film.glb'
ROUGH_PATH = REPO / 'public/models/sal/sal-head.rough.glb'


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack('<I', raw[12:16])[0]
    gltf = json.loads(raw[20:20+jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack('<I', raw[20+jlen:24+jlen])[0]
    buf = bytearray(raw[boff:boff+blen])
    return gltf, buf


def save_glb(path: Path, gltf: dict, buf: bytearray):
    while len(buf) % 4:
        buf.append(0)
    gltf['buffers'][0]['byteLength'] = len(buf)
    jbytes = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    while len(jbytes) % 4:
        jbytes += b' '
    total = 12 + 8 + len(jbytes) + 8 + len(buf)
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(jbytes), 0x4E4F534A)
    out += jbytes
    out += struct.pack('<II', len(buf), 0x004E4942)
    out += buf
    path.write_bytes(bytes(out))


def get_acc(gltf, buf, idx):
    a = gltf['accessors'][idx]
    bv = gltf['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']]
    nc = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    arr = np.frombuffer(buf, dtype=dt, count=a['count']*nc, offset=off)
    return arr.reshape(a['count'], nc) if nc > 1 else arr


def set_acc(gltf, buf, idx, arr):
    a = gltf['accessors'][idx]
    bv = gltf['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    b = arr.tobytes()
    buf[off:off+len(b)] = b


def replace_image(gltf, buf, img_idx, pil_img: Image.Image):
    mime = gltf['images'][img_idx].get('mimeType', 'image/png')
    bio = io.BytesIO()
    if mime == 'image/jpeg':
        pil_img.save(bio, format='JPEG', quality=91, optimize=True)
    else:
        pil_img.save(bio, format='PNG', optimize=True, compress_level=9)
    new_bytes = bio.getvalue()
    bv_idx = gltf['images'][img_idx]['bufferView']
    bv = gltf['bufferViews'][bv_idx]
    old_off = bv.get('byteOffset', 0)
    old_len = bv['byteLength']
    pad = (4 - (len(new_bytes) % 4)) % 4
    old_pad = (4 - (old_len % 4)) % 4
    old_span = old_len + old_pad
    new_span = len(new_bytes) + pad
    delta = new_span - old_span
    buf[old_off:old_off+old_span] = new_bytes + b'\x00' * pad
    bv['byteLength'] = len(new_bytes)
    for other_i, other_bv in enumerate(gltf['bufferViews']):
        if other_i != bv_idx and other_bv.get('byteOffset', 0) > old_off:
            other_bv['byteOffset'] += delta
    return old_len, len(new_bytes)


def mend_nape_texture(path: Path, is_film: bool):
    gltf, buf = load_glb(path)
    head_mesh = next(m for m in gltf['meshes'] if 'head' in m['name'].lower())
    p = head_mesh['primitives'][0]
    pos = get_acc(gltf, buf, p['attributes']['POSITION']).copy()
    uv = get_acc(gltf, buf, p['attributes']['TEXCOORD_0']).copy()
    tris = get_acc(gltf, buf, p['indices']).reshape(-1, 3).copy()

    mat = gltf['materials'][p['material']]
    tex_idx = mat['pbrMetallicRoughness']['baseColorTexture']['index']
    img_idx = gltf['textures'][tex_idx]['source']
    bv = gltf['bufferViews'][gltf['images'][img_idx]['bufferView']]
    img = Image.open(io.BytesIO(buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
    arr = np.array(img, dtype=np.float32)
    H, W = arr.shape[:2]

    # Sample beside-ear skin target RGB
    u_px = np.clip((uv[:,0] * (W - 1)).round().astype(int), 0, W - 1)
    v_px = np.clip((uv[:,1] * (H - 1)).round().astype(int), 0, H - 1)
    v_rgb = arr[v_px, u_px]
    beside = (np.abs(pos[:,0]) > 0.065) & (pos[:,1] > -0.105) & (pos[:,1] < -0.045) & (pos[:,2] > -0.085) & (pos[:,2] < -0.035) & (v_rgb[:,0] > 130)
    target_rgb = v_rgb[beside].mean(axis=0)

    # Continuous 3D weight for the nape:
    # Full weight (1.0) for z <= -0.115 and y <= -0.055, smoothly ramping down to 0
    # across z in [-0.115, -0.085] and y in [-0.055, -0.030], and excluding the outer ear protrusion (|x| > 0.095 & y > -0.085)
    tc = pos[tris].mean(axis=1)
    wz = np.clip((-0.085 - tc[:,2]) / 0.030, 0.0, 1.0)
    wy = np.clip((-0.030 - tc[:,1]) / 0.025, 0.0, 1.0)
    # Exclude ear pinna itself (protruding |x| > 0.088 above y = -0.082)
    w_not_ear = np.where((np.abs(tc[:,0]) > 0.088) & (tc[:,1] > -0.082), 0.0, 1.0)
    tri_w = wz * wy * w_not_ear

    mask_img = Image.new('L', (W, H), 0)
    draw = ImageDraw.Draw(mask_img)
    # Draw triangles sorted by weight ascending so higher-weight nape triangles dominate
    order = np.argsort(tri_w)
    for ti in order:
        w = tri_w[ti]
        if w < 0.02:
            continue
        pts = [(float(uv[vi, 0] * (W - 1)), float(uv[vi, 1] * (H - 1))) for vi in tris[ti]]
        draw.polygon(pts, fill=int(round(w * 255)))
    # Smoothly dilate & blur in UV space so UV seams have zero harsh edges
    mask_img = mask_img.filter(ImageFilter.MaxFilter(5 if is_film else 3))
    mask_img = mask_img.filter(ImageFilter.GaussianBlur(radius=8 if is_film else 4))
    m = np.array(mask_img, dtype=np.float32) / 255.0

    # Gate smoothly against dark hair (hair has R < 120; skin has R > 140)
    skin_gate = np.clip((arr[:,:,0] - 118.0) / 28.0, 0.0, 1.0) * np.clip((arr[:,:,0] - arr[:,:,2] - 12.0) / 20.0, 0.0, 1.0)
    skin_m = m * skin_gate

    active = skin_m > 0.4
    cur_mean = arr[active].mean(axis=0)
    # Desired nape albedo: slightly cooler and brighter than beside-ear to offset nape's grazing lighting
    desired_rgb = target_rgb + np.array([6.0, 11.0, 11.0], dtype=np.float32)
    shift = desired_rgb - cur_mean
    print(f"[{path.name}] cur_mean={cur_mean.round(1)}, desired={desired_rgb.round(1)}, shift={shift.round(1)}, active_px={active.sum()}")

    out = arr.copy()
    for c in range(3):
        out[:,:,c] = np.clip(arr[:,:,c] + skin_m * shift[c], 0, 255)

    # Also smooth out the pale cream UV-seam line on the lower nape (R > 195, G > 150, B > 130)
    is_pale_seam = (arr[:,:,0] > 195) & (arr[:,:,1] > 150) & (arr[:,:,2] > 130)
    seam_w = m * is_pale_seam.astype(np.float32)
    for c in range(3):
        out[:,:,c] = out[:,:,c] * (1.0 - seam_w) + desired_rgb[c] * seam_w

    new_img = Image.fromarray(np.clip(out.round(), 0, 255).astype(np.uint8), mode='RGB')
    old_len, new_len = replace_image(gltf, buf, img_idx, new_img)
    print(f"[{path.name}] baseColor: {old_len:,} -> {new_len:,} B (delta {new_len - old_len:+,} B)")

    if is_film:
        nrm = get_acc(gltf, buf, p['attributes']['NORMAL']).copy()
        is_piece_v = uv[:,1] >= (1535.0 / 2048.0)
        is_piece_tri = is_piece_v[tris].all(axis=1)
        piece_pos = pos[is_piece_v]

        v0, v1, v2 = pos[tris[:,0]], pos[tris[:,1]], pos[tris[:,2]]
        fn = np.cross(v1 - v0, v2 - v0)
        fn_unit = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9)
        tc_mm = pos[tris].mean(axis=1) * 1000.0

        for label, pt, side_sign in [
            ('L-B', np.array([93.6, 4.6, -101.7]), 1.0),
            ('R-A', np.array([-96.9, 5.8, -94.4]), -1.0),
        ]:
            d = np.linalg.norm(tc_mm - pt, axis=1)
            bad_tris = np.where((d < 7.0) & (~is_piece_tri) & (fn_unit[:, 0] * side_sign < -0.15))[0]
            bad_verts = np.unique(tris[bad_tris].ravel())
            moved_this = 0
            for vi in bad_verts:
                if is_piece_v[vi]:
                    continue
                if np.linalg.norm(piece_pos - pos[vi], axis=1).min() < 0.0005:
                    continue
                pos[vi, 0] -= side_sign * 0.0015
                nrm[vi, 0] = side_sign * abs(nrm[vi, 0]) + side_sign * 0.3
                nrm[vi] /= max(np.linalg.norm(nrm[vi]), 1e-9)
                moved_this += 1
            print(f"[film] {label}: {len(bad_tris)} back-facing head-hair tris -> tucked {moved_this} non-welded head verts")
        set_acc(gltf, buf, p['attributes']['POSITION'], pos.astype(np.float32))
        set_acc(gltf, buf, p['attributes']['NORMAL'], nrm.astype(np.float32))

    save_glb(path, gltf, buf)
    print(f"[{path.name}] saved: {path.stat().st_size:,} B")


mend_nape_texture(FILM_PATH, is_film=True)
mend_nape_texture(ROUGH_PATH, is_film=False)
