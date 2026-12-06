#!/usr/bin/env python3
"""
B1230 (5) Sal eyes fix (film & rough):
1. Smooths the open eyelid cutout boundary loop (pinning inner/outer canthus) and
   pushes all eyelid/rim vertices cleanly outside the eyeball sphere (0 straddling tris).
2. Recomputes smooth welded area-weighted vertex normals in the eyelid zone AND flattens
   the head normalTexture (+ matte metallicRoughnessTexture on film) around the eyelid rim
   UVs, eliminating the bright/dark rim specks in rest, smile, laugh, and blink.
3. Cleans pale sclera-bleed texels on the head albedo near the eye socket and softly
   darkens the immediate upper-lid margin to match Brandon's lash crease.
4. Tightens outer-corner blink closure in eyeBlinkLeft/eyeBlinkRight so no sclera sliver
   peeks through on blink.
5. Assigns clean front-hemisphere UVs to eyeball_L and eyeball_R and generates compact
   256x256 albedo + sclera-only emissive maps matching Brandon's disc size/position and
   white/disc RGB (<= 25/255), in both WITH and WITHOUT point-of-light variants.
"""
import argparse
import io
import json
import struct
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path("/home/user/workspace/VR-Poker")


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = bytearray(data[boff + 8 : boff + 8 + blen])
    return g, buf


def write_glb(g, buf: bytes) -> bytes:
    out_buf = bytes(buf)
    while len(out_buf) % 4 != 0:
        out_buf += b"\x00"
    g["buffers"][0]["byteLength"] = len(out_buf)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(out_buf)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(out_buf), 0x004E4942))
    out.extend(out_buf)
    return bytes(out)


def get_acc_view(g, buf, idx):
    acc = g["accessors"][idx]
    dt = {
        5120: np.int8,
        5121: np.uint8,
        5122: np.int16,
        5123: np.uint16,
        5125: np.uint32,
        5126: np.float32,
    }[acc["componentType"]]
    ncomp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=acc["count"] * ncomp, offset=off).copy()
        out = arr.reshape(-1, ncomp) if ncomp > 1 else arr
    else:
        out = np.zeros((acc["count"], ncomp) if ncomp > 1 else (acc["count"],), dtype=dt)
    if "sparse" in acc:
        out = out.copy()
        sp = acc["sparse"]
        cnt = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=cnt, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=cnt * ncomp, offset=voff)
        if ncomp > 1:
            sval = sval.reshape(-1, ncomp)
        out[sidx] = sval
    return out


def set_acc(g, buf, idx, arr: np.ndarray):
    acc = g["accessors"][idx]
    if "bufferView" in acc and "sparse" not in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        raw = np.ascontiguousarray(arr, dtype=np.float32).tobytes()
        buf[off : off + len(raw)] = raw
    else:
        nz = np.where(np.linalg.norm(arr, axis=1) > 1e-7)[0].astype(np.uint32)
        vals = np.ascontiguousarray(arr[nz], dtype=np.float32)
        while len(buf) % 4 != 0:
            buf.append(0)
        i_off = len(buf)
        buf.extend(nz.tobytes())
        i_bv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": i_off, "byteLength": len(nz) * 4})
        v_off = len(buf)
        buf.extend(vals.tobytes())
        v_bv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": v_off, "byteLength": vals.nbytes})
        acc.pop("bufferView", None)
        acc.pop("byteOffset", None)
        acc["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": i_bv, "componentType": 5125},
            "values": {"bufferView": v_bv},
        }
    if "min" in acc and arr.ndim == 2:
        acc["min"] = arr.min(axis=0).astype(float).tolist()
        acc["max"] = arr.max(axis=0).astype(float).tolist()


