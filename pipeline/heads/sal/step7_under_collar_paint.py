import json, struct, io, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, gaussian_filter

def read_glb(path):
    with open(path, 'rb') as f:
        data = f.read()
    magic, ver, length = struct.unpack_from('<III', data, 0)
    jlen, jtype = struct.unpack_from('<II', data, 12)
    gltf = json.loads(data[20:20+jlen].decode('utf-8'))
    blen, btype = struct.unpack_from('<II', data, 20+jlen)
    bin_off = 28 + jlen
    bin_data = bytearray(data[bin_off:bin_off+blen])
    return gltf, jlen, bin_data, data

def get_accessor(gltf, bin_data, idx):
    acc = gltf['accessors'][idx]
    bv = gltf['bufferViews'][acc['bufferView']]
    off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    count = acc['count']
    ct_map = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
    n_map = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    dt = np.dtype('<' + ct_map[acc['componentType']])
    n = n_map[acc['type']]
    stride = bv.get('byteStride', dt.itemsize * n)
    if stride == dt.itemsize * n:
        arr = np.frombuffer(bin_data, dtype=dt, count=count*n, offset=off).reshape(count, n)
    else:
        arr = np.empty((count, n), dtype=dt)
        for i in range(count):
            arr[i] = np.frombuffer(bin_data, dtype=dt, count=n, offset=off + i*stride)
    return arr.squeeze() if n == 1 else arr

def rasterize_tris_mask(uv, tris, W, H):
    img = Image.new('L', (W, H), 0)
    draw = ImageDraw.Draw(img)
    u = uv[:, 0] * W
    v = uv[:, 1] * H
    for a, b, c in tris:
        draw.polygon([(u[a], v[a]), (u[b], v[b]), (u[c], v[c])], fill=255)
    return np.array(img) > 0

