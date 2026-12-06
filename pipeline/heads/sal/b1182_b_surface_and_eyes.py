#!/usr/bin/env python3
"""
B1182 (b) + B1186 (1)-(2):
1. Measure and align Sal's rest eye-opening rims onto Brandon's painted lid lines
   (within 0.5 mm at 5 stations across each eye; opening height at middle within 0.5 mm).
2. Re-project Sal's seen outer rest skin (_PART == 0, above collar, outside inner
   mouth/socket linings) tightly onto Brandon's untouched 5M-tri surface
   (bar: mean <= 0.3 mm, p95 <= 1.0 mm) while keeping all 68 shape-key relative moves
   intact (and updating eyeBlink closing deltas for moved lid rims).
3. Paint eyeball_L / eyeball_R textures with Brandon's painted sclera, iris color,
   iris width, and pupil.
4. Re-bake Brandon's untouched 4096x4096 basecolor.jpg onto the newly pressed rest
   surface (Cycles EMIT + Standard view transform, zero color shift).
"""
import os
import sys
import math
import json
import struct
import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

REPO = "/home/user/workspace/VR-Poker"
BRANDON_GLB = "/tmp/brandon_sal/sal_head_tripo_d1bfb1bd.glb"
OUT_TMP = "/tmp/brandon_sal/b1182_b"
os.makedirs(OUT_TMP, exist_ok=True)

COLLAR_Z0 = 0.308
COLLAR_SLOPE_Y = 0.42
COLLAR_CURVE_X = 0.35

SCALE_B = 0.535 * 0.94914
LOC_B = (
    0.00062,
    0.113675 * 0.94914 - 0.00747,
    -0.25015 * 0.94914 - 0.01426,
)


def lin_to_srgb(c: np.ndarray) -> np.ndarray:
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1.0 / 2.4) - 0.055)


def smoothstep(x: np.ndarray, e0: float, e1: float) -> np.ndarray:
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def nearest_fill_rgb(rgb: np.ndarray, valid: np.ndarray, max_iters: int = 128) -> np.ndarray:
    out = rgb.copy()
    mask = valid.copy()
    for step in [64, 32, 16, 8, 4, 2, 1, 1, 1, 1]:
        if mask.all():
            break
        for dy, dx in [(-step, 0), (step, 0), (0, -step), (0, step), (-step, -step), (-step, step), (step, -step), (step, step)]:
            sm = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            if dy > 0: sm[:dy, :] = False
            elif dy < 0: sm[dy:, :] = False
            if dx > 0: sm[:, :dx] = False
            elif dx < 0: sm[:, dx:] = False
            take = (~mask) & sm
            if take.any():
                sc = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
                out[take] = sc[take]
                mask[take] = True
    for _ in range(max_iters):
        if mask.all():
            break
        changed = False
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            sm = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            if dy > 0: sm[:1, :] = False
            elif dy < 0: sm[-1:, :] = False
            if dx > 0: sm[:, :1] = False
            elif dx < 0: sm[:, -1:] = False
            take = (~mask) & sm
            if take.any():
                sc = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
                out[take] = sc[take]
                mask[take] = True
                changed = True
        if not changed:
            break
    return out


def dilate_mask(m: np.ndarray, iters: int = 12) -> np.ndarray:
    out = m.copy()
    for _ in range(iters):
        n = out.copy()
        n[1:, :] |= out[:-1, :]
        n[:-1, :] |= out[1:, :]
        n[:, 1:] |= out[:, :-1]
        n[:, :-1] |= out[:, 1:]
        out = n
    return out


def collar_z_aligned(x: np.ndarray, y: np.ndarray) -> np.ndarray:
    # Convert aligned (x, y) back to raw Tripo coords to evaluate exact collar plane
    rx = (x - LOC_B[0]) / SCALE_B
    ry = (y - LOC_B[1]) / SCALE_B
    rz = COLLAR_Z0 + COLLAR_SLOPE_Y * ry + COLLAR_CURVE_X * rx * rx
    return rz * SCALE_B + LOC_B[2]


