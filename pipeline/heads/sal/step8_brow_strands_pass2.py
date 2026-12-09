#!/usr/bin/env python3
"""
B5249 (3) / B5245 (1): Sal brow strands second pass (film + rough).
Albedo-only edit strictly inside the two brow UV masks (+0 B both tiers,
0 vertices moved, _PART 1..5 and protected rough vertices untouched).
"""
import argparse, io, json, struct
import numpy as np
from PIL import Image


def load_glb_raw(path):
    raw = bytearray(open(path, 'rb').read())
    jl = struct.unpack_from('<I', raw, 12)[0]
    g = json.loads(raw[20:20 + jl].decode('utf-8'))
    bin_off = 28 + jl
    return raw, jl, g, bin_off


def get_albedo_slice(raw, g, bin_off):
    hm = next(m for m in g['meshes'] if 'jawOpen' in m.get('extras', {}).get('targetNames', []))
    pr = hm['primitives'][0]
    mat = g['materials'][pr['material']]
    img_idx = g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
    bv_idx = g['images'][img_idx]['bufferView']
    bv = g['bufferViews'][bv_idx]
    off = bv.get('byteOffset', 0)
    orig_len = bv['byteLength']
    alb = np.array(Image.open(io.BytesIO(raw[bin_off + off:bin_off + off + orig_len])).convert('RGB'), dtype=np.uint8)
    return alb, bv_idx, off, orig_len


def write_albedo_in_place(raw, jl, g, bin_off, bv_idx, off, orig_len, new_bytes, out_path):
    assert len(new_bytes) <= orig_len, f"Image grew: {len(new_bytes)} > {orig_len}"
    raw[bin_off + off:bin_off + off + len(new_bytes)] = new_bytes
    if len(new_bytes) < orig_len:
        raw[bin_off + off + len(new_bytes):bin_off + off + orig_len] = b'\x00' * (orig_len - len(new_bytes))
    g['bufferViews'][bv_idx]['byteLength'] = len(new_bytes)
    new_json = json.dumps(g, separators=(',', ':')).encode('utf-8')
    assert len(new_json) <= jl, f"JSON grew: {len(new_json)} > {jl}"
    new_json += b' ' * (jl - len(new_json))
    raw[20:20 + jl] = new_json
    with open(out_path, 'wb') as f:
        f.write(raw)
    return len(raw)


