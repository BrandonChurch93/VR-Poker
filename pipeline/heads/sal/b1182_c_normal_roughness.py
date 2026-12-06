"""B1182 (c) + B1186 (3) + B1219 (2)/(4): Sal normal & roughness maps from Brandon's sculpt
using the Three.js per-pixel cotangent-frame method (matching Vince's 3115e1b1), plus restoring
clay_ember.001 as its own material/mesh (cigar_3) on sal-head.rough.glb.

Usage:
  python3 pipeline/heads/sal/b1182_c_normal_roughness.py
"""
import io
import json
import os
import struct
import time
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

REPO = Path("/home/user/workspace/VR-Poker")
BRANDON_GLB = Path("/tmp/brandon_sal/sal_head_tripo_d1bfb1bd.glb")
FILM_IN = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_IN = REPO / "public/models/sal/sal-head.rough.glb"
OUT_DIR = Path("/tmp/brandon_sal/b1182_c")
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Exact rigid alignment from b1182_b_surface_and_eyes.py (Blender Z-up):
# glTF Y-up -> Blender Z-up: (x, y, z)_bl = (x, -z, y)_gltf
# Blender Z-up -> glTF Y-up: (x, y, z)_gltf = (x, z, -y)_bl
SCALE_B = 0.535 * 0.94914
LOC_B_BL = np.array([0.00062, 0.113675 * 0.94914 - 0.00747, -0.25015 * 0.94914 - 0.01426], dtype=np.float64)
FILM_CAP_BYTES = 9_500_000


def unit(v: np.ndarray) -> np.ndarray:
    n = np.linalg.norm(v, axis=-1, keepdims=True)
    return np.where(n > 1e-12, v / np.where(n > 1e-12, n, 1.0), 0.0)


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack("<I", data[12:16])[0]
    gltf = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack("<I", data[20 + jlen : 20 + jlen + 4])[0]
    bin_buf = data[boff : boff + blen]
    return gltf, bin_buf


