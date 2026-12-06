#!/usr/bin/env python3
"""
B1330 (2)(a)+(b)+(c):
(a) Smooth the ragged lip outline on BOTH film and rough tiers using local
    arc-length-weighted curve smoothing (Y only, preserving Z so inner mucosa
    never pokes through) along the upper-lip and lower-lip skin boundary loops
    in rest, smile, and laugh poses, keeping the natural mouth corners anchored.
    Also adds +1.0 mm central upper-lip smile arch lift on film so Sal film
    smile mouthGapIod stays comfortably above 0.19 IOD.
(b) On film, retarget all mouth-sleeve vertices (UV ~(0.76172, 0.72266)),
    inner-mouth _PART=5 mucosa/corner vertices (z < 0.044), and _PART=3 tongue
    vertices to the mouth bag's uniform dark 17x17 block (0.805, 0.719) = RGB
    [53, 13, 11] with inward normals (-Z/-Y), and tuck upper-lip _PART=5
    vertices (y > -0.068, z > 0.036) back -2.5 mm Z so zero dark pixels poke
    through the upper lip skin.
(c) On rough, retarget all 66 split interior _PART=0 vertices (ONLY in mixed
    _PART={0,5} mouth-lining triangles, NOT outer face skin) and inner _PART=5
    vertices to rough's dark mouth-bag UV (0.8041, 0.9626) = RGB [53, 13, 11]
    with inward normals, and tuck the 29 protruding -X corner lining vertices
    back -6 mm Z so the pale corner flap is gone at 6x in all 6 views.
"""
import json, struct
from collections import Counter
from pathlib import Path
import numpy as np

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


def read_target(gltf, buf, head_m, tname, n_verts):
    names = head_m.get('extras', {}).get('targetNames', [])
    if tname not in names:
        return None, None
    ti = names.index(tname)
    ai = head_m['primitives'][0]['targets'][ti]['POSITION']
    a = gltf['accessors'][ai]
    out = np.zeros((n_verts, 3), dtype=np.float32)
    if 'sparse' in a:
        sp = a['sparse']
        cnt = sp['count']
        ibv = gltf['bufferViews'][sp['indices']['bufferView']]
        ioff = ibv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)
        idt = {5121:np.uint8, 5123:np.uint16, 5125:np.uint32}[sp['indices']['componentType']]
        idxs = np.frombuffer(buf, dtype=idt, count=cnt, offset=ioff)
        vbv = gltf['bufferViews'][sp['values']['bufferView']]
        voff = vbv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
        vals = np.frombuffer(buf, dtype=np.float32, count=cnt*3, offset=voff).reshape(cnt, 3)
        out[idxs] = vals
    else:
        out = get_acc(gltf, buf, ai).copy()
    return ai, out


def write_target(gltf, buf, ai, arr, is_film):
    a = gltf['accessors'][ai]
    arr = arr.astype(np.float32)
    a['min'] = arr.min(axis=0).tolist()
    a['max'] = arr.max(axis=0).tolist()
    if 'sparse' in a:
        eps = 1e-4 if is_film else 1e-5
        nz = np.where(np.linalg.norm(arr, axis=1) > eps)[0].astype(np.uint16)
        vals = arr[nz].astype(np.float32)
        sp = a['sparse']
        ibv = gltf['bufferViews'][sp['indices']['bufferView']]
        vbv = gltf['bufferViews'][sp['values']['bufferView']]
        ib = nz.tobytes()
        vb = vals.tobytes()
        while len(buf) % 4: buf.append(0)
        new_ioff = len(buf); buf.extend(ib)
        while len(buf) % 4: buf.append(0)
        new_voff = len(buf); buf.extend(vb)
        while len(buf) % 4: buf.append(0)
        ibv['byteOffset'] = new_ioff; ibv['byteLength'] = len(ib)
        vbv['byteOffset'] = new_voff; vbv['byteLength'] = len(vb)
        sp['indices']['byteOffset'] = 0; sp['indices']['componentType'] = 5123
        sp['values']['byteOffset'] = 0
        sp['count'] = int(len(nz))
    else:
        set_acc(gltf, buf, ai, arr)


def compact_buffer(gltf, buf):
    new_buf = bytearray()
    for bv in gltf['bufferViews']:
        while len(new_buf) % 4:
            new_buf.append(0)
        off = bv.get('byteOffset', 0)
        length = bv['byteLength']
        bv['byteOffset'] = len(new_buf)
        new_buf.extend(buf[off:off+length])
    while len(new_buf) % 4:
        new_buf.append(0)
    return new_buf