def assign_front_eyeball_uvs(epos: np.ndarray) -> np.ndarray:
    """
    Clean front-hemisphere projection:
      For +Z front hemisphere: u = 0.5 + 0.45 * (x/r), v = 0.5 - 0.45 * (y/r).
      For -Z back hemisphere: map to outer sclera edge (u=0.05, v=0.05).
    """
    r = np.maximum(np.linalg.norm(epos, axis=1), 1e-6)
    nx = epos[:, 0] / r
    ny = epos[:, 1] / r
    nz = epos[:, 2] / r
    uv = np.empty((len(epos), 2), dtype=np.float32)
    uv[:, 0] = np.where(nz >= -0.05, 0.5 + 0.45 * nx, 0.05)
    uv[:, 1] = np.where(nz >= -0.05, 0.5 - 0.45 * ny, 0.05)
    uv = np.clip(uv, 0.01, 0.99)
    return uv


def build_eyeball_maps(highlight: str, size: int = 256):
    """
    Synthesize 256x256 albedo PNG + sclera-only emissive PNG matching assign_front_eyeball_uvs.
    u = 0.5 + 0.45 * nx, v = 0.5 - 0.45 * ny  =>  nx = (u - 0.5) / 0.45, ny = (0.5 - v) / 0.45.
    """
    xs = (np.arange(size) + 0.5) / size
    ys = (np.arange(size) + 0.5) / size
    uu, vv = np.meshgrid(xs, ys)
    nx = (uu - 0.5) / 0.45
    ny = (0.5 - vv) / 0.45

    # Shift iris center slightly UP (+0.025 in ny) so it sits tucked under upper lid like Brandon's
    ny_iris = ny - 0.025
    ang = np.hypot(nx, ny_iris)

    # Dark espresso iris matching Brandon's ~40x28px disc on 21.5mm eyeball
    r_iris = 0.375
    r_pupil = 0.240

    sclera = np.zeros((size, size, 3), dtype=np.float32)
    sclera[..., 0] = 255.0
    sclera[..., 1] = 250.0
    sclera[..., 2] = 246.0
    outer_t = np.clip((ang - 0.55) / 0.45, 0.0, 1.0)
    sclera[..., 0] *= (1.0 - 0.07 * outer_t)
    sclera[..., 1] *= (1.0 - 0.11 * outer_t)
    sclera[..., 2] *= (1.0 - 0.14 * outer_t)

    iris_mask = 1.0 - np.clip((ang - (r_iris - 0.020)) / 0.028, 0.0, 1.0)
    pupil_mask = 1.0 - np.clip((ang - (r_pupil - 0.015)) / 0.025, 0.0, 1.0)

    iris_col = np.zeros_like(sclera)
    iris_col[..., 0] = 22.0
    iris_col[..., 1] = 10.0
    iris_col[..., 2] = 6.0
    pupil_col = np.zeros_like(sclera)
    pupil_col[..., 0] = 8.0
    pupil_col[..., 1] = 4.0
    pupil_col[..., 2] = 3.0

    img = sclera * (1.0 - iris_mask[..., None]) + iris_col * iris_mask[..., None]
    img = img * (1.0 - pupil_mask[..., None]) + pupil_col * pupil_mask[..., None]

    # Sclera-only subtle warm emissive lift (0 on iris/pupil!) to match Brandon's white RGB
    em = np.zeros((size, size, 3), dtype=np.float32)
    sc_w = (1.0 - iris_mask) * (1.0 - 0.25 * outer_t)
    em[..., 0] = 165.0 * sc_w
    em[..., 1] = 134.0 * sc_w
    em[..., 2] = 120.0 * sc_w

    if highlight == "with":
        # Small crisp upper-left catchlight
        hx, hy = -0.125, 0.125
        hd = np.hypot(nx - hx, ny_iris - hy)
        glint = 1.0 - np.clip((hd - 0.036) / 0.020, 0.0, 1.0)
        img = img * (1.0 - glint[..., None]) + np.array([255.0, 250.0, 245.0]) * glint[..., None]
        em[..., 0] = np.maximum(em[..., 0], 235.0 * glint)
        em[..., 1] = np.maximum(em[..., 1], 228.0 * glint)
        em[..., 2] = np.maximum(em[..., 2], 220.0 * glint)

    buf_alb = io.BytesIO()
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB").save(buf_alb, format="PNG", optimize=True)
    buf_em = io.BytesIO()
    Image.fromarray(np.clip(em, 0, 255).astype(np.uint8), "RGB").save(buf_em, format="PNG", optimize=True)
    return buf_alb.getvalue(), buf_em.getvalue()