def process_tier(label, in_path, out_path, target_rgb):
    gltf, orig_jlen, bin_data, orig_raw = read_glb(in_path)
    prim = gltf['meshes'][3]['primitives'][0]
    pos = get_accessor(gltf, bin_data, prim['attributes']['POSITION']) * 1000.0
    uv = get_accessor(gltf, bin_data, prim['attributes']['TEXCOORD_0'])
    part = get_accessor(gltf, bin_data, prim['attributes']['_PART'])
    idx = get_accessor(gltf, bin_data, prim['indices']).reshape(-1, 3)

    mat = gltf['materials'][prim['material']]
    tex_idx = mat['pbrMetallicRoughness']['baseColorTexture']['index']
    img_idx = gltf['textures'][tex_idx]['source']
    img_info = gltf['images'][img_idx]
    bv = gltf['bufferViews'][img_info['bufferView']]
    bv_off = bv.get('byteOffset', 0)
    orig_img_len = bv['byteLength']
    orig_img_bytes = bytes(bin_data[bv_off:bv_off+orig_img_len])

    im = Image.open(io.BytesIO(orig_img_bytes)).convert('RGB')
    arr = np.array(im, dtype=np.float32)
    H, W, _ = arr.shape

    p0 = (part == 0)
    tri_p0 = p0[idx].all(axis=1)
    tri_y_min = pos[idx, 1].min(axis=1)
    tri_y_max = pos[idx, 1].max(axis=1)

    # All _PART=0 triangles touching y < -145 mm
    skirt_tris = idx[tri_p0 & (tri_y_min < -145.0)]
    # Transition triangles just above (-145 <= min_y < -135)
    trans_tris = idx[tri_p0 & (tri_y_min >= -145.0) & (tri_y_min < -135.0)]
    # Safe upper head triangles (min_y >= -135)
    upper_tris = idx[tri_p0 & (tri_y_min >= -135.0)]

    skirt_mask = rasterize_tris_mask(uv, skirt_tris, W, H)
    trans_mask = rasterize_tris_mask(uv, trans_tris, W, H)
    upper_mask = rasterize_tris_mask(uv, upper_tris, W, H)

    overlap = (skirt_mask & upper_mask).sum()
    print(f"=== {label} ===")
    print(f"  skirt_mask px={skirt_mask.sum()}, trans_mask px={trans_mask.sum()}, overlap(skirt, upper)={overlap}")

    # Dilate skirt mask by 6 px (for mipmap/bilinear gutter), excluding upper_mask
    gutter_mask = binary_dilation(skirt_mask, iterations=6) & (~upper_mask)
    paint_mask = (skirt_mask | gutter_mask) & (~upper_mask)

    # Smooth feather at the transition band (only for dark pixels in trans_mask)
    orig_luma = 0.299*arr[:,:,0] + 0.587*arr[:,:,1] + 0.114*arr[:,:,2]
    dark_trans = trans_mask & (~upper_mask) & ((arr[:,:,0] < 155) | (orig_luma < 125))
    
    # Soft alpha mask
    alpha = np.zeros((H, W), dtype=np.float32)
    alpha[paint_mask] = 1.0
    alpha[dark_trans] = 0.85
    # Slight feather only on the outside of paint_mask where not upper_mask
    feather = gaussian_filter(alpha, sigma=1.5)
    alpha = np.where(paint_mask, 1.0, np.where(~upper_mask, feather, 0.0))

    # Build target colour with subtle smooth variation from original brightness (clamped so R>=175, luma>=140)
    # Keep natural gentle shading so it looks like skin, not flat plastic, while staying strictly bright
    target = np.array(target_rgb, dtype=np.float32).reshape(1, 1, 3)
    # Preserve tiny local texture delta (+/- 4) from high-pass of original luma
    luma_blur = gaussian_filter(orig_luma, sigma=8.0)
    hp = np.clip((orig_luma - luma_blur) * 0.25, -4.0, 4.0)
    skin_fill = np.clip(target + hp[:, :, None], 0, 255)
    # Guarantee every pixel in paint_mask has R >= 175 and luma >= 140
    skin_fill[:, :, 0] = np.maximum(skin_fill[:, :, 0], 180.0)
    skin_fill[:, :, 1] = np.maximum(skin_fill[:, :, 1], 124.0)
    skin_fill[:, :, 2] = np.maximum(skin_fill[:, :, 2], 114.0)

    out_arr = arr * (1.0 - alpha[:, :, None]) + skin_fill * alpha[:, :, None]
    out_arr = np.clip(np.round(out_arr), 0, 255).astype(np.uint8)
    out_im = Image.fromarray(out_arr, 'RGB')

    # Re-encode to <= orig_img_len
    mime = img_info['mimeType']
    if mime == 'image/jpeg':
        new_bytes = None
        for q in [96, 95, 94, 93, 92, 90, 88]:
            buf = io.BytesIO()
            out_im.save(buf, format='JPEG', quality=q, optimize=True)
            b = buf.getvalue()
            if len(b) <= orig_img_len:
                new_bytes = b
                print(f"  re-encoded JPEG q={q}: {len(b)} B <= orig {orig_img_len} B (spare {orig_img_len - len(b)} B)")
                break
    elif mime == 'image/png':
        buf = io.BytesIO()
        out_im.save(buf, format='PNG', optimize=True, compress_level=9)
        b = buf.getvalue()
        if len(b) <= orig_img_len:
            new_bytes = b
            print(f"  re-encoded PNG: {len(b)} B <= orig {orig_img_len} B (spare {orig_img_len - len(b)} B)")
        else:
            # Quantize slightly? Wait - let's check if PNG is already <= orig_img_len!
            raise RuntimeError(f"PNG grew: {len(b)} > {orig_img_len}")
    else:
        raise RuntimeError(f"Unexpected mime {mime}")

    assert new_bytes is not None, "Could not fit image within original byteLength"

    # Write new_bytes in-place and zero-pad remainder of the bufferView slot
    bin_data[bv_off:bv_off+len(new_bytes)] = new_bytes
    if len(new_bytes) < orig_img_len:
        bin_data[bv_off+len(new_bytes):bv_off+orig_img_len] = b'\x00' * (orig_img_len - len(new_bytes))
    bv['byteLength'] = len(new_bytes)

    # Re-serialize JSON padded with spaces to exact orig_jlen
    new_json = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    assert len(new_json) <= orig_jlen, f"JSON grew: {len(new_json)} > {orig_jlen}"
    new_json = new_json + b' ' * (orig_jlen - len(new_json))

    # Reassemble GLB with exact same byte length
    total_len = 12 + 8 + len(new_json) + 8 + len(bin_data)
    assert total_len == len(orig_raw), f"GLB size changed: {total_len} vs {len(orig_raw)}"
    out_glb = (
        struct.pack('<III', 0x46546C67, 2, total_len) +
        struct.pack('<II', len(new_json), 0x4E4F534A) + new_json +
        struct.pack('<II', len(bin_data), 0x004E4942) + bytes(bin_data)
    )
    with open(out_path, 'wb') as f:
        f.write(out_glb)

    # Verify round-trip!
    im_rt = Image.open(io.BytesIO(new_bytes)).convert('RGB')
    rt = np.array(im_rt)
    u_px = np.clip((uv[:, 0] * W).astype(int), 0, W - 1)
    v_px = np.clip((uv[:, 1] * H).astype(int), 0, H - 1)
    v_rgb = rt[v_px, u_px]
    v_luma = 0.299*v_rgb[:,0] + 0.587*v_rgb[:,1] + 0.114*v_rgb[:,2]

    skirt_v = p0 & (pos[:, 1] < -145.0)
    front_skirt_v = skirt_v & (pos[:, 2] > -90.0)
    
    # Texel check across all skirt_mask pixels
    skirt_tex_r = rt[skirt_mask, 0]
    skirt_tex_luma = 0.299*rt[skirt_mask,0] + 0.587*rt[skirt_mask,1] + 0.114*rt[skirt_mask,2]

    print(f"  POST-ROUNDTRIP ({len(out_glb)} B, delta={len(out_glb)-len(orig_raw)} B, sha256={hashlib.sha256(out_glb).hexdigest()[:16]}):")
    print(f"    front/side skirt verts (y<-145, z>-90, n={front_skirt_v.sum()}): luma<115 = {(v_luma[front_skirt_v]<115).sum()}, R<140 = {(v_rgb[front_skirt_v,0]<140).sum()}, min_R={v_rgb[front_skirt_v,0].min() if front_skirt_v.any() else -1}")
    print(f"    ALL skirt verts (y<-145, all z, n={skirt_v.sum()}): luma<115 = {(v_luma[skirt_v]<115).sum()}, R<140 = {(v_rgb[skirt_v,0]<140).sum()}, min_R={v_rgb[skirt_v,0].min()}, min_luma={v_luma[skirt_v].min():.1f}")
    print(f"    ALL skirt_mask texels (n={skirt_mask.sum()}): R<140 = {(skirt_tex_r<140).sum()}, luma<115 = {(skirt_tex_luma<115).sum()}, min_R={skirt_tex_r.min()}, min_luma={skirt_tex_luma.min():.1f}")

process_tier('film', '/dev/shm/brandon_sal/b5153_cigar/film_023fffa2.glb', '/dev/shm/brandon_sal/b5218_collar/sal-head.film.glb', [192, 132, 121])
process_tier('rough', '/dev/shm/brandon_sal/b5179_cigar/orig_wt_rough.glb', '/dev/shm/brandon_sal/b5218_collar/sal-head.rough.glb', [191, 131, 120])