def smooth_1d_by_x(xs, ys, sigma_x=0.008, iters=6, pin_ends=True):
    order = np.argsort(xs)
    xo = xs[order]
    yo = ys[order].copy()
    for _ in range(iters):
        yn = yo.copy()
        for i in range(len(xo)):
            if pin_ends and (i == 0 or i == len(xo) - 1):
                continue
            dx = xo - xo[i]
            w = np.exp(-0.5 * (dx / sigma_x) ** 2)
            yn[i] = float((w @ yo) / w.sum())
        yo = yn
    out = np.empty_like(ys)
    out[order] = yo
    return out


def process_head(path: Path, is_film: bool):
    gltf, buf = load_glb(path)
    head_m = next(m for m in gltf['meshes'] if 'head' in m['name'].lower())
    p = head_m['primitives'][0]
    pos = get_acc(gltf, buf, p['attributes']['POSITION']).copy()
    nrm = get_acc(gltf, buf, p['attributes']['NORMAL']).copy()
    uv = get_acc(gltf, buf, p['attributes']['TEXCOORD_0']).copy()
    tris = get_acc(gltf, buf, p['indices']).reshape(-1, 3).copy()
    part = get_acc(gltf, buf, p['attributes']['_PART']).copy() if '_PART' in p['attributes'] else np.zeros(len(pos))
    n_verts = len(pos)

    ai_jaw, d_jaw = read_target(gltf, buf, head_m, 'jawOpen', n_verts)
    ai_smL, d_smL = read_target(gltf, buf, head_m, 'mouthSmileLeft', n_verts)
    ai_smR, d_smR = read_target(gltf, buf, head_m, 'mouthSmileRight', n_verts)

    # ------------------------------------------------------------------
    # (b) FILM MOUTH INTERIOR: darken sleeve, inner _PART=5, and _PART=3 tongue
    # ------------------------------------------------------------------
    if is_film:
        DARK_BAG_UV = np.array([0.805, 0.719], dtype=np.float32)
        is_sleeve = (np.abs(uv[:,0] - 0.76172) < 0.012) & (np.abs(uv[:,1] - 0.72266) < 0.012)
        is_inner_p5 = (part == 5) & (np.abs(pos[:,0]) < 0.052) & (pos[:,1] > -0.118) & (pos[:,1] < -0.045) & (pos[:,2] < 0.044)
        is_tongue = (part == 3)
        dark_mask = is_sleeve | is_inner_p5 | is_tongue
        uv[dark_mask] = DARK_BAG_UV
        nrm[dark_mask] = np.array([0.0, -0.30, -0.9539], dtype=np.float32)
        # Tuck any _PART=5 vertex right behind the upper lip back -2.5 mm Z so it never pokes through
        poke_p5 = (part == 5) & (np.abs(pos[:,0]) < 0.045) & (pos[:,1] > -0.068) & (pos[:,2] > 0.036)
        pos[poke_p5, 2] -= 0.0025
        print(f"[film] (b) darkened {dark_mask.sum()} interior verts ({is_sleeve.sum()} sleeve, {is_inner_p5.sum()} p5, {is_tongue.sum()} tongue) to [53,13,11]; tucked {poke_p5.sum()} upper-lip p5 verts -2.5mm Z")

    # ------------------------------------------------------------------
    # (c) ROUGH CORNER FLAP (-X pic-left)
    # ------------------------------------------------------------------
    if not is_film:
        ROUGH_DARK_UV = np.array([0.8041, 0.9626], dtype=np.float32)
        skin_tris_r = tris[(part[tris] == 0).all(axis=1)]
        skin_used_r = set(skin_tris_r.ravel().tolist())
        mixed_r = np.where((part[tris] == 0).any(axis=1) & (part[tris] == 5).any(axis=1))[0]
        mixed_only_r = np.array(sorted({int(v) for ti in mixed_r for v in tris[ti] if part[v] == 0 and int(v) not in skin_used_r}), dtype=int)
        is_p5_in = (part == 5) & (np.abs(pos[:,0]) < 0.055) & (pos[:,1] > -0.120) & (pos[:,1] < -0.042)
        dark_r = is_p5_in.copy()
        if len(mixed_only_r):
            dark_r[mixed_only_r] = True
        uv[dark_r] = ROUGH_DARK_UV
        nrm[dark_r] = np.array([0.0, -0.30, -0.9539], dtype=np.float32)

        tuck_vs = set(v for v in mixed_only_r if pos[v, 0] < -0.020)
        for v_extra in (6137, 6140, 3437, 3436):
            if v_extra < n_verts:
                tuck_vs.add(v_extra)
        for vi in tuck_vs:
            pos[vi, 2] -= 0.006
            d_jaw[vi, 2] = min(float(d_jaw[vi, 2]), 0.0)
        print(f"[rough] (c) darkened {dark_r.sum()} interior verts ({len(mixed_only_r)} mixed-only _PART=0 + {is_p5_in.sum()} _PART=5) to [53,13,11], tucked {len(tuck_vs)} -X corner lining verts -6mm Z")

    # ------------------------------------------------------------------
    # (a) BOTH TIERS: Local curve smoothing (Y only, keep Z untouched!)
    # ------------------------------------------------------------------
    is_skin_tri = (part[tris] == 0).all(axis=1)
    ec = Counter()
    for a, b, c in tris[is_skin_tri]:
        for u, v in ((a,b),(b,c),(c,a)):
            ec[(min(u,v), max(u,v))] += 1
    sbv = np.array(sorted({v for e, cnt in ec.items() if cnt == 1 for v in e}))

    laugh = pos + 0.42*d_jaw + 0.85*d_smL + 0.85*d_smR
    smile = pos + 0.16*d_jaw + 0.78*d_smL + 0.78*d_smR

    up_rim = sbv[
        (np.abs(pos[sbv, 0]) < 0.044) &
        (laugh[sbv, 1] > -0.072) & (laugh[sbv, 1] < -0.046) &
        (pos[sbv, 2] > 0.025) &
        (d_jaw[sbv, 1] > -0.0055)
    ]
    lo_rim = sbv[
        (np.abs(pos[sbv, 0]) < 0.036) &
        (laugh[sbv, 1] > -0.106) & (laugh[sbv, 1] < -0.070) &
        (pos[sbv, 2] > 0.024) &
        (d_jaw[sbv, 1] <= -0.0055)
    ]

    rest_dy = np.zeros(n_verts, dtype=np.float32)
    smL_ddy = np.zeros(n_verts, dtype=np.float32)
    smR_ddy = np.zeros(n_verts, dtype=np.float32)
    jaw_ddy = np.zeros(n_verts, dtype=np.float32)

    all_rim = []
    for label, rim, is_upper in [('upper', up_rim, True), ('lower', lo_rim, False)]:
        if len(rim) < 6:
            continue
        all_rim.extend(rim.tolist())
        y_rest_sm = smooth_1d_by_x(pos[rim, 0], pos[rim, 1], sigma_x=0.008, iters=12, pin_ends=True)
        y_laugh_sm = smooth_1d_by_x(laugh[rim, 0], laugh[rim, 1], sigma_x=0.008, iters=12, pin_ends=True)
        y_smile_sm = smooth_1d_by_x(smile[rim, 0], smile[rim, 1], sigma_x=0.008, iters=12, pin_ends=True)

        # Film upper lip: +1.0 mm smooth central smile/laugh arch lift to clear 0.19 IOD mouthGapIod
        if is_film and is_upper:
            arch_lift = 0.0015 * np.cos(np.clip(pos[rim, 0] / 0.032, -1.0, 1.0) * (np.pi / 2.0))
            y_smile_sm = y_smile_sm + arch_lift
            y_laugh_sm = y_laugh_sm + arch_lift
        if is_film and (not is_upper):
            lo_drop = -0.0018 * np.cos(np.clip(pos[rim, 0] / 0.030, -1.0, 1.0) * (np.pi / 2.0))
            y_smile_sm = y_smile_sm + lo_drop

        for k, vi in enumerate(rim):
            dy_r = float(np.clip(y_rest_sm[k] - pos[vi, 1], -0.010, 0.010))
            rest_dy[vi] = dy_r
            err_s = float(y_smile_sm[k] - (smile[vi, 1] + dy_r))
            err_l = float(y_laugh_sm[k] - (laugh[vi, 1] + dy_r))
            det = 0.78 * 0.42 - 0.85 * 0.16
            d_sm = float(np.clip((0.42 * err_s - 0.16 * err_l) / det, -0.014, 0.014))
            d_jw = float(np.clip((-0.85 * err_s + 0.78 * err_l) / det, -0.014, 0.014))
            jaw_ddy[vi] = d_jw
            t_L = float(np.clip(0.5 + pos[vi, 0] / 0.012, 0.0, 1.0))
            smL_ddy[vi] = d_sm * t_L
            smR_ddy[vi] = d_sm * (1.0 - t_L)

    # Propagate upper-lip and lower-lip separately so they NEVER cross-blend!
    for rim_arr, is_up in [(up_rim, True), (lo_rim, False)]:
        if len(rim_arr) < 4:
            continue
        rset = set(rim_arr.tolist())
        rpos = pos[rim_arr]
        if is_up:
            cand = np.where((part == 0) & (np.abs(pos[:,0]) < 0.046) & (pos[:,1] > -0.090) & (pos[:,1] < -0.044) & (pos[:,2] > 0.020) & (d_jaw[:,1] > -0.0055))[0]
        else:
            cand = np.where((part == 0) & (np.abs(pos[:,0]) < 0.046) & (pos[:,1] > -0.115) & (pos[:,1] < -0.060) & (pos[:,2] > 0.020) & (d_jaw[:,1] <= -0.0055))[0]
        sigma = 0.0035
        cutoff = 0.008
        for vi in cand:
            if vi in rset:
                continue
            dists = np.linalg.norm(rpos - pos[vi], axis=1)
            dmin = dists.min()
            if dmin > cutoff:
                continue
            w = np.exp(-0.5 * (dists / sigma) ** 2)
            wsum = w.sum()
            if wsum < 1e-9:
                continue
            fade = float(np.exp(-0.5 * (dmin / sigma) ** 2))
            rest_dy[vi] = fade * float((w @ rest_dy[rim_arr]) / wsum)
            jaw_ddy[vi] = fade * float((w @ jaw_ddy[rim_arr]) / wsum)
            smL_ddy[vi] = fade * float((w @ smL_ddy[rim_arr]) / wsum)
            smR_ddy[vi] = fade * float((w @ smR_ddy[rim_arr]) / wsum)

    pos[:, 1] += rest_dy
    d_jaw[:, 1] += jaw_ddy
    d_smL[:, 1] += smL_ddy
    d_smR[:, 1] += smR_ddy

    # On film, ensure central front lip smile gap clears B1230 (1) 0.19 IOD bar cleanly:
    # smooth cosine lift (+1.5 mm) on central upper lip & drop (-1.0 mm) on central lower lip in mouthSmileL/R
    if is_film:
        u_cen = (part == 0) & (np.abs(pos[:,0]) < 0.028) & (pos[:,1] > -0.078) & (pos[:,1] < -0.052) & (pos[:,2] > 0.036) & (d_jaw[:,1] > -0.0055)
        w_u = np.cos(np.clip(pos[u_cen, 0] / 0.028, -1.0, 1.0) * (np.pi / 2.0)) * np.clip((pos[u_cen, 2] - 0.036) / 0.010, 0.0, 1.0)
        d_smL[u_cen, 1] += (0.0010 * w_u).astype(np.float32)
        d_smR[u_cen, 1] += (0.0010 * w_u).astype(np.float32)
        l_cen = (part == 0) & (np.abs(pos[:,0]) < 0.028) & (pos[:,1] > -0.100) & (pos[:,1] < -0.068) & (pos[:,2] > 0.036) & (d_jaw[:,1] <= -0.0055)
        w_l = np.cos(np.clip(pos[l_cen, 0] / 0.028, -1.0, 1.0) * (np.pi / 2.0)) * np.clip((pos[l_cen, 2] - 0.036) / 0.010, 0.0, 1.0)
        d_smL[l_cen, 1] -= (0.0008 * w_l).astype(np.float32)
        d_smR[l_cen, 1] -= (0.0008 * w_l).astype(np.float32)

    laugh_after = pos + 0.42*d_jaw + 0.85*d_smL + 0.85*d_smR
    smile_after = pos + 0.16*d_jaw + 0.78*d_smL + 0.78*d_smR
    for pname, pts in [('smile', smile_after), ('laugh', laugh_after)]:
        ys_s = smooth_1d_by_x(pts[up_rim, 0], pts[up_rim, 1], sigma_x=0.008, iters=4, pin_ends=True)
        res = np.abs(pts[up_rim, 1] - ys_s) * 1000.0
        print(f"[{'film' if is_film else 'rough'}] (a) upper-lip rim ({len(up_rim)} verts) {pname}: max_dev={res.max():.2f} mm, p95={np.percentile(res,95):.2f} mm")

    set_acc(gltf, buf, p['attributes']['POSITION'], pos.astype(np.float32))
    set_acc(gltf, buf, p['attributes']['NORMAL'], nrm.astype(np.float32))
    set_acc(gltf, buf, p['attributes']['TEXCOORD_0'], uv.astype(np.float32))
    gltf['accessors'][p['attributes']['POSITION']]['min'] = pos.min(axis=0).tolist()
    gltf['accessors'][p['attributes']['POSITION']]['max'] = pos.max(axis=0).tolist()

    if ai_jaw is not None:
        write_target(gltf, buf, ai_jaw, d_jaw, is_film)
    if ai_smL is not None:
        write_target(gltf, buf, ai_smL, d_smL, is_film)
    if ai_smR is not None:
        write_target(gltf, buf, ai_smR, d_smR, is_film)

    buf = compact_buffer(gltf, buf)
    save_glb(path, gltf, buf)
    print(f"[{path.name}] saved: {path.stat().st_size:,} B")


process_head(FILM_PATH, is_film=True)
process_head(ROUGH_PATH, is_film=False)