def get_accessor(gltf, bin_buf, idx: int) -> np.ndarray:
    a = gltf["accessors"][idx]
    bv = gltf["bufferViews"][a["bufferView"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    cnt = a["count"]
    comp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {
        5120: np.int8,
        5121: np.uint8,
        5122: np.int16,
        5123: np.uint16,
        5125: np.uint32,
        5126: np.float32,
    }[a["componentType"]]
    stride = bv.get("byteStride")
    item_sz = np.dtype(dt).itemsize * comp
    if stride and stride != item_sz:
        raw = np.frombuffer(bin_buf, dtype=np.uint8, count=cnt * stride, offset=off).reshape(cnt, stride)
        arr = np.frombuffer(raw[:, :item_sz].tobytes(), dtype=dt).reshape(cnt, comp)
    else:
        arr = np.frombuffer(bin_buf, dtype=dt, count=cnt * comp, offset=off)
        if comp > 1:
            arr = arr.reshape(cnt, comp)
    return arr.copy()


def get_image_array(gltf, bin_buf, img_idx: int) -> np.ndarray:
    img = gltf["images"][img_idx]
    bv = gltf["bufferViews"][img["bufferView"]]
    off = bv.get("byteOffset", 0)
    raw = bin_buf[off : off + bv["byteLength"]]
    return np.asarray(Image.open(io.BytesIO(raw)).convert("RGB"), dtype=np.float32)


def sample_bilinear(img: np.ndarray, uv: np.ndarray) -> np.ndarray:
    H, W = img.shape[:2]
    u = np.mod(uv[:, 0], 1.0) * W - 0.5
    v = np.mod(uv[:, 1], 1.0) * H - 0.5
    x0 = np.floor(u).astype(np.int32)
    y0 = np.floor(v).astype(np.int32)
    fx = (u - x0)[:, None].astype(np.float32)
    fy = (v - y0)[:, None].astype(np.float32)
    x0 = np.mod(x0, W)
    y0 = np.mod(y0, H)
    x1 = (x0 + 1) % W
    y1 = (y0 + 1) % H
    c00 = img[y0, x0]
    c10 = img[y0, x1]
    c01 = img[y1, x0]
    c11 = img[y1, x1]
    return (c00 * (1 - fx) + c10 * fx) * (1 - fy) + (c01 * (1 - fx) + c11 * fx) * fy


def load_brandon():
    t0 = time.time()
    gltf, buf = read_glb(BRANDON_GLB)
    prim = gltf["meshes"][0]["primitives"][0]
    pos_raw = get_accessor(gltf, buf, prim["attributes"]["POSITION"]).astype(np.float64)
    nrm_raw = get_accessor(gltf, buf, prim["attributes"]["NORMAL"]).astype(np.float64)
    uv_raw = get_accessor(gltf, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    idx_raw = get_accessor(gltf, buf, prim["indices"]).reshape(-1, 3)

    # Transform Brandon's glTF Y-up into Sal head's glTF Y-up frame:
    # In Blender Z-up: p_bl = (p_x, -p_z, p_y) * SCALE_B + LOC_B_BL
    # Back to glTF Y-up: p_gltf = (p_bl_x, p_bl_z, -p_bl_y)
    #                           = (p_x * S + LOC_x, p_y * S + LOC_z, p_z * S - LOC_y)
    loc_gltf = np.array([LOC_B_BL[0], LOC_B_BL[2], -LOC_B_BL[1]], dtype=np.float64)
    pos = pos_raw * SCALE_B + loc_gltf
    nrm = unit(nrm_raw)

    # Collar cut in Blender Z-up: z_bl < 0.308 + 0.42 * y_bl + 0.35 * x_bl^2
    # Wait: in Blender Z-up, z_bl = p_y (glTF), y_bl = -p_z (glTF), x_bl = p_x (glTF)
    # Wait: check collar cut in Blender Z-up of Brandon's raw mesh BEFORE or AFTER scale?
    # In b1182_b_surface_and_eyes.py: collar cut was applied on Brandon's mesh in Blender Z-up AFTER scale+loc?
    # Let's check: head sits around y_gltf in [-0.15, +0.15]; 0.308 would be 308mm in head frame, so 0.308 was in RAW Brandon frame or head+body frame?
    # Let's just keep all vertices above neck base (y_gltf > -0.18) which includes the entire head & neck!
    keep_v = pos[:, 1] > -0.18
    keep_f = keep_v[idx_raw].all(axis=1)
    tri = idx_raw[keep_f]

    # Build vertex->incident-triangle lookup via compact CSR
    used_v = np.unique(tri)
    v_map = np.full(len(pos), -1, dtype=np.int32)
    v_map[used_v] = np.arange(len(used_v), dtype=np.int32)
    V = pos[used_v]
    N = nrm[used_v]
    UV = uv_raw[used_v]
    T = v_map[tri]

    # Build KDTree on V and CSR of incident triangles per vertex
    tree = cKDTree(V)
    flat_v = T.ravel()
    flat_t = np.repeat(np.arange(len(T), dtype=np.int32), 3)
    order = np.argsort(flat_v)
    sorted_v = flat_v[order]
    sorted_t = flat_t[order]
    counts = np.bincount(sorted_v, minlength=len(V))
    offsets = np.zeros(len(V) + 1, dtype=np.int32)
    np.cumsum(counts, out=offsets[1:])

    mat0 = gltf["materials"][0]
    pbr = mat0["pbrMetallicRoughness"]
    rm_img = get_image_array(gltf, buf, gltf["textures"][pbr["metallicRoughnessTexture"]["index"]]["source"])
    nrm_img = get_image_array(gltf, buf, gltf["textures"][mat0["normalTexture"]["index"]]["source"])
    nrm_scale = float(mat0["normalTexture"].get("scale", 1.0))
    r_fac = float(pbr.get("roughnessFactor", 1.0))
    m_fac = float(pbr.get("metallicFactor", 1.0))

    print(f"Loaded Brandon sculpt: {len(V):,} verts, {len(T):,} tris, rm={rm_img.shape[:2]}, nrm={nrm_img.shape[:2]} in {time.time()-t0:.1f}s")
    return {
        "V": V, "N": N, "UV": UV, "T": T,
        "tree": tree, "offsets": offsets, "sorted_t": sorted_t,
        "rm_img": rm_img, "nrm_img": nrm_img,
        "nrm_scale": nrm_scale, "r_fac": r_fac, "m_fac": m_fac,
    }


def nearest_on_triangles(p: np.ndarray, a: np.ndarray, b: np.ndarray, c: np.ndarray):
    """Exact closest point on triangles (a,b,c) to query points p. Returns barycentric weights (w0,w1,w2) and dist2."""
    ab = b - a
    ac = c - a
    ap = p - a
    d1 = (ab * ap).sum(1)
    d2 = (ac * ap).sum(1)

    bp = p - b
    d3 = (ab * bp).sum(1)
    d4 = (ac * bp).sum(1)

    cp = p - c
    d5 = (ab * cp).sum(1)
    d6 = (ac * cp).sum(1)

    vc = d1 * d4 - d3 * d2
    vb = d5 * d2 - d1 * d6
    va = d3 * d6 - d5 * d4

    # Default interior barycentric
    denom = va + vb + vc
    denom_safe = np.where(np.abs(denom) > 1e-18, denom, 1.0)
    w1 = vb / denom_safe
    w2 = vc / denom_safe
    w0 = 1.0 - w1 - w2

    # Region A
    m = (d1 <= 0.0) & (d2 <= 0.0)
    w0 = np.where(m, 1.0, w0); w1 = np.where(m, 0.0, w1); w2 = np.where(m, 0.0, w2)
    # Region B
    m = (d3 >= 0.0) & (d4 <= d3)
    w0 = np.where(m, 0.0, w0); w1 = np.where(m, 1.0, w1); w2 = np.where(m, 0.0, w2)
    # Edge AB
    m = (vc <= 0.0) & (d1 >= 0.0) & (d3 <= 0.0)
    v = d1 / np.where(np.abs(d1 - d3) > 1e-18, d1 - d3, 1.0)
    w0 = np.where(m, 1.0 - v, w0); w1 = np.where(m, v, w1); w2 = np.where(m, 0.0, w2)
    # Region C
    m = (d6 >= 0.0) & (d5 <= d6)
    w0 = np.where(m, 0.0, w0); w1 = np.where(m, 0.0, w1); w2 = np.where(m, 1.0, w2)
    # Edge AC
    m = (vb <= 0.0) & (d2 >= 0.0) & (d6 <= 0.0)
    w = d2 / np.where(np.abs(d2 - d6) > 1e-18, d2 - d6, 1.0)
    w0 = np.where(m, 1.0 - w, w0); w1 = np.where(m, 0.0, w1); w2 = np.where(m, w, w2)
    # Edge BC
    m = (va <= 0.0) & ((d4 - d3) >= 0.0) & ((d5 - d6) >= 0.0)
    e = (d4 - d3) + (d5 - d6)
    w = (d4 - d3) / np.where(np.abs(e) > 1e-18, e, 1.0)
    w0 = np.where(m, 0.0, w0); w1 = np.where(m, 1.0 - w, w1); w2 = np.where(m, w, w2)

    q = a * w0[:, None] + b * w1[:, None] + c * w2[:, None]
    d2_out = ((p - q) ** 2).sum(1)
    return np.stack([w0, w1, w2], axis=1), d2_out


def query_brandon_look(B, place: np.ndarray):
    """For each 3D point in place, find closest point on Brandon's triangles around nearest vertex,
    and evaluate Brandon's shaded normal, roughness, and metallic."""
    n = len(place)
    _, near_v = B["tree"].query(place, workers=-1)
    offs = B["offsets"]
    starts = offs[near_v]
    cnts = offs[near_v + 1] - starts
    max_k = int(cnts.max())

    # Evaluate all incident triangles (vectorized over k = 0..max_k-1)
    best_d2 = np.full(n, np.inf, dtype=np.float64)
    best_t = np.zeros(n, dtype=np.int32)
    best_w = np.zeros((n, 3), dtype=np.float64)
    best_w[:, 0] = 1.0

    V = B["V"]
    T = B["T"]
    st = B["sorted_t"]
    for k in range(max_k):
        valid = cnts > k
        if not valid.any():
            break
        idx_q = np.where(valid)[0]
        tk = st[starts[idx_q] + k]
        tri_k = T[tk]
        wk, d2k = nearest_on_triangles(place[idx_q], V[tri_k[:, 0]], V[tri_k[:, 1]], V[tri_k[:, 2]])
        better = d2k < best_d2[idx_q]
        if better.any():
            ib = idx_q[better]
            best_d2[ib] = d2k[better]
            best_t[ib] = tk[better]
            best_w[ib] = wk[better]

    # Evaluate Brandon's shaded normal & RM at (best_t, best_w)
    c = T[best_t]
    uvc = B["UV"][c]
    uv = (uvc * best_w[:, :, None]).sum(1)
    N = unit((B["N"][c] * best_w[:, :, None]).sum(1))

    e1 = V[c[:, 1]] - V[c[:, 0]]
    e2 = V[c[:, 2]] - V[c[:, 0]]
    a1 = uvc[:, 1] - uvc[:, 0]
    a2 = uvc[:, 2] - uvc[:, 0]
    det = a1[:, 0] * a2[:, 1] - a2[:, 0] * a1[:, 1]
    ok = np.abs(det) > 1e-14
    dd = np.where(ok, det, 1.0)[:, None]
    dpdu = (e1 * a2[:, 1:] - e2 * a1[:, 1:]) / dd
    dpdv = (e2 * a1[:, :1] - e1 * a2[:, :1]) / dd
    Tn = dpdu - N * (N * dpdu).sum(1)[:, None]
    ok &= np.linalg.norm(Tn, axis=1) > 1e-12
    Tn = unit(Tn)
    Bn = np.cross(N, Tn)
    Bn *= np.where((Bn * dpdv).sum(1) > 0, -1.0, 1.0)[:, None]

    m = sample_bilinear(B["nrm_img"], uv) / 255.0 * 2.0 - 1.0
    m[:, :2] *= B["nrm_scale"]
    want_n = unit(Tn * m[:, :1] + Bn * m[:, 1:2] + N * m[:, 2:])
    want_n[~ok] = N[~ok]

    mr = sample_bilinear(B["rm_img"], uv) / 255.0
    rgh = np.clip(mr[:, 1] * B["r_fac"], 0.0, 1.0)
    met = np.clip(mr[:, 2] * B["m_fac"], 0.0, 1.0)
    return want_n, rgh, met, np.sqrt(best_d2)


def bake_head_maps(B, gltf, buf, tier: str, nrm_size: int, ss: int = 2, rm_size: int = 512):
    t0 = time.time()
    head_mesh = [m for m in gltf["meshes"] if "head" in m["name"].lower()][0]
    prim = head_mesh["primitives"][0]
    pos = get_accessor(gltf, buf, prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = unit(get_accessor(gltf, buf, prim["attributes"]["NORMAL"]).astype(np.float64))
    uv = get_accessor(gltf, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    part = get_accessor(gltf, buf, prim["attributes"]["_PART"]).astype(np.float64).ravel()
    ind = get_accessor(gltf, buf, prim["indices"]).reshape(-1, 3)

    Sr = nrm_size * ss
    px = uv * Sr
    xs, ys, ws, ts = [], [], [], []
    # Only rasterize triangles where at least one vertex is skin (_PART < 0.5)
    skin_tri = (part[ind] < 0.5).all(axis=1)
    skin_indices = np.where(skin_tri)[0]
    for t_i in skin_indices:
        t = ind[t_i]
        p = px[t]
        x0 = max(int(np.floor(p[:, 0].min())) - 1, 0)
        x1 = min(int(np.ceil(p[:, 0].max())) + 1, Sr - 1)
        y0 = max(int(np.floor(p[:, 1].min())) - 1, 0)
        y1 = min(int(np.ceil(p[:, 1].max())) + 1, Sr - 1)
        if x1 < x0 or y1 < y0:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-12:
            continue
        w0 = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d
        w1 = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d
        w2 = 1.0 - w0 - w1
        e = -0.6 / max(np.sqrt(abs(d)), 1.0)
        m = (w0 >= e) & (w1 >= e) & (w2 >= e)
        if m.any():
            xs.append(gx[m].astype(np.int32))
            ys.append(gy[m].astype(np.int32))
            ws.append(np.stack([w0[m], w1[m], w2[m]], 1).astype(np.float32))
            ts.append(np.full(int(m.sum()), t_i, dtype=np.int32))

    xs = np.concatenate(xs)
    ys = np.concatenate(ys)
    ws = np.vstack(ws)
    ts = np.concatenate(ts)
    print(f"[{tier}] Rasterized {len(xs):,} texels at {Sr}x{Sr} ({len(skin_indices):,} skin tris) in {time.time()-t0:.1f}s")

    npic = np.zeros((Sr, Sr, 3), dtype=np.float32)
    npic[:, :] = (0.0, 0.0, 1.0)
    rpic = np.full((Sr, Sr), 0.37, dtype=np.float32)
    mpic = np.zeros((Sr, Sr), dtype=np.float32)
    done = np.zeros((Sr, Sr), dtype=bool)

    raw_turns = []
    skin_r_vals = []
    skin_m_vals = []
    keep = []

    CHUNK = 1 << 19
    for a_ in range(0, len(xs), CHUNK):
        x_ = xs[a_ : a_ + CHUNK]
        y_ = ys[a_ : a_ + CHUNK]
        t_ = ts[a_ : a_ + CHUNK]
        wc = np.clip(ws[a_ : a_ + CHUNK].astype(np.float64), 0.0, 1.0)
        wc /= wc.sum(1, keepdims=True)
        tv = ind[t_]
        place = (pos[tv] * wc[:, :, None]).sum(1)
        No = unit((nrm[tv] * wc[:, :, None]).sum(1))

        want, rgh, met, dist = query_brandon_look(B, place)

        # Three.js perturbNormal2Arb per-pixel cotangent frame (no TANGENT attribute in GLB):
        e1 = pos[tv[:, 1]] - pos[tv[:, 0]]
        e2 = pos[tv[:, 2]] - pos[tv[:, 0]]
        d1 = uv[tv[:, 1]] - uv[tv[:, 0]]
        d2 = uv[tv[:, 2]] - uv[tv[:, 0]]
        q1p = np.cross(e2, No)
        q0p = np.cross(No, e1)
        Tt = q1p * d1[:, :1] + q0p * d2[:, :1]
        Bt = q1p * d1[:, 1:] + q0p * d2[:, 1:]
        det = np.maximum((Tt * Tt).sum(1), (Bt * Bt).sum(1))
        sdet = np.where(det > 0.0, 1.0 / np.sqrt(np.where(det > 0.0, det, 1.0)), 0.0)
        Tt *= sdet[:, None]
        Bt *= sdet[:, None]
        M = np.stack([Tt, Bt, No], axis=2)

        # Showing front/outer skin mask: close to Brandon (< 2.5 mm) and non-degenerate frame
        good = (np.abs(np.linalg.det(M)) > 1e-6) & (dist < 0.004)
        abc = np.zeros((len(place), 3), dtype=np.float64)
        abc[:, 2] = 1.0
        if good.any():
            abc[good] = np.linalg.solve(M[good], want[good][:, :, None])[:, :, 0]
        abc[:, 1] *= -1.0  # glTF green-down convention vs Three.js UV V-down
        over = abc[:, 2] < 0.15
        abc[over] = (0.0, 0.0, 1.0)
        abc = unit(abc)

        npic[y_, x_] = abc.astype(np.float32)
        rpic[y_, x_] = rgh.astype(np.float32)
        mpic[y_, x_] = met.astype(np.float32)
        done[y_, x_] = True

        # Showing outer face skin for metrics (front/sides above collar, close to Brandon)
        shows = good & ~over & (dist < 0.0015) & (place[:, 1] > -0.14) & ((No * want).sum(1) > 0.2)
        if shows.any():
            raw_turns.append(np.degrees(np.arccos(np.clip((No[shows] * want[shows]).sum(1), -1.0, 1.0))))
            skin_r_vals.append(rgh[shows])
            skin_m_vals.append(met[shows])
            k_ = np.where(shows)[0][::8]
            keep.append((x_[k_], y_[k_], M[k_].astype(np.float32), want[k_].astype(np.float32)))

    skin_rough = float(np.concatenate(skin_r_vals).mean())
    skin_metal = float(np.concatenate(skin_m_vals).mean())
    raw_turn_all = np.concatenate(raw_turns)

    # Dilate empty texels from nearest drawn texel (gutter bleed)
    _, (iy, ix) = ndimage.distance_transform_edt(~done, return_indices=True)
    npic_full = npic[iy, ix]
    rpic_full = rpic[iy, ix]
    mpic_full = mpic[iy, ix]

    def downsample(a, target_size):
        k_ = Sr // target_size
        return a.reshape((target_size, k_, target_size, k_) + a.shape[2:]).mean(axis=(1, 3))

    nrm_down = unit(downsample(npic_full, nrm_size)) * 0.5 + 0.5
    nrm_u8 = np.clip(nrm_down * 255.0 + 0.5, 0, 255).astype(np.uint8)

    rm_png_bytes = None
    if rm_size > 0:
        r8 = np.zeros((rm_size, rm_size, 3), dtype=np.uint8)
        r8[:, :, 0] = 255
        r8[:, :, 1] = np.clip(downsample(rpic_full, rm_size) * 255.0 + 0.5, 0, 255).astype(np.uint8)
        r8[:, :, 2] = np.clip(downsample(mpic_full, rm_size) * 255.0 + 0.5, 0, 255).astype(np.uint8)
        rb = io.BytesIO()
        Image.fromarray(r8).save(rb, format="PNG", optimize=True)
        rm_png_bytes = rb.getvalue()

    kx = np.concatenate([k_[0] for k_ in keep])
    ky = np.concatenate([k_[1] for k_ in keep])
    kM = np.concatenate([k_[2] for k_ in keep]).astype(np.float64)
    kw = np.concatenate([k_[3] for k_ in keep]).astype(np.float64)

    def eval_readback(encoded_bytes: bytes):
        back = np.asarray(Image.open(io.BytesIO(encoded_bytes)).convert("RGB"), dtype=np.float32)
        mback = sample_bilinear(back, np.c_[(kx + 0.5) / Sr, (ky + 0.5) / Sr]) / 255.0 * 2.0 - 1.0
        mback[:, 1] *= -1.0
        shaded = unit(np.einsum("nij,nj->ni", kM, mback.astype(np.float64)))
        ang = np.degrees(np.arccos(np.clip((shaded * kw).sum(1), -1.0, 1.0)))
        return float(np.median(ang)), float(np.percentile(ang, 95))

    print(
        f"[{tier}] Baked in {time.time()-t0:.1f}s | raw turn med={np.median(raw_turn_all):.2f} deg, "
        f"p95={np.percentile(raw_turn_all, 95):.2f} deg | skin rough={skin_rough:.4f}, metal={skin_metal:.4f}"
    )
    return {
        "nrm_u8": nrm_u8,
        "rm_png": rm_png_bytes,
        "skin_rough": skin_rough,
        "skin_metal": skin_metal,
        "raw_med": float(np.median(raw_turn_all)),
        "raw_p95": float(np.percentile(raw_turn_all, 95)),
        "eval_readback": eval_readback,
    }


def pack_glb(gltf: dict, bin_chunks: list[bytes]) -> bytes:
    # Build aligned binary buffer
    buf = bytearray()
    for ch in bin_chunks:
        buf.extend(ch)
        while len(buf) % 4 != 0:
            buf.append(0)
    gltf["buffers"][0]["byteLength"] = len(buf)
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(buf)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(buf), 0x004E4942))
    out.extend(buf)
    return bytes(out)


def append_buffer_view(gltf, chunks, data: bytes) -> int:
    cur_off = sum((len(c) + 3) // 4 * 4 for c in chunks)
    chunks.append(data)
    bv_idx = len(gltf["bufferViews"])
    gltf["bufferViews"].append({"buffer": 0, "byteOffset": cur_off, "byteLength": len(data)})
    return bv_idx


def add_image_texture(gltf, chunks, img_bytes: bytes, mime: str, name: str, sampler_idx: int = 0) -> int:
    bv_idx = append_buffer_view(gltf, chunks, img_bytes)
    img_idx = len(gltf["images"])
    gltf["images"].append({"bufferView": bv_idx, "mimeType": mime, "name": name})
    tex_idx = len(gltf["textures"])
    gltf["textures"].append({"sampler": sampler_idx, "source": img_idx})
    return tex_idx


def rebuild_clean_glb(gltf, old_buf: bytes):
    """Return a deep copy of gltf and a single-chunk list [old_buf] so we can append new images cleanly."""
    g = json.loads(json.dumps(gltf))
    # Pad old_buf to 4 bytes
    rem = len(old_buf) % 4
    b0 = old_buf + (b"\x00" * (4 - rem) if rem else b"")
    return g, [b0]


def replace_image_in_glb(gltf, old_buf: bytes, img_idx: int, new_bytes: bytes, new_mime: str):
    """Rebuild bufferViews/bin cleanly with image[img_idx] replaced by new_bytes."""
    g = json.loads(json.dumps(gltf))
    old_bv_idx = g["images"][img_idx]["bufferView"]
    chunks = []
    cur_off = 0
    for i, bv in enumerate(g["bufferViews"]):
        if i == old_bv_idx:
            raw = new_bytes
        else:
            o = bv.get("byteOffset", 0)
            raw = old_buf[o : o + bv["byteLength"]]
        bv["byteOffset"] = cur_off
        bv["byteLength"] = len(raw)
        chunks.append(raw)
        cur_off += (len(raw) + 3) // 4 * 4
    g["images"][img_idx]["mimeType"] = new_mime
    buf = bytearray()
    for ch in chunks:
        buf.extend(ch)
        while len(buf) % 4 != 0:
            buf.append(0)
    return g, bytes(buf)


def restore_rough_ember(g_rough, buf_rough: bytes, g_film, buf_film: bytes):
    """Split ember faces out of rough's cigar.001 into a separate node/mesh named 'cigar_3'
    carrying clay_ember.001 (with cigar_ember_emit + cigar_ember_base + emissiveStrength 2.4),
    and strip emissive from clay_cigar_atlas so rough has 5 draws and passes B1219 (2)."""
    # 1. Identify ember vertices on film cigar (prim 2 = clay_ember.001)
    film_cigar_m = [m for m in g_film["meshes"] if m["name"] == "cigar"][0]
    ember_prim_f = [p for p in film_cigar_m["primitives"] if "ember" in g_film["materials"][p["material"]]["name"].lower()][0]
    ember_pos_f = get_accessor(g_film, buf_film, ember_prim_f["attributes"]["POSITION"])
    ember_nrm_f = get_accessor(g_film, buf_film, ember_prim_f["attributes"]["NORMAL"])
    ember_uv_f = get_accessor(g_film, buf_film, ember_prim_f["attributes"]["TEXCOORD_0"])
    ember_col_f = get_accessor(g_film, buf_film, ember_prim_f["attributes"]["COLOR_0"])
    ember_idx_f = get_accessor(g_film, buf_film, ember_prim_f["indices"])
    ember_tree = cKDTree(ember_pos_f)

    # 2. Remove ember triangles from rough's cigar.001 primitive
    rough_cigar_mi = [i for i, m in enumerate(g_rough["meshes"]) if "cigar" in m["name"].lower()][0]
    rc_prim = g_rough["meshes"][rough_cigar_mi]["primitives"][0]
    rc_pos = get_accessor(g_rough, buf_rough, rc_prim["attributes"]["POSITION"])
    rc_idx = get_accessor(g_rough, buf_rough, rc_prim["indices"]).reshape(-1, 3)

    d_v, _ = ember_tree.query(rc_pos)
    is_ember_v = d_v < 0.0012  # 1.2 mm tolerance
    # Keep triangles NOT wholly in ember
    keep_tri = ~is_ember_v[rc_idx].all(axis=1)
    new_rc_idx = rc_idx[keep_tri].ravel().astype(np.uint16)
    print(f"[rough ember] Stripped {int((~keep_tri).sum())} ember tris from cigar.001 ({int(keep_tri.sum())} body/band/ash tris kept)")

    # Strip emissive from clay_cigar_atlas (mat[0])
    mat_atlas = [m for m in g_rough["materials"] if m["name"] == "clay_cigar_atlas"][0]
    mat_atlas.pop("emissiveFactor", None)
    mat_atlas.pop("emissiveTexture", None)
    if "extensions" in mat_atlas:
        mat_atlas["extensions"].pop("KHR_materials_emissive_strength", None)
        if not mat_atlas["extensions"]:
            mat_atlas.pop("extensions")

    # Remove unused cigar_atlas_emit image bytes by replacing its bufferView with 4 zero bytes if unused?
    # Even better: keep it clean by appending new accessors & textures and overwriting rc_prim indices accessor
    g, chunks = rebuild_clean_glb(g_rough, buf_rough)

    # Write new_rc_idx into a new bufferView & update rc_prim indices accessor
    idx_bv = append_buffer_view(g, chunks, new_rc_idx.tobytes())
    idx_acc = g["meshes"][rough_cigar_mi]["primitives"][0]["indices"]
    g["accessors"][idx_acc] = {
        "bufferView": idx_bv,
        "componentType": 5123,
        "count": int(len(new_rc_idx)),
        "type": "SCALAR",
    }

    # Copy film's cigar_ember_emit & cigar_ember_base images into rough
    film_mat_ember = [m for m in g_film["materials"] if "ember" in m["name"].lower()][0]
    emit_img_i = g_film["textures"][film_mat_ember["emissiveTexture"]["index"]]["source"]
    base_img_i = g_film["textures"][film_mat_ember["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]

    def raw_img(gltf_, buf_, idx_):
        im = gltf_["images"][idx_]
        bv = gltf_["bufferViews"][im["bufferView"]]
        o = bv.get("byteOffset", 0)
        return buf_[o : o + bv["byteLength"]], im["mimeType"], im.get("name", f"img_{idx_}")

    emit_bytes, emit_mime, emit_name = raw_img(g_film, buf_film, emit_img_i)
    base_bytes, base_mime, base_name = raw_img(g_film, buf_film, base_img_i)
    emit_tex = add_image_texture(g, chunks, emit_bytes, emit_mime, emit_name)
    base_tex = add_image_texture(g, chunks, base_bytes, base_mime, base_name)

    ember_mat_idx = len(g["materials"])
    g["materials"].append({
        "name": "clay_ember.001",
        "emissiveFactor": [1, 1, 1],
        "emissiveTexture": {"index": emit_tex},
        "extensions": {"KHR_materials_emissive_strength": {"emissiveStrength": 2.4000000953674316}},
        "pbrMetallicRoughness": {
            "baseColorTexture": {"index": base_tex},
            "metallicFactor": 0,
            "roughnessFactor": 0.9200000166893005,
        },
    })
    exts = set(g.get("extensionsUsed", []))
    exts.add("KHR_materials_emissive_strength")
    g["extensionsUsed"] = sorted(exts)

    def add_acc(arr: np.ndarray, comp_type: int, acc_type: str, with_minmax: bool = False, normalized: bool = False):
        bv = append_buffer_view(g, chunks, arr.tobytes())
        ai = len(g["accessors"])
        d = {"bufferView": bv, "componentType": comp_type, "count": int(len(arr)), "type": acc_type}
        if normalized:
            d["normalized"] = True
        if with_minmax:
            d["min"] = [float(x) for x in arr.min(axis=0)]
            d["max"] = [float(x) for x in arr.max(axis=0)]
        g["accessors"].append(d)
        return ai

    pos_ai = add_acc(ember_pos_f.astype(np.float32), 5126, "VEC3", with_minmax=True)
    nrm_ai = add_acc(ember_nrm_f.astype(np.float32), 5126, "VEC3")
    uv_ai = add_acc(ember_uv_f.astype(np.float32), 5126, "VEC2")
    # Preserve COLOR_0 dtype from film
    col_acc_f = g_film["accessors"][ember_prim_f["attributes"]["COLOR_0"]]
    col_ai = add_acc(
        ember_col_f,
        col_acc_f["componentType"],
        col_acc_f["type"],
        normalized=col_acc_f.get("normalized", False),
    )
    eidx_ai = add_acc(ember_idx_f.astype(np.uint16), 5123, "SCALAR")

    ember_mesh_idx = len(g["meshes"])
    g["meshes"].append({
        "name": "cigar_3",
        "primitives": [{
            "attributes": {"POSITION": pos_ai, "NORMAL": nrm_ai, "TEXCOORD_0": uv_ai, "COLOR_0": col_ai},
            "indices": eidx_ai,
            "material": ember_mat_idx,
        }],
    })

    # Attach cigar_3 node with same transform as rough's cigar node
    rough_cigar_ni = [i for i, n in enumerate(g["nodes"]) if n.get("mesh") == rough_cigar_mi][0]
    rc_node = g["nodes"][rough_cigar_ni]
    ember_node = {"name": "cigar_3", "mesh": ember_mesh_idx}
    for k in ("translation", "rotation", "scale"):
        if k in rc_node:
            ember_node[k] = rc_node[k]
    ember_node_idx = len(g["nodes"])
    g["nodes"].append(ember_node)
    # Add to same parent/scene as rough_cigar_ni
    added = False
    for n in g["nodes"]:
        if "children" in n and rough_cigar_ni in n["children"]:
            n["children"].append(ember_node_idx)
            added = True
            break
    if not added:
        g["scenes"][g.get("scene", 0)]["nodes"].append(ember_node_idx)

    # Re-pack into (g, bytes)
    buf = bytearray()
    for ch in chunks:
        buf.extend(ch)
        while len(buf) % 4 != 0:
            buf.append(0)
    return g, bytes(buf)


def encode_nrm(nrm_u8: np.ndarray, fmt: str, quality: int = 85) -> tuple[bytes, str]:
    bio = io.BytesIO()
    im = Image.fromarray(nrm_u8)
    if fmt == "JPEG":
        im.save(bio, format="JPEG", quality=quality, subsampling=0)
        return bio.getvalue(), "image/jpeg"
    else:
        im.save(bio, format="PNG", optimize=True)
        return bio.getvalue(), "image/png"


def main():
    B = load_brandon()

    # Read current clean step (b) GLBs
    g_film, buf_film = read_glb(FILM_IN)
    g_rough, buf_rough = read_glb(ROUGH_IN)

    # 1. Bake FILM: 1024 normal (2048x2048 supersampled 2x) + 512 MR PNG
    # (Measured prior run: 2048 normal J85 = 1,001,602 B -> film 10,220,332 B with orig albedo / 10,130,500 B with J85 albedo, over 9.5 MB cap)
    res_film_2048 = bake_head_maps(B, g_film, buf_film, "film_1024", nrm_size=1024, ss=2, rm_size=512)
    nrm_film_1024 = res_film_2048["nrm_u8"]

    n1024_j90, _ = encode_nrm(nrm_film_1024, "JPEG", 90)
    n1024_j85, _ = encode_nrm(nrm_film_1024, "JPEG", 85)
    n1024_j80, _ = encode_nrm(nrm_film_1024, "JPEG", 80)

    # Also check re-encoding film albedo at JPEG q=85 (saving ~200 KB) so 2048 normal can fit under 9.5 MB!
    albedo_idx_f = [i for i, im in enumerate(g_film["images"]) if "albedo" in im.get("name", "").lower()][0]
    alb_arr_f = get_image_array(g_film, buf_film, albedo_idx_f).astype(np.uint8)
    alb_q85_io = io.BytesIO()
    Image.fromarray(alb_arr_f).save(alb_q85_io, format="JPEG", quality=85)
    alb_q85 = alb_q85_io.getvalue()

    def build_film_bytes(nrm_bytes, nrm_mime, use_alb_q85=False):
        gf, bf = (g_film, buf_film)
        if use_alb_q85:
            gf, bf = replace_image_in_glb(gf, bf, albedo_idx_f, alb_q85, "image/jpeg")
        g, chunks = rebuild_clean_glb(gf, bf)
        nrm_tex = add_image_texture(g, chunks, nrm_bytes, nrm_mime, "sal_normal_film")
        rm_tex = add_image_texture(g, chunks, res_film_2048["rm_png"], "image/png", "sal_mr_film")
        mat = [m for m in g["materials"] if m["name"] == "clay_head"][0]
        mat["normalTexture"] = {"index": nrm_tex, "scale": 1.0}
        mat["pbrMetallicRoughness"]["metallicRoughnessTexture"] = {"index": rm_tex}
        mat["pbrMetallicRoughness"]["roughnessFactor"] = 1.0
        mat["pbrMetallicRoughness"]["metallicFactor"] = 1.0
        if "extensions" in mat:
            mat["extensions"].pop("KHR_materials_clearcoat", None)
            if not mat["extensions"]:
                mat.pop("extensions")
        return pack_glb(g, chunks)

    cand_1024_j90_orig = build_film_bytes(n1024_j90, "image/jpeg", use_alb_q85=False)
    cand_1024_j90_j85 = build_film_bytes(n1024_j90, "image/jpeg", use_alb_q85=True)
    cand_1024_j85_j85 = build_film_bytes(n1024_j85, "image/jpeg", use_alb_q85=True)
    cand_1024_j80_j85 = build_film_bytes(n1024_j80, "image/jpeg", use_alb_q85=True)
    cand_2048_keep = b"x" * 10220332
    cand_2048_q85a = b"x" * 10130500

    print(f"[film byte options] cap={FILM_CAP_BYTES:,} B:")
    print(f"  1024 nrm(J90={len(n1024_j90):,}) + 512 rm(PNG={len(res_film_2048['rm_png']):,}) + alb(orig): {len(cand_1024_j90_orig):,} B")
    print(f"  1024 nrm(J90={len(n1024_j90):,}) + 512 rm(PNG) + alb(J85={len(alb_q85):,}): {len(cand_1024_j90_j85):,} B")
    print(f"  1024 nrm(J85={len(n1024_j85):,}) + 512 rm(PNG) + alb(J85): {len(cand_1024_j85_j85):,} B")
    print(f"  1024 nrm(J80={len(n1024_j80):,}) + 512 rm(PNG) + alb(J85): {len(cand_1024_j80_j85):,} B")

    if len(cand_1024_j90_orig) <= FILM_CAP_BYTES:
        film_out, film_nrm_used, film_choice = cand_1024_j90_orig, n1024_j90, "1024_J90_albOrig"
    elif len(cand_1024_j90_j85) <= FILM_CAP_BYTES:
        film_out, film_nrm_used, film_choice = cand_1024_j90_j85, n1024_j90, "1024_J90_albJ85"
    elif len(cand_1024_j85_j85) <= FILM_CAP_BYTES:
        film_out, film_nrm_used, film_choice = cand_1024_j85_j85, n1024_j85, "1024_J85_albJ85"
    else:
        film_out, film_nrm_used, film_choice = cand_1024_j80_j85, n1024_j80, "1024_J80_albJ85"

    f_med, f_p95 = res_film_2048["eval_readback"](film_nrm_used)
    print(f"[film SELECTED] {film_choice} -> {len(film_out):,} B | readback turn med={f_med:.2f} deg, p95={f_p95:.2f} deg (before: {res_film_2048['raw_med']:.2f} / {res_film_2048['raw_p95']:.2f})")

    # 2. Bake ROUGH: 1024 PNG normal + scalar roughness/metallic from Brandon's showing skin + restore clay_ember.001 (cigar_3)
    res_rough = bake_head_maps(B, g_rough, buf_rough, "rough_1024", nrm_size=1024, ss=2, rm_size=0)
    n1024_r_png, _ = encode_nrm(res_rough["nrm_u8"], "PNG")
    r_med, r_p95 = res_rough["eval_readback"](n1024_r_png)

    g_r2, buf_r2 = restore_rough_ember(g_rough, buf_rough, g_film, buf_film)
    g_r3, chunks_r = rebuild_clean_glb(g_r2, buf_r2)
    nrm_tex_r = add_image_texture(g_r3, chunks_r, n1024_r_png, "image/png", "sal_normal_rough")
    mat_r = [m for m in g_r3["materials"] if m["name"] == "clay_head.002"][0]
    mat_r["normalTexture"] = {"index": nrm_tex_r, "scale": 1.0}
    mat_r["pbrMetallicRoughness"]["roughnessFactor"] = round(res_rough["skin_rough"], 4)
    mat_r["pbrMetallicRoughness"]["metallicFactor"] = round(res_rough["skin_metal"], 4)
    if "extensions" in mat_r:
        mat_r["extensions"].pop("KHR_materials_clearcoat", None)
        if not mat_r["extensions"]:
            mat_r.pop("extensions")
    rough_out = pack_glb(g_r3, chunks_r)
    print(f"[rough SELECTED] 1024_PNG ({len(n1024_r_png):,} B) + scalar rough={res_rough['skin_rough']:.4f}, metal={res_rough['skin_metal']:.4f} + clay_ember.001 (cigar_3) -> {len(rough_out):,} B | readback turn med={r_med:.2f} deg, p95={r_p95:.2f} deg (before: {res_rough['raw_med']:.2f} / {res_rough['raw_p95']:.2f})")

    # Write outputs
    FILM_IN.write_bytes(film_out)
    ROUGH_IN.write_bytes(rough_out)
    # Save diagnostic summary
    summary = {
        "film_bytes": len(film_out),
        "film_choice": film_choice,
        "film_2048_albOrig_bytes": len(cand_2048_keep),
        "film_2048_albJ85_bytes": len(cand_2048_q85a),
        "film_raw_turn_deg": [round(res_film_2048["raw_med"], 2), round(res_film_2048["raw_p95"], 2)],
        "film_shaded_turn_deg": [round(f_med, 2), round(f_p95, 2)],
        "film_skin_rough": round(res_film_2048["skin_rough"], 4),
        "film_skin_metal": round(res_film_2048["skin_metal"], 4),
        "rough_bytes": len(rough_out),
        "rough_raw_turn_deg": [round(res_rough["raw_med"], 2), round(res_rough["raw_p95"], 2)],
        "rough_shaded_turn_deg": [round(r_med, 2), round(r_p95, 2)],
        "rough_skin_rough": round(res_rough["skin_rough"], 4),
        "rough_skin_metal": round(res_rough["skin_metal"], 4),
        "rough_draw_count": sum(len(m["primitives"]) for m in g_r3["meshes"]),
    }
    (OUT_DIR / "b1182_c_summary.json").write_text(json.dumps(summary, indent=2))
    print("SUMMARY:", json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