def lum_of(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def edit_rough(in_path, out_path):
    raw, jl, g, bin_off = load_glb_raw(in_path)
    alb, bv_idx, off, orig_len = get_albedo_slice(raw, g, bin_off)
    orig = alb.copy()

    # 1. Rough 3D brow strip (u=403..452, v=399..405):
    # - Outer half (u=421..451): base has flat brown lobe at v=400..403 under downward-facing brow ridge.
    #   Keep brow core dark (v <= 399.0); blend v=400..403 smoothly to shaded upper-lid skin (208, 128, 112),
    #   calmer than pass 1's (226, 136, 122) to avoid any pale band while erasing the flat brown lobes (0 lobes).
    # - Inner half (u=403..421): base has hanging comb strands at v=401..404.
    #   Keep brow core dark (v <= 400.0); blend v=401..404 smoothly to (202, 124, 110).
    outer_skin = np.array([208.0, 128.0, 112.0], dtype=np.float32)
    inner_skin = np.array([202.0, 124.0, 110.0], dtype=np.float32)
    for u in range(403, 474):
        # Smooth transition from inner (u<=418) to outer (u>=423)
        w_out = float(np.clip((u - 418.0) / 5.0, 0.0, 1.0))
        skin_ref = inner_skin * (1.0 - w_out) + outer_skin * w_out
        # Smooth curved arch matching p1's exact lobe extent (v=399..403 on u=432..452,
        # curving smoothly down to v=401..404 on u=455..473 and u=403..420)
        if u < 424:
            v_arch = 401.2 - 1.2 * np.clip((u - 408.0) / 16.0, 0.0, 1.0)
        elif u <= 452:
            t = (u - 424.0) / 28.0
            v_arch = 399.5 - 0.45 * np.sin(np.pi * t)
        else:
            v_arch = 399.5 + 1.5 * np.clip((u - 452.0) / 20.0, 0.0, 1.0)
        for v in range(398, 405):
            if v >= v_arch - 0.4:
                alpha = float(np.clip((v - (v_arch - 0.4)) / 1.4, 0.0, 1.0))
                if v == 404 and 424 <= u <= 454:
                    alpha *= 0.55
                cur = orig[v, u].astype(np.float32)
                if lum_of(cur) < lum_of(skin_ref) - 2.0:
                    alb[v, u] = np.clip(cur * (1.0 - alpha) + skin_ref * alpha, 0, 255).astype(np.uint8)

    # 2. Rough forehead/brow UV island (u=70..120, v=116..119 ONLY):
    # Do NOT touch v <= 115 (brow core stays 100% solid, no bite into brow!).
    # Gently lift only the bottom fringe texels (v=116..119) toward the adjacent lid skin (v=120..122).
    for u0, u1 in [(70, 92), (99, 121)]:
        for u in range(u0, u1):
            skin_patch = orig[120:124, max(u0, u - 2):min(u1, u + 3)].reshape(-1, 3)
            good = skin_patch[lum_of(skin_patch) >= 115.0]
            if len(good) == 0:
                continue
            skin_ref = np.median(good, axis=0)
            for v in range(116, 120):
                cur = orig[v, u].astype(np.float32)
                if lum_of(cur) < lum_of(skin_ref) - 6.0:
                    alpha = float(np.clip((v - 115.5) / 2.2, 0.0, 0.85))
                    alb[v, u] = np.clip(cur * (1.0 - alpha) + skin_ref * alpha, 0, 255).astype(np.uint8)

    buf = io.BytesIO()
    Image.fromarray(alb, 'RGB').save(buf, format='PNG', optimize=True, compress_level=9)
    png_bytes = buf.getvalue()
    changed = int((np.abs(alb.astype(np.int16) - orig.astype(np.int16)).max(axis=2) > 0).sum())
    sz = write_albedo_in_place(raw, jl, g, bin_off, bv_idx, off, orig_len, png_bytes, out_path)
    return {'bytes': sz, 'png_bytes': len(png_bytes), 'orig_slice': orig_len, 'changed_texels': changed}


def edit_film(in_path, out_path):
    raw, jl, g, bin_off = load_glb_raw(in_path)
    alb, bv_idx, off, orig_len = get_albedo_slice(raw, g, bin_off)
    orig = alb.copy()

    # 1. Film 3D brow strip (u=1610..1858, v=1182..1222):
    # Keep FULL thick brow arch intact (preserving base film's brow area closest to F1!).
    # Clean ONLY the detached dark rim/dots at v=1205..1218 using each column's own shaded skin below (v=1218..1224).
    for u in range(1612, 1858):
        skin_patch = orig[1218:1225, max(1612, u - 4):min(1858, u + 5)].reshape(-1, 3)
        good_skin = skin_patch[lum_of(skin_patch) >= 102.0]
        skin_ref = np.median(good_skin, axis=0) if len(good_skin) else np.array([176.0, 110.0, 94.0])
        for v in range(1205, 1219):
            cur = orig[v, u].astype(np.float32)
            above_lum = lum_of(orig[max(1200, v - 5):v, u]).max()
            if lum_of(cur) < lum_of(skin_ref) - 5.0 and (above_lum > lum_of(cur) + 8.0 or v >= 1210):
                alpha = float(np.clip((v - 1204.5) / 2.5, 0.0, 1.0))
                alb[v, u] = np.clip(cur * (1.0 - alpha) + skin_ref * alpha, 0, 255).astype(np.uint8)

    # 2. Film forehead/brow UV island (u=242..516, v=308..368):
    # (a) Round off the blunt dark square inner corner on Sal R (picL) brow (u=348..366, v=346..362).
    for v in range(346, 362):
        for u in range(348, 366):
            if (u - 348) + (v - 346) >= 18:
                skin_patch = orig[358:368, max(342, u - 4):min(372, u + 5)].reshape(-1, 3)
                good = skin_patch[lum_of(skin_patch) >= 110.0]
                if len(good):
                    skin_ref = np.median(good, axis=0)
                    cur = orig[v, u].astype(np.float32)
                    if lum_of(cur) < lum_of(skin_ref) - 6.0:
                        alpha = float(np.clip(((u - 348) + (v - 346) - 17.5) / 4.0, 0.0, 1.0))
                        alb[v, u] = np.clip(cur * (1.0 - alpha) + skin_ref * alpha, 0, 255).astype(np.uint8)

    # (b) Fill any orange speck or shut-in light speck inside both brow UV islands (forehead UV + 3D strip)
    for (v0, v1, u0, u1) in [(340, 356, 245, 362), (340, 356, 398, 515), (1196, 1208, 1614, 1854)]:
        sub = alb[v0:v1, u0:u1]
        sub_lum = lum_of(sub)
        dark_mask = sub_lum < 95.0
        for dy in range(2, sub.shape[0] - 2):
            for dx in range(2, sub.shape[1] - 2):
                px = sub[dy, dx]
                is_orange = (int(px[0]) > 140) and (int(px[0]) - int(px[2]) > 65) and (int(px[2]) < 90)
                is_light = sub_lum[dy, dx] >= 95.0
                if not (is_orange or is_light):
                    continue
                has_up = dark_mask[max(0, dy - 7):dy, dx].any()
                has_dn = dark_mask[dy + 1:min(sub.shape[0], dy + 8), dx].any()
                has_lt = dark_mask[dy, max(0, dx - 7):dx].any()
                has_rt = dark_mask[dy, dx + 1:min(sub.shape[1], dx + 8)].any()
                if has_up and has_dn and has_lt and has_rt:
                    nb = sub[max(0, dy - 3):min(sub.shape[0], dy + 4), max(0, dx - 3):min(sub.shape[1], dx + 4)].reshape(-1, 3)
                    nb_d = nb[lum_of(nb) < 90.0]
                    if len(nb_d) > 0:
                        alb[v0 + dy, u0 + dx] = np.median(nb_d, axis=0).astype(np.uint8)

    im_out = Image.fromarray(alb, 'RGB')
    chosen = None
    for q in range(96, 85, -1):
        for sub in (0, 1, 2):
            buf = io.BytesIO()
            im_out.save(buf, format='JPEG', quality=q, subsampling=sub, optimize=True)
            if len(buf.getvalue()) <= orig_len:
                chosen = (q, sub, buf.getvalue())
                break
        if chosen is not None:
            break
    assert chosen is not None, "Could not fit film albedo JPEG inside original slice"
    q, sub, jpg_bytes = chosen
    changed = int((np.abs(alb.astype(np.int16) - orig.astype(np.int16)).max(axis=2) > 0).sum())
    sz = write_albedo_in_place(raw, jl, g, bin_off, bv_idx, off, orig_len, jpg_bytes, out_path)
    return {'bytes': sz, 'q': q, 'sub': sub, 'jpg_bytes': len(jpg_bytes), 'orig_slice': orig_len, 'changed_texels': changed}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--in-film', default='public/assets/men/sal-head.film.glb')
    ap.add_argument('--in-rough', default='public/assets/men/sal-head.rough.glb')
    ap.add_argument('--out-film', default='public/assets/men/sal-head.film.glb')
    ap.add_argument('--out-rough', default='public/assets/men/sal-head.rough.glb')
    args = ap.parse_args()
    print('FILM:', edit_film(args.in_film, args.out_film))
    print('ROUGH:', edit_rough(args.in_rough, args.out_rough))


if __name__ == '__main__':
    main()
