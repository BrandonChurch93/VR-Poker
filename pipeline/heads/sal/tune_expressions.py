#!/usr/bin/env python3
"""
Tune Sal's expression shape keys (laugh, smile, blink) and B1015 material/texture mends
directly on public/models/sal/sal-head.{film,rough}.glb.

Preserves all 68 ARKit shape keys, eyeballs, teeth/tongue/gums/mouth_interior,
_PART attribute, baked maps, and synced cigar.extras.rideM.
"""
import argparse
import json
import os
import struct
import sys
import numpy as np
import bpy


def _sm(e0: float, e1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _build_adj(me) -> list[list[int]]:
    n = len(me.vertices)
    adj_s = [set() for _ in range(n)]
    for poly in me.polygons:
        vs = poly.vertices
        nv = len(vs)
        for k in range(nv):
            a, b = vs[k], vs[(k + 1) % nv]
            adj_s[a].add(b)
            adj_s[b].add(a)
    return [list(s) for s in adj_s]


def _laplacian_smooth(arr: np.ndarray, adj: list[list[int]], weight: np.ndarray, iters: int = 20, lam: float = 0.5) -> np.ndarray:
    out = arr.copy()
    active = np.where(weight > 1e-4)[0]
    for _ in range(iters):
        nxt = out.copy()
        for i in active:
            nbs = adj[i]
            if not nbs:
                continue
            avg = out[nbs].mean(axis=0)
            w = float(weight[i]) * lam
            nxt[i] = out[i] * (1.0 - w) + avg * w
        out = nxt
    return out


def _read_glb_extras_and_part(glb_path: str):
    with open(glb_path, "rb") as f:
        raw = f.read()
    jlen = struct.unpack("<I", raw[12:16])[0]
    js = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8
    cigar_extras = None
    for n in js.get("nodes", []):
        if n.get("name") == "cigar" and "extras" in n:
            cigar_extras = n["extras"]
    part_arr = None
    for m in js.get("meshes", []):
        if m.get("name") == "head":
            acc_idx = m["primitives"][0]["attributes"].get("_PART")
            if acc_idx is not None:
                acc = js["accessors"][acc_idx]
                bv = js["bufferViews"][acc["bufferView"]]
                off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
                part_arr = np.frombuffer(raw, dtype=np.float32, count=acc["count"], offset=off).copy()
    return cigar_extras, part_arr


def _restore_cigar_extras(glb_path: str, cigar_extras):
    if cigar_extras is None:
        return
    with open(glb_path, "rb") as f:
        raw = f.read()
    jlen = struct.unpack("<I", raw[12:16])[0]
    js = json.loads(raw[20 : 20 + jlen])
    bchunk = raw[20 + jlen :]
    for n in js.get("nodes", []):
        if n.get("name") == "cigar":
            n["extras"] = cigar_extras
    jb = json.dumps(js, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    total_len = 12 + 8 + len(jb) + len(bchunk)
    out = (
        struct.pack("<III", 0x46546C67, 2, total_len)
        + struct.pack("<II", len(jb), 0x4E4F534A)
        + jb
        + bchunk
    )
    with open(glb_path, "wb") as f:
        f.write(out)


def _paint_poly_uv_box(arr: np.ndarray, uv_d, poly, color_rgb, pad: int = 1, only_if_dark: float | None = None, blend: float = 1.0):
    H, W = arr.shape[0], arr.shape[1]
    us = [int(max(0, min(W - 1, round(uv_d[li].uv.x * (W - 1))))) for li in poly.loop_indices]
    vs = [int(max(0, min(H - 1, round(uv_d[li].uv.y * (H - 1))))) for li in poly.loop_indices]
    if not us:
        return
    x0, x1 = max(0, min(us) - pad), min(W - 1, max(us) + pad)
    y0, y1 = max(0, min(vs) - pad), min(H - 1, max(vs) + pad)
    sub = arr[y0 : y1 + 1, x0 : x1 + 1, :3]
    col = np.array(color_rgb, dtype=np.float32)
    if only_if_dark is not None:
        lum = 0.2126 * sub[:, :, 0] + 0.7152 * sub[:, :, 1] + 0.0722 * sub[:, :, 2]
        m = lum < only_if_dark
        if m.any():
            sub[m] = sub[m] * (1.0 - blend) + col * blend
    else:
        sub[:] = sub * (1.0 - blend) + col * blend


def _apply_b1015_surface_mends(me, basis, part_int, tmp_tag: str):
    """Apply B1015 (a) emissive fix, (b) under-nose fix, (c) ear/side-neck fix, (e) dark-brown iris, (f) clean teeth/oral albedo."""
    mat = me.materials[0]
    nt = mat.node_tree
    bsdf = next((nd for nd in nt.nodes if nd.type == "BSDF_PRINCIPLED"), None)

    # (a) Remove Emission Color link and zero Emission Strength so film and rough share identical PBR shading!
    if bsdf is not None:
        if "Emission Color" in bsdf.inputs:
            for lk in list(bsdf.inputs["Emission Color"].links):
                nt.links.remove(lk)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = 0.0

    # Find Base Color and Normal image nodes
    bc_img = None
    norm_img = None
    for nd in nt.nodes:
        if nd.type == "TEX_IMAGE" and nd.image is not None:
            # Check downstream links to distinguish Base Color vs Normal
            is_norm = False
            for out_lk in nd.outputs["Color"].links:
                if out_lk.to_node.type == "NORMAL_MAP" or out_lk.to_socket.name == "Normal":
                    is_norm = True
            if is_norm:
                norm_img = nd.image
            elif "albedo" in nd.image.name.lower() or "baked" in nd.image.name.lower() or bc_img is None:
                bc_img = nd.image

    uv_d = me.uv_layers.active.data if me.uv_layers.active is not None else None
    if bc_img is not None and uv_d is not None:
        W, H = bc_img.size[0], bc_img.size[1]
        pix = np.empty(W * H * 4, dtype=np.float32)
        bc_img.pixels.foreach_get(pix)
        rgba = pix.reshape(H, W, 4)

        # Sample clean skin tone from cheek/throat
        skin_clean = np.array([0.667, 0.506, 0.471], dtype=np.float32)
        nose_shade = np.array([0.46, 0.31, 0.27], dtype=np.float32)
        ear_skin = np.array([0.62, 0.44, 0.39], dtype=np.float32)
        teeth_ivory = np.array([0.86, 0.82, 0.74], dtype=np.float32)
        gum_pink = np.array([0.56, 0.29, 0.28], dtype=np.float32)
        mouth_dark = np.array([0.14, 0.06, 0.06], dtype=np.float32)

        for poly in me.polygons:
            v_ids = list(poly.vertices)
            if not v_ids:
                continue
            pts = basis[v_ids]
            p_vals = part_int[v_ids]
            p_mode = int(np.bincount(p_vals).argmax())
            cx, cy, cz = float(pts[:, 0].mean()), float(pts[:, 1].mean()), float(pts[:, 2].mean())

            # (f) Restore clean ivory teeth, pink tongue/gums, dark mouth interior
            if p_mode in (1, 2):
                _paint_poly_uv_box(rgba, uv_d, poly, teeth_ivory, pad=1)
            elif p_mode in (3, 4):
                _paint_poly_uv_box(rgba, uv_d, poly, gum_pink, pad=1)
            elif p_mode == 5:
                _paint_poly_uv_box(rgba, uv_d, poly, mouth_dark, pad=1)
            elif p_mode == 0:
                # (b) Under-nose / nostril underside: remove black irregular line & dark maroon blot
                if abs(cx) < 0.030 and cy < -0.040 and -0.058 < cz < -0.036:
                    _paint_poly_uv_box(rgba, uv_d, poly, nose_shade, pad=1, only_if_dark=0.32, blend=0.85)
                # (c) Rear & side neck under/behind ear (below hairline z < -0.095, y > 0.015): remove dark streaks
                if cz < -0.095 and cy > 0.015:
                    _paint_poly_uv_box(rgba, uv_d, poly, skin_clean, pad=1, only_if_dark=0.45, blend=0.92)
                # (c) Front edge of ear crease only (y > 0.068 so sideburn stays untouched!)
                if abs(cx) > 0.076 and 0.068 < cy < 0.115 and -0.085 < cz < 0.005:
                    _paint_poly_uv_box(rgba, uv_d, poly, ear_skin, pad=1, only_if_dark=0.28, blend=0.90)

        # Paint oral UV swatches directly so upper/lower teeth are warm ivory, gums rosy, tongue pink
        def _fill_uv(u0, u1, v0, v1, rgb):
            x0 = max(0, int(u0 * W))
            x1 = min(W, int(u1 * W) + 1)
            y0 = max(0, int(v0 * H))
            y1 = min(H, int(v1 * H) + 1)
            rgba[y0:y1, x0:x1, 0] = rgb[0]
            rgba[y0:y1, x0:x1, 1] = rgb[1]
            rgba[y0:y1, x0:x1, 2] = rgb[2]

        _fill_uv(0.885, 0.925, 0.008, 0.072, (0.86, 0.81, 0.71))  # upper teeth ivory
        _fill_uv(0.935, 0.975, 0.008, 0.072, (0.74, 0.69, 0.60))  # lower teeth shaded ivory
        _fill_uv(0.785, 0.825, 0.008, 0.075, (0.24, 0.08, 0.08))  # gums deep rosy
        _fill_uv(0.735, 0.775, 0.008, 0.072, (0.46, 0.18, 0.17))  # tongue warm pink

        bc_img.pixels.foreach_set(rgba.ravel())
        bc_img.update()
        # Re-save as JPEG quality 88 so GLB stays well under 9.5 MB
        tmp_bc = f"/tmp/brandon_sal/sal_mended_albedo_{tmp_tag}.jpg"
        scene = bpy.context.scene
        scene.render.image_settings.file_format = "JPEG"
        scene.render.image_settings.quality = 88
        bc_img.save_render(filepath=tmp_bc, scene=scene)
        new_bc = bpy.data.images.load(tmp_bc, check_existing=False)
        new_bc.colorspace_settings.name = "sRGB"
        new_bc.pack()
        for nd in nt.nodes:
            if nd.type == "TEX_IMAGE" and nd.image == bc_img:
                nd.image = new_bc

    # Flatten extreme normal spikes under the nose (b) and along the front ear crease (c)
    if norm_img is not None and uv_d is not None:
        Wn, Hn = norm_img.size[0], norm_img.size[1]
        npix = np.empty(Wn * Hn * 4, dtype=np.float32)
        norm_img.pixels.foreach_get(npix)
        nrgba = npix.reshape(Hn, Wn, 4)
        neutral_n = np.array([0.5, 0.5, 1.0], dtype=np.float32)
        for poly in me.polygons:
            v_ids = list(poly.vertices)
            if not v_ids:
                continue
            pts = basis[v_ids]
            cx, cy, cz = float(pts[:, 0].mean()), float(pts[:, 1].mean()), float(pts[:, 2].mean())
            if (abs(cx) < 0.032 and cy < -0.038 and -0.060 < cz < -0.034) or (
                abs(cx) > 0.072 and 0.030 < cy < 0.120 and -0.088 < cz < 0.015
            ):
                _paint_poly_uv_box(nrgba, uv_d, poly, neutral_n, pad=1, blend=0.80)
        norm_img.pixels.foreach_set(nrgba.ravel())
        norm_img.update()
        tmp_n = f"/tmp/brandon_sal/sal_mended_normal_{tmp_tag}.jpg"
        scene = bpy.context.scene
        scene.render.image_settings.file_format = "JPEG"
        scene.render.image_settings.quality = 88
        norm_img.save_render(filepath=tmp_n, scene=scene)
        new_n = bpy.data.images.load(tmp_n, check_existing=False)
        new_n.colorspace_settings.name = "Non-Color"
        new_n.pack()
        for nd in nt.nodes:
            if nd.type == "TEX_IMAGE" and nd.image == norm_img:
                nd.image = new_n

    # (e) Tint iris texture to F1's warm dark brown (mean ~ [0.43, 0.25, 0.21] in sRGB)
    for obj_name in ("eyeball_L", "eyeball_R"):
        eb = bpy.data.objects.get(obj_name)
        if eb is None:
            continue
        for m in eb.data.materials:
            if m and "iris" in m.name.lower() and m.use_nodes:
                for nd in m.node_tree.nodes:
                    if nd.type == "TEX_IMAGE" and nd.image is not None:
                        im = nd.image
                        Wi, Hi = im.size[0], im.size[1]
                        ipix = np.empty(Wi * Hi * 4, dtype=np.float32)
                        im.pixels.foreach_get(ipix)
                        irgba = ipix.reshape(Hi, Wi, 4)
                        lum = 0.2126 * irgba[:, :, 0] + 0.7152 * irgba[:, :, 1] + 0.0722 * irgba[:, :, 2]
                        # Natural warm dark brown matching F1 (not red-brown!)
                        iris_m = lum > 0.06
                        irgba[iris_m, 0] = np.clip(irgba[iris_m, 0] * 0.72, 0.0, 1.0)
                        irgba[iris_m, 1] = np.clip(irgba[iris_m, 1] * 0.48, 0.0, 1.0)
                        irgba[iris_m, 2] = np.clip(irgba[iris_m, 2] * 0.36, 0.0, 1.0)
                        im.pixels.foreach_set(irgba.ravel())
                        im.update()
                        im.pack()


def _tune_glb(glb_path: str, mode: str, apply_mends: bool = False):
    cigar_extras, part_raw = _read_glb_extras_and_part(glb_path)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    head = bpy.data.objects.get("head")
    me = head.data
    n = len(me.vertices)
    kb = me.shape_keys.key_blocks

    basis = np.empty(n * 3, dtype=np.float32)
    kb["Basis"].data.foreach_get("co", basis)
    basis = basis.reshape(-1, 3).astype(np.float64)

    if part_raw is not None and len(part_raw) == n:
        part = part_raw.astype(np.float32)
    else:
        part = np.zeros(n, dtype=np.float32)
        if "_PART" in me.attributes:
            me.attributes["_PART"].data.foreach_get("value", part)
    if "_PART" in me.attributes:
        me.attributes.remove(me.attributes["_PART"])
    pa = me.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", part)

    p = np.round(part).astype(int)
    is_skin = p == 0
    is_teeth_u = p == 1
    is_teeth_l = p == 2
    is_tongue = p == 3
    is_gums = p == 4
    is_m_int = p == 5

    # Read all deltas BEFORE any Basis tweak (e.g. (f) upper teeth rest tuck)
    deltas = {}
    for sk in kb[1:]:
        arr = np.empty(n * 3, dtype=np.float32)
        sk.data.foreach_get("co", arr)
        deltas[sk.name] = arr.reshape(-1, 3).astype(np.float64) - basis

    if apply_mends:
        # (f) Tuck upper teeth back +5 mm (+Y) at rest so zero white speck shows through closed lips
        basis[is_teeth_u, 1] += 0.0050
        kb["Basis"].data.foreach_set("co", basis.astype(np.float32).ravel())
        me.vertices.foreach_set("co", basis.astype(np.float32).ravel())
        tag = "film" if "film" in os.path.basename(glb_path) else "rough"
        _apply_b1015_surface_mends(me, basis, p, tag)

    adj = _build_adj(me)
    x, y, z = basis[:, 0], basis[:, 1], basis[:, 2]

    # Exact topological lower-jaw mask from the carrier's true mouth-slit jawOpen (zero chin tear!)
    old_jaw = deltas.get("jawOpen", np.zeros((n, 3), dtype=np.float64))
    w_jaw_topo = np.clip(-old_jaw[:, 2] / 0.018, 0.0, 1.0)
    is_lower_lip_skin = is_skin & (w_jaw_topo > 0.15)
    is_upper_face_skin = is_skin & (w_jaw_topo <= 0.15)

    # Exact rest mouth coordinates on Brandon-laid Sal
    z_lip = -0.0790
    x_mc_L = 0.0370
    x_mc_R = -0.0370

    front_mask = (1.0 - _sm(0.005, 0.045, y)) * _sm(-0.155, -0.130, z)
    below_eyes = 1.0 - _sm(-0.030, -0.008, z)
    below_nose = 1.0 - _sm(-0.054, -0.042, z)

    if mode == "laugh":
        # 1. Clean topological jawOpen: uses carrier's exact lip split so lower lip & chin drop cleanly
        #    with ZERO dashed seam, ZERO upper-lip snarl, and bright warm-ivory upper teeth visible!
        if "jawOpen" in deltas:
            d = np.zeros((n, 3), dtype=np.float64)
            # Lower skin (lower lip + jaw + chin): smooth anatomical jaw hinge drop
            w_drop = (
                w_jaw_topo
                * is_skin.astype(np.float64)
                * _sm(-0.170, -0.135, z)
                * (1.0 - _sm(0.015, 0.065, y))
            )
            # Extra center lower-lip drop so open laugh is wide and crescent-shaped
            w_center = w_drop * np.exp(-0.5 * (x / 0.034) ** 2)
            d[:, 2] = -0.0220 * w_drop - 0.0080 * w_center
            d[:, 1] = +0.0075 * w_drop + 0.0030 * w_center

            # Smooth ONLY within lower-lip skin so upper lip stays 100% separate and crisp
            d = _laplacian_smooth(d, adj, is_lower_lip_skin.astype(np.float64) * front_mask, iters=12, lam=0.40)

            # Mouth interior moves with exact topological lip split (zero poke-through!)
            m_int_low = is_m_int & (w_jaw_topo > 0.25)
            m_int_hi = is_m_int & (w_jaw_topo <= 0.25)
            d[m_int_low, 2] = -0.0260 * np.maximum(w_jaw_topo[m_int_low], 0.6)
            d[m_int_low, 1] = +0.0100
            d[m_int_hi, 1] = +0.0060

            # Bring warm-ivory upper teeth forward right behind upper lip (cleanly in front of gums!)
            d[is_teeth_u, 1] = -0.0340
            d[is_teeth_u, 2] = +0.0015
            d[is_teeth_l, 1] = -0.0100
            d[is_teeth_l, 2] = -0.0260
            d[is_tongue, 1] = -0.0060
            d[is_tongue, 2] = -0.0200
            d[is_gums, 1] = +0.0180
            d[is_gums, 2] = +0.0060
            deltas["jawOpen"] = d

        # 1b. Clean, gentle sal_cigarClench (zero crease or downward lip pull!)
        if "sal_cigarClench" in deltas:
            d = np.zeros((n, 3), dtype=np.float64)
            w_cig = (
                is_skin.astype(np.float64)
                * np.exp(-0.5 * (((x - x_mc_L) / 0.024) ** 2 + ((z - z_lip) / 0.020) ** 2))
                * front_mask
            )
            d[:, 2] += 0.0015 * w_cig
            d[:, 1] -= 0.0010 * w_cig
            deltas["sal_cigarClench"] = d

        # 2. Subtle mouthUpperUp (no snarl!), topological mouthLowerDown, subtle noseSneer
        for side, sign in (("Left", +1.0), ("Right", -1.0)):
            side_mask = _sm(-0.012, 0.018, sign * x)
            if f"mouthUpperUp{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_upper_face_skin.astype(np.float64)
                    * side_mask
                    * (1.0 - _sm(z_lip + 0.014, z_lip + 0.030, z))
                    * np.exp(-0.5 * ((x - sign * 0.022) / 0.026) ** 2)
                    * front_mask
                )
                d[:, 2] += 0.0025 * w
                d = _laplacian_smooth(d, adj, is_upper_face_skin.astype(np.float64) * below_nose * front_mask, iters=10, lam=0.40)
                deltas[f"mouthUpperUp{side}"] = d

            if f"mouthLowerDown{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    w_jaw_topo
                    * is_skin.astype(np.float64)
                    * side_mask
                    * np.exp(-0.5 * ((x - sign * 0.014) / 0.026) ** 2)
                    * front_mask
                )
                d[:, 2] -= 0.0120 * w
                d[:, 1] += 0.0030 * w
                d = _laplacian_smooth(d, adj, is_lower_lip_skin.astype(np.float64) * front_mask, iters=10, lam=0.40)
                deltas[f"mouthLowerDown{side}"] = d

            if f"noseSneer{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_upper_face_skin.astype(np.float64)
                    * side_mask
                    * np.exp(-0.5 * (((x - sign * 0.024) / 0.022) ** 2 + ((z + 0.044) / 0.018) ** 2))
                    * _sm(z_lip + 0.018, z_lip + 0.030, z)
                    * front_mask
                )
                d[:, 2] += 0.0035 * w
                deltas[f"noseSneer{side}"] = d

        # 3. Joyful, wide, smooth crescent mouthSmileLeft/Right & cheekSquintLeft/Right (matching F1 top-right!)
        for side, sign, x_mc in (("Left", +1.0, x_mc_L), ("Right", -1.0, x_mc_R)):
            if f"mouthSmile{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                # Keep center lower lip free to stay open while corners sweep UP and OUT!
                corner_keep = 1.0 - 0.65 * w_jaw_topo * np.exp(-0.5 * (x / 0.024) ** 2)
                w_c = (
                    is_skin.astype(np.float64)
                    * corner_keep
                    * np.exp(-0.5 * (((x - x_mc) / 0.036) ** 2 + ((z - z_lip) / 0.028) ** 2))
                    * below_nose
                    * front_mask
                )
                w_chk = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.056) / 0.038) ** 2 + ((z + 0.044) / 0.026) ** 2))
                    * below_eyes
                    * front_mask
                )
                d[:, 0] += sign * 0.0135 * w_c + sign * 0.0040 * w_chk
                d[:, 2] += 0.0220 * w_c + 0.0085 * w_chk
                d[:, 1] += 0.0085 * w_c - 0.0045 * w_chk
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * below_eyes * front_mask, iters=22, lam=0.48)
                deltas[f"mouthSmile{side}"] = d

            if f"cheekSquint{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.046) / 0.030) ** 2 + ((z + 0.032) / 0.022) ** 2))
                    * below_eyes
                    * front_mask
                )
                d[:, 2] += 0.0075 * w
                d[:, 1] -= 0.0045 * w
                d[:, 0] += sign * 0.0025 * w
                deltas[f"cheekSquint{side}"] = d

        # 4. Gentle browDownLeft/Right (so laugh stays joyful at browDown=0.35!)
        for side, sign in (("Left", +1.0), ("Right", -1.0)):
            if f"browDown{side}" in deltas:
                deltas[f"browDown{side}"] = deltas[f"browDown{side}"] * 0.30

        print("Tuned joyful laugh expression shapes + B1015 mends")

    elif mode == "smile_laugh":
        # B1039 (2): Unified mend for (a) mouth corners up/back into deep fleshy cheek folds
        # (center upper lip anchored cleanly at cigar so smile curves upward rather than lifting
        # as a flat shelf), (b) plump cheeks bunching under the eyes, (c) warm eye squint,
        # and (d) clean warm-ivory upper teeth on both film & rough with zero dark root triangles.

        # (d) Shift gums (PART=5) cleanly behind upper teeth in Basis + all 68 shapes (never poke teeth in Basis!)
        if is_gums.any():
            basis[is_gums, 1] += 0.0180
            basis[is_gums, 2] += 0.0080
        kb["Basis"].data.foreach_set("co", basis.astype(np.float32).ravel())
        me.vertices.foreach_set("co", basis.astype(np.float32).ravel())

        # Keep jawOpen crisp: upper teeth cleanly forward & slightly down (-2 mm) so smooth ivory crowns show
        # while dark root margin stays hidden under upper lip; inner upper-lip wall tucked up/back.
        if "jawOpen" in deltas:
            d = deltas["jawOpen"].copy()
            m_int_hi = is_m_int & (w_jaw_topo <= 0.25)
            d[m_int_hi, 1] = +0.0220
            d[m_int_hi, 2] = +0.0100
            inner_ulip = (
                is_upper_face_skin
                & (y > -0.042)
                & (y < -0.014)
                & (z > -0.086)
                & (z < -0.068)
                & (np.abs(x) < 0.036)
            )
            d[inner_ulip, 2] += 0.0090
            d[inner_ulip, 1] += 0.0080
            d[is_teeth_u, 1] = -0.0340
            d[is_teeth_u, 2] = -0.0015
            d[is_gums, 1] = +0.0240
            d[is_gums, 2] = +0.0120
            deltas["jawOpen"] = d

        # (a) Curved upward mouthSmileLeft/Right: center lip stays anchored at the cigar (|x| > 14 mm mask!)
        # while outer corners sweep UP (+23 mm), OUT (+15 mm), BACK (+13 mm) into soft fleshy cheek folds!
        for side, sign, x_mc in (("Left", +1.0, x_mc_L), ("Right", -1.0, x_mc_R)):
            if f"mouthSmile{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                # Keep midline upper & lower lips anchored so the mouth curves UP at the corners (no flat shelf!)
                lateral_arc = _sm(0.010, 0.028, sign * x)
                corner_keep = 1.0 - 0.55 * w_jaw_topo * np.exp(-0.5 * (x / 0.022) ** 2)
                w_c = (
                    is_skin.astype(np.float64)
                    * lateral_arc
                    * corner_keep
                    * np.exp(-0.5 * (((x - x_mc) / 0.026) ** 2 + ((z - z_lip) / 0.022) ** 2))
                    * below_nose
                    * front_mask
                )
                # Soft fleshy nasolabial laugh fold right outside the mouth corner / nostril wing
                w_fold = (
                    is_skin.astype(np.float64)
                    * _sm(0.020, 0.036, sign * x)
                    * np.exp(-0.5 * (((x - sign * 0.050) / 0.026) ** 2 + ((z + 0.052) / 0.025) ** 2))
                    * below_eyes
                    * front_mask
                )
                # Broad outer cheek mass lifting up & forward into the laugh fold
                w_chk = (
                    is_skin.astype(np.float64)
                    * _sm(0.024, 0.040, sign * x)
                    * np.exp(-0.5 * (((x - sign * 0.060) / 0.034) ** 2 + ((z + 0.038) / 0.024) ** 2))
                    * (1.0 - _sm(-0.014, -0.005, z))
                    * front_mask
                )
                d[:, 0] += sign * 0.0155 * w_c + sign * 0.0045 * w_fold + sign * 0.0040 * w_chk
                d[:, 2] += 0.0235 * w_c + 0.0085 * w_fold + 0.0075 * w_chk
                d[:, 1] += 0.0130 * w_c - 0.0055 * w_fold - 0.0050 * w_chk
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * below_eyes * front_mask, iters=12, lam=0.42)
                deltas[f"mouthSmile{side}"] = d

            if f"mouthDimple{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_skin.astype(np.float64)
                    * _sm(0.014, 0.028, sign * x)
                    * np.exp(-0.5 * (((x - x_mc) / 0.024) ** 2 + ((z - z_lip) / 0.020) ** 2))
                    * below_nose
                    * front_mask
                )
                d[:, 0] += sign * 0.0085 * w
                d[:, 1] += 0.0080 * w
                d[:, 2] += 0.0075 * w
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * below_nose * front_mask, iters=10, lam=0.40)
                deltas[f"mouthDimple{side}"] = d

            # (b) Plump cheekSquintLeft/Right: malar cheeks bunch UP (+10.0 mm) & FORWARD (-8.5 mm)
            # strictly below the lower-lid rim (z < -0.007) so cheeks bunch warmly without shutting the eyes!
            if f"cheekSquint{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w_malar = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.044) / 0.030) ** 2 + ((z + 0.032) / 0.020) ** 2))
                    * (1.0 - _sm(-0.012, -0.004, z))
                    * front_mask
                )
                d[:, 2] += 0.0100 * w_malar
                d[:, 1] -= 0.0085 * w_malar
                d[:, 0] += sign * 0.0040 * w_malar
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * below_eyes * front_mask, iters=10, lam=0.40)
                deltas[f"cheekSquint{side}"] = d

            # (c) Warm eyeSquintLeft/Right: lower lid lifts cleanly (+5.0 mm) for happy crescent eyes
            if f"eyeSquint{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w_low = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.041) / 0.022) ** 2 + ((z + 0.011) / 0.009) ** 2))
                    * (1.0 - _sm(-0.004, 0.001, z))
                    * front_mask
                )
                d[:, 2] += 0.0050 * w_low
                d[:, 1] -= 0.0020 * w_low
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * front_mask, iters=8, lam=0.40)
                deltas[f"eyeSquint{side}"] = d

            if f"browOuterUp{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.054) / 0.024) ** 2 + ((z - 0.028) / 0.016) ** 2))
                    * _sm(0.014, 0.022, z)
                    * front_mask
                )
                d[:, 2] += 0.0075 * w
                deltas[f"browOuterUp{side}"] = d

        if "browInnerUp" in deltas:
            d = np.zeros((n, 3), dtype=np.float64)
            w = (
                is_skin.astype(np.float64)
                * np.exp(-0.5 * ((x / 0.030) ** 2 + ((z - 0.028) / 0.016) ** 2))
                * _sm(0.014, 0.022, z)
                * front_mask
            )
            d[:, 2] += 0.0070 * w
            deltas["browInnerUp"] = d

        print("Tuned B1039 (2) smile+laugh shapes (curved corners, bunched cheeks, warm eye squint, clean upper teeth)")

    elif mode == "smile":
        # Tuck upper gums & upper mouth interior slightly back in jawOpen so upper teeth show cleanly on both tiers
        if "jawOpen" in deltas:
            d_jaw = deltas["jawOpen"].copy()
            d_jaw[is_gums, 1] = +0.0240
            d_jaw[is_gums, 2] = +0.0120
            m_int_hi = is_m_int & (w_jaw_topo <= 0.25)
            d_jaw[m_int_hi, 1] = +0.0160
            deltas["jawOpen"] = d_jaw

        for side, sign, x_mc in (("Left", +1.0, x_mc_L), ("Right", -1.0, x_mc_R)):
            if f"mouthDimple{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - x_mc) / 0.028) ** 2 + ((z - z_lip) / 0.022) ** 2))
                    * below_nose
                    * front_mask
                )
                d[:, 0] += sign * 0.0065 * w
                d[:, 1] += 0.0055 * w
                d[:, 2] += 0.0040 * w
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * below_nose * front_mask, iters=12, lam=0.45)
                deltas[f"mouthDimple{side}"] = d

            if f"eyeSquint{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.041) / 0.020) ** 2 + ((z + 0.011) / 0.009) ** 2))
                    * (1.0 - _sm(-0.004, 0.001, z))
                    * front_mask
                )
                d[:, 2] += 0.0050 * w
                d[:, 1] -= 0.0015 * w
                d = _laplacian_smooth(d, adj, is_skin.astype(np.float64) * front_mask, iters=8, lam=0.45)
                deltas[f"eyeSquint{side}"] = d

            if f"browOuterUp{side}" in deltas:
                d = np.zeros((n, 3), dtype=np.float64)
                w = (
                    is_skin.astype(np.float64)
                    * np.exp(-0.5 * (((x - sign * 0.054) / 0.024) ** 2 + ((z - 0.026) / 0.018) ** 2))
                    * _sm(0.010, 0.018, z)
                    * front_mask
                )
                d[:, 2] += 0.0085 * w
                deltas[f"browOuterUp{side}"] = d

        if "browInnerUp" in deltas:
            d = np.zeros((n, 3), dtype=np.float64)
            w = (
                is_skin.astype(np.float64)
                * np.exp(-0.5 * ((x / 0.030) ** 2 + ((z - 0.026) / 0.018) ** 2))
                * _sm(0.010, 0.018, z)
                * front_mask
            )
            d[:, 2] += 0.0075 * w
            deltas["browInnerUp"] = d
        print("Tuned smile expression shapes")

    elif mode == "blink":
        for side, sign, ex in (("Left", +1.0, +0.0395), ("Right", -1.0, -0.0415)):
            nm = f"eyeBlink{side}"
            if nm not in deltas:
                continue
            d = deltas[nm].copy()
            in_side = _sm(-0.004, 0.012, sign * x)
            below_brow = 1.0 - _sm(0.0085, 0.0140, z)
            orb = (
                is_skin.astype(np.float64)
                * in_side
                * below_brow
                * (1.0 - _sm(0.016, 0.030, np.abs(x - ex)))
                * _sm(-0.018, -0.010, z)
                * (1.0 - _sm(-0.005, 0.018, y))
            )
            d *= orb[:, None]
            w_llid = (
                is_skin.astype(np.float64)
                * in_side
                * (1.0 - _sm(-0.005, -0.001, z))
                * _sm(-0.016, -0.007, z)
                * np.exp(-0.5 * ((x - ex) / 0.016) ** 2)
                * (1.0 - _sm(-0.005, 0.015, y))
            )
            d[:, 2] += 0.0024 * w_llid
            w_sm = is_skin.astype(np.float64) * in_side * (1.0 - _sm(0.018, 0.032, np.abs(x - ex))) * _sm(-0.018, -0.008, z) * (1.0 - _sm(0.012, 0.017, z)) * (1.0 - _sm(-0.005, 0.018, y))
            d = _laplacian_smooth(d, adj, w_sm, iters=12, lam=0.45)
            d *= (is_skin.astype(np.float64) * below_brow)[:, None]
            deltas[nm] = d
        print("Tuned blink expression shapes")

    for sk in kb[1:]:
        sk.data.foreach_set("co", (basis + deltas[sk.name]).astype(np.float32).ravel())

    me.update()
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_image_format="AUTO",
        export_materials="EXPORT",
        export_attributes=True,
        export_morph=True,
        export_morph_normal=False,
        export_morph_tangent=False,
        export_extras=True,
        export_apply=False,
    )
    _restore_cigar_extras(glb_path, cigar_extras)
    print(f"Wrote {glb_path} ({os.path.getsize(glb_path)} bytes)")


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", required=True, choices=["laugh", "smile", "smile_laugh", "blink"])
    ap.add_argument("--apply-mends", action="store_true")
    ap.add_argument("--film", default="/home/user/workspace/VR-Poker/public/models/sal/sal-head.film.glb")
    ap.add_argument("--rough", default="/home/user/workspace/VR-Poker/public/models/sal/sal-head.rough.glb")
    args = ap.parse_args(argv)
    _tune_glb(args.film, args.mode, apply_mends=args.apply_mends)
    _tune_glb(args.rough, args.mode, apply_mends=args.apply_mends)


if __name__ == "__main__":
    main()