def load_image_from_tex(g, buf, tex_idx):
    img_idx = g["textures"][tex_idx]["source"]
    img_def = g["images"][img_idx]
    bv = g["bufferViews"][img_def["bufferView"]]
    off = bv.get("byteOffset", 0)
    raw = bytes(buf[off : off + bv["byteLength"]])
    im = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB")).copy()
    return img_idx, img_def, im


def build_uv_soft_mask(H, W, uv_pts, radius_px):
    m = np.zeros((H, W), dtype=np.float32)
    for ux, vy in uv_pts:
        ix, iy = int(round(ux * (W - 1))), int(round(vy * (H - 1)))
        y0, y1 = max(0, iy - radius_px), min(H, iy + radius_px + 1)
        x0, x1 = max(0, ix - radius_px), min(W, ix + radius_px + 1)
        yy, xx = np.mgrid[y0:y1, x0:x1]
        dist = np.hypot(xx - ux * (W - 1), yy - vy * (H - 1))
        w = np.clip(1.0 - dist / (radius_px + 0.5), 0.0, 1.0)
        m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], w)
    return m


def process_glb(src: Path, dst: Path, tier: str, highlight: str):
    g, buf = read_glb(src)
    head_node = next(n for n in g["nodes"] if n.get("name") == "head")
    head_mesh = g["meshes"][head_node["mesh"]]
    prim = head_mesh["primitives"][0]

    pos = get_acc_view(g, buf, prim["attributes"]["POSITION"]).copy()
    nrm = get_acc_view(g, buf, prim["attributes"]["NORMAL"]).copy()
    uv = get_acc_view(g, buf, prim["attributes"]["TEXCOORD_0"]).copy()
    idx = get_acc_view(g, buf, prim["indices"]).reshape(-1, 3)

    # Welded vertex IDs (0.01 mm quantization)
    keys = [tuple(np.round(p * 1e5).astype(int)) for p in pos]
    key_to_wid = {}
    v2w = np.empty(len(pos), dtype=np.int32)
    w2vs = []
    for vi, k in enumerate(keys):
        wid = key_to_wid.get(k)
        if wid is None:
            wid = len(w2vs)
            key_to_wid[k] = wid
            w2vs.append([vi])
        else:
            w2vs[wid].append(vi)
        v2w[vi] = wid
    n_w = len(w2vs)
    wpos = np.array([pos[vs[0]] for vs in w2vs], dtype=np.float64)

    edge_cnt = defaultdict(int)
    w_adj = [set() for _ in range(n_w)]
    w_idx = v2w[idx]
    for a, b, c in w_idx:
        for u, v in ((a, b), (b, c), (c, a)):
            if u != v:
                edge_cnt[(u, v) if u < v else (v, u)] += 1
                w_adj[u].add(v)
                w_adj[v].add(u)

    b_adj = defaultdict(set)
    for (u, v), cnt in edge_cnt.items():
        if cnt == 1:
            b_adj[u].add(v)
            b_adj[v].add(u)

    eye_centers = {}
    eye_radii = {}
    eye_mat_idx = None
    for name in ("eyeball_L", "eyeball_R"):
        enode = next(n for n in g["nodes"] if n.get("name") == name)
        eye_centers[name] = np.array(enode["translation"], dtype=np.float64)
        eprim = g["meshes"][enode["mesh"]]["primitives"][0]
        epos = get_acc_view(g, buf, eprim["attributes"]["POSITION"])
        eye_radii[name] = float(np.linalg.norm(epos, axis=1).max())
        # Assign clean front-hemisphere UVs to BOTH eyeball_L and eyeball_R!
        new_euv = assign_front_eyeball_uvs(epos)
        set_acc(g, buf, eprim["attributes"]["TEXCOORD_0"], new_euv)
        eye_mat_idx = eprim["material"]

    eye_zone_w = np.zeros(n_w, dtype=bool)
    upper_rim_w = np.zeros(n_w, dtype=bool)
    all_rim_w = np.zeros(n_w, dtype=bool)

    for name in ("eyeball_L", "eyeball_R"):
        c = eye_centers[name]
        er = eye_radii[name]
        d = wpos - c
        r = np.linalg.norm(d, axis=1)
        b_eye = [w for w in b_adj if (wpos[w, 2] - c[2] > 0.004) and (r[w] < 0.032)]
        b_set = set(b_eye)
        for w in b_eye:
            all_rim_w[w] = True

        if len(b_eye) >= 6:
            b_xs = [wpos[w, 0] for w in b_eye]
            w_minx = b_eye[int(np.argmin(b_xs))]
            w_maxx = b_eye[int(np.argmax(b_xs))]
            pinned = {w_minx, w_maxx}
            iters = 6
            for _ in range(iters):
                new_p = {}
                for w in b_eye:
                    if w in pinned:
                        continue
                    nb = [u for u in b_adj[w] if u in b_set]
                    if len(nb) == 2:
                        avg = 0.5 * (wpos[nb[0]] + wpos[nb[1]])
                        new_p[w] = 0.42 * wpos[w] + 0.58 * avg
                for w, p in new_p.items():
                    wpos[w] = p

            mid_y = 0.5 * (wpos[w_minx, 1] + wpos[w_maxx, 1])
            for w in b_eye:
                if wpos[w, 1] > mid_y - 0.001:
                    upper_rim_w[w] = True

        ring1 = set()
        for w in b_set:
            for u in w_adj[w]:
                if u not in b_set:
                    ring1.add(u)

        for _ in range(3 if tier == "film" else 2):
            new_p = {}
            for w in ring1:
                nb = list(w_adj[w])
                if nb:
                    avg = wpos[nb].mean(axis=0)
                    new_p[w] = 0.65 * wpos[w] + 0.35 * avg
            for w, p in new_p.items():
                wpos[w] = p

        for w in range(n_w):
            dv = wpos[w] - c
            dist = float(np.linalg.norm(dv))
            if dv[2] > 0.003 and dist < er + 0.012:
                eye_zone_w[w] = True
                if w in b_set:
                    min_r = er + 0.00040
                elif w in ring1:
                    min_r = er + 0.00090
                else:
                    min_r = er + 0.00110
                if dist < min_r and dist > 1e-6:
                    wpos[w] = c + dv * (min_r / dist)

    for wid, vs in enumerate(w2vs):
        pos[vs] = wpos[wid].astype(np.float32)

    for name in ("eyeball_L", "eyeball_R"):
        c = eye_centers[name]
        er = eye_radii[name]
        d = pos - c
        r = np.linalg.norm(d, axis=1)
        front = (d[:, 2] > 0.004) & (r < 0.032)
        inside = front & (r < er + 0.0001)
        t_in = inside[idx].sum(axis=1)
        t_fr = front[idx].all(axis=1)
        straddle = int((t_fr & (t_in > 0) & (t_in < 3)).sum())
        print(f"  {tier:5s} {name}: straddling_tris={straddle} inside_verts={int(inside.sum())}")

    # Smooth welded area-weighted normals in eye_zone_w
    v0 = wpos[w_idx[:, 0]]
    v1 = wpos[w_idx[:, 1]]
    v2 = wpos[w_idx[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    wnrm = np.zeros((n_w, 3), dtype=np.float64)
    np.add.at(wnrm, w_idx[:, 0], fn)
    np.add.at(wnrm, w_idx[:, 1], fn)
    np.add.at(wnrm, w_idx[:, 2], fn)
    lens = np.linalg.norm(wnrm, axis=1, keepdims=True)
    wnrm = np.divide(wnrm, np.maximum(lens, 1e-12))

    for _ in range(3):
        wnrm_new = wnrm.copy()
        for w in np.where(eye_zone_w)[0]:
            nb = list(w_adj[w])
            if nb:
                avg = wnrm[nb].mean(axis=0) + wnrm[w]
                nlen = np.linalg.norm(avg)
                if nlen > 1e-8:
                    wnrm_new[w] = avg / nlen
        wnrm = wnrm_new

    for wid in np.where(eye_zone_w)[0]:
        for vi in w2vs[wid]:
            nrm[vi] = wnrm[wid].astype(np.float32)

    set_acc(g, buf, prim["attributes"]["POSITION"], pos)
    set_acc(g, buf, prim["attributes"]["NORMAL"], nrm)

    # Tighten outer-corner blink closure slightly
    target_names = head_mesh.get("extras", {}).get("targetNames", [])
    for bname, ename, sign_x in (("eyeBlinkLeft", "eyeball_L", +1.0), ("eyeBlinkRight", "eyeball_R", -1.0)):
        if bname in target_names:
            ti = target_names.index(bname)
            t_acc = prim["targets"][ti]["POSITION"]
            tdelta = get_acc_view(g, buf, t_acc).copy()
            c = eye_centers[ename]
            dx = (pos[:, 0] - c[0]) * sign_x
            dy = pos[:, 1] - c[1]
            dz = pos[:, 2] - c[2]
            outer_upper = (dz > 0.005) & (dy > -0.004) & (dy < 0.017) & (dx > 0.003) & (dx < 0.025)
            if outer_upper.any():
                wx = np.exp(-0.5 * ((dx[outer_upper] - 0.014) / 0.0070) ** 2)
                wy = np.exp(-0.5 * ((dy[outer_upper] - 0.005) / 0.0060) ** 2)
                w = wx * wy
                tdelta[outer_upper, 1] -= (0.0052 * w).astype(np.float32)
                tdelta[outer_upper, 2] += (0.0008 * w).astype(np.float32)
                set_acc(g, buf, t_acc, tdelta)

    # Collect rim UVs & eye-zone UVs for albedo, normalTexture, and metallicRoughnessTexture cleanup
    rim_uvs = []
    upper_uvs = []
    eye_uvs = []
    for name in ("eyeball_L", "eyeball_R"):
        c = eye_centers[name]
        d = pos - c
        r = np.linalg.norm(d, axis=1)
        near = (d[:, 2] > 0.004) & (r < 0.026)
        for vi in np.where(near)[0]:
            eye_uvs.append((float(uv[vi, 0]), float(uv[vi, 1])))
        for wid in np.where(all_rim_w)[0]:
            if np.linalg.norm(wpos[wid] - c) < 0.032:
                for vi in w2vs[wid]:
                    rim_uvs.append((float(uv[vi, 0]), float(uv[vi, 1])))
        for wid in np.where(upper_rim_w)[0]:
            if np.linalg.norm(wpos[wid] - c) < 0.032:
                for vi in w2vs[wid]:
                    upper_uvs.append((float(uv[vi, 0]), float(uv[vi, 1])))

    def append_bv(raw_bytes: bytes) -> int:
        while len(buf) % 4 != 0:
            buf.append(0)
        off = len(buf)
        buf.extend(raw_bytes)
        bv_idx = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)})
        return bv_idx

    head_mat = g["materials"][prim["material"]]

    # 1) Clean head albedo (remove sclera-bleed + softly darken upper lash rim)
    h_tex_idx = head_mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    h_img_idx, h_img_def, h_im = load_image_from_tex(g, buf, h_tex_idx)
    H, W = h_im.shape[:2]

    skin_samples = []
    for name in ("eyeball_L", "eyeball_R"):
        c = eye_centers[name]
        d = pos - c
        r = np.linalg.norm(d, axis=1)
        skin_ring = (d[:, 2] > 0.004) & (r >= 0.018) & (r < 0.028)
        for vi in np.where(skin_ring)[0]:
            u_px = int(np.clip(round(uv[vi, 0] * (W - 1)), 0, W - 1))
            v_px = int(np.clip(round(uv[vi, 1] * (H - 1)), 0, H - 1))
            px = h_im[v_px, u_px]
            if px[0] > 110 and (int(px[0]) - int(px[2])) > 35:
                skin_samples.append(px)
    ref_skin = np.median(np.array(skin_samples), axis=0) if skin_samples else np.array([185.0, 114.0, 102.0])

    cleaned = 0
    if eye_uvs:
        em_mask = build_uv_soft_mask(H, W, eye_uvs, max(8, W // 180)) > 0.05
        sub_y, sub_x = np.where(em_mask)
        pxs = h_im[sub_y, sub_x].astype(np.float32)
        luma = 0.299 * pxs[:, 0] + 0.587 * pxs[:, 1] + 0.114 * pxs[:, 2]
        bleed = ((pxs[:, 0] - pxs[:, 2]) < 42.0) & (luma > 105.0)
        if bleed.any():
            h_im[sub_y[bleed], sub_x[bleed]] = np.clip(ref_skin * 0.85, 0, 255).astype(np.uint8)
            cleaned = int(bleed.sum())

    if upper_uvs:
        um = build_uv_soft_mask(H, W, upper_uvs, max(3, W // 450))
        nz = um > 0.05
        if nz.any():
            h_im[nz] = np.clip(h_im[nz].astype(np.float32) * (1.0 - 0.42 * um[nz, None]), 0, 255).astype(np.uint8)

    out_hb = io.BytesIO()
    mime = h_img_def.get("mimeType", "image/jpeg")
    if "jpeg" in mime or "jpg" in mime:
        Image.fromarray(h_im, "RGB").save(out_hb, format="JPEG", quality=89, optimize=True)
    else:
        Image.fromarray(h_im, "RGB").save(out_hb, format="PNG", optimize=True)
    g["images"][h_img_idx]["bufferView"] = append_bv(out_hb.getvalue())

    # 2) Flatten normalTexture around eyelid rim UVs (KILLS bright/dark rim specks!)
    if "normalTexture" in head_mat and rim_uvs:
        n_tex_idx = head_mat["normalTexture"]["index"]
        n_img_idx, n_img_def, n_im = load_image_from_tex(g, buf, n_tex_idx)
        nH, nW = n_im.shape[:2]
        # Generous soft band around the entire rim + eye zone cutout edge
        rm = build_uv_soft_mask(nH, nW, rim_uvs, max(12, nW // 110))
        nz = rm > 0.02
        if nz.any():
            flat = np.array([128.0, 128.0, 255.0], dtype=np.float32)
            w = np.clip(rm[nz, None] * 1.35, 0.0, 1.0)
            n_im[nz] = np.clip(n_im[nz].astype(np.float32) * (1.0 - w) + flat * w, 0, 255).astype(np.uint8)
        out_nb = io.BytesIO()
        nmime = n_img_def.get("mimeType", "image/jpeg")
        if "jpeg" in nmime or "jpg" in nmime:
            Image.fromarray(n_im, "RGB").save(out_nb, format="JPEG", quality=90, optimize=True)
        else:
            Image.fromarray(n_im, "RGB").save(out_nb, format="PNG", optimize=True)
        g["images"][n_img_idx]["bufferView"] = append_bv(out_nb.getvalue())

    # 3) Matte out metallicRoughnessTexture around eyelid rim UVs on film (kills specular rim dots!)
    if "metallicRoughnessTexture" in head_mat.get("pbrMetallicRoughness", {}) and rim_uvs:
        mr_tex_idx = head_mat["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"]
        mr_img_idx, mr_img_def, mr_im = load_image_from_tex(g, buf, mr_tex_idx)
        mH, mW = mr_im.shape[:2]
        rm = build_uv_soft_mask(mH, mW, rim_uvs, max(12, mW // 110))
        nz = rm > 0.02
        if nz.any():
            w = np.clip(rm[nz] * 1.35, 0.0, 1.0)
            # Green channel = roughness (raise toward 210 = matte), Blue = metallic (drop toward 0)
            mr_im[nz, 1] = np.clip(mr_im[nz, 1].astype(np.float32) * (1.0 - w) + 210.0 * w, 0, 255).astype(np.uint8)
            mr_im[nz, 2] = np.clip(mr_im[nz, 2].astype(np.float32) * (1.0 - w), 0, 255).astype(np.uint8)
        out_mrb = io.BytesIO()
        mmime = mr_img_def.get("mimeType", "image/jpeg")
        if "jpeg" in mmime or "jpg" in mmime:
            Image.fromarray(mr_im, "RGB").save(out_mrb, format="JPEG", quality=88, optimize=True)
        else:
            Image.fromarray(mr_im, "RGB").save(out_mrb, format="PNG", optimize=True)
        g["images"][mr_img_idx]["bufferView"] = append_bv(out_mrb.getvalue())

    # 4) Build 256x256 eyeball albedo + sclera-only emissive maps
    eye_alb_bytes, eye_em_bytes = build_eyeball_maps(highlight=highlight, size=256)
    eye_mat = g["materials"][eye_mat_idx]
    eye_mat["pbrMetallicRoughness"]["metallicFactor"] = 0.0
    eye_mat["pbrMetallicRoughness"]["roughnessFactor"] = 0.65 if highlight == "without" else 0.52
    eye_mat["emissiveFactor"] = [1.0, 1.0, 1.0]

    eye_tex_idx = eye_mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    eye_img_idx = g["textures"][eye_tex_idx]["source"]
    g["images"][eye_img_idx]["bufferView"] = append_bv(eye_alb_bytes)
    g["images"][eye_img_idx]["mimeType"] = "image/png"

    em_bv = append_bv(eye_em_bytes)
    em_img_idx = len(g["images"])
    g["images"].append({"bufferView": em_bv, "mimeType": "image/png"})
    em_tex_idx = len(g["textures"])
    sampler_idx = g["textures"][eye_tex_idx].get("sampler", 0)
    g["textures"].append({"sampler": sampler_idx, "source": em_img_idx})
    eye_mat["emissiveTexture"] = {"index": em_tex_idx}

    # Compact binary buffer
    referenced_bvs = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            referenced_bvs.add(acc["bufferView"])
        if "sparse" in acc:
            referenced_bvs.add(acc["sparse"]["indices"]["bufferView"])
            referenced_bvs.add(acc["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            referenced_bvs.add(im["bufferView"])

    new_buf = bytearray()
    old_to_new_bv = {}
    new_bvs = []
    for old_i, bv in enumerate(g["bufferViews"]):
        if old_i not in referenced_bvs:
            continue
        while len(new_buf) % 4 != 0:
            new_buf.append(0)
        off = bv.get("byteOffset", 0)
        ln = bv["byteLength"]
        new_off = len(new_buf)
        new_buf.extend(buf[off : off + ln])
        nbv = dict(bv)
        nbv["byteOffset"] = new_off
        old_to_new_bv[old_i] = len(new_bvs)
        new_bvs.append(nbv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = old_to_new_bv[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = old_to_new_bv[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = old_to_new_bv[acc["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = old_to_new_bv[im["bufferView"]]

    out_bytes = write_glb(g, bytes(new_buf))
    dst.write_bytes(out_bytes)
    print(f"WROTE {dst}: {len(out_bytes):,} B (highlight={highlight}, albedo_cleaned={cleaned})")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--highlight", choices=("with", "without"), default="with")
    ap.add_argument("--out-dir", type=Path, default=REPO / "public/models/sal")
    args = ap.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)
    for tier in ("film", "rough"):
        src = REPO / f"public/models/sal/sal-head.{tier}.glb"
        dst = args.out_dir / f"sal-head.{tier}.glb"
        process_glb(src, dst, tier, args.highlight)


if __name__ == "__main__":
    main()