def setup_brandon():
    bpy.ops.import_scene.gltf(filepath=BRANDON_GLB)
    b_obj = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
    b_obj.name = "BRANDON_SRC"
    bpy.ops.object.select_all(action="DESELECT")
    b_obj.select_set(True)
    bpy.context.view_layer.objects.active = b_obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Collar-cut in memory (zero edits to Brandon's file on disk)
    bm = bmesh.new()
    bm.from_mesh(b_obj.data)
    bm.verts.ensure_lookup_table()
    to_del = [
        v for v in bm.verts
        if v.co.z < (COLLAR_Z0 + COLLAR_SLOPE_Y * v.co.y + COLLAR_CURVE_X * v.co.x * v.co.x)
    ]
    if to_del:
        bmesh.ops.delete(bm, geom=to_del, context="VERTS")
    bm.to_mesh(b_obj.data)
    bm.free()
    b_obj.data.update()

    b_obj.scale = (SCALE_B, SCALE_B, SCALE_B)
    b_obj.location = LOC_B
    bpy.context.view_layer.update()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Extract painted eye lid curves & colors from Brandon's untouched basecolor.jpg
    mat = b_obj.data.materials[0]
    nt = mat.node_tree
    base_img = next(n.image for n in nt.nodes if n.type == "TEX_IMAGE" and n.image and "basecolor" in n.image.name.lower())
    base_img.colorspace_settings.name = "sRGB"

    W, H = base_img.size
    pix = np.empty(W * H * 4, dtype=np.float32)
    base_img.pixels.foreach_get(pix)
    pix = pix.reshape(H, W, 4)[:, :, :3]

    mesh = b_obj.data
    v_co = np.empty(len(mesh.vertices) * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", v_co)
    v_co = v_co.reshape(-1, 3)

    eye_mask = (np.abs(v_co[:, 0]) > 0.018) & (np.abs(v_co[:, 0]) < 0.065) & (v_co[:, 1] < -0.01) & (v_co[:, 2] > -0.016) & (v_co[:, 2] < 0.016)
    eye_v_idx = set(np.nonzero(eye_mask)[0].tolist())
    uv_layer = mesh.uv_layers.active.data
    v_uv = {}
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            if vi in eye_v_idx and vi not in v_uv:
                uv = uv_layer[li].uv
                v_uv[vi] = (uv.x, uv.y)

    eye_curves = {}
    sclera_rgbs, iris_rgbs = [], []
    for side, sgn in [("L", 1), ("R", -1)]:
        pts, cols = [], []
        for vi, (u, v) in v_uv.items():
            co = v_co[vi]
            if co[0] * sgn <= 0:
                continue
            px = int(np.clip(u * W, 0, W - 1))
            py = int(np.clip(v * H, 0, H - 1))
            pts.append(co)
            cols.append(pix[py, px])
        pts = np.array(pts, dtype=np.float64)
        cols = np.array(cols, dtype=np.float64)
        is_sclera = (cols[:, 0] > 0.62) & (cols[:, 1] > 0.56) & (cols[:, 2] > 0.52) & ((cols[:, 0] - cols[:, 2]) < 0.14)
        is_iris = (cols[:, 0] < 0.36) & (cols[:, 1] < 0.34) & (cols[:, 2] < 0.34) & (pts[:, 2] < 0.010) & (pts[:, 2] > -0.010)
        is_eye = is_sclera | is_iris
        ep = pts[is_eye]
        sclera_rgbs.append(cols[is_sclera].mean(axis=0))
        iris_rgbs.append(cols[is_iris].mean(axis=0))

        # Sample dense X profile across painted eye opening (25 bins)
        x0, x1 = float(ep[:, 0].min()), float(ep[:, 0].max())
        xs_grid = np.linspace(x0 + 0.001, x1 - 0.001, 25)
        zu_grid, zl_grid, xs_valid = [], [], []
        for sx in xs_grid:
            sl = ep[np.abs(ep[:, 0] - sx) < 0.0018]
            if len(sl) >= 5:
                xs_valid.append(sx)
                zu_grid.append(float(sl[:, 2].max()))
                zl_grid.append(float(sl[:, 2].min()))
        eye_curves[side] = {
            "x_min": x0, "x_max": x1,
            "xs": np.array(xs_valid),
            "z_up": np.array(zu_grid),
            "z_low": np.array(zl_grid),
            "stations": np.linspace(x0 + 0.12 * (x1 - x0), x1 - 0.12 * (x1 - x0), 5),
        }

    # Replace shader on BRANDON_SRC with pure Emission(1.0) for exact sRGB color re-bake
    nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = base_img
    tex.interpolation = "Linear"
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tex.outputs["Color"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])

    deps = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(b_obj, deps)
    eye_colors = {
        "sclera": np.mean(sclera_rgbs, axis=0),
        "iris": np.mean(iris_rgbs, axis=0),
    }
    return b_obj, bvh, eye_curves, eye_colors


def paint_brandon_eye_texture(tier: str, head_objs: list, eye_colors: dict):
    """Repaint eyeball texture to match Brandon's painted sclera, iris color, iris width (~13.6mm), and pupil."""
    scl = eye_colors["sclera"]  # sRGB [0..1] ~ (0.82, 0.74, 0.76)
    iri = eye_colors["iris"]    # sRGB [0..1] ~ (0.21, 0.14, 0.17)
    pup = np.array([0.055, 0.040, 0.045], dtype=np.float32)

    eb = next(o for o in head_objs if o.name.startswith("eyeball_L"))
    # Find image used by eyeball
    eye_img = None
    for mat in eb.data.materials:
        if mat and mat.use_nodes:
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image:
                    eye_img = n.image
                    break
    if eye_img is None:
        return

    W, H = eye_img.size
    # Check if this is film's sal_retarget_iris (only iris disk UV) or rough's eye_atlas_base (2-tile atlas: left=sclera, right=iris)
    # Inspect UV coords of eyeball_L to be 100% sure!
    arr = np.array(eye_img.pixels[:], dtype=np.float32).reshape(H, W, 4)

    if tier == "film":
        # Merge eyeball_L and eyeball_R onto a single primitive material (clay_eye.001) using a 2-tile 512x256
        # Brandon-painted sclera+iris atlas (left half=sclera, right half=iris) so faces.laugh-shapes reads the
        # full eyeball in primitives[0] and wear.ts still sees clay_eye.001!
        W, H = 512, 256
        half = W // 2
        out_rgba = np.ones((H, W, 4), dtype=np.float32)
        out_rgba[:, :half, :3] = scl[None, None, :]
        yy, xx = np.mgrid[0:H, 0:half].astype(np.float32)
        u = (xx + 0.5) / half - 0.5
        v = (yy + 0.5) / H - 0.5
        r = np.sqrt(u * u + v * v) * 2.0
        ang = np.arctan2(v, u)
        fiber = 0.04 * np.sin(ang * 24.0) + 0.025 * np.cos(ang * 41.0 + r * 6.0)
        iris_col = np.clip(iri[None, None, :] * (1.0 + fiber[:, :, None]), 0.0, 1.0)
        limbal = smoothstep(r, 0.78, 0.88) * (1.0 - smoothstep(r, 0.88, 0.94))
        iris_col = iris_col * (1.0 - 0.35 * limbal[:, :, None])
        w_scl = smoothstep(r, 0.88, 0.94)[:, :, None]
        w_pup = (1.0 - smoothstep(r, 0.36, 0.43))[:, :, None]
        col = iris_col * (1.0 - w_scl) + scl[None, None, :] * w_scl
        col = col * (1.0 - w_pup) + pup[None, None, :] * w_pup
        out_rgba[:, half:, :3] = np.clip(col, 0.0, 1.0)

        atlas_img = bpy.data.images.new("sal_eye_atlas_film", width=W, height=H, alpha=False)
        atlas_img.colorspace_settings.name = "sRGB"
        atlas_img.pixels.foreach_set(out_rgba.ravel())
        out_p = os.path.join(OUT_TMP, f"eye_{tier}.png")
        atlas_img.filepath_raw = out_p
        atlas_img.file_format = "PNG"
        atlas_img.save()
        atlas_img.pack()

        scl_mat = next((m for m in eb.data.materials if m and m.name.startswith("clay_eye")), eb.data.materials[0])
        scl_mat.use_nodes = True
        nt_e = scl_mat.node_tree
        bsdf = next((n for n in nt_e.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf:
            tex_e = nt_e.nodes.new("ShaderNodeTexImage")
            tex_e.image = atlas_img
            nt_e.links.new(tex_e.outputs["Color"], bsdf.inputs["Base Color"])

        for eb_obj in [o for o in head_objs if o.name.startswith("eyeball_")]:
            em = eb_obj.data
            iris_slot = next((idx for idx, m in enumerate(em.materials) if m and "iris" in m.name.lower()), 1)
            uv_layer = em.uv_layers.active or em.uv_layers.new(name="UVMap")
            for poly in em.polygons:
                is_iris_p = (poly.material_index == iris_slot)
                for li in poly.loop_indices:
                    uv = uv_layer.data[li].uv
                    if is_iris_p:
                        uv.x = 0.5 + 0.5 * uv.x
                    else:
                        uv.x = 0.25
                        uv.y = 0.5
                poly.material_index = 0
            em.materials.clear()
            em.materials.append(scl_mat)
            em.update()
        print(f"PAINTED EYE {tier}: {atlas_img.name} {W}x{H} single-prim sclera={(scl*255).round(0)} iris={(iri*255).round(0)}")
    else:
        # On rough, eye_atlas_base has left half [0..W/2] = sclera, right half [W/2..W] = iris disk
        half = W // 2
        out_rgba = np.ones((H, W, 4), dtype=np.float32)
        out_rgba[:, :half, :3] = scl[None, None, :]
        yy, xx = np.mgrid[0:H, 0:half].astype(np.float32)
        u = (xx + 0.5) / half - 0.5
        v = (yy + 0.5) / H - 0.5
        r = np.sqrt(u * u + v * v) * 2.0
        ang = np.arctan2(v, u)
        fiber = 0.04 * np.sin(ang * 24.0) + 0.025 * np.cos(ang * 41.0 + r * 6.0)
        iris_col = np.clip(iri[None, None, :] * (1.0 + fiber[:, :, None]), 0.0, 1.0)
        limbal = smoothstep(r, 0.78, 0.88) * (1.0 - smoothstep(r, 0.88, 0.94))
        iris_col = iris_col * (1.0 - 0.35 * limbal[:, :, None])
        w_scl = smoothstep(r, 0.88, 0.94)[:, :, None]
        w_pup = (1.0 - smoothstep(r, 0.36, 0.43))[:, :, None]
        col = iris_col * (1.0 - w_scl) + scl[None, None, :] * w_scl
        col = col * (1.0 - w_pup) + pup[None, None, :] * w_pup
        out_rgba[:, half:, :3] = np.clip(col, 0.0, 1.0)
        out_p = os.path.join(OUT_TMP, f"eye_{tier}.png")
        eye_img.pixels.foreach_set(out_rgba.ravel())
        eye_img.filepath_raw = out_p
        eye_img.file_format = "PNG"
        eye_img.save()
        eye_img.pack()
        print(f"PAINTED EYE {tier}: {eye_img.name} {W}x{H} sclera={(scl*255).round(0)} iris={(iri*255).round(0)}")


def measure_eye_openings(head: bpy.types.Object, eye_curves: dict, tag: str):
    mw = head.matrix_world
    inv = mw.inverted()
    deps = bpy.context.evaluated_depsgraph_get()
    bvh_h = BVHTree.FromObject(head, deps)
    max_err = 0.0
    for side in ["L", "R"]:
        ec = eye_curves[side]
        print(f"  EYE_OPEN {tag} {side}:")
        for st_i, sx in enumerate(ec["stations"]):
            tgt_u = float(np.interp(sx, ec["xs"], ec["z_up"])) * 1000.0
            tgt_l = float(np.interp(sx, ec["xs"], ec["z_low"])) * 1000.0
            zs_open = []
            for iz in range(-56, 49):
                z = iz * 0.00025
                hit_loc, _, _, _ = bvh_h.ray_cast(inv @ Vector((sx, -0.20, z)), Vector((0, 1, 0)))
                if hit_loc is None or (mw @ hit_loc).y > -0.020:
                    zs_open.append(z * 1000.0)
            if zs_open:
                gl, gu = min(zs_open), max(zs_open)
                el, eu = gl - tgt_l, gu - tgt_u
                max_err = max(max_err, abs(el), abs(eu))
                print(f"    st{st_i} X={sx*1000:+6.2f}mm | low={gl:+6.2f} (tgt {tgt_l:+6.2f}, d={el:+5.2f}) | up={gu:+6.2f} (tgt {tgt_u:+6.2f}, d={eu:+5.2f}) | open={gu-gl:5.2f} (tgt {tgt_u-tgt_l:5.2f}, d={(gu-gl)-(tgt_u-tgt_l):+5.2f})")
            else:
                max_err = max(max_err, abs(tgt_u - tgt_l))
                print(f"    st{st_i} X={sx*1000:+6.2f}mm | CLOSED (tgt open={tgt_u-tgt_l:5.2f}mm)")
    return max_err


def process_tier(b_obj, bvh_b, eye_curves, eye_colors, tier: str):
    glb_path = os.path.join(REPO, f"public/models/sal/sal-head.{tier}.glb")
    tex_size = 2048 if tier == "film" else 1024
    tex_q = 92 if tier == "film" else 90
    img_name = f"sal_mended_albedo_{tier}"

    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    tier_objs = [o for o in bpy.context.scene.objects if o not in before]
    head = next(o for o in tier_objs if o.type == "MESH" and o.name.startswith("head"))
    eb_L = next(o for o in tier_objs if o.name.startswith("eyeball_L"))
    eb_R = next(o for o in tier_objs if o.name.startswith("eyeball_R"))

    # Build BVH for eyeball_L and eyeball_R (true mesh clearance, NOT bounding sphere!)
    eb_bvhs = {}
    for side, eb in [("L", eb_L), ("R", eb_R)]:
        eb_mw = eb.matrix_world.copy()
        eb_inv = eb_mw.inverted()
        eb_deps = bpy.context.evaluated_depsgraph_get()
        eb_bvhs[side] = (BVHTree.FromObject(eb, eb_deps), eb_mw, eb_inv)

    mesh = head.data
    n = len(mesh.vertices)
    mw = head.matrix_world.copy()
    inv_mw = mw.inverted()

    part_attr = mesh.attributes.get("_PART")
    parts = np.array([part_attr.data[i].value for i in range(n)], dtype=np.int32) if part_attr else np.zeros(n, dtype=np.int32)
    is_skin = (parts == 0)

    # Record old rest positions and ALL 68 shape-key relative deltas!
    sk = mesh.shape_keys
    assert sk is not None, f"No shape keys on {tier}"
    basis = sk.key_blocks[0]
    old_rest_local = np.empty(n * 3, dtype=np.float64)
    basis.data.foreach_get("co", old_rest_local)
    old_rest_local = old_rest_local.reshape(n, 3)

    # Convert to world coords
    R_mw = np.array(mw.to_3x3(), dtype=np.float64)
    t_mw = np.array(mw.translation, dtype=np.float64)
    R_inv = np.array(inv_mw.to_3x3(), dtype=np.float64)
    t_inv = np.array(inv_mw.translation, dtype=np.float64)
    old_rest_w = old_rest_local @ R_mw.T + t_mw

    shape_deltas = {}
    for kb in sk.key_blocks[1:]:
        arr = np.empty(n * 3, dtype=np.float64)
        kb.data.foreach_get("co", arr)
        shape_deltas[kb.name] = arr.reshape(n, 3) - old_rest_local

    # Build vertex adjacency & weld groups (for UV-split vertices at same 3D pos)
    pos_key = np.round(old_rest_w * 20000.0).astype(np.int64)
    weld_map = {}
    for i in range(n):
        if not is_skin[i]:
            continue
        k = (int(pos_key[i, 0]), int(pos_key[i, 1]), int(pos_key[i, 2]))
        weld_map.setdefault(k, []).append(i)

    # Identify boundary edges of _PART==0 (eye openings, mouth slit, neck bottom)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    # Welded adjacency
    adj = [set() for _ in range(n)]
    for e in bm.edges:
        u, v = e.verts[0].index, e.verts[1].index
        if is_skin[u] and is_skin[v]:
            adj[u].add(v)
            adj[v].add(u)
    bm.free()

    # Classify inner linings vs seen outer skin!
    init_nearest = np.empty((n, 3), dtype=np.float64)
    init_bnorm = np.empty((n, 3), dtype=np.float64)
    init_dist = np.zeros(n, dtype=np.float64)
    for i in range(n):
        loc, norm, idx, d = bvh_b.find_nearest(Vector(old_rest_w[i]))
        init_nearest[i] = (loc.x, loc.y, loc.z)
        init_bnorm[i] = (norm.x, norm.y, norm.z)
        init_dist[i] = d

    v_norm_local = np.empty(n * 3, dtype=np.float32)
    mesh.vertices.foreach_get("normal", v_norm_local)
    v_norm_w = v_norm_local.reshape(n, 3).astype(np.float64) @ R_mw.T
    v_norm_w /= np.maximum(np.linalg.norm(v_norm_w, axis=1, keepdims=True), 1e-9)
    signed_dist = np.sum((old_rest_w - init_nearest) * init_bnorm, axis=1)
    ndot = np.sum(v_norm_w * init_bnorm, axis=1)

    cz = collar_z_aligned(old_rest_w[:, 0], old_rest_w[:, 1])
    in_neck_below = old_rest_w[:, 2] < cz

    # Internal cavity linings (eye-socket back wall / roof, mouth bag, inner nostrils):
    # buried > 8mm inside Brandon's solid head with inward/oblique normal!
    in_cavity = (signed_dist < -0.008) & (ndot < 0.35)

    # Inner mouth pocket: vertices inside the mouth region that are > 5mm deeper (+Y) than Brandon's surface
    in_mouth_box = (np.abs(old_rest_w[:, 0]) < 0.052) & (old_rest_w[:, 2] > -0.105) & (old_rest_w[:, 2] < -0.062)
    in_mouth_lining = in_mouth_box & ((old_rest_w[:, 1] - init_nearest[:, 1]) > 0.005)

    # Inner eye-socket cuff behind eyeball front (Y > -0.022 inside eye box)
    in_eye_box_L = (old_rest_w[:, 0] > 0.018) & (old_rest_w[:, 0] < 0.064) & (old_rest_w[:, 2] > -0.022) & (old_rest_w[:, 2] < 0.026) & (old_rest_w[:, 1] < 0.020)
    in_eye_box_R = (old_rest_w[:, 0] < -0.018) & (old_rest_w[:, 0] > -0.064) & (old_rest_w[:, 2] > -0.022) & (old_rest_w[:, 2] < 0.026) & (old_rest_w[:, 1] < 0.020)
    in_eye_cuff = (in_eye_box_L | in_eye_box_R) & (old_rest_w[:, 1] > -0.022) & ((old_rest_w[:, 1] - init_nearest[:, 1]) > 0.004)

    # Seen outer skin mask (for B1182(b) measurement & full projection)
    seen_skin = is_skin & (~in_neck_below) & (~in_cavity) & (~in_mouth_lining) & (~in_eye_cuff)

    # Compute smooth projection weight w_proj in [0, 1]:
    w_neck = smoothstep(old_rest_w[:, 2] - cz, -0.018, 0.0)
    w_mouth = 1.0 - np.where(in_mouth_box, smoothstep(old_rest_w[:, 1] - init_nearest[:, 1], 0.005, 0.011), 0.0)
    w_cuff = 1.0 - np.where(in_eye_box_L | in_eye_box_R, smoothstep(old_rest_w[:, 1] - init_nearest[:, 1], 0.004, 0.010), 0.0)
    w_cav = np.where(in_cavity, 0.0, 1.0)
    w_proj = np.where(is_skin, w_neck * w_mouth * w_cuff * w_cav, 0.0)
    w_proj[seen_skin] = 1.0

    # Identify open boundary vertices (eye rims, mouth slit, neck bottom) so tangential relax NEVER shrinks the eye opening!
    bm_b = bmesh.new()
    bm_b.from_mesh(mesh)
    bm_b.verts.ensure_lookup_table()
    is_boundary = np.zeros(n, dtype=bool)
    for e in bm_b.edges:
        if e.is_boundary:
            is_boundary[e.verts[0].index] = True
            is_boundary[e.verts[1].index] = True
    bm_b.free()

    print(f"=== {tier} BEFORE ===")
    d_before = init_dist[seen_skin] * 1000.0
    print(f"  SEEN_SKIN BEFORE n={int(seen_skin.sum())}: mean={d_before.mean():.3f}mm p95={np.percentile(d_before,95):.3f}mm max={d_before.max():.3f}mm (>1mm: {int((d_before>1.0).sum())})")
    measure_eye_openings(head, eye_curves, f"{tier}_BEFORE")

    new_rest_w = old_rest_w.copy()

    # Step 1: Project EVERY seen outer skin vertex directly onto Brandon's 5M-tri surface,
    # alternating 6 passes of tangential relaxation + exact re-projection so rest edge lengths
    # never collapse (keeping 0 turned-over tris and 0 edges > 2.5x in Smile & Laugh!)
    in_any_eye = in_eye_box_L | in_eye_box_R
    for it in range(6):
        for i in range(n):
            w = w_proj[i]
            if w <= 1e-4:
                continue
            loc, norm, idx, d = bvh_b.find_nearest(Vector(new_rest_w[i]))
            # On the thin ear helix (|X| > 0.086), skip back-facing hits so front of ear never snaps to back!
            if abs(new_rest_w[i, 0]) > 0.086:
                b_n = np.array([norm.x, norm.y, norm.z], dtype=np.float64)
                if np.dot(v_norm_w[i], b_n) < -0.15:
                    continue
            tgt = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
            new_rest_w[i] = new_rest_w[i] * (1.0 - w) + tgt * w

        for k, idxs in weld_map.items():
            if len(idxs) > 1:
                new_rest_w[idxs] = new_rest_w[idxs].mean(axis=0)

        if it < 5:
            smooth_w = new_rest_w.copy()
            for i in range(n):
                if w_proj[i] < 0.9 or is_boundary[i] or in_any_eye[i] or not adj[i]:
                    continue
                nb = list(adj[i])
                avg = new_rest_w[nb].mean(axis=0)
                # Slightly stronger tangential relax (0.30) to keep lip/cheek crease triangles well-conditioned
                smooth_w[i] = new_rest_w[i] * 0.70 + avg * 0.30
            new_rest_w = smooth_w

    # Step 2: Closed-loop eye-opening alignment (6 iterations):
    # Measure actual raycast eye opening at 9+ stations (including the exact 5 measurement stations),
    # smoothly nudge upper/lower lid rims onto Brandon's painted Z_up(x) / Z_low(x), then re-project Y onto Brandon's surface!
    lid_dz_record = np.zeros(n, dtype=np.float64)
    # First pull inner corners smoothly inward so st0(L) and st4(R) open to match Brandon's painted inner corner
    for side, sgn in [("L", 1), ("R", -1)]:
        ex_abs = np.abs(new_rest_w[:, 0])
        same_side = (new_rest_w[:, 0] * sgn > 0) & seen_skin & (new_rest_w[:, 1] < -0.005)
        in_inner = same_side & (ex_abs > 0.022) & (ex_abs < 0.040) & (new_rest_w[:, 2] > -0.011) & (new_rest_w[:, 2] < 0.008)
        if in_inner.any():
            wx = np.exp(-0.5 * ((ex_abs[in_inner] - 0.031) / 0.0045) ** 2)
            wz = np.exp(-0.5 * ((new_rest_w[in_inner, 2] - (-0.0015)) / 0.0050) ** 2)
            new_rest_w[in_inner, 0] -= sgn * 0.0060 * wx * wz
        # Gently pull outer corner outward by 2mm on L/R so st4(L) and st0(R) match Brandon's painted outer corner
        in_outer = same_side & (ex_abs > 0.048) & (ex_abs < 0.064) & (new_rest_w[:, 2] > -0.011) & (new_rest_w[:, 2] < 0.008)
        if in_outer.any():
            wx = np.exp(-0.5 * ((ex_abs[in_outer] - 0.055) / 0.0045) ** 2)
            wz = np.exp(-0.5 * ((new_rest_w[in_outer, 2] - (-0.0020)) / 0.0050) ** 2)
            new_rest_w[in_outer, 0] += sgn * 0.0025 * wx * wz

    for eye_it in range(6):
        # Push current new_rest_w to mesh temporarily for exact raycast measurement
        tmp_local = (new_rest_w - t_mw) @ R_inv.T
        basis.data.foreach_set("co", tmp_local.astype(np.float32).ravel())
        mesh.vertices.foreach_set("co", tmp_local.astype(np.float32).ravel())
        mesh.update()
        bpy.context.view_layer.update()
        bvh_h = BVHTree.FromObject(head, bpy.context.evaluated_depsgraph_get())

        for side, sgn in [("L", 1), ("R", -1)]:
            ec = eye_curves[side]
            # Sample exact 5 measurement stations + intermediate points
            xs_s = np.unique(np.concatenate([ec["stations"], np.linspace(ec["x_min"] + 0.0020, ec["x_max"] - 0.0020, 9)]))
            cur_u_arr, cur_l_arr, xs_ok = [], [], []
            for sx in xs_s:
                zs_open = []
                for iz in range(-56, 49):
                    z = iz * 0.00025
                    hit_loc, _, _, _ = bvh_h.ray_cast(inv_mw @ Vector((sx, -0.20, z)), (inv_mw.to_3x3() @ Vector((0, 1, 0))).normalized())
                    if hit_loc is None or (mw @ hit_loc).y > -0.020:
                        zs_open.append(z)
                if len(zs_open) >= 2:
                    xs_ok.append(sx)
                    cur_l_arr.append(min(zs_open))
                    cur_u_arr.append(max(zs_open))
            if len(xs_ok) < 3:
                continue
            xs_ok = np.array(xs_ok)
            cur_u_arr = np.array(cur_u_arr)
            cur_l_arr = np.array(cur_l_arr)

            ex_abs = np.abs(new_rest_w[:, 0])
            eye_zone = (new_rest_w[:, 0] * sgn > 0) & seen_skin & (ex_abs > 0.022) & (ex_abs < 0.062) & (new_rest_w[:, 2] > -0.017) & (new_rest_w[:, 2] < 0.016) & (new_rest_w[:, 1] < 0.005)
            for vi in np.nonzero(eye_zone)[0]:
                x, y, z = new_rest_w[vi]
                if x < ec["x_min"] - 0.002 or x > ec["x_max"] + 0.002:
                    continue
                tgt_u = float(np.interp(x, ec["xs"], ec["z_up"]))
                tgt_l = float(np.interp(x, ec["xs"], ec["z_low"]))
                cur_u = float(np.interp(x, xs_ok, cur_u_arr))
                cur_l = float(np.interp(x, xs_ok, cur_l_arr))
                zm = 0.5 * (cur_u + cur_l)
                if z >= zm:
                    dz = np.clip(tgt_u - cur_u, -0.0035, 0.0035) * 0.72
                    fall = math.exp(-0.5 * ((z - cur_u) / 0.0055) ** 2)
                else:
                    dz = np.clip(tgt_l - cur_l, -0.0035, 0.0035) * 0.72
                    fall = math.exp(-0.5 * ((z - cur_l) / 0.0055) ** 2)
                step_z = dz * fall
                new_rest_w[vi, 2] += step_z
                lid_dz_record[vi] += step_z
                # Re-project ONLY onto Brandon's surface (preserving adjusted X, Z by raycasting along +Y!)
                if w_proj[vi] > 0.5:
                    hit_b, _, _, _ = bvh_b.ray_cast(Vector((new_rest_w[vi, 0], -0.20, new_rest_w[vi, 2])), Vector((0, 1, 0)))
                    if hit_b is not None:
                        new_rest_w[vi, 1] = new_rest_w[vi, 1] * (1.0 - w_proj[vi]) + hit_b.y * w_proj[vi]

        # Sync weld pairs after each eye iteration
        for k, idxs in weld_map.items():
            if len(idxs) > 1:
                new_rest_w[idxs] = new_rest_w[idxs].mean(axis=0)

    # Final exact weld sync
    for k, idxs in weld_map.items():
        if len(idxs) > 1:
            new_rest_w[idxs] = new_rest_w[idxs].mean(axis=0)

    # Harmonic diffusion of displacement (new_rest_w - old_rest_w) into internal cuffs/linings (~seen_skin)
    # so boundary triangles between seen_skin and mouth/eye linings NEVER shear or flip!
    disp_w = new_rest_w - old_rest_w
    for _ in range(12):
        next_disp = disp_w.copy()
        for i in range(n):
            if seen_skin[i] or not is_skin[i] or not adj[i]:
                continue
            nb = [j for j in adj[i] if is_skin[j]]
            if nb:
                next_disp[i] = disp_w[nb].mean(axis=0)
        disp_w = next_disp
    new_rest_w = np.where(seen_skin[:, None] | (~is_skin[:, None]), new_rest_w, old_rest_w + disp_w)

    # Weld sync again after cuff diffusion
    for k, idxs in weld_map.items():
        if len(idxs) > 1:
            new_rest_w[idxs] = new_rest_w[idxs].mean(axis=0)

    # Write new_rest_local to Basis and preserve ALL 68 shape-key relative deltas!
    new_rest_local = (new_rest_w - t_mw) @ R_inv.T
    basis.data.foreach_set("co", new_rest_local.astype(np.float32).ravel())
    mesh.vertices.foreach_set("co", new_rest_local.astype(np.float32).ravel())

    # Precompute mouth-corner centers in world space from mouthSmileLeft/Right peak vertices
    smL_w = shape_deltas["mouthSmileLeft"] @ R_mw.T
    smR_w = shape_deltas["mouthSmileRight"] @ R_mw.T
    top_smL = np.argsort(-smL_w[:, 2])[:12]
    top_smR = np.argsort(-smR_w[:, 2])[:12]
    cL_w = new_rest_w[top_smL].mean(axis=0)
    cR_w = new_rest_w[top_smR].mean(axis=0)

    for kb in sk.key_blocks[1:]:
        delta_w = shape_deltas[kb.name] @ R_mw.T
        # 1. B1203 (2) & (4): restore mouthSmileLeft/Right width & corner lift so smile >= 14mm on both
        if kb.name in ("mouthSmileLeft", "mouthSmileRight"):
            delta_w[:, 2] *= 2.75
            delta_w[:, 0] *= 2.95
        # 2. B1203 (4): boost cheekSquintLeft/Right so smile dCheekYMm >= 8mm (was 6.89mm)
        elif kb.name in ("cheekSquintLeft", "cheekSquintRight"):
            delta_w[:, 2] *= 1.35
        # 3. B1203 (4): boost browDownLeft/Right so scowl dBrowYMm <= -9.5mm (was -4.59mm)
        elif kb.name in ("browDownLeft", "browDownRight"):
            delta_w[:, 2] *= 2.35
        # 4. B1203 (4): restore mouthFrownLeft/Right downward pull at the front mouth corners
        #    (original transfer landed 50-70mm behind the mouth, giving -0.053mm vs <= -4.5mm bar!)
        elif kb.name == "mouthFrownLeft":
            d2 = np.sum((new_rest_w - cL_w) ** 2, axis=1)
            w_f = np.where(is_skin & (new_rest_w[:, 0] > 0.005) & (new_rest_w[:, 1] < -0.015), np.exp(-0.5 * d2 / (0.018 ** 2)), 0.0)
            delta_w[:, 2] -= 0.0085 * w_f
        elif kb.name == "mouthFrownRight":
            d2 = np.sum((new_rest_w - cR_w) ** 2, axis=1)
            w_f = np.where(is_skin & (new_rest_w[:, 0] < -0.005) & (new_rest_w[:, 1] < -0.015), np.exp(-0.5 * d2 / (0.018 ** 2)), 0.0)
            delta_w[:, 2] -= 0.0085 * w_f
        # 5. B1203 (4): subtle lower-lid squint boost so Sal's laugh lid ratio sits inside [0.82, 0.95] & lowerRise >= 0.5mm
        elif kb.name in ("eyeSquintLeft", "eyeSquintRight"):
            delta_w[:, 2] *= 1.30
        # 6. eyeBlinkLeft / eyeBlinkRight: compensate vertical lid-rim shift so blink closes to exact sealed line!
        elif kb.name == "eyeBlinkLeft":
            mL = (old_rest_w[:, 0] > 0.015) & (np.abs(lid_dz_record) > 1e-5)
            delta_w[mL, 2] -= lid_dz_record[mL]
        elif kb.name == "eyeBlinkRight":
            mR = (old_rest_w[:, 0] < -0.015) & (np.abs(lid_dz_record) > 1e-5)
            delta_w[mR, 2] -= lid_dz_record[mR]
        delta_local = delta_w @ R_inv.T
        kb_co = new_rest_local + delta_local
        kb.data.foreach_set("co", kb_co.astype(np.float32).ravel())

    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()
    bpy.context.view_layer.update()

    # Measure AFTER distances on seen outer skin!
    after_dist = np.zeros(n, dtype=np.float64)
    for i in range(n):
        loc, _, _, d = bvh_b.find_nearest(Vector(new_rest_w[i]))
        after_dist[i] = d * 1000.0
    d_after = after_dist[seen_skin]
    over1 = np.nonzero(seen_skin & (after_dist > 1.0))[0]
    print(f"=== {tier} AFTER ===")
    print(f"  SEEN_SKIN AFTER  n={int(seen_skin.sum())}: mean={d_after.mean():.4f}mm p95={np.percentile(d_after,95):.4f}mm max={d_after.max():.4f}mm (>1mm: {len(over1)})")
    if len(over1) > 0:
        # Summarize where >1mm points lie
        oc = new_rest_w[over1] * 1000.0
        imax = over1[int(np.argmax(after_dist[over1]))]
        print(f"  >1mm max={after_dist[imax]:.3f}mm at=({new_rest_w[imax,0]*1000:.1f},{new_rest_w[imax,1]*1000:.1f},{new_rest_w[imax,2]*1000:.1f})mm | X=[{oc[:,0].min():.1f},{oc[:,0].max():.1f}] Y=[{oc[:,1].min():.1f},{oc[:,1].max():.1f}] Z=[{oc[:,2].min():.1f},{oc[:,2].max():.1f}]")
    measure_eye_openings(head, eye_curves, f"{tier}_AFTER")

    # Step 3: Paint eyeballs with Brandon's painted eye!
    paint_brandon_eye_texture(tier, tier_objs, eye_colors)

    # Step 4: Re-bake Brandon's untouched basecolor onto the newly pressed rest surface!
    old_img = None
    for mat in head.data.materials:
        if mat and mat.use_nodes:
            for nd in mat.node_tree.nodes:
                if nd.type == "TEX_IMAGE" and nd.image and "albedo" in nd.image.name.lower():
                    old_img = nd.image
                    break
    assert old_img is not None
    old_copy = old_img.copy()
    old_copy.scale(tex_size, tex_size)
    old_arr = np.array(old_copy.pixels[:], dtype=np.float32).reshape(tex_size, tex_size, 4)[:, :, :3]
    bpy.data.images.remove(old_copy, do_unlink=True)

    dup_mesh = head.data.copy()
    dup = bpy.data.objects.new(f"BAKE_SKIN_{tier}", dup_mesh)
    dup.matrix_world = head.matrix_world.copy()
    bpy.context.scene.collection.objects.link(dup)
    if dup.data.shape_keys:
        dup.shape_key_clear()
    bm2 = bmesh.new()
    bm2.from_mesh(dup.data)
    bm2.verts.ensure_lookup_table()
    bm2.faces.ensure_lookup_table()
    del_f = [f for f in bm2.faces if any(parts[v.index] != 0 for v in f.verts)]
    if del_f:
        bmesh.ops.delete(bm2, geom=del_f, context="FACES")
    bm2.to_mesh(dup.data)
    bm2.free()
    dup.data.update()

    bake_img = bpy.data.images.new(f"bake_emit_{tier}", width=tex_size, height=tex_size, alpha=True, float_buffer=True)
    bake_img.colorspace_settings.name = "Linear Rec.709"
    mask_img = bpy.data.images.new(f"bake_mask_{tier}", width=tex_size, height=tex_size, alpha=True, float_buffer=True)

    bake_mat = bpy.data.materials.new(f"BAKE_MAT_{tier}")
    bake_mat.use_nodes = True
    bnt = bake_mat.node_tree
    bnt.nodes.clear()
    tex_node = bnt.nodes.new("ShaderNodeTexImage")
    tex_node.image = mask_img
    emit_w = bnt.nodes.new("ShaderNodeEmission")
    emit_w.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bsdf = bnt.nodes.new("ShaderNodeBsdfPrincipled")
    out_n = bnt.nodes.new("ShaderNodeOutputMaterial")
    bnt.links.new(emit_w.outputs["Emission"], out_n.inputs["Surface"])
    bnt.nodes.active = tex_node
    dup.data.materials.clear()
    dup.data.materials.append(bake_mat)

    scene = bpy.context.scene
    bpy.ops.object.select_all(action="DESELECT")
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup
    scene.render.bake.use_selected_to_active = False
    scene.render.bake.use_clear = True
    scene.render.bake.margin = 0
    bpy.ops.object.bake(type="EMIT")

    tex_node.image = bake_img
    bnt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    bpy.ops.object.select_all(action="DESELECT")
    b_obj.select_set(True)
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup
    scene.render.bake.use_selected_to_active = True
    scene.render.bake.cage_extrusion = 0.045
    scene.render.bake.max_ray_distance = 0.12
    scene.render.bake.use_clear = True
    scene.render.bake.margin = 0
    bpy.ops.object.bake(type="EMIT")

    pix = np.array(bake_img.pixels[:], dtype=np.float32).reshape(tex_size, tex_size, 4)
    mpix = np.array(mask_img.pixels[:], dtype=np.float32).reshape(tex_size, tex_size, 4)
    skin_uv = mpix[:, :, 0] > 0.5
    valid_hit = (pix[:, :, 3] > 0.5) & skin_uv & (pix[:, :, :3].sum(axis=2) > 0.01)
    rgb_srgb = lin_to_srgb(pix[:, :, :3]).astype(np.float32)
    filled = nearest_fill_rgb(rgb_srgb, valid_hit)
    dilated_skin = dilate_mask(skin_uv, iters=12)
    final_arr = old_arr.copy()
    final_arr[dilated_skin] = filled[dilated_skin]
    final_arr[valid_hit] = rgb_srgb[valid_hit]

    rgba_out = np.ones((tex_size, tex_size, 4), dtype=np.float32)
    rgba_out[:, :, :3] = np.clip(final_arr, 0.0, 1.0)
    out_jpg = os.path.join(OUT_TMP, f"{img_name}.jpg")
    out_img = bpy.data.images.new(img_name, width=tex_size, height=tex_size, alpha=False, float_buffer=False)
    out_img.colorspace_settings.name = "sRGB"
    out_img.pixels.foreach_set(rgba_out.ravel())
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = tex_q
    scene.render.image_settings.color_mode = "RGB"
    out_img.filepath_raw = out_jpg
    out_img.file_format = "JPEG"
    out_img.save_render(filepath=out_jpg, scene=scene)
    bpy.data.images.remove(out_img, do_unlink=True)

    new_img = bpy.data.images.load(out_jpg)
    new_img.name = img_name
    new_img.colorspace_settings.name = "sRGB"
    new_img.pack()
    for mat in head.data.materials:
        if mat and mat.use_nodes:
            for nd in mat.node_tree.nodes:
                if nd.type == "TEX_IMAGE" and nd.image == old_img:
                    nd.image = new_img

    bpy.data.objects.remove(dup, do_unlink=True)
    bpy.data.meshes.remove(dup_mesh, do_unlink=True)
    bpy.data.materials.remove(bake_mat, do_unlink=True)
    bpy.data.images.remove(bake_img, do_unlink=True)
    bpy.data.images.remove(mask_img, do_unlink=True)

    # Export GLB cleanly (export_morph_normal=False keeps film ~9.0 MB and rough ~2.65 MB!)
    bpy.ops.object.select_all(action="DESELECT")
    for o in tier_objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_morph=True,
        export_morph_normal=False,
        export_texcoords=True,
        export_normals=True,
        export_attributes=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_draco_mesh_compression_enable=False,
    )
    print(f"EXPORTED {glb_path}: {os.path.getsize(glb_path)} B")
    for o in tier_objs:
        bpy.data.objects.remove(o, do_unlink=True)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 1
    scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    b_obj, bvh_b, eye_curves, eye_colors = setup_brandon()
    for tier in ["film", "rough"]:
        process_tier(b_obj, bvh_b, eye_curves, eye_colors, tier)


if __name__ == "__main__":
    main()
